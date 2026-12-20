'use client';

import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import {
  Vendor,
  VendorStatus,
  WEDDING_CATEGORIES,
} from '@/types/wedding';
import { formatRupiah, formatWhatsAppUrl } from '@/lib/format';

const VENDOR_BADGE: Record<VendorStatus, string> = {
  Riset: 'bg-slate-100 text-slate-700',
  'Survei/Tanya': 'bg-sky-50 text-sky-700 border border-sky-200',
  Shortlist: 'bg-amber-50 text-amber-700 border border-amber-200',
  'Terpilih/Deal': 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)] border border-[#C8D6CA]',
  Ditolak: 'bg-rose-50 text-rose-700',
};

const EMPTY_VENDOR: Omit<Vendor, 'id'> = {
  name: '',
  category: 'Catering',
  contact_number: '',
  social_link: '',
  selected_package: '',
  price_quote: 0,
  status: 'Riset',
  notes: '',
};

export default function VendorsPage() {
  const { vendors, addVendor, updateVendor, deleteVendor } = useWedding();
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Vendor, 'id'>>(EMPTY_VENDOR);

  const filtered = useMemo(() => {
    return vendors.filter((v) => {
      if (filterCategory !== 'Semua' && v.category !== filterCategory)
        return false;
      if (filterStatus !== 'Semua' && v.status !== filterStatus) return false;
      if (
        search.trim() &&
        !v.name.toLowerCase().includes(search.toLowerCase()) &&
        !(v.selected_package || '')
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [vendors, filterCategory, filterStatus, search]);

  const dealCount = vendors.filter((v) => v.status === 'Terpilih/Deal').length;

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_VENDOR);
    setModalOpen(true);
  };

  const openEdit = (v: Vendor) => {
    setEditingId(v.id);
    setForm({
      name: v.name,
      category: v.category,
      contact_number: v.contact_number,
      social_link: v.social_link,
      selected_package: v.selected_package || '',
      price_quote: v.price_quote,
      status: v.status,
      notes: v.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateVendor(editingId, form);
    } else {
      addVendor(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2C2E2C]">
            Manajemen & Perbandingan Vendor
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            {dealCount} vendor terpilih/deal dari {vendors.length} kandidat
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-sm font-medium text-white shadow-2xs hover:bg-[var(--accent-sage-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Vendor
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
          <input
            type="text"
            placeholder="Cari nama vendor atau paket..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
          />
        </div>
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
          <option value="Semua">Semua Status</option>
          <option value="Riset">Riset</option>
          <option value="Survei/Tanya">Survei/Tanya</option>
          <option value="Shortlist">Shortlist</option>
          <option value="Terpilih/Deal">Terpilih/Deal</option>
          <option value="Ditolak">Ditolak</option>
        </select>
      </div>

      {/* Vendor Card Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-10 text-center text-sm text-[#666B66]">
          Tidak ada vendor yang sesuai filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((vendor) => (
            <div
              key={vendor.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm ${
                vendor.status === 'Terpilih/Deal'
                  ? 'border-[var(--accent-sage)]/50 ring-1 ring-[var(--accent-sage)]/15'
                  : 'border-[var(--border-warm)]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] font-medium text-[#666B66]">
                    {vendor.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      VENDOR_BADGE[vendor.status]
                    }`}
                  >
                    {vendor.status}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#2C2E2C]">
                  {vendor.name}
                </h3>

                {vendor.selected_package && (
                  <p className="mt-1 text-xs font-medium text-[var(--accent-sage)]">
                    Paket: {vendor.selected_package}
                  </p>
                )}

                <p className="mt-2 text-lg font-bold text-[#2C2E2C]">
                  {formatRupiah(vendor.price_quote)}
                </p>

                {vendor.notes && (
                  <p className="mt-2.5 rounded-xl bg-[var(--bg-ivory)] p-3 text-xs leading-relaxed text-[#666B66]">
                    {vendor.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFEAE2] pt-3.5">
                <div className="flex items-center gap-2">
                  {vendor.contact_number && (
                    <a
                      href={formatWhatsAppUrl(
                        vendor.contact_number,
                        `Halo ${vendor.name}, kami ingin menanyakan ketersediaan paket pernikahan.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage-light)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-sage)] hover:bg-[#dce6de]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  )}
                  {vendor.social_link && (
                    <a
                      href={vendor.social_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] px-2.5 py-1.5 text-xs font-medium text-[#666B66] hover:bg-[var(--bg-ivory)]"
                    >
                      Portofolio
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(vendor)}
                    className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                    title="Edit vendor"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteVendor(vendor.id)}
                    className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                    title="Hapus vendor"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#2C2E2C]">
                {editingId ? 'Edit Vendor' : 'Tambah Kandidat Vendor'}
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
                    Nama Vendor
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="081234567890"
                    value={form.contact_number}
                    onChange={(e) =>
                      setForm({ ...form, contact_number: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Link Instagram / Portofolio
                  </label>
                  <input
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={form.social_link}
                    onChange={(e) =>
                      setForm({ ...form, social_link: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Paket yang Dipilih
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Paket Buffet 500 Pax + 4 Gubukan"
                  value={form.selected_package || ''}
                  onChange={(e) =>
                    setForm({ ...form, selected_package: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Harga Penawaran (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={form.price_quote === 0 ? '' : form.price_quote}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        price_quote:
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
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as VendorStatus,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Riset">Riset</option>
                    <option value="Survei/Tanya">Survei/Tanya</option>
                    <option value="Shortlist">Shortlist</option>
                    <option value="Terpilih/Deal">Terpilih/Deal</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Catatan / Review Pribadi
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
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
                  {editingId ? 'Simpan Perubahan' : 'Tambah Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
