'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Lock, Mail, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!supabase) {
      setError('Supabase belum dikonfigurasi di .env.local.');
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push('/onboarding');
      router.refresh();
    } else {
      setSuccessMsg(
        'Pendaftaran berhasil! Silakan cek inbox email Anda untuk konfirmasi akun sebelum masuk.'
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-ivory)] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-warm)] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-sage-light)]">
            <Heart className="h-6 w-6 fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
          </div>
          <h1 className="text-xl font-bold text-[#2C2E2C]">
            Buat Akun Baru
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            Mulai rencanakan hari bahagia Anda dengan rapi
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-xl border border-[#C8D6CA] bg-[var(--accent-sage-light)] px-3.5 py-2.5 text-xs font-medium text-[var(--accent-sage)]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
              <input
                type="text"
                required
                placeholder="Nama panggilan atau lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2.5 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
              <input
                type="email"
                required
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2.5 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2.5 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[var(--accent-sage)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-sage-hover)] disabled:opacity-60"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Akun'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#666B66]">
          Sudah punya akun?{' '}
          <Link
            href="/login"
            className="font-semibold text-[var(--accent-sage)] hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
