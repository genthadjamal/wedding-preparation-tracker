'use client';

import React from 'react';
import { Check, Palette, X } from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import { WEDDING_THEMES } from '@/lib/themes';

interface ThemePickerModalProps {
  open: boolean;
  onClose: () => void;
}

export function ThemePickerModal({ open, onClose }: ThemePickerModalProps) {
  const { themeId, setThemeId } = useWedding();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-[var(--accent-sage-light)] p-2 text-[var(--accent-sage)]">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#2C2E2C]">
                Pilih Warna Tema Halaman
              </h2>
              <p className="text-xs text-[#666B66]">
                Sesuaikan nuansa warna aplikasi dengan konsep pernikahan Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)]"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {WEDDING_THEMES.map((theme) => {
            const selected = themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeId(theme.id)}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  selected
                    ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-light)]/50 ring-1 ring-[var(--accent-sage)]'
                    : 'border-[var(--border-warm)] bg-[var(--bg-ivory)] hover:bg-[var(--bg-muted)]/60'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.primary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.secondary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: theme.bg }}
                    />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-[#2C2E2C]">
                    {theme.name}
                  </p>
                  <p className="text-[11px] text-[#666B66]">
                    {theme.description}
                  </p>
                </div>

                {selected && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-sage)] text-white">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end border-t border-[var(--border-warm)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--accent-sage)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-sage-hover)]"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}
