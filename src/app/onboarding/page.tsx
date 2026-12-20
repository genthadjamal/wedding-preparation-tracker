'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Sparkles, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { INITIAL_EXTRA_CHECKLISTS, INITIAL_TASKS } from '@/data/seed';
import { CollaboratorRole } from '@/types/wedding';

export default function OnboardingPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Buat Workspace Baru
  const [groomName, setGroomName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [akadTime, setAkadTime] = useState('08:00 WIB');
  const [receptionTime, setReceptionTime] = useState('11:00 - 14:00 WIB');
  const [location, setLocation] = useState('');
  const [budgetTarget, setBudgetTarget] = useState('150000000');
  const [role, setRole] = useState<CollaboratorRole>('pria');
  const [useTemplate, setUseTemplate] = useState(true);

  // Form Gabung Kode
  const [inviteCode, setInviteCode] = useState('');
  const [joinRole, setJoinRole] = useState<CollaboratorRole>('wanita');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!supabase) {
      router.push('/');
      return;
    }

    setLoading(true);
    const { data: weddingId, error: rpcError } = await supabase.rpc(
      'create_wedding_workspace',
      {
        p_groom_name: groomName.trim(),
        p_bride_name: brideName.trim(),
        p_wedding_date: weddingDate,
        p_akad_time: akadTime.trim(),
        p_reception_time: receptionTime.trim(),
        p_location: location.trim(),
        p_total_budget_target: Number(budgetTarget) || 0,
        p_role: role,
      }
    );

    if (rpcError || !weddingId) {
      setLoading(false);
      setError(rpcError?.message || 'Gagal membuat workspace pernikahan.');
      return;
    }

    if (useTemplate) {
      const taskRows = INITIAL_TASKS.map(({ id: _id, ...rest }) => ({
        ...rest,
        wedding_id: weddingId,
        status: 'Belum Mulai',
      }));
      const extraRows = INITIAL_EXTRA_CHECKLISTS.map(
        ({ id: _id, ...rest }) => ({
          ...rest,
          wedding_id: weddingId,
          is_checked: false,
        })
      );
      await Promise.all([
        supabase.from('tasks').insert(taskRows),
        supabase.from('checklists_extra').insert(extraRows),
      ]);
    }

    setLoading(false);
    router.push('/');
    router.refresh();
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!supabase) {
      router.push('/');
      return;
    }

    setLoading(true);
    const { error: joinError } = await supabase.rpc('join_wedding_by_code', {
      p_invite_code: inviteCode.trim(),
      p_role: joinRole,
    });
    setLoading(false);

    if (joinError) {
      setError(joinError.message || 'Kode undangan tidak valid.');
      return;
    }

    router.push('/');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-ivory)] px-4 py-10">
      <div className="w-full max-w-xl rounded-3xl border border-[var(--border-warm)] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-sage-light)]">
            <Heart className="h-6 w-6 fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
          </div>
          <h1 className="text-xl font-bold text-[#2C2E2C]">
            Atur Persiapan Pernikahan Anda
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            Buat ruang persiapan baru atau gabung dengan kode undangan pasangan
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-muted)] p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all sm:text-sm ${
              mode === 'create'
                ? 'bg-white text-[#2C2E2C] shadow-xs'
                : 'text-[#666B66]'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[var(--accent-sage)]" />
            Buat Baru
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all sm:text-sm ${
              mode === 'join'
                ? 'bg-white text-[#2C2E2C] shadow-xs'
                : 'text-[#666B66]'
            }`}
          >
            <Users className="h-4 w-4 text-[var(--accent-rose)]" />
            Gabung Pasangan
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {mode === 'create' ? (
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Nama Calon Pengantin Pria
                </label>
                <input
                  type="text"
                  required
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Nama Calon Pengantin Wanita
                </label>
                <input
                  type="text"
                  required
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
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
                  required
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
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
                Lokasi / Kota Acara
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Jakarta Selatan / Gedung Serbaguna"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Target Anggaran (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={budgetTarget}
                  onChange={(e) => setBudgetTarget(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Peran Anda
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as CollaboratorRole)}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                >
                  <option value="pria">Calon Pengantin Pria</option>
                  <option value="wanita">Calon Pengantin Wanita</option>
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-[var(--bg-ivory)] p-3 text-xs text-[#2C2E2C]">
              <input
                type="checkbox"
                checked={useTemplate}
                onChange={(e) => setUseTemplate(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-sage)]"
              />
              <span>
                Isi otomatis template checklist persiapan pernikahan Indonesia &
                dokumen KUA
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--accent-sage)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-60"
            >
              {loading ? 'Menyiapkan Workspace...' : 'Mulai Persiapan Sekarang'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Kode Undangan Pasangan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: A1B2C3D4"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2.5 text-center text-base font-bold tracking-widest uppercase focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                Peran Anda
              </label>
              <select
                value={joinRole}
                onChange={(e) =>
                  setJoinRole(e.target.value as CollaboratorRole)
                }
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              >
                <option value="wanita">Calon Pengantin Wanita</option>
                <option value="pria">Calon Pengantin Pria</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--accent-sage)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-sage-hover)] disabled:opacity-60"
            >
              {loading ? 'Bergabung...' : 'Gabung ke Workspace Pasangan'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
