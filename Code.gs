// ============================================================
//  FormPro — Google Apps Script Backend
//  Paste this into your Apps Script editor and deploy as
//  a Web App (Execute as: Me, Access: Anyone).
//  Replace YOUR_SPREADSHEET_ID_HERE with your real Sheet ID.
// ============================================================

const SPREADSHEET_ID = '1RuwMJzZSqvmUxQwpKKwZTweHhFWdH9GOXrTQdgGPcSI';

// ── Helpers ─────────────────────────────────────────────────

function getSheet(name) {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name);
}

function generateId() {
  return Utilities.getUuid();
}

function hashPassword(password) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password);
  return bytes.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

function sheetToObjects(sheetName) {
  const sheet = getSheet(sheetName);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = row[i]; });
    return obj;
  });
}

function appendObject(sheetName, obj, headers) {
  getSheet(sheetName).appendRow(headers.map(h => (obj[h] !== undefined ? obj[h] : '')));
}

function updateObject(sheetName, id, updates) {
  const sheet = getSheet(sheetName);
  const data  = sheet.getDataRange().getValues();
  const hdrs  = data[0];
  const idCol = hdrs.indexOf('id');
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      Object.keys(updates).forEach(key => {
        const col = hdrs.indexOf(key);
        if (col !== -1) sheet.getRange(i + 1, col + 1).setValue(updates[key]);
      });
      return true;
    }
  }
  return false;
}

function deleteObject(sheetName, id) {
  const sheet = getSheet(sheetName);
  const data  = sheet.getDataRange().getValues();
  const idCol = data[0].indexOf('id');
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function safeUser(u) {
  const { password, ...rest } = u;
  return rest;
}

// ── Sheet Initialisation ────────────────────────────────────

function initializeSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const defs = {
    Users:       ['id','email','name','password','role','managerId','status','createdAt'],
    Forms:       ['id','title','description','fields','status','createdAt','createdBy'],
    Submissions: ['id','formId','formTitle','employeeId','employeeEmail','employeeName',
                  'managerId','managerEmail','data','status','submittedAt'],
    Reviews:     ['id','submissionId','employeeId','managerId','ratings','overallRating','comments','reviewedAt'],
    Config:      ['key','value'],
    Sessions:    ['token','userId','expiresAt'],
  };
  for (const [name, headers] of Object.entries(defs)) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setBackground('#1e3a5f').setFontColor('#ffffff').setFontWeight('bold');
    }
  }
  return { success: true, message: 'Sheets ready' };
}

// ── Token Validation ────────────────────────────────────────

function validateToken(token) {
  if (!token) return null;
  const sessions = sheetToObjects('Sessions');
  const session  = sessions.find(s => s.token === token && new Date(s.expiresAt) > new Date());
  if (!session) return null;
  const users = sheetToObjects('Users');
  const user  = users.find(u => String(u.id) === String(session.userId) && u.status === 'active');
  return user || null;
}

// ── CORS / HTTP Entry Points ─────────────────────────────────

function corsOutput(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'init') {
    return corsOutput(initializeSheets());
  }
  if (e && e.parameter && e.parameter.action === 'checkSetup') {
    return corsOutput(handleCheckSetup());
  }
  return corsOutput({ status: 'ok', message: 'FormPro API v1' });
}

function doPost(e) {
  let result;
  try {
    const body   = JSON.parse(e.postData.contents);
    const { action, token, data } = body;

    if (action === 'init') {
      result = initializeSheets();
    } else if (action === 'setup') {
      result = handleSetup(data || {});
    } else if (action === 'checkSetup') {
      result = handleCheckSetup();
    } else if (action === 'login') {
      result = handleLogin(data || {});
    } else {
      const user = validateToken(token);
      if (!user) {
        result = { success: false, error: 'Unauthorized — invalid or expired session' };
      } else {
        result = dispatch(action, data || {}, user);
      }
    }
  } catch (err) {
    result = { success: false, error: err.message };
  }
  return corsOutput(result);
}

// ── First-time Setup ────────────────────────────────────────

function handleCheckSetup() {
  try {
    const users = sheetToObjects('Users');
    const hasAdmin = users.some(u => u.role === 'admin');
    return { success: true, needsSetup: !hasAdmin, userCount: users.length };
  } catch (e) {
    return { success: true, needsSetup: true, userCount: 0 };
  }
}

function handleSetup(data) {
  // Initialize sheets first
  initializeSheets();

  // Check if an admin already exists
  const users = sheetToObjects('Users');
  if (users.some(u => u.role === 'admin')) {
    return { success: false, error: 'Setup already completed — an admin account exists. Please log in.' };
  }

  const { email, name, password } = data;
  if (!email || !name || !password) {
    return { success: false, error: 'Email, name, and password are required' };
  }

  const newUser = {
    id:        generateId(),
    email:     email,
    name:      name,
    password:  hashPassword(password),
    role:      'admin',
    managerId: '',
    status:    'active',
    createdAt: new Date().toISOString(),
  };
  appendObject('Users', newUser, ['id','email','name','password','role','managerId','status','createdAt']);

  return { success: true, message: 'Setup complete! Admin account created.', user: safeUser(newUser) };
}

// ── Action Dispatcher ───────────────────────────────────────

function dispatch(action, data, user) {
  switch (action) {
    case 'logout':          return handleLogout(data.token);
    case 'getMe':           return { success: true, user: safeUser(user) };

    case 'getUsers':        return handleGetUsers(user);
    case 'createUser':      return handleCreateUser(data, user);
    case 'updateUser':      return handleUpdateUser(data, user);
    case 'deleteUser':      return handleDeleteUser(data, user);

    case 'getForms':        return handleGetForms(user);
    case 'createForm':      return handleCreateForm(data, user);
    case 'updateForm':      return handleUpdateForm(data, user);
    case 'deleteForm':      return handleDeleteForm(data, user);

    case 'getSubmissions':  return handleGetSubmissions(user);
    case 'createSubmission':return handleCreateSubmission(data, user);

    case 'getReviews':      return handleGetReviews(user);
    case 'createReview':    return handleCreateReview(data, user);

    case 'getConfig':       return handleGetConfig(user);
    case 'updateConfig':    return handleUpdateConfig(data, user);

    case 'getDashboardData':return handleGetDashboardData(user);

    default: return { success: false, error: 'Unknown action: ' + action };
  }
}

// ── Auth ────────────────────────────────────────────────────

function handleLogin(data) {
  const { email, password } = data;
  if (!email || !password) return { success: false, error: 'Email and password required' };
  const hashed = hashPassword(password);
  const users  = sheetToObjects('Users');
  const user   = users.find(u => u.email === email && u.password === hashed && u.status === 'active');
  if (!user) return { success: false, error: 'Invalid credentials or account inactive' };

  const token     = generateId();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  getSheet('Sessions').appendRow([token, user.id, expiresAt]);

  return { success: true, token, user: safeUser(user) };
}

function handleLogout(token) {
  const sheet = getSheet('Sessions');
  const data  = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === token) { sheet.deleteRow(i + 1); break; }
  }
  return { success: true };
}

// ── Users ───────────────────────────────────────────────────

function handleGetUsers(user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  return { success: true, users: sheetToObjects('Users').map(safeUser) };
}

function handleCreateUser(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const existing = sheetToObjects('Users').find(u => u.email === data.email);
  if (existing) return { success: false, error: 'Email already in use' };
  const newUser = {
    id:        generateId(),
    email:     data.email,
    name:      data.name,
    password:  hashPassword(data.password),
    role:      data.role,
    managerId: data.managerId || '',
    status:    'active',
    createdAt: new Date().toISOString(),
  };
  appendObject('Users', newUser, ['id','email','name','password','role','managerId','status','createdAt']);
  return { success: true, user: safeUser(newUser) };
}

function handleUpdateUser(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const updates = {};
  ['name','role','managerId','status'].forEach(k => { if (data[k] !== undefined) updates[k] = data[k]; });
  if (data.password) updates.password = hashPassword(data.password);
  updateObject('Users', data.id, updates);
  return { success: true };
}

function handleDeleteUser(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  if (String(data.id) === String(user.id)) return { success: false, error: 'Cannot delete yourself' };
  deleteObject('Users', data.id);
  return { success: true };
}

// ── Forms ───────────────────────────────────────────────────

function parseForms() {
  return sheetToObjects('Forms').map(f => ({ ...f, fields: JSON.parse(f.fields || '[]') }));
}

function handleGetForms(user) {
  return { success: true, forms: parseForms() };
}

function handleCreateForm(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const form = {
    id:          generateId(),
    title:       data.title,
    description: data.description || '',
    fields:      JSON.stringify(data.fields || []),
    status:      data.status || 'active',
    createdAt:   new Date().toISOString(),
    createdBy:   user.id,
  };
  appendObject('Forms', form, ['id','title','description','fields','status','createdAt','createdBy']);
  return { success: true, form: { ...form, fields: data.fields || [] } };
}

function handleUpdateForm(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const updates = {};
  ['title','description','status'].forEach(k => { if (data[k] !== undefined) updates[k] = data[k]; });
  if (data.fields) updates.fields = JSON.stringify(data.fields);
  updateObject('Forms', data.id, updates);
  return { success: true };
}

function handleDeleteForm(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  deleteObject('Forms', data.id);
  return { success: true };
}

// ── Submissions ─────────────────────────────────────────────

function parseSubmissions() {
  return sheetToObjects('Submissions').map(s => ({ ...s, data: JSON.parse(s.data || '{}') }));
}

function handleGetSubmissions(user) {
  const all = parseSubmissions();
  if (user.role === 'admin')    return { success: true, submissions: all };
  if (user.role === 'manager')  return { success: true, submissions: all.filter(s => String(s.managerId) === String(user.id)) };
  return { success: true, submissions: all.filter(s => String(s.employeeId) === String(user.id)) };
}

function handleCreateSubmission(data, user) {
  if (user.role !== 'employee') return { success: false, error: 'Only employees can submit forms' };
  const users   = sheetToObjects('Users');
  const manager = users.find(u => String(u.id) === String(user.managerId));

  const sub = {
    id:            generateId(),
    formId:        data.formId,
    formTitle:     data.formTitle || '',
    employeeId:    user.id,
    employeeEmail: user.email,
    employeeName:  user.name,
    managerId:     user.managerId || '',
    managerEmail:  manager ? manager.email : '',
    data:          JSON.stringify(data.formData || {}),
    status:        'pending',
    submittedAt:   new Date().toISOString(),
  };
  appendObject('Submissions', sub, ['id','formId','formTitle','employeeId','employeeEmail',
    'employeeName','managerId','managerEmail','data','status','submittedAt']);

  // Email notification
  if (manager && manager.email) {
    try {
      const cfg = sheetToObjects('Config');
      const cfgMap = {};
      cfg.forEach(c => { cfgMap[c.key] = c.value; });
      const emailsOn = cfgMap['emailNotifications'];
      if (emailsOn === undefined || emailsOn === 'true') {
        const subject = (cfgMap['emailSubject'] || 'New Performance Review: {employeeName}')
          .replace('{employeeName}', user.name)
          .replace('{formTitle}',    sub.formTitle);
        const body = (cfgMap['emailTemplate'] ||
          'Dear {managerName},\n\n{employeeName} has submitted their performance review "{formTitle}" on {submissionDate}.\n\nPlease log in to FormPro to review and rate the submission.\n\nBest regards,\nFormPro System')
          .replace('{managerName}',    manager.name)
          .replace('{employeeName}',   user.name)
          .replace('{formTitle}',      sub.formTitle)
          .replace('{submissionDate}', new Date().toLocaleDateString());
        MailApp.sendEmail({ to: manager.email, subject, body });
      }
    } catch (mailErr) {
      Logger.log('Email error: ' + mailErr.message);
    }
  }
  return { success: true, submission: { ...sub, data: data.formData || {} } };
}

// ── Reviews ─────────────────────────────────────────────────

function parseReviews() {
  return sheetToObjects('Reviews').map(r => ({ ...r, ratings: JSON.parse(r.ratings || '{}') }));
}

function handleGetReviews(user) {
  const all = parseReviews();
  if (user.role === 'admin')   return { success: true, reviews: all };
  if (user.role === 'manager') return { success: true, reviews: all.filter(r => String(r.managerId) === String(user.id)) };
  return { success: true, reviews: all.filter(r => String(r.employeeId) === String(user.id)) };
}

function handleCreateReview(data, user) {
  if (user.role !== 'manager') return { success: false, error: 'Only managers can submit reviews' };
  const review = {
    id:            generateId(),
    submissionId:  data.submissionId,
    employeeId:    data.employeeId,
    managerId:     user.id,
    ratings:       JSON.stringify(data.ratings || {}),
    overallRating: data.overallRating || 0,
    comments:      data.comments || '',
    reviewedAt:    new Date().toISOString(),
  };
  appendObject('Reviews', review, ['id','submissionId','employeeId','managerId','ratings','overallRating','comments','reviewedAt']);
  updateObject('Submissions', data.submissionId, { status: 'reviewed' });
  return { success: true, review: { ...review, ratings: data.ratings || {} } };
}

// ── Config ──────────────────────────────────────────────────

function handleGetConfig(user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const rows = sheetToObjects('Config');
  const cfg  = {};
  rows.forEach(r => { cfg[r.key] = r.value; });
  return { success: true, config: cfg };
}

function handleUpdateConfig(data, user) {
  if (user.role !== 'admin') return { success: false, error: 'Forbidden' };
  const sheet     = getSheet('Config');
  const sheetData = sheet.getDataRange().getValues();
  Object.entries(data).forEach(([key, value]) => {
    let found = false;
    for (let i = 1; i < sheetData.length; i++) {
      if (sheetData[i][0] === key) { sheet.getRange(i + 1, 2).setValue(value); found = true; break; }
    }
    if (!found) sheet.appendRow([key, value]);
  });
  return { success: true };
}

// ── Dashboard ────────────────────────────────────────────────

function ratingDist(reviews) {
  const d = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach(r => {
    const v = Math.round(parseFloat(r.overallRating) || 0);
    if (v >= 1 && v <= 5) d[v]++;
  });
  return [1,2,3,4,5].map(n => ({ rating: n, count: d[n] }));
}

function avgRating(reviews) {
  if (!reviews.length) return 0;
  return +(reviews.reduce((s, r) => s + (parseFloat(r.overallRating) || 0), 0) / reviews.length).toFixed(1);
}

function handleGetDashboardData(user) {
  const allUsers   = sheetToObjects('Users').map(safeUser);
  const allSubs    = parseSubmissions();
  const allReviews = parseReviews();
  const allForms   = parseForms();

  let payload = {};

  if (user.role === 'admin') {
    payload = {
      totalEmployees:    allUsers.filter(u => u.role === 'employee').length,
      totalManagers:     allUsers.filter(u => u.role === 'manager').length,
      totalSubmissions:  allSubs.length,
      pendingReviews:    allSubs.filter(s => s.status === 'pending').length,
      completedReviews:  allSubs.filter(s => s.status === 'reviewed').length,
      averageRating:     avgRating(allReviews),
      ratingDistribution:ratingDist(allReviews),
      recentSubmissions: allSubs.slice(-5).reverse(),
      users:             allUsers,
      submissions:       allSubs,
      reviews:           allReviews,
      forms:             allForms,
    };
  } else if (user.role === 'manager') {
    const mySubs    = allSubs.filter(s => String(s.managerId) === String(user.id));
    const myReviews = allReviews.filter(r => String(r.managerId) === String(user.id));
    const myEmps    = allUsers.filter(u => String(u.managerId) === String(user.id));
    payload = {
      totalEmployees:    myEmps.length,
      pendingReviews:    mySubs.filter(s => s.status === 'pending').length,
      completedReviews:  mySubs.filter(s => s.status === 'reviewed').length,
      averageRating:     avgRating(myReviews),
      ratingDistribution:ratingDist(myReviews),
      recentSubmissions: mySubs.slice(-5).reverse(),
      employees:         myEmps,
      submissions:       mySubs,
      reviews:           myReviews,
    };
  } else {
    const mySubs    = allSubs.filter(s => String(s.employeeId) === String(user.id));
    const myReviews = allReviews.filter(r => String(r.employeeId) === String(user.id));
    payload = {
      totalSubmissions:  mySubs.length,
      pendingReviews:    mySubs.filter(s => s.status === 'pending').length,
      completedReviews:  mySubs.filter(s => s.status === 'reviewed').length,
      averageRating:     avgRating(myReviews),
      ratingDistribution:ratingDist(myReviews),
      recentReviews:     myReviews.slice(-5).reverse(),
      submissions:       mySubs,
      reviews:           myReviews,
      availableForms:    allForms.filter(f => f.status === 'active'),
    };
  }

  return { success: true, data: payload };
}
