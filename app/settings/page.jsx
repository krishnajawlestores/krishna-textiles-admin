'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import ChangePasswordForm from '@/components/ChangePasswordForm';
import { api } from '@/lib/api';
import { 
  Building2, 
  Receipt, 
  ShoppingBag, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Percent, 
  Coins, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  FileText,
  Calculator,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export default function StoreSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [formData, setFormData] = useState({
    companyName: 'Krishna Jawli Stores Pvt Ltd',
    companyTagline: 'Leading Textile Manufacturers & Hosiery Wholesalers',
    companyAddress: '88/4, Tiruppur Main Textile Complex',
    companyCity: 'Tiruppur',
    companyState: 'Tamil Nadu - 641604',
    companyPincode: '641604',
    companyPhone: '+91 421 249 8899',
    companyEmail: 'billing@krishnatextiles.com',
    companyGstin: '33AAACK9911D1ZX',
    companyPan: 'AAACK9911D',
    companyWebsite: 'www.krishnatextiles.com',
    gstRate: 5.0,
    defaultDiscountRate: 5.0,
    minOrderValue: 2999.0,
    freeShippingThreshold: 999.0,
  });

  const [previewSubtotal, setPreviewSubtotal] = useState(5000);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await api.settings.get();
      if (data) {
        setFormData({
          companyName: data.companyName || 'Krishna Jawli Stores Pvt Ltd',
          companyTagline: data.companyTagline || 'Leading Textile Manufacturers & Hosiery Wholesalers',
          companyAddress: data.companyAddress || '88/4, Tiruppur Main Textile Complex',
          companyCity: data.companyCity || 'Tiruppur',
          companyState: data.companyState || 'Tamil Nadu - 641604',
          companyPincode: data.companyPincode || '641604',
          companyPhone: data.companyPhone || '+91 421 249 8899',
          companyEmail: data.companyEmail || 'billing@krishnatextiles.com',
          companyGstin: data.companyGstin || '33AAACK9911D1ZX',
          companyPan: data.companyPan || 'AAACK9911D',
          companyWebsite: data.companyWebsite || 'www.krishnatextiles.com',
          gstRate: data.gstRate !== undefined ? Number(data.gstRate) : 5.0,
          defaultDiscountRate: data.defaultDiscountRate !== undefined ? Number(data.defaultDiscountRate) : 5.0,
          minOrderValue: data.minOrderValue !== undefined ? Number(data.minOrderValue) : 2999.0,
          freeShippingThreshold: data.freeShippingThreshold !== undefined ? Number(data.freeShippingThreshold) : 999.0,
        });
      }
    } catch (err) {
      console.error('Failed to load store settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await api.settings.update({
        ...formData,
        gstRate: Number(formData.gstRate),
        defaultDiscountRate: Number(formData.defaultDiscountRate),
        minOrderValue: Number(formData.minOrderValue),
        freeShippingThreshold: Number(formData.freeShippingThreshold),
      });

      setMessage({
        type: 'success',
        text: 'Store and invoice settings successfully updated! All future invoices, cart thresholds, and tax calculations will use these updated values.',
      });
      setTimeout(() => setMessage(null), 5000);
    } catch (err) {
      console.error('Failed to update settings:', err);
      setMessage({
        type: 'error',
        text: err.message || 'Failed to save store settings. Please verify inputs.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Preview calculations
  const previewDiscount = Math.round((previewSubtotal * (Number(formData.defaultDiscountRate) || 0)) / 100);
  const previewTaxable = Math.max(0, previewSubtotal - previewDiscount);
  const previewGst = Math.round((previewTaxable * (Number(formData.gstRate) || 0)) / 100);
  const previewCgst = (previewGst / 2).toFixed(2);
  const previewSgst = (previewGst / 2).toFixed(2);
  const previewTotal = previewTaxable + previewGst;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-slate-100 transition-colors pb-16">
      <Header
        title="Store & Invoice Settings"
        subtitle="Manage company invoice address, GST tax rate, default invoice discount, and minimum order values without code changes"
      />

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <Link href="/settings/inactive" className="block p-6 rounded-2xl border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-900 hover:border-brand-500 transition-colors">
          <h2 className="text-lg font-bold">Inactive data</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review and activate products, categories, brands, orders, stocks, and CMS content.</p>
        </Link>
        {/* Status Alerts */}
        {message && (
          <div
            className={`p-4 rounded-2xl flex items-center space-x-3 text-sm font-medium border animate-in fade-in duration-200 ${
              message.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <ChangePasswordForm />

        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 space-y-3">
            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-medium">Loading store configuration…</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-8">
            {/* Top Quick Actions Bar */}
            <div className="flex items-center justify-between bg-white dark:bg-dark-900 p-5 rounded-3xl border border-slate-200 dark:border-dark-700 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">Admin Controlled Invoicing & Checkout Engine</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Settings are saved in the central database and immediately active across all devices.</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={loadSettings}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-dark-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-800 flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reload</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-lg shadow-brand-500/20 flex items-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving Changes…' : 'Save All Settings'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left 2 Cols: Form Fields */}
              <div className="lg:col-span-2 space-y-8">
                {/* 1. COMPANY & INVOICE ADDRESS */}
                <div className="bg-white dark:bg-dark-900 p-6 rounded-3xl border border-slate-200 dark:border-dark-700 shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-dark-800">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Company & Official Invoice Address</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Updates here automatically reflect on every future printable invoice and tax bill.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Company / Business Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Tagline / Business Description
                      </label>
                      <input
                        type="text"
                        value={formData.companyTagline}
                        onChange={(e) => setFormData({ ...formData, companyTagline: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>Address Line (Building / Street / Industrial Area) *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyAddress}
                        onChange={(e) => setFormData({ ...formData, companyAddress: e.target.value })}
                        placeholder="e.g. 88/4, Tiruppur Main Textile Complex"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyCity}
                        onChange={(e) => setFormData({ ...formData, companyCity: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        State & Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyState}
                        onChange={(e) => setFormData({ ...formData, companyState: e.target.value })}
                        placeholder="e.g. Tamil Nadu - 641604"
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>GSTIN Number *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyGstin}
                        onChange={(e) => setFormData({ ...formData, companyGstin: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Company PAN *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.companyPan}
                        onChange={(e) => setFormData({ ...formData, companyPan: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>Helpline / Phone</span>
                      </label>
                      <input
                        type="text"
                        value={formData.companyPhone}
                        onChange={(e) => setFormData({ ...formData, companyPhone: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center space-x-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>Billing & Invoice Email</span>
                      </label>
                      <input
                        type="email"
                        value={formData.companyEmail}
                        onChange={(e) => setFormData({ ...formData, companyEmail: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. GST & DEFAULT DISCOUNT CONFIGURATION */}
                <div className="bg-white dark:bg-dark-900 p-6 rounded-3xl border border-slate-200 dark:border-dark-700 shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-dark-800">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Percent className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">GST Tax & Invoice Discount Configuration</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Set standard tax rates and default promotional discounts applied on every invoice.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-800 border border-slate-200/80 dark:border-dark-700/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          GST Tax Rate (%)
                        </label>
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                          CGST {(Number(formData.gstRate) / 2).toFixed(1)}% + SGST {(Number(formData.gstRate) / 2).toFixed(1)}%
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          required
                          value={formData.gstRate}
                          onChange={(e) => setFormData({ ...formData, gstRate: e.target.value })}
                          className="w-full px-4 py-2.5 pr-10 bg-white dark:bg-dark-900 border border-slate-300 dark:border-dark-600 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                        <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">%</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Default GST percentage applied to textile orders. Can be adjusted anytime by the administrator.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-800 border border-slate-200/80 dark:border-dark-700/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          Default Invoice Discount (%)
                        </label>
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
                          Auto 5% Default
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          required
                          value={formData.defaultDiscountRate}
                          onChange={(e) => setFormData({ ...formData, defaultDiscountRate: e.target.value })}
                          className="w-full px-4 py-2.5 pr-10 bg-white dark:bg-dark-900 border border-slate-300 dark:border-dark-600 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                        <span className="absolute right-3.5 top-2.5 text-xs font-bold text-slate-400">%</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Standard discount rate automatically deducted on every invoice before GST is computed.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. MINIMUM ORDER VALUE & CHECKOUT THRESHOLD */}
                <div className="bg-white dark:bg-dark-900 p-6 rounded-3xl border border-slate-200 dark:border-dark-700 shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-dark-800">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Minimum Order Value (MOV) Rule</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Restricts checkout if a customer's cart value is below this defined minimum.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-2">
                      <label className="text-xs font-bold text-rose-950 dark:text-rose-200 block">
                        Minimum Order Value (₹) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          required
                          value={formData.minOrderValue}
                          onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })}
                          className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-dark-900 border border-rose-300 dark:border-rose-800 rounded-xl text-sm font-extrabold text-rose-600 dark:text-rose-400 focus:ring-2 focus:ring-rose-500 outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        Currently set to <strong>₹2,999</strong>. If the cart total is below this amount, customers will be blocked from proceeding to checkout with an alert.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-800 border border-slate-200/80 dark:border-dark-700/80 space-y-2">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        Free Shipping Threshold (₹)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">₹</span>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          required
                          value={formData.freeShippingThreshold}
                          onChange={(e) => setFormData({ ...formData, freeShippingThreshold: e.target.value })}
                          className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-dark-900 border border-slate-300 dark:border-dark-600 rounded-xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        Orders equal to or above this amount receive free standard pan-India delivery.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Invoice Simulation Card */}
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-indigo-900 via-[#0c2340] to-indigo-950 text-white p-6 rounded-3xl shadow-xl space-y-6">
                  <div className="flex items-center space-x-2 text-indigo-300">
                    <Calculator className="w-5 h-5 text-brand-400" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-brand-400">Live Invoice Simulation</h4>
                  </div>
                  <p className="text-xs text-indigo-200/80 leading-relaxed">
                    Test how items subtotal, default discount ({formData.defaultDiscountRate}%), and GST ({formData.gstRate}%) are calculated and formatted on customer invoices.
                  </p>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-indigo-200 uppercase tracking-wider block">
                      Sample Cart Subtotal (₹)
                    </label>
                    <input
                      type="number"
                      step="100"
                      value={previewSubtotal}
                      onChange={(e) => setPreviewSubtotal(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-brand-400"
                    />
                  </div>

                  {/* MOV Check indicator */}
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                      previewSubtotal >= Number(formData.minOrderValue)
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                        : 'bg-rose-500/25 text-rose-200 border border-rose-500/40'
                    }`}
                  >
                    {previewSubtotal >= Number(formData.minOrderValue) ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                    )}
                    <span>
                      {previewSubtotal >= Number(formData.minOrderValue)
                        ? `Eligible for Checkout (≥ ₹${Number(formData.minOrderValue).toLocaleString('en-IN')})`
                        : `Blocked: Below Min Order Value of ₹${Number(formData.minOrderValue).toLocaleString('en-IN')}`}
                    </span>
                  </div>

                  {/* Simulated Bill Breakup */}
                  <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2.5 text-xs font-mono">
                    <div className="flex justify-between text-indigo-200">
                      <span>Items Gross Subtotal:</span>
                      <span>₹{previewSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>Default Discount ({formData.defaultDiscountRate}%):</span>
                      <span>-₹{previewDiscount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-indigo-100 font-bold border-t border-white/10 pt-1.5">
                      <span>Taxable Value:</span>
                      <span>₹{previewTaxable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-indigo-300 text-[11px]">
                      <span>CGST ({(Number(formData.gstRate) / 2).toFixed(1)}%):</span>
                      <span>₹{previewCgst}</span>
                    </div>
                    <div className="flex justify-between text-indigo-300 text-[11px]">
                      <span>SGST ({(Number(formData.gstRate) / 2).toFixed(1)}%):</span>
                      <span>₹{previewSgst}</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-amber-300 border-t border-dashed border-white/20 pt-2">
                      <span>Grand Total Due:</span>
                      <span>₹{previewTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Printable Invoice Header Preview */}
                  <div className="p-4 rounded-2xl bg-white text-slate-900 text-[11px] space-y-1 shadow-md">
                    <div className="font-extrabold text-xs text-indigo-900">{formData.companyName}</div>
                    <div className="text-slate-500 text-[10px]">{formData.companyTagline}</div>
                    <div className="text-slate-600">{formData.companyAddress}, {formData.companyCity}, {formData.companyState}</div>
                    <div className="text-slate-700 font-mono text-[10px] pt-1">GSTIN: <strong>{formData.companyGstin}</strong></div>
                  </div>
                </div>

                {/* Save button sticky on desktop */}
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-5 h-5" />
                  <span>{saving ? 'Updating Store Settings…' : 'Save All Settings'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

