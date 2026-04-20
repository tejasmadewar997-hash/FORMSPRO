# FormPro — Employee Performance Review System

A lightweight React + Google Sheets powered performance review application with role-based access.

---

## Roles
| Role | Capabilities |
|------|-------------|
| **Admin** | Create users/roles, build custom forms, configure email notifications, view all data |
| **Manager** | Review & rate submissions from employees tagged to them |
| **Employee** | Fill assigned review forms, view their own ratings |

---

## Quick Setup (5 minutes)

### 1. Deploy Google Apps Script (Backend)

1. Open [Google Sheets](https://sheets.google.com) → create a **new spreadsheet**.
2. Copy the **Spreadsheet ID** from the URL:
   `https://docs.google.com/spreadsheets/d/`**`SPREADSHEET_ID`**`/edit`
3. Open **Extensions → Apps Script**.
4. Delete any existing code and paste the contents of [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
5. On **line 9**, replace the `SPREADSHEET_ID` value with your own:
   ```js
   const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';
   ```
6. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Copy the **Web app URL** (looks like `https://script.google.com/macros/s/…/exec`).

> **Every time you edit `Code.gs`**, you must deploy a **new version**: Deploy → New deployment.

### 2. Configure the React App

Create a `.env` file in the project root:

```
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

### 3. Install & Run

```bash
npm install
npm run dev
```

### 4. First-Time Setup (in the browser)

1. Open the app → click **"First time? Run setup →"** on the login page (or go to `/#/setup`).
2. Click **Initialize System** — this creates all required sheets in your spreadsheet.
3. Create your **Admin account** with name, email, and password.
4. Click **Go to Login** and sign in with your new admin credentials.

> No need to manually hash passwords or edit the spreadsheet — the setup wizard handles everything.

### 5. Build for Production

```bash
npm run build
```

The `dist/` folder can be deployed to **Netlify**, **Vercel**, or **GitHub Pages** (works out of the box with HashRouter).

---

## Form Builder

Admins can create custom forms via **Admin → Form Builder**:

| Field Type | Description |
|-----------|-------------|
| Short Text | Single-line text input |
| Long Text | Multi-line textarea |
| Number | Numeric input |
| Email | Email address input |
| Dropdown | Select from a list of options |
| Radio | Single choice from options |
| Checkboxes | Multiple choice from options |
| Star Rating | 1–5 star rating |
| Date | Date picker |

Features:
- **Reorder fields** with up/down arrows
- **Duplicate fields** to quickly build similar questions
- **Preview** the form before publishing
- **Toggle status** (active/inactive) to control visibility

---

## Email Notifications

Configure via **Admin → Notification Settings**:
- Toggle notifications on/off
- Customise the email subject and body template
- Available placeholders: `{managerName}`, `{employeeName}`, `{formTitle}`, `{submissionDate}`
