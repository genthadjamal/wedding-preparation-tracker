'use client';

import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import {
  Guest,
  GuestGroup,
  InvitationType,
  RsvpStatus,
} from '@/types/wedding';

const RSVP_BADGE: Record<RsvpStatus, string> = {
  Menunggu: 'bg-slate-100 text-slate-700',
  Hadir: 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)] border border-[#C8D6CA]',
  'Tidak Hadir': 'bg-rose-50 text-rose-700',
  Ragu: 'bg-amber-50 text-amber-700 border border-amber-200',
};

const GUEST_GROUPS: GuestGroup[] = [
  'Keluarga Pria',
  'Keluarga Wanita',
  'Kantor',
  'Teman Kuliah',
  'VIP',
];

const EMPTY_GUEST: Omit<Guest, 'id'> = {
  name: '',
  group: 'Teman Kuliah',
  pax: 2,
  invitation_type: 'Digital',
  rsvp_status: 'Menunggu',
  souvenir_received: false,
  notes: '',
};

export default function GuestsPage() {
  const { guests, addGuest, updateGuest, deleteGuest } = useWedding();
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('Semua');
  const [filterRsvp, setFilterRsvp] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Guest, 'id'>>(EMPTY_GUEST);

  const stats = useMemo(() => {
    const totalPax = guests.reduce((s, g) => s + g.pax, 0);
    const hadirPax = guests
      .filter((g) => g.rsvp_status === 'Hadir')
      .reduce((s, g) => s + g.pax, 0);
    const menungguPax = guests
      .filter((g) => g.rsvp_status === 'Menunggu' || g.rsvp_status === 'Ragu')
      .reduce((s, g) => s + g.pax, 0);
    return {
      totalInvites: guests.length,
      totalPax,
      hadirPax,
      menungguPax,
    };
  }, [guests]);

  const filtered = useMemo(() => {
    return guests.filter((g) => {
      if (filterGroup !== 'Semua' && g.group !== filterGroup) return false;
      if (filterRsvp !== 'Semua' && g.rsvp_status !== filterRsvp) return false;
      if (
        search.trim() &&
        !g.name.toLowerCase().includes(search.toLowerCase()) &&
        !g.notes.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [guests, filterGroup, filterRsvp, search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_GUEST);
    setModalOpen(true);
  };

  const openEdit = (g: Guest) => {
    setEditingId(g.id);
    setForm({
      name: g.name,
      group: g.group,
      pax: g.pax,
      invitation_type: g.invitation_type,
      rsvp_status: g.rsvp_status,
      souvenir_received: Boolean(g.souvenir_received),
      notes: g.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateGuest(editingId, form);
    } else {
      addGuest(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2C2E2C]">
            Daftar Tamu & RSVP
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            Pantau konfirmasi kehadiran dan estimasi porsi catering
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-sm font-medium text-white shadow-2xs hover:bg-[var(--accent-sage-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Tamu
        </button>
      </div>

      {/* Summary Pax Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#666B66]">Total Diundang</span>
            <Users className="h-4 w-4 text-[var(--accent-sage)]" />
          </div>
          <p className="mt-1 text-xl font-bold text-[#2C2E2C]">
            {stats.totalPax} Pax{' '}
            <span className="text-xs font-normal text-[#666B66]">
              ({stats.totalInvites} undangan)
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <span className="text-xs text-[#666B66]">Konfirmasi Hadir (RSVP)</span>
          <p className="mt-1 text-xl font-bold text-[var(--accent-sage)]">
            {stats.hadirPax} Pax
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs">
          <span className="text-xs text-[#666B66]">
            Estimasi Catering (Hadir + Menunggu/Ragu)
          </span>
          <p className="mt-1 text-xl font-bold text-[var(--accent-rose)]">
            {stats.hadirPax + stats.menungguPax} Pax
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
          <input
            type="text"
            placeholder="Cari nama tamu atau catatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
          />
        </div>
        <select
          value={filterGroup}
          onChange={(e) => setFilterGroup(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Grup</option>
          {GUEST_GROUPS.map((grp) => (
            <option key={grp} value={grp}>
              {grp}
            </option>
          ))}
        </select>
        <select
          value={filterRsvp}
          onChange={(e) => setFilterRsvp(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Status RSVP</option>
          <option value="Menunggu">Menunggu</option>
          <option value="Hadir">Hadir</option>
          <option value="Ragu">Ragu</option>
          <option value="Tidak Hadir">Tidak Hadir</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#EFEAE2] bg-[var(--bg-ivory)] text-xs font-semibold text-[#666B66]">
              <tr>
                <th className="px-4 py-3.5">Nama Lengkap</th>
                <th className="px-4 py-3.5">Grup</th>
                <th className="px-4 py-3.5 text-center">Pax</th>
                <th className="px-4 py-3.5">Undangan</th>
                <th className="px-4 py-3.5">Status RSVP</th>
                <th className="px-4 py-3.5">Souvenir</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-[#666B66]"
                  >
                    Tidak ada tamu yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((guest) => (
                  <tr
                    key={guest.id}
                    className="transition-colors hover:bg-[var(--bg-ivory)]/70"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#2C2E2C]">{guest.name}</p>
                      {guest.notes && (
                        <p className="mt-0.5 text-xs text-[#666B66]">
                          {guest.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-xs text-[#666B66]">
                        {guest.group}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-medium">
                      {guest.pax}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#666B66]">
                      {guest.invitation_type}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={guest.rsvp_status}
                        onChange={(e) =>
                          updateGuest(guest.id, {
                            rsvp_status: e.target.value as RsvpStatus,
                          })
                        }
                        className={`rounded-full px-2.5 py-1 text-xs font-medium focus:outline-none ${
                          RSVP_BADGE[guest.rsvp_status]
                        }`}
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Hadir">Hadir</option>
                        <option value="Ragu">Ragu</option>
                        <option value="Tidak Hadir">Tidak Hadir</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#666B66]">
                        <input
                          type="checkbox"
                          checked={Boolean(guest.souvenir_received)}
                          onChange={(e) =>
                            updateGuest(guest.id, {
                              souvenir_received: e.target.checked,
                            })
                          }
                          className="h-4 w-4 rounded accent-[var(--accent-sage)]"
                        />
                        <span>
                          {guest.souvenir_received ? 'Sudah' : 'Belum'}
                        </span>
                      </label>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(guest)}
                          className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGuest(guest.id)}
                          className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#2C2E2C]">
                {editingId ? 'Edit Data Tamu' : 'Tambah Tamu Undangan'}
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
              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Nama Lengkap / Keluarga
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Grup / Kategori
                  </label>
                  <select
                    value={form.group}
                    onChange={(e) =>
                      setForm({ ...form, group: e.target.value as GuestGroup })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    {GUEST_GROUPS.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Jumlah Pax
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.pax}
                    onChange={(e) =>
                      setForm({ ...form, pax: Number(e.target.value) || 1 })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Jenis Undangan
                  </label>
                  <select
                    value={form.invitation_type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        invitation_type: e.target.value as InvitationType,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Digital">Digital</option>
                    <option value="Cetak">Cetak</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Status RSVP
                  </label>
                  <select
                    value={form.rsvp_status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        rsvp_status: e.target.value as RsvpStatus,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Menunggu">Menunggu</option>
                    <option value="Hadir">Hadir</option>
                    <option value="Ragu">Ragu</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Catatan (Meja VIP, Alamat Kirim, dll)
                </label>
                <textarea
                  rows={2}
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
                  {editingId ? 'Simpan' : 'Tambah Tamu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
