import { useEffect, useState } from 'react'
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Pencil, Eye, EyeOff, FileText, ArrowUp, ArrowDown, Copy } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import Modal from '../../components/ui/Modal'
import { PageSpinner } from '../../components/ui/Spinner'
import { formatDate } from '../../utils/helpers'

const FIELD_TYPES = [
  { value: 'text',     label: 'Short Text'   },
  { value: 'textarea', label: 'Long Text'    },
  { value: 'number',   label: 'Number'       },
  { value: 'email',    label: 'Email'        },
  { value: 'select',   label: 'Dropdown'     },
  { value: 'radio',    label: 'Radio'        },
  { value: 'checkbox', label: 'Checkboxes'   },
  { value: 'rating',   label: 'Star Rating'  },
  { value: 'date',     label: 'Date'         },
]

function newField() {
  return { id: crypto.randomUUID(), type: 'text', label: '', required: false, options: [] }
}

function FieldEditor({ field, onChange, onRemove, onMoveUp, onMoveDown, onDuplicate, isFirst, isLast }) {
  const [open, setOpen] = useState(true)
  const needsOptions = ['select', 'radio', 'checkbox'].includes(field.type)

  const update = (key, val) => onChange({ ...field, [key]: val })
  const addOption = () => update('options', [...(field.options || []), ''])
  const updateOption = (i, v) => {
    const opts = [...(field.options || [])]
    opts[i] = v
    update('options', opts)
  }
  const removeOption = (i) => update('options', field.options.filter((_, j) => j !== i))

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      {/* Field header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 cursor-pointer" onClick={() => setOpen(v => !v)}>
        <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
        <span className="flex-1 text-sm font-medium text-slate-700 truncate">
          {field.label || <span className="text-slate-400 italic">Untitled field</span>}
        </span>
        <span className="text-xs text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
          {FIELD_TYPES.find(t => t.value === field.type)?.label || field.type}
        </span>
        <div className="flex items-center gap-0.5" onClick={e => e.stopPropagation()}>
          <button type="button" disabled={isFirst} onClick={onMoveUp}
            className="p-1 rounded text-slate-400 hover:text-brand-500 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors">
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button type="button" disabled={isLast} onClick={onMoveDown}
            className="p-1 rounded text-slate-400 hover:text-brand-500 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors">
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={e => { e.stopPropagation(); onDuplicate() }}
            className="p-1 rounded text-slate-400 hover:text-brand-500 transition-colors">
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        <button
          type="button"
          onClick={e => { e.stopPropagation(); onRemove() }}
          className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Field Label"
              value={field.label}
              onChange={e => update('label', e.target.value)}
              placeholder="e.g. Communication Skills"
            />
            <Select
              label="Field Type"
              value={field.type}
              onChange={e => update('type', e.target.value)}
              options={FIELD_TYPES}
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={field.required}
              onChange={e => update('required', e.target.checked)}
              className="w-4 h-4 rounded text-brand-500 accent-brand-500"
            />
            <span className="text-sm text-slate-600">Required field</span>
          </label>
          {needsOptions && (
            <div>
              <p className="label mb-2">Options</p>
              <div className="space-y-2">
                {(field.options || []).map((opt, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      className="input-base flex-1"
                      value={opt}
                      onChange={e => updateOption(i, e.target.value)}
                      placeholder={`Option ${i + 1}`}
                    />
                    <button type="button" onClick={() => removeOption(i)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <Button type="button" variant="ghost" size="sm" icon={Plus} onClick={addOption}>
                  Add option
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FormPreview({ form }) {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h3 className="font-semibold text-slate-800">{form.title || 'Untitled Form'}</h3>
        {form.description && <p className="text-sm text-slate-500 mt-1">{form.description}</p>}
      </div>
      {form.fields.map(f => (
        <div key={f.id}>
          <label className="label">
            {f.label || <span className="italic text-slate-400">Untitled</span>}
            {f.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {f.type === 'text'     && <input className="input-base" placeholder="Short answer…" disabled />}
          {f.type === 'textarea' && <textarea className="input-base resize-none" rows={3} placeholder="Long answer…" disabled />}
          {f.type === 'number'   && <input type="number" className="input-base" placeholder="0" disabled />}
          {f.type === 'email'    && <input type="email" className="input-base" placeholder="user@example.com" disabled />}
          {f.type === 'date'     && <input type="date" className="input-base" disabled />}
          {f.type === 'rating'   && (
            <div className="flex gap-1">
              {[1,2,3,4,5].map(n => (
                <span key={n} className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center text-xs text-slate-400">{n}</span>
              ))}
            </div>
          )}
          {f.type === 'select' && (
            <select className="input-base" disabled>
              <option>Select an option…</option>
              {(f.options || []).map((o, i) => <option key={i}>{o || `Option ${i + 1}`}</option>)}
            </select>
          )}
          {f.type === 'radio' && (
            <div className="space-y-1.5">
              {(f.options || []).map((o, i) => (
                <label key={i} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input type="radio" disabled className="accent-brand-500" />
                  {o || `Option ${i + 1}`}
                </label>
              ))}
            </div>
          )}
          {f.type === 'checkbox' && (
            <div className="space-y-1.5">
              {(f.options || []).map((o, i) => (
                <label key={i} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input type="checkbox" disabled className="accent-brand-500 rounded" />
                  {o || `Option ${i + 1}`}
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function FormBuilder() {
  const { token } = useAuth()
  const [forms,   setForms]   = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | form object
  const [preview, setPreview] = useState(null)
  const [saving,  setSaving]  = useState(false)

  const load = () =>
    api.getForms(token)
      .then(r => { if (r.success) setForms(r.forms) })
      .finally(() => setLoading(false))

  useEffect(() => { load() }, []) // eslint-disable-line

  const startNew = () =>
    setEditing({ id: null, title: '', description: '', status: 'active', fields: [newField()] })

  const startEdit = (form) =>
    setEditing({ ...form, fields: form.fields?.length ? form.fields : [newField()] })

  const updateField = (idx, updated) => {
    const fields = [...editing.fields]
    fields[idx] = updated
    setEditing({ ...editing, fields })
  }

  const removeField = (idx) =>
    setEditing({ ...editing, fields: editing.fields.filter((_, i) => i !== idx) })

  const addField = () =>
    setEditing({ ...editing, fields: [...editing.fields, newField()] })

  const moveField = (idx, dir) => {
    const fields = [...editing.fields]
    const newIdx = idx + dir
    if (newIdx < 0 || newIdx >= fields.length) return
    ;[fields[idx], fields[newIdx]] = [fields[newIdx], fields[idx]]
    setEditing({ ...editing, fields })
  }

  const duplicateField = (idx) => {
    const fields = [...editing.fields]
    const copy = { ...fields[idx], id: crypto.randomUUID() }
    fields.splice(idx + 1, 0, copy)
    setEditing({ ...editing, fields })
  }

  const handleSave = async () => {
    if (!editing.title.trim()) { toast.error('Form title is required'); return }
    setSaving(true)
    try {
      const payload = { ...editing, fields: editing.fields.filter(f => f.label.trim()) }
      let res
      if (editing.id) {
        res = await api.updateForm(token, payload)
      } else {
        res = await api.createForm(token, payload)
      }
      if (!res.success) { toast.error(res.error); return }
      toast.success(editing.id ? 'Form updated' : 'Form created')
      setEditing(null)
      load()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const res = await api.deleteForm(token, id)
    if (!res.success) { toast.error(res.error); return }
    toast.success('Form deleted')
    load()
  }

  const toggleStatus = async (form) => {
    const res = await api.updateForm(token, { id: form.id, status: form.status === 'active' ? 'inactive' : 'active' })
    if (!res.success) { toast.error(res.error); return }
    load()
  }

  if (loading && !editing) return <PageSpinner />

  return (
    <div className="space-y-5 animate-fade-in">
      {/* List view */}
      {!editing && (
        <>
          <div className="flex justify-end">
            <Button icon={Plus} onClick={startNew}>New Form</Button>
          </div>

          {forms.length === 0 ? (
            <div className="card text-center py-16">
              <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No forms yet. Create your first review form.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {forms.map(f => (
                <div key={f.id} className="card hover:shadow-card-hover transition-shadow group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-800 truncate">{f.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{f.fields?.length || 0} fields · {formatDate(f.createdAt)}</p>
                    </div>
                    <button onClick={() => toggleStatus(f)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 transition-colors ml-2">
                      {f.status === 'active' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                  {f.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{f.description}</p>}
                  <div className="flex items-center gap-2">
                    <span className={f.status === 'active' ? 'badge-green' : 'badge-red'}>{f.status}</span>
                    <div className="flex-1" />
                    <button onClick={() => setPreview(f)}
                      className="p-1.5 text-slate-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => startEdit(f)}
                      className="p-1.5 text-slate-400 hover:text-brand-500 hover:bg-brand-50 rounded-lg transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(f.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Editor */}
      {editing && (
        <div className="card animate-slide-up max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-800">
              {editing.id ? 'Edit Form' : 'New Form'}
            </h2>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          </div>

          <div className="space-y-4">
            <Input
              label="Form Title"
              value={editing.title}
              onChange={e => setEditing({ ...editing, title: e.target.value })}
              placeholder="e.g. Q2 Performance Review"
            />
            <Textarea
              label="Description (optional)"
              value={editing.description}
              onChange={e => setEditing({ ...editing, description: e.target.value })}
              placeholder="Brief instructions for employees…"
              rows={2}
            />
            <Select
              label="Status"
              value={editing.status}
              onChange={e => setEditing({ ...editing, status: e.target.value })}
              options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]}
            />

            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="label mb-0">Form Fields ({editing.fields.length})</p>
                <Button variant="ghost" size="sm" icon={Plus} onClick={addField}>Add Field</Button>
              </div>
              <div className="space-y-3">
                {editing.fields.map((f, i) => (
                  <FieldEditor
                    key={f.id}
                    field={f}
                    onChange={u => updateField(i, u)}
                    onRemove={() => removeField(i)}
                    onMoveUp={() => moveField(i, -1)}
                    onMoveDown={() => moveField(i, 1)}
                    onDuplicate={() => duplicateField(i)}
                    isFirst={i === 0}
                    isLast={i === editing.fields.length - 1}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <Button variant="secondary" onClick={() => setPreview(editing)} icon={Eye} size="sm">
                Preview
              </Button>
              <Button loading={saving} onClick={handleSave}>
                {editing.id ? 'Save Changes' : 'Create Form'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title="Form Preview" size="md">
        {preview && <FormPreview form={preview} />}
      </Modal>
    </div>
  )
}


