'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import {
  BudgetItem,
  PaymentStatus,
  WEDDING_CATEGORIES,
} from '@/types/wedding';
import { formatRupiah, formatTanggal } from '@/lib/format';

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  'Belum Bayar': 'bg-slate-100 text-slate-700',
  DP: 'bg-amber-50 text-amber-700 border border-amber-200',
  Cicilan: 'bg-sky-50 text-sky-700 border border-sky-200',
  Lunas: 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)] border border-[#C8D6CA]',
};

const EMPTY_BUDGET: Omit<BudgetItem, 'id'> = {
  category: 'Venue',
  item_name: '',
  estimated_cost: 0,
  actual_cost: 0,
  paid_amount: 0,
  due_date: '',
  payment_status: 'Belum Bayar',
  vendor_id: null,
  proof_url: '',
  notes: '',
};

export default function BudgetPage() {
  const {
    budgetItems,
    vendors,
    settings,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
  } = useWedding();

  const [filterCategory, setFilterCategory] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<BudgetItem, 'id'>>(EMPTY_BUDGET);

  const summary = useMemo(() => {
    const totalEstimated = budgetItems.reduce(
      (sum, i) => sum + i.estimated_cost,
      0
    );
    const totalActual = budgetItems.reduce((sum, i) => sum + i.actual_cost, 0);
    const totalPaid = budgetItems.reduce((sum, i) => sum + i.paid_amount, 0);
    const totalRemaining = Math.max(0, totalActual - totalPaid);
    const overBudgetCount = budgetItems.filter(
      (i) => i.actual_cost > i.estimated_cost
    ).length;

    return {
      totalEstimated,
      totalActual,
      totalPaid,
      totalRemaining,
      overBudgetCount,
    };
  }, [budgetItems]);

  const filteredItems = useMemo(() => {
    return budgetItems.filter((item) => {
      if (filterCategory !== 'Semua' && item.category !== filterCategory)
        return false;
      if (filterStatus !== 'Semua' && item.payment_status !== filterStatus)
        return false;
      return true;
    });
  }, [budgetItems, filterCategory, filterStatus]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_BUDGET);
    setModalOpen(true);
  };

  const openEditModal = (item: BudgetItem) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      item_name: item.item_name,
      estimated_cost: item.estimated_cost,
      actual_cost: item.actual_cost,
      paid_amount: item.paid_amount,
      due_date: item.due_date,
      payment_status: item.payment_status,
      vendor_id: item.vendor_id || null,
      proof_url: item.proof_url || '',
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.item_name.trim()) return;
    if (editingId) {
      updateBudgetItem(editingId, form);
    } else {
      addBudgetItem(form);
    }
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const headers = [
      'Kategori',
      'Nama Item',
      'Estimasi Biaya',
      'Harga Deal (Aktual)',
      'Sudah Dibayar',
      'Sisa Tagihan',
      'Jatuh Tempo',
      'Status Pembayaran',
      'Over Budget',
      'Catatan',
    ];
    const rows = budgetItems.map((item) => {
      const sisa = Math.max(0, item.actual_cost - item.paid_amount);
      const over = item.actual_cost > item.estimated_cost ? 'Ya' : 'Tidak';
      return [
        item.category,
        item.item_name,
        item.estimated_cost,
        item.actual_cost,
        item.paid_amount,
        sisa,
        item.due_date || '-',
        item.payment_status,
        over,
        item.notes || '',
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `anggaran-pernikahan-${settings.groom_name.split(' ')[0]}-${settings.bride_name.split(' ')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2C2E2C]">
            Anggaran & Pengeluaran
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            Target dana keseluruhan: {formatRupiah(settings.total_budget_target)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2.5 text-sm font-medium text-[#2C2E2C] shadow-2xs hover:bg-[var(--bg-muted)]"
          >
            <Download className="h-4 w-4 text-[var(--accent-sage)]" />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-sm font-medium text-white shadow-2xs hover:bg-[var(--accent-sage-hover)]"
          >
            <Plus className="h-4 w-4" />
            Tambah Item Biaya
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <p className="text-xs text-[#666B66]">Total Estimasi Awal</p>
          <p className="mt-1 text-xl font-bold text-[#2C2E2C]">
            {formatRupiah(summary.totalEstimated)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <p className="text-xs text-[#666B66]">Total Harga Deal (Aktual)</p>
          <p className="mt-1 text-xl font-bold text-[#2C2E2C]">
            {formatRupiah(summary.totalActual)}
          </p>
          {summary.overBudgetCount > 0 && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-rose-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              {summary.overBudgetCount} item melebihi estimasi
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <p className="text-xs text-[#666B66]">Sudah Dibayar (DP/Termin)</p>
          <p className="mt-1 text-xl font-bold text-[var(--accent-sage)]">
            {formatRupiah(summary.totalPaid)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <p className="text-xs text-[#666B66]">Sisa Tagihan</p>
          <p className="mt-1 text-xl font-bold text-[var(--accent-rose)]">
            {formatRupiah(summary.totalRemaining)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Kategori</option>
          {WEDDING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Status Pembayaran</option>
          <option value="Belum Bayar">Belum Bayar</option>
          <option value="DP">DP</option>
          <option value="Cicilan">Cicilan</option>
          <option value="Lunas">Lunas</option>
        </select>
      </div>

      {/* Budget Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-[#EFEAE2] bg-[var(--bg-ivory)] text-xs font-semibold text-[#666B66]">
              <tr>
                <th className="px-4 py-3.5">Kategori & Item</th>
                <th className="px-4 py-3.5 text-right">Estimasi</th>
                <th className="px-4 py-3.5 text-right">Harga Deal</th>
                <th className="px-4 py-3.5 text-right">Sudah Dibayar</th>
                <th className="px-4 py-3.5 text-right">Sisa Tagihan</th>
                <th className="px-4 py-3.5">Jatuh Tempo</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-sm text-[#666B66]"
                  >
                    Belum ada item anggaran yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const sisa = Math.max(0, item.actual_cost - item.paid_amount);
                  const isOverBudget = item.actual_cost > item.estimated_cost;
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors hover:bg-[var(--bg-ivory)]/70 ${
                        isOverBudget ? 'bg-rose-50/30' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[#666B66]">
                            {item.category}
                          </span>
                          {isOverBudget && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                              <AlertTriangle className="h-3 w-3" />
                              Over Budget
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-medium text-[#2C2E2C]">
                          {item.item_name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#666B66]">
                          {item.notes && <span>{item.notes}</span>}
                          {item.proof_url && (
                            <a
                              href={item.proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[var(--accent-sage)] hover:underline"
                            >
                              Bukti Transfer
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#666B66]">
                        {formatRupiah(item.estimated_cost)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-semibold ${
                          isOverBudget ? 'text-rose-600' : 'text-[#2C2E2C]'
                        }`}
                      >
                        {formatRupiah(item.actual_cost)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[var(--accent-sage)]">
                        {formatRupiah(item.paid_amount)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#2C2E2C]">
                        {formatRupiah(sisa)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#666B66]">
                        {formatTanggal(item.due_date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            PAYMENT_BADGE[item.payment_status]
                          }`}
                        >
                          {item.payment_status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                            title="Edit item"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBudgetItem(item.id)}
                            className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                            title="Hapus item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#2C2E2C]">
                {editingId ? 'Edit Item Anggaran' : 'Tambah Item Anggaran'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    {WEDDING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Vendor Terkait (Opsional)
                  </label>
                  <select
                    value={form.vendor_id || ''}
                    onChange={(e) =>
                      setForm({ ...form, vendor_id: e.target.value || null })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="">-- Tidak ada --</option>
                    {vendors.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Nama Item / Pos Pengeluaran
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Buffet 500 Pax + 4 Gubukan"
                  value={form.item_name}
                  onChange={(e) =>
                    setForm({ ...form, item_name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Estimasi Awal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={form.estimated_cost === 0 ? '' : form.estimated_cost}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estimated_cost:
                          e.target.value === ''
                            ? 0
                            : Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Harga Deal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={form.actual_cost === 0 ? '' : form.actual_cost}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        actual_cost:
                          e.target.value === ''
                            ? 0
                            : Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Sudah Dibayar (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={form.paid_amount === 0 ? '' : form.paid_amount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paid_amount:
                          e.target.value === ''
                            ? 0
                            : Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Status Pembayaran
                  </label>
                  <select
                    value={form.payment_status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        payment_status: e.target.value as PaymentStatus,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Belum Bayar">Belum Bayar</option>
                    <option value="DP">DP</option>
                    <option value="Cicilan">Cicilan</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Jatuh Tempo Berikutnya
                  </label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) =>
                      setForm({ ...form, due_date: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Link Bukti Transfer (Opsional)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={form.proof_url || ''}
                  onChange={(e) =>
                    setForm({ ...form, proof_url: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Catatan Termin / Keterangan
                </label>
                <textarea
                  rows={2}
                  value={form.notes || ''}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-warm)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-[#666B66] hover:bg-[var(--bg-muted)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)]"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambah Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
