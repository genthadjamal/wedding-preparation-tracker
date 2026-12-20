'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  Store,
  Users,
  FileText,
  Heart,
  Settings,
  RefreshCw,
  CheckCircle2,
  HardDrive,
  LogOut,
  Copy,
  Check,
  Palette,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import { formatTanggal } from '@/lib/format';
import { isSupabaseConfigured } from '@/lib/supabase';
import { SettingsModal } from './SettingsModal';
import { ThemePickerModal } from './ThemePickerModal';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
  { href: '/checklist', label: 'Checklist & Timeline', shortLabel: 'Checklist', icon: CheckSquare },
  { href: '/budget', label: 'Anggaran & Biaya', shortLabel: 'Anggaran', icon: Wallet },
  { href: '/vendors', label: 'Manajemen Vendor', shortLabel: 'Vendor', icon: Store },
  { href: '/guests', label: 'Daftar Tamu & RSVP', shortLabel: 'Tamu', icon: Users },
  { href: '/notes', label: 'Dokumen & Catatan', shortLabel: 'Catatan', icon: FileText },
];

const STANDALONE_PATHS = ['/login', '/register', '/onboarding'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    isHydrated,
    settings,
    activeCollaborator,
    setActiveCollaborator,
    syncStatus,
    lastSyncedAt,
    user,
    signOut,
  } = useWedding();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  if (STANDALONE_PATHS.some((p) => pathname.startsWith(p))) {
    return <>{children}</>;
  }

  if (isSupabaseConfigured && !isHydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-ivory)] px-4 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-sage-light)]">
          <Heart className="h-6 w-6 animate-pulse fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
        </div>
        <p className="text-sm font-medium text-[#2C2E2C]">
          Memuat data persiapan pernikahan...
        </p>
      </div>
    );
  }

  const groomFirst = settings.groom_name.split(' ')[0] || 'Pria';
  const brideFirst = settings.bride_name.split(' ')[0] || 'Wanita';

  const handleCopyCode = () => {
    if (!settings.invite_code) return;
    navigator.clipboard.writeText(settings.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-ivory)] text-[#2C2E2C]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 flex-col border-r border-[var(--border-warm)] bg-white lg:flex">
        {/* Brand & Couple Header */}
        <div className="border-b border-[var(--border-warm)] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-sage-light)] text-[var(--accent-sage)]">
              <Heart className="h-5 w-5 fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[var(--accent-sage)] uppercase">
                Wedding Tracker
              </p>
              <h1 className="text-base font-bold text-[#2C2E2C]">
                {groomFirst} & {brideFirst}
              </h1>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-[var(--bg-ivory)] px-3 py-2 text-xs text-[#666B66]">
            <p className="font-medium text-[#2C2E2C]">
              {formatTanggal(settings.wedding_date)}
            </p>
            <p className="mt-0.5 truncate">{settings.location}</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-sage)] text-white shadow-xs'
                    : 'text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Collaboration Switcher / Account & Sync Status */}
        <div className="space-y-3 border-t border-[var(--border-warm)] p-4">
          {user ? (
            <div className="space-y-2 rounded-xl bg-[var(--bg-ivory)] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#2C2E2C]">
                    {user.full_name}
                  </p>
                  <p className="truncate text-[11px] text-[#666B66]">
                    {user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                  title="Keluar"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
              {settings.invite_code && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex w-full items-center justify-between rounded-lg border border-[var(--border-warm)] bg-white px-2.5 py-1.5 text-[11px] text-[#666B66] hover:bg-[var(--bg-muted)]"
                >
                  <span>Kode Pasangan: {settings.invite_code}</span>
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          ) : (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#666B66] uppercase">
                Mode Kolaborasi (2 Akun)
              </p>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-muted)] p-1">
                <button
                  type="button"
                  onClick={() => setActiveCollaborator('pria')}
                  className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
                    activeCollaborator === 'pria'
                      ? 'bg-white text-[#2C2E2C] shadow-xs'
                      : 'text-[#666B66] hover:text-[#2C2E2C]'
                  }`}
                >
                  Pria ({groomFirst})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCollaborator('wanita')}
                  className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
                    activeCollaborator === 'wanita'
                      ? 'bg-white text-[#2C2E2C] shadow-xs'
                      : 'text-[#666B66] hover:text-[#2C2E2C]'
                  }`}
                >
                  Wanita ({brideFirst})
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-[#666B66]">
            <div className="flex items-center gap-1.5">
              {syncStatus === 'syncing' ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--accent-sage)]" />
                  <span>Menyinkronkan...</span>
                </>
              ) : syncStatus === 'synced' ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  <span>Sinkron Cloud • {lastSyncedAt}</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  <span>Tersimpan • {lastSyncedAt}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setThemeOpen(true)}
                className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                title="Pilih Warna Tema"
              >
                <Palette className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                title="Pengaturan Pernikahan"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-warm)] bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-sage-light)]">
            <Heart className="h-4 w-4 fill-[var(--accent-rose)] text-[var(--accent-rose)]" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-[#2C2E2C]">
              {groomFirst} & {brideFirst}
            </h1>
            <div className="flex items-center gap-1 text-[11px] text-[#666B66]">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  syncStatus === 'syncing' ? 'bg-amber-500' : 'bg-[var(--accent-sage)]'
                }`}
              />
              <span>
                {syncStatus === 'syncing'
                  ? 'Menyimpan...'
                  : `Sinkron (${lastSyncedAt})`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!user ? (
            <div className="flex rounded-lg bg-[var(--bg-muted)] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setActiveCollaborator('pria')}
                className={`rounded-md px-2 py-1 ${
                  activeCollaborator === 'pria'
                    ? 'bg-white text-[#2C2E2C] shadow-xs'
                    : 'text-[#666B66]'
                }`}
              >
                Pria
              </button>
              <button
                type="button"
                onClick={() => setActiveCollaborator('wanita')}
                className={`rounded-md px-2 py-1 ${
                  activeCollaborator === 'wanita'
                    ? 'bg-white text-[#2C2E2C] shadow-xs'
                    : 'text-[#666B66]'
                }`}
              >
                Wanita
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-[var(--border-warm)] p-1.5 text-[#666B66]"
              aria-label="Keluar"
              title="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setThemeOpen(true)}
            className="rounded-lg border border-[var(--border-warm)] p-1.5 text-[#666B66]"
            aria-label="Tema Warna"
            title="Pilih Warna Tema"
          >
            <Palette className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="rounded-lg border border-[var(--border-warm)] p-1.5 text-[#666B66]"
            aria-label="Pengaturan"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24 lg:pb-10 lg:pl-68">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-[var(--border-warm)] bg-white/95 py-1.5 backdrop-blur-sm lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium ${
                active ? 'text-[var(--accent-sage)]' : 'text-[#666B66]'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 ${
                  active ? 'stroke-[2.2]' : 'stroke-[1.75]'
                }`}
              />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ThemePickerModal open={themeOpen} onClose={() => setThemeOpen(false)} />
    </div>
  );
}
