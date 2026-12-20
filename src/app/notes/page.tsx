'use client';

import React, { useState } from 'react';
import {
  Check,
  FileCheck2,
  Gift,
  Phone,
  Plus,
  Trash2,
  Users2,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import { ExtraChecklistType } from '@/types/wedding';

const TABS: {
  type: ExtraChecklistType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: 'kua',
    label: 'Dokumen KUA / Catatan Sipil',
    desc: 'Berkas administrasi N1-N4, KTP, KK, pas foto, dan bimbingan perkawinan.',
    icon: FileCheck2,
  },
  {
    type: 'seserahan',
    label: 'Seserahan & Mahar',
    desc: 'Daftar barang hantaran, status pembelian, dan pengemasan kotak.',
    icon: Gift,
  },
  {
    type: 'panitia',
    label: 'Panitia Keluarga & Kontak Darurat',
    desc: 'Koordinator keluarga, PIC konsumsi, dan kontak penting di Hari-H.',
    icon: Users2,
  },
];

export default function NotesPage() {
  const { extraChecklists, addExtraItem, toggleExtraItem, deleteExtraItem } =
    useWedding();
  const [activeTab, setActiveTab] = useState<ExtraChecklistType>('kua');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [contact, setContact] = useState('');

  const items = extraChecklists.filter((i) => i.type === activeTab);
  const doneCount = items.filter((i) => i.is_checked).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addExtraItem({
      type: activeTab,
      title: title.trim(),
      is_checked: false,
      notes: notes.trim(),
      contact: activeTab === 'panitia' ? contact.trim() : undefined,
    });
    setTitle('');
    setNotes('');
    setContact('');
  };

  const currentTabMeta = TABS.find((t) => t.type === activeTab)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2C2E2C]">
          Dokumen & Catatan Penting
        </h1>
        <p className="mt-1 text-sm text-[#666B66]">
          Checksheet praktis untuk berkas KUA, seserahan, mahar, dan susunan
          panitia keluarga
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.type;
          const count = extraChecklists.filter((i) => i.type === tab.type);
          const done = count.filter((i) => i.is_checked).length;
          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setActiveTab(tab.type)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-light)]/50 shadow-2xs'
                  : 'border-[var(--border-warm)] bg-white hover:bg-[var(--bg-ivory)]'
              }`}
            >
              <div
                className={`rounded-xl p-2 ${
                  active
                    ? 'bg-[var(--accent-sage)] text-white'
                    : 'bg-[var(--bg-muted)] text-[#666B66]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2C2E2C]">
                  {tab.label}
                </p>
                <p className="mt-0.5 text-xs text-[#666B66]">
                  {done}/{count.length} siap
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEAE2] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#2C2E2C]">
              {currentTabMeta.label}
            </h2>
            <p className="text-xs text-[#666B66]">{currentTabMeta.desc}</p>
          </div>
          <span className="rounded-full bg-[var(--accent-sage-light)] px-3 py-1 text-xs font-medium text-[var(--accent-sage)]">
            {doneCount} dari {items.length} selesai
          </span>
        </div>

        {/* Quick Add Form */}
        <form
          onSubmit={handleAdd}
          className="mb-6 grid grid-cols-1 gap-3 rounded-xl bg-[var(--bg-ivory)] p-4 sm:grid-cols-12"
        >
          <div
            className={
              activeTab === 'panitia' ? 'sm:col-span-4' : 'sm:col-span-5'
            }
          >
            <input
              type="text"
              required
              placeholder={
                activeTab === 'kua'
                  ? 'Tambah dokumen (misal: Surat Izin Atasan)'
                  : activeTab === 'seserahan'
                  ? 'Tambah item seserahan/mahar...'
                  : 'Nama & Peran Panitia...'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
            />
          </div>

          {activeTab === 'panitia' && (
            <div className="sm:col-span-3">
              <input
                type="text"
                placeholder="No. HP / WhatsApp"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          )}

          <div
            className={
              activeTab === 'panitia' ? 'sm:col-span-3' : 'sm:col-span-5'
            }
          >
            <input
              type="text"
              placeholder="Catatan singkat (opsional)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-sage)] px-3 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)]"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
        </form>

        {/* Checklist Items */}
        <div className="divide-y divide-[#EFEAE2]">
          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#666B66]">
              Belum ada catatan di bagian ini.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleExtraItem(item.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      item.is_checked
                        ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                        : 'border-[#C8C0B4] bg-white hover:border-[var(--accent-sage)]'
                    }`}
                  >
                    {item.is_checked && (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    )}
                  </button>
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.is_checked
                          ? 'text-[#666B66] line-through'
                          : 'text-[#2C2E2C]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#666B66]">
                      {item.contact && (
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-sage)]">
                          <Phone className="h-3 w-3" />
                          {item.contact}
                        </span>
                      )}
                      {item.notes && <span>{item.notes}</span>}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteExtraItem(item.id)}
                  className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                  title="Hapus item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
