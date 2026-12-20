'use client';

import React, { useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { settings, updateSettings, resetDemoData } = useWedding();
  const [groomName, setGroomName] = useState(settings.groom_name);
  const [brideName, setBrideName] = useState(settings.bride_name);
  const [weddingDate, setWeddingDate] = useState(settings.wedding_date);
  const [akadTime, setAkadTime] = useState(settings.akad_time);
  const [receptionTime, setReceptionTime] = useState(settings.reception_time);
  const [location, setLocation] = useState(settings.location);
  const [totalBudget, setTotalBudget] = useState(
    String(settings.total_budget_target)
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      groom_name: groomName.trim() || settings.groom_name,
      bride_name: brideName.trim() || settings.bride_name,
      wedding_date: weddingDate || settings.wedding_date,
      akad_time: akadTime.trim() || '08:00 WIB',
      reception_time: receptionTime.trim() || '11:00 - 14:00 WIB',
      location: location.trim() || settings.location,
      total_budget_target: Number(totalBudget) || 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#2C2E2C]">
              Pengaturan Acara Pernikahan
            </h2>
            <p className="text-xs text-[#666B66]">
              Sesuaikan profil pasangan, tanggal akad/resepsi, dan target anggaran.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)]"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Calon Pengantin Pria
              </label>
              <input
                type="text"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Calon Pengantin Wanita
              </label>
              <input
                type="text"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Tanggal Acara
              </label>
              <input
                type="date"
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Jam Akad
              </label>
              <input
                type="text"
                value={akadTime}
                onChange={(e) => setAkadTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Jam Resepsi
              </label>
              <input
                type="text"
                value={receptionTime}
                onChange={(e) => setReceptionTime(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
              Lokasi / Venue
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
              Target Total Anggaran (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={500000}
              value={totalBudget}
              onChange={(e) => setTotalBudget(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-warm)] pt-4">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-warm)] px-3 py-2 text-xs font-medium text-[#666B66] hover:bg-[var(--bg-muted)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data Contoh
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-[#666B66] hover:bg-[var(--bg-muted)]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)]"
              >
                Simpan Pengaturan
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
