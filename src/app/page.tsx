'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarHeart,
  CheckCircle2,
  Clock,
  MapPin,
  Store,
  Users,
  Wallet,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import {
  formatRupiah,
  formatShortRupiah,
  formatTanggal,
  getDaysDiffFromToday,
} from '@/lib/format';
import { TASK_PHASES } from '@/types/wedding';
import { DashboardCharts } from '@/components/DashboardCharts';

const SHORT_PHASE_LABELS: Record<string, string> = {
  'H-12 hingga H-9 Bulan': 'H-12..9',
  'H-8 hingga H-6 Bulan': 'H-8..6',
  'H-5 hingga H-3 Bulan': 'H-5..3',
  'H-2 hingga H-1 Bulan': 'H-2..1',
  'Minggu Terakhir & Hari-H': 'Hari-H',
};

export default function DashboardPage() {
  const { settings, tasks, budgetItems, vendors, guests } = useWedding();
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateTimer = () => {
      const target = new Date(`${settings.wedding_date}T08:00:00`).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [settings.wedding_date]);

  const kpis = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Selesai').length;
    const taskPercent =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalEstimated = budgetItems.reduce(
      (acc, b) => acc + b.estimated_cost,
      0
    );
    const totalActual = budgetItems.reduce((acc, b) => acc + b.actual_cost, 0);
    const totalPaid = budgetItems.reduce((acc, b) => acc + b.paid_amount, 0);
    const remainingBudget = settings.total_budget_target - totalActual;
    const remainingBill = Math.max(0, totalActual - totalPaid);

    const totalGuestInvites = guests.length;
    const totalGuestPax = guests.reduce((acc, g) => acc + g.pax, 0);
    const confirmedGuests = guests.filter((g) => g.rsvp_status === 'Hadir');
    const confirmedPax = confirmedGuests.reduce((acc, g) => acc + g.pax, 0);

    const lockedVendors = vendors.filter(
      (v) => v.status === 'Terpilih/Deal'
    ).length;

    return {
      totalTasks,
      completedTasks,
      taskPercent,
      totalEstimated,
      totalActual,
      totalPaid,
      remainingBudget,
      remainingBill,
      totalGuestInvites,
      totalGuestPax,
      confirmedInvites: confirmedGuests.length,
      confirmedPax,
      lockedVendors,
      totalVendors: vendors.length,
    };
  }, [tasks, budgetItems, guests, vendors, settings.total_budget_target]);

  const budgetChartData = useMemo(() => {
    const grouped: Record<string, number> = {};
    for (const item of budgetItems) {
      const val = item.actual_cost > 0 ? item.actual_cost : item.estimated_cost;
      grouped[item.category] = (grouped[item.category] || 0) + val;
    }
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [budgetItems]);

  const phaseChartData = useMemo(() => {
    return TASK_PHASES.map(({ phase }) => {
      const phaseTasks = tasks.filter((t) => t.phase === phase);
      const selesai = phaseTasks.filter((t) => t.status === 'Selesai').length;
      const total = phaseTasks.length;
      const persentase = total > 0 ? Math.round((selesai / total) * 100) : 0;
      return {
        phase,
        shortPhase: SHORT_PHASE_LABELS[phase] || phase,
        selesai,
        total,
        persentase,
      };
    });
  }, [tasks]);

  const upcomingDeadlines = useMemo(() => {
    const taskDeadlines = tasks
      .filter((t) => t.status !== 'Selesai' && t.due_date)
      .map((t) => ({
        id: t.id,
        kind: 'Tugas' as const,
        title: t.title,
        subtitle: `${t.category} • PIC: ${t.pic}`,
        dueDate: t.due_date,
        daysLeft: getDaysDiffFromToday(t.due_date),
        href: '/checklist',
      }));

    const paymentDeadlines = budgetItems
      .filter((b) => b.payment_status !== 'Lunas' && b.due_date)
      .map((b) => {
        const sisa = Math.max(0, b.actual_cost - b.paid_amount);
        return {
          id: b.id,
          kind: 'Pembayaran' as const,
          title: `Tagihan: ${b.item_name}`,
          subtitle: `Sisa ${formatShortRupiah(sisa)} • Status: ${b.payment_status}`,
          dueDate: b.due_date,
          daysLeft: getDaysDiffFromToday(b.due_date),
          href: '/budget',
        };
      });

    return [...taskDeadlines, ...paymentDeadlines]
      .filter(
        (item) =>
          item.daysLeft !== null && item.daysLeft >= -3 && item.daysLeft <= 14
      )
      .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999))
      .slice(0, 5);
  }, [tasks, budgetItems]);

  return (
    <div className="space-y-6">
      {/* Header & Countdown Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-gradient-to-br from-white via-[var(--bg-ivory)] to-[var(--accent-sage-light)]/60 p-6 shadow-2xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-sage-light)] px-3 py-1 text-xs font-medium text-[var(--accent-sage)]">
              <CalendarHeart className="h-3.5 w-3.5" />
              <span>Menuju Hari Bahagia</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#2C2E2C] sm:text-3xl">
              {settings.groom_name} & {settings.bride_name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#666B66]">
              <span>{formatTanggal(settings.wedding_date)}</span>
              <span>•</span>
              <span>Akad {settings.akad_time}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-rose)]" />
                {settings.location}
              </span>
            </div>
          </div>

          {/* Countdown Blocks */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            {[
              { label: 'Hari', value: countdown.days },
              { label: 'Jam', value: countdown.hours },
              { label: 'Menit', value: countdown.minutes },
              { label: 'Detik', value: countdown.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className="flex min-w-[68px] flex-col items-center justify-center rounded-2xl border border-[var(--border-warm)] bg-white/90 px-3 py-3 text-center shadow-2xs sm:min-w-[82px]"
              >
                <span className="text-xl font-bold text-[var(--accent-sage)] sm:text-2xl">
                  {String(item.value).padStart(2, '0')}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#666B66]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Progres Persiapan */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#666B66]">
              Progres Persiapan
            </span>
            <div className="rounded-xl bg-[var(--accent-sage-light)] p-2 text-[var(--accent-sage)]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#2C2E2C]">
              {kpis.taskPercent}%
            </span>
            <span className="text-xs text-[#666B66]">
              ({kpis.completedTasks}/{kpis.totalTasks} tugas)
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
            <div
              className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-300"
              style={{ width: `${kpis.taskPercent}%` }}
            />
          </div>
        </div>

        {/* KPI 2: Anggaran vs Realisasi */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#666B66]">
              Anggaran & Realisasi
            </span>
            <div className="rounded-xl bg-[var(--accent-rose-light)] p-2 text-[var(--accent-rose)]">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-[#2C2E2C]">
              {formatShortRupiah(kpis.totalActual)}
            </p>
            <p className="mt-1 text-xs text-[#666B66]">
              Target {formatShortRupiah(settings.total_budget_target)} • Sudah dibayar{' '}
              <span className="font-medium text-[var(--accent-sage)]">
                {formatShortRupiah(kpis.totalPaid)}
              </span>
            </p>
          </div>
          <p
            className={`mt-2 text-xs font-medium ${
              kpis.remainingBudget < 0 ? 'text-rose-600' : 'text-[var(--accent-sage)]'
            }`}
          >
            {kpis.remainingBudget >= 0
              ? `Sisa dana: ${formatShortRupiah(kpis.remainingBudget)}`
              : `Melebihi target: ${formatShortRupiah(Math.abs(kpis.remainingBudget))}`}
          </p>
        </div>

        {/* KPI 3: Tamu & RSVP */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#666B66]">
              Tamu Diundang vs RSVP
            </span>
            <div className="rounded-xl bg-[var(--accent-sage-light)] p-2 text-[var(--accent-sage)]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#2C2E2C]">
              {kpis.confirmedPax}
            </span>
            <span className="text-xs text-[#666B66]">
              / {kpis.totalGuestPax} pax hadir
            </span>
          </div>
          <p className="mt-2 text-xs text-[#666B66]">
            {kpis.confirmedInvites} dari {kpis.totalGuestInvites} undangan telah
            konfirmasi hadir
          </p>
        </div>

        {/* KPI 4: Vendor Terkunci */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#666B66]">
              Vendor Terkunci (Deal)
            </span>
            <div className="rounded-xl bg-[var(--accent-rose-light)] p-2 text-[var(--accent-rose)]">
              <Store className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#2C2E2C]">
              {kpis.lockedVendors}
            </span>
            <span className="text-xs text-[#666B66]">
              / {kpis.totalVendors} vendor terdata
            </span>
          </div>
          <p className="mt-2 text-xs text-[#666B66]">
            Sisa tagihan vendor: {formatRupiah(kpis.remainingBill)}
          </p>
        </div>
      </section>

      {/* Charts */}
      <DashboardCharts budgetData={budgetChartData} phaseData={phaseChartData} />

      {/* Upcoming Deadlines (14 Hari ke Depan) */}
      <section className="rounded-2xl border border-[var(--border-warm)] bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[#2C2E2C]">
              Jatuh Tempo Terdekat (14 Hari ke Depan)
            </h3>
            <p className="text-xs text-[#666B66]">
              Maksimal 5 tugas dan jadwal pembayaran DP/termin yang perlu segera
              ditindaklanjuti
            </p>
          </div>
          <Link
            href="/checklist"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-sage)] hover:underline"
          >
            Lihat semua jadwal <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {upcomingDeadlines.length === 0 ? (
          <div className="rounded-xl bg-[var(--bg-ivory)] p-6 text-center text-sm text-[#666B66]">
            Tidak ada tugas atau tagihan yang jatuh tempo dalam 14 hari ke depan.
          </div>
        ) : (
          <div className="divide-y divide-[#EFEAE2]">
            {upcomingDeadlines.map((item) => {
              const isOverdue = (item.daysLeft ?? 0) < 0;
              const isUrgent = (item.daysLeft ?? 99) <= 3;
              return (
                <Link
                  key={`${item.kind}-${item.id}`}
                  href={item.href}
                  className="flex flex-col justify-between gap-3 py-3.5 transition-colors hover:bg-[var(--bg-ivory)] sm:flex-row sm:items-center sm:px-2 sm:rounded-xl"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 rounded-lg p-2 ${
                        item.kind === 'Pembayaran'
                          ? 'bg-[var(--accent-rose-light)] text-[var(--accent-rose)]'
                          : 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)]'
                      }`}
                    >
                      {isOverdue ? (
                        <AlertCircle className="h-4 w-4 text-rose-600" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[10px] font-semibold text-[#666B66]">
                          {item.kind}
                        </span>
                        <p className="text-sm font-medium text-[#2C2E2C]">
                          {item.title}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-[#666B66]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-11 sm:justify-end sm:pl-0">
                    <span className="text-xs text-[#666B66]">
                      {formatTanggal(item.dueDate)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isOverdue
                          ? 'bg-rose-100 text-rose-700'
                          : isUrgent
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)]'
                      }`}
                    >
                      {isOverdue
                        ? `Terlewat ${Math.abs(item.daysLeft!)} hari`
                        : item.daysLeft === 0
                        ? 'Hari ini'
                        : `${item.daysLeft} hari lagi`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
