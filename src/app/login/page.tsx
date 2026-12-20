'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Lock, Mail, ArrowRight } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!supabase) {
      setError(
        'Supabase belum dikonfigurasi di .env.local. Anda dapat menggunakan Mode Demo Lokal.'
      );
      return;
    }

    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (authError) {
      setError(
        authError.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah.'
          : authError.message
      );
      return;
    }

    router.push('/');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-ivory)] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-warm)] bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-sage-light)]">
            <Heart className="h-6 w-6 fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
          </div>
          <h1 className="text-xl font-bold text-[#2C2E2C]">
            Masuk ke Wedding Tracker
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            Kelola persiapan pernikahan Anda bersama pasangan
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <p className="font-semibold">Mode Demo Lokal Aktif</p>
            <p className="mt-1">
              Kredensial Supabase belum diisi di .env.local. Anda tetap dapat
              mencoba seluruh fitur secara lokal.
            </p>
            <Link
              href="/"
              className="mt-2 inline-flex items-center gap-1 font-semibold text-[var(--accent-sage)] hover:underline"
            >
              Lanjut ke Dashboard Demo <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#666B66]">
          Belum punya akun?{' '}
          <Link
            href="/register"
            className="font-semibold text-[var(--accent-sage)] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
