'use client';

import { useEffect, useState } from 'react';
import Header from './Header';
import Pagination from './Pagination';
import { api } from '@/lib/api';

const timestamp = value => value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—';

export default function AdminSecurityPage({ sessions = false }) {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState('');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [result, setResult] = useState({ data: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [version, setVersion] = useState(0);
  const limit = 20;

  useEffect(() => {
    let cancelled = false;
    api.security.users().then(data => { if (!cancelled) setUsers(data); }).catch(err => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    const fetchPage = sessions ? api.security.sessions : api.security.activity;
    fetchPage({ page, limit, ...(sessions ? { status } : {}), ...(userId ? { userId } : {}) }).then(data => {
      if (cancelled) return;
      setResult(data);
      if (data.page !== page) setPage(data.page);
    }).catch(err => { if (!cancelled) setError(err.message || 'Unable to load records.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [sessions, page, userId, status, version]);

  async function revoke(row, all = false) {
    const label = all ? `all other sessions for ${row.user.name} (${row.user.email})` : `this session for ${row.user.name} (${row.user.email})`;
    if (!window.confirm(`Log out ${label}? They will need to log in again. Your current session will remain active.`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await (all ? api.security.logoutUser(row.userId) : api.security.revoke(row.id));
      setMessage(`${response.count} session(s) marked invalid. Session history is preserved.`);
      setVersion(v => v + 1);
    } catch (err) { setError(err.message || 'Unable to log out sessions.'); }
    finally { setBusy(false); }
  }

  const cell = 'px-4 py-3 text-left align-top';
  const button = 'rounded-lg border border-slate-300 dark:border-dark-700 px-3 py-2 text-xs font-semibold disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-dark-800';
  return <>
    <Header title={sessions ? 'Admin Sessions' : 'Admin Activity Log'} subtitle={sessions ? 'View admin session history and remotely sign out other administrators' : 'Add, update and delete activity for products, categories, brands, CMS, invoices and password changes'} />
    <div className="p-4 md:p-6 space-y-4 text-slate-800 dark:text-slate-200">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold space-y-1 min-w-64">User
          <select value={userId} onChange={e => { setUserId(e.target.value); setPage(1); }} className="block w-full rounded-lg border border-slate-300 dark:border-dark-700 bg-white dark:bg-dark-900 p-2.5">
            <option value="">All admin users</option>
            {users.map(user => <option key={user.id} value={user.id}>{user.name} — {user.email}</option>)}
          </select>
        </label>
        {sessions && <label className="text-xs font-semibold space-y-1">Session status
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="block rounded-lg border border-slate-300 dark:border-dark-700 bg-white dark:bg-dark-900 p-2.5">
            <option value="all">All sessions</option><option value="active">Active</option><option value="invalid">Invalid</option><option value="expired">Expired</option>
          </select>
        </label>}
        <button className={button} disabled={loading || busy} onClick={() => setVersion(v => v + 1)}>Refresh</button>
        <span className="text-xs text-slate-500 pb-2">All times in India Standard Time (IST)</span>
      </div>
      {sessions && <p className="text-sm text-slate-500">Logging out marks sessions invalid and keeps their database records. Active means the session has not expired or been revoked. Logged-out browsers return to login on their next request or within 30 seconds while the admin panel is open.</p>}
      {error && <div role="alert" className="rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error} <button onClick={() => setVersion(v => v + 1)} className="underline ml-2">Retry</button></div>}
      {message && <div role="status" className="rounded-lg bg-emerald-50 text-emerald-700 p-3 text-sm">{message}</div>}
      <div className="rounded-xl border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-900 overflow-hidden">
        {loading ? <p role="status" className="p-8 text-center text-sm">Loading…</p> : error ? null : result.data.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">{sessions ? 'No admin sessions match these filters.' : 'No admin activity found for this user.'}</p> : <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-dark-800"><tr>
              <th className={cell}>Admin user</th>
              {sessions ? <><th className={cell}>Device / IP</th><th className={cell}>Signed in / Last active</th><th className={cell}>Expires</th><th className={cell}>Status / Reason</th><th className={cell}>Actions</th></> : <><th className={cell}>Timestamp</th><th className={cell}>Action</th><th className={cell}>Page / Resource</th><th className={cell}>Result</th></>}
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-700">{result.data.map(row => <tr key={row.id}>
              <td className={cell}><div className="font-semibold">{sessions ? row.user.name : row.userName}</div><div className="text-slate-500 mt-1">{sessions ? row.user.email : row.userEmail}</div>{row.isCurrent && <span className="text-emerald-600 font-semibold">Current session</span>}</td>
              {sessions ? <>
                <td className={cell}>{row.deviceType || 'Unknown'}<div className="text-slate-500 mt-1">{row.ipAddress || '—'}</div></td>
                <td className={cell}>{timestamp(row.createdAt)}<div className="text-slate-500 mt-1">Last active: {timestamp(row.lastActiveAt)}</div></td>
                <td className={cell}>{timestamp(row.expiresAt)}</td>
                <td className={cell}><span className={row.status === 'active' ? 'font-semibold text-emerald-600' : 'font-semibold text-slate-500'}>{row.status === 'active' ? 'Active' : row.status === 'invalid' ? 'Invalid' : 'Expired'}</span><div className="text-slate-500 mt-1">{row.revokedReason ? row.revokedReason.toLowerCase().replaceAll('_', ' ') : ''}</div></td>
                <td className={cell}><div className="flex flex-wrap gap-2"><button className={button} disabled={busy || row.isCurrent || row.status !== 'active'} onClick={() => revoke(row)}>Log out session</button><button className={button} disabled={busy} onClick={() => revoke(row, true)}>Log out user’s other sessions</button></div></td>
              </> : <><td className={cell}>{timestamp(row.createdAt)}</td><td className={cell}>{row.description || row.action}</td><td className={`${cell} break-all`}>{row.path}</td><td className={cell}><span className={row.statusCode < 400 ? 'text-emerald-600' : 'text-red-600'}>{row.statusCode < 400 ? 'Success' : 'Failed'} ({row.statusCode})</span></td></>}
            </tr>)}</tbody>
          </table>
        </div>}
        {!loading && !error && <Pagination page={result.page || page} totalPages={result.totalPages} totalItems={result.total} limit={limit} onPageChange={setPage} itemName={sessions ? 'sessions' : 'activities'} />}
      </div>
    </div>
  </>;
}
