import { useEffect, useState } from 'react'
import { Bell, Mail, ToggleLeft, ToggleRight, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../config/api'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { PageSpinner } from '../../components/ui/Spinner'

const PLACEHOLDERS = ['{managerName}', '{employeeName}', '{formTitle}', '{submissionDate}']

const DEFAULTS = {
  emailNotifications: 'true',
  emailSubject: 'Performance Review Submitted — {employeeName}',
  emailTemplate: `Dear {managerName},

{employeeName} has submitted their performance review "{formTitle}" on {submissionDate}.

Please log in to FormPro to review and rate the submission.

Best regards,
FormPro System`,
}

export default function NotificationConfig() {
  const { token } = useAuth()
  const [config,  setConfig]  = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)

  useEffect(() => {
    api.getConfig(token)
      .then(r => {
        if (r.success) setConfig({ ...DEFAULTS, ...r.config })
      })
      .finally(() => setLoading(false))
  }, [token])

  const update = (key, val) => setConfig(c => ({ ...c, [key]: val }))
  const toggleEmails = () => update('emailNotifications', config.emailNotifications === 'true' ? 'false' : 'true')

  const handleSave = async () => {
    setSaving(true)
    const res = await api.updateConfig(token, config)
    if (!res.success) { toast.error(res.error) } else { toast.success('Settings saved') }
    setSaving(false)
  }

  if (loading) return <PageSpinner />

  const emailsOn = config.emailNotifications === 'true'

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      {/* Toggle card */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
            <Bell className="w-5 h-5 text-brand-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-slate-800">Email Notifications</p>
            <p className="text-sm text-slate-500">
              Send managers an email whenever an employee submits a form.
            </p>
          </div>
          <button onClick={toggleEmails} className="shrink-0">
            {emailsOn
              ? <ToggleRight className="w-9 h-9 text-brand-500" />
              : <ToggleLeft  className="w-9 h-9 text-slate-300" />
            }
          </button>
        </div>
      </div>

      {/* Email template */}
      <div className={`card space-y-5 transition-opacity ${!emailsOn ? 'opacity-40 pointer-events-none' : ''}`}>
        <div className="flex items-center gap-2 text-slate-700 font-semibold">
          <Mail className="w-4 h-4 text-brand-500" />
          Email Template
        </div>

        <Input
          label="Subject Line"
          value={config.emailSubject}
          onChange={e => update('emailSubject', e.target.value)}
          placeholder="Performance Review Submitted — {employeeName}"
        />

        <Textarea
          label="Email Body"
          value={config.emailTemplate}
          onChange={e => update('emailTemplate', e.target.value)}
          rows={10}
        />

        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Available Placeholders
          </p>
          <div className="flex flex-wrap gap-2">
            {PLACEHOLDERS.map(p => (
              <code key={p} className="text-xs bg-white border border-slate-200 text-brand-600 px-2 py-1 rounded-lg">
                {p}
              </code>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      {emailsOn && (
        <div className="card bg-slate-50 border-dashed">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Preview</p>
          <p className="text-sm font-medium text-slate-700 mb-2">
            Subject: {config.emailSubject
              .replace('{employeeName}', 'Jane Smith')
              .replace('{managerName}', 'John Doe')
              .replace('{formTitle}', 'Q2 Review')
              .replace('{submissionDate}', 'Apr 20, 2026')}
          </p>
          <pre className="text-xs text-slate-600 whitespace-pre-wrap font-sans leading-relaxed">
            {config.emailTemplate
              .replace('{employeeName}', 'Jane Smith')
              .replace('{managerName}', 'John Doe')
              .replace('{formTitle}', 'Q2 Review')
              .replace('{submissionDate}', 'Apr 20, 2026')}
          </pre>
        </div>
      )}

      <div className="flex justify-end">
        <Button icon={Save} loading={saving} onClick={handleSave}>Save Settings</Button>
      </div>
    </div>
  )
}
