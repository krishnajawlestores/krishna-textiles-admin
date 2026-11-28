'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Pagination from '@/components/Pagination';
import { useModal } from '@/app/ModalContext';
import { api } from '@/lib/api';

const tabs = [['products', 'Products'], ['categories', 'Categories'], ['brands', 'Brands'], ['orders', 'Orders'], ['stocks', 'Stocks'], ['cms', 'CMS']];
const control = 'rounded-xl border border-slate-300 dark:border-dark-600 bg-white dark:bg-dark-900 px-3 py-2 text-sm disabled:opacity-50';
const button = `${control} font-semibold hover:border-brand-500 disabled:cursor-not-allowed`;

function RecordImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="w-16 h-16 shrink-0 rounded-lg border border-slate-200 dark:border-dark-700 bg-slate-50 dark:bg-dark-800 overflow-hidden flex items-center justify-center">
      {src && !failed ? <img src={src} alt={name} loading="lazy" className="w-full h-full object-contain" onError={() => setFailed(true)} />
        : <span className="text-[10px] text-slate-400 text-center px-1 font-normal">No image</span>}
    </div>
  );
}

export default function InactivePage() {
  const { confirm } = useModal();
  const [tab, setTab] = useState('products');
  const [search, setSearch] = useState('');
  const [cmsType, setCmsType] = useState('all');
  const [stock, setStock] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [result, setResult] = useState({ data: [], total: 0, totalPages: 1, page: 1 });
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [refresh, setRefresh] = useState(0);
  const requestVersion = useRef(0);

  useEffect(() => {
    const version = ++requestVersion.current;
    setLoading(true);
    setSelected([]);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const data = await api.inactive.list(tab, { search, cmsType, stock, page, limit });
        if (version === requestVersion.current) setResult(data);
      } catch (err) {
        if (version === requestVersion.current) { setError(err.message); setResult({ data: [], total: 0, totalPages: 1, page: 1 }); }
      } finally {
        if (version === requestVersion.current) setLoading(false);
      }
    }, 250);
    return () => { clearTimeout(timer); requestVersion.current++; };
  }, [tab, search, cmsType, stock, page, limit, refresh]);

  function changeFilter(setter, value) {
    requestVersion.current++;
    setLoading(true);
    setter(value);
    setPage(1);
    setSelected([]);
    setMessage('');
  }

  async function activate(ids, all = false) {
    setBusy(true);
    try {
      const count = all ? result.total : ids.length;
      const accepted = await confirm({ title: 'Activate inactive data', type: 'warning', confirmText: 'Activate',
        message: `Activate ${count} ${tab} record(s)${all ? ' matching the current filters across all pages' : ''}?${tab === 'cms' ? ' CMS pages will be published and content may become visible on the storefront.' : ''}` });
      if (!accepted) return;
      setError(''); setMessage('');
      const response = await api.inactive.activate(tab, { search, cmsType, stock, ...(all ? { all: true } : { ids }) });
      setMessage(`${response.count} record(s) activated.`);
      setSelected([]);
      setLoading(true);
      setRefresh(value => value + 1);
    } catch (err) {
      setError(err.message || 'Activation failed. Please try again.');
    } finally { setBusy(false); }
  }

  const hasStock = tab === 'products' || tab === 'stocks';
  const disabled = busy || loading;
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-slate-100 pb-12">
      <Header title="Inactive data" subtitle="Find inactive records and restore them individually or in bulk" />
      <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
        <Link href="/settings" className="text-brand-600 dark:text-brand-400 font-semibold">Back to Settings</Link>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Record type">
          {tabs.map(([key, label]) => <button key={key} id={`tab-${key}`} role="tab" aria-selected={tab === key} aria-controls="inactive-panel" disabled={busy}
            onClick={() => { changeFilter(setTab, key); setSearch(''); setCmsType('all'); setStock('all'); }}
            className={`${button} ${tab === key ? '!bg-brand-600 !text-white !border-brand-600' : ''}`}>{label}</button>)}
        </div>
        <section id="inactive-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="bg-white dark:bg-dark-900 rounded-2xl border border-slate-200 dark:border-dark-700 overflow-hidden">
          <div className="p-5 space-y-4">
            <h2 className="text-lg font-bold">Inactive {tabs.find(([key]) => key === tab)[1]}</h2>
            {hasStock && <p className="text-sm text-slate-500 dark:text-slate-400">Stocks are linked to products. Activation restores the product without changing its stock quantity. Activate its category and brand first if they are inactive.</p>}
            {tab === 'orders' && <p className="text-sm text-slate-500 dark:text-slate-400">Inactive orders are archived records. Activation preserves fulfilment, payment status, and stock quantities. Cancelled orders are not automatically considered inactive.</p>}
            {tab === 'cms' && <p className="text-sm text-slate-500 dark:text-slate-400">Includes inactive banners and announcements, and unpublished pages.</p>}
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex-1 min-w-[200px] text-sm font-medium">Search
                <input className={`${control} block w-full mt-1`} type="search" value={search} disabled={busy} placeholder={tab === 'orders' ? 'Order number, customer, phone' : 'Name, title, SKU or slug'} onChange={e => changeFilter(setSearch, e.target.value)} />
              </label>
              {hasStock && <label className="text-sm font-medium">Stock quantity<select className={`${control} block mt-1`} disabled={busy} value={stock} onChange={e => changeFilter(setStock, e.target.value)}><option value="all">All quantities</option><option value="in">In stock</option><option value="out">Out of stock</option></select></label>}
              {tab === 'cms' && <label className="text-sm font-medium">Content type<select className={`${control} block mt-1`} disabled={busy} value={cmsType} onChange={e => changeFilter(setCmsType, e.target.value)}><option value="all">All content</option><option value="banner">Banners</option><option value="page">Pages</option><option value="announcement">Announcements</option></select></label>}
              <label className="text-sm font-medium">Per page<select className={`${control} block mt-1`} disabled={busy} value={limit} onChange={e => changeFilter(setLimit, Number(e.target.value))}>{[10, 25, 50, 100].map(n => <option key={n}>{n}</option>)}</select></label>
              <button className={button} disabled={disabled} onClick={() => { setLoading(true); setRefresh(n => n + 1); }}>Refresh</button>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <button className={button} disabled={disabled || !selected.length} onClick={() => activate(selected)}>Activate selected ({selected.length})</button>
              <button className={`${button} !bg-brand-600 !text-white`} disabled={disabled || !result.total} onClick={() => activate([], true)}>Activate all matching ({loading ? '…' : result.total})</button>
              <span className="text-sm text-slate-500">All matching includes every page in this tab.</span>
            </div>
            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {message && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{message}</p>}
          </div>
          <div className="overflow-x-auto" aria-busy={loading || busy}>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-dark-800"><tr>
                <th className="p-4"><input type="checkbox" aria-label="Select all records on this page" disabled={disabled || !result.data.length} checked={!!result.data.length && selected.length === result.data.length} onChange={e => setSelected(e.target.checked ? result.data.map(row => row.id) : [])} /></th>
                <th className="p-4">Name / Order</th><th className="p-4">Details</th><th className="p-4">{hasStock ? 'Stock' : tab === 'cms' ? 'Type' : 'Status'}</th><th className="p-4">Updated</th><th className="p-4">Action</th>
              </tr></thead>
              <tbody>
                {loading ? <tr><td colSpan={6} className="p-10 text-center">Loading inactive records…</td></tr> : !result.data.length ? <tr><td colSpan={6} className="p-10 text-center text-slate-500">{error ? 'Unable to load records. Use Refresh to retry.' : 'No inactive records match your filters.'}</td></tr> : result.data.map(row => <tr key={row.id} className="border-t border-slate-100 dark:border-dark-700">
                  <td className="p-4"><input type="checkbox" aria-label={`Select ${row.name}`} disabled={busy} checked={selected.includes(row.id)} onChange={e => setSelected(values => e.target.checked ? [...values, row.id] : values.filter(id => id !== row.id))} /></td>
                  <td className="p-4 font-semibold max-w-xs break-words"><div className="flex items-center gap-3">{(hasStock || tab === 'categories' || tab === 'brands' || row.kind === 'banner') && <RecordImage key={row.image || row.id} src={row.image} name={row.name} />}<span>{row.name}</span></div></td><td className="p-4 max-w-xs break-words">{row.detail || '—'}{hasStock && <div className="text-slate-500 mt-1">{row.category} · {row.brand}</div>}</td>
                  <td className="p-4">{hasStock ? row.stock : row.kind || row.status || 'Inactive'}</td>
                  <td className="p-4 whitespace-nowrap">{row.updatedAt ? new Date(row.updatedAt).toLocaleDateString('en-IN') : '—'}</td>
                  <td className="p-4"><button className={button} disabled={disabled} onClick={() => activate([row.id])}>Activate</button></td>
                </tr>)}
              </tbody>
            </table>
          </div>
          {!loading && <Pagination page={result.page} totalPages={result.totalPages} totalItems={result.total} limit={limit} onPageChange={value => { if (!busy) { setLoading(true); setPage(value); } }} itemName="inactive records" />}
        </section>
      </div>
    </div>
  );
}
