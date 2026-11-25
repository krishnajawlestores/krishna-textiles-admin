'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';

export default function ChangePasswordForm() {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setMessage(null);
    if (values.newPassword !== values.confirmPassword) {
      setMessage({ error: true, text: 'New passwords do not match.' });
      return;
    }
    if (Array.from(values.newPassword).length < 8 || new TextEncoder().encode(values.newPassword).length > 72) {
      setMessage({ error: true, text: 'Use at least 8 characters and no more than 72 UTF-8 bytes.' });
      return;
    }
    setSaving(true);
    try {
      const result = await api.auth.changePassword(values.currentPassword, values.newPassword);
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMessage({ error: false, text: result.message });
    } catch (error) {
      setMessage({ error: true, text: error.message || 'Unable to change password. Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="change-password-heading" className="bg-white dark:bg-dark-900 p-6 rounded-3xl border border-slate-200 dark:border-dark-700 shadow-sm">
      <div className="flex items-center gap-3 mb-2">
        <ShieldCheck className="w-5 h-5 text-brand-600" aria-hidden="true" />
        <h2 id="change-password-heading" className="text-lg font-bold">Change admin password</h2>
      </div>
      <p id="password-help" className="text-sm text-slate-500 dark:text-slate-400 mb-5">
        Change your own password. Use at least 8 characters (up to 72 UTF-8 bytes). Your other sessions will be signed out; this session will stay active.
      </p>
      <form onSubmit={submit} className="space-y-4" aria-busy={saving}>
        <fieldset disabled={saving} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            ['currentPassword', 'Current password', 'current-password'],
            ['newPassword', 'New password', 'new-password'],
            ['confirmPassword', 'Confirm new password', 'new-password'],
          ].map(([name, label, autoComplete]) => (
            <div key={name}>
              <label htmlFor={name} className="block text-sm font-medium mb-2">{label}</label>
              <input id={name} name={name} type="password" required autoComplete={autoComplete}
                minLength={name === 'currentPassword' ? undefined : 8}
                maxLength={name === 'currentPassword' ? undefined : 72}
                aria-describedby={name === 'currentPassword' ? undefined : 'password-help'}
                value={values[name]} onChange={event => setValues(previous => ({ ...previous, [name]: event.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-dark-600 bg-white dark:bg-dark-950 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-60" />
            </div>
          ))}
        </fieldset>
        {message && <p role={message.error ? 'alert' : 'status'} className={`text-sm ${message.error ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{message.text}</p>}
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm disabled:opacity-50">
          {saving ? 'Changing password…' : 'Change password'}
        </button>
      </form>
    </section>
  );
}
