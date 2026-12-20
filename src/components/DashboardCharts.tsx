'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatRupiah, formatShortRupiah } from '@/lib/format';
import { useWedding } from '@/context/WeddingContext';
import { getThemeById } from '@/lib/themes';

export interface BudgetCategoryChartItem {
  name: string;
  value: number;
}

export interface PhaseProgressChartItem {
  phase: string;
  shortPhase: string;
  selesai: number;
  total: number;
  persentase: number;
}

const PALETTE = [
  '#5E7361', // Sage Green
  '#C28B8C', // Dusty Rose
  '#8DA18F', // Soft Sage
  '#D4A5A5', // Soft Rose
  '#A69888', // Warm Taupe
  '#6E8894', // Muted Slate
  '#C9B199', // Sand
  '#7D6E65', // Cocoa
];

export function DashboardCharts({
  budgetData,
  phaseData,
}: {
  budgetData: BudgetCategoryChartItem[];
  phaseData: PhaseProgressChartItem[];
}) {
  const { themeId } = useWedding();
  const activeTheme = getThemeById(themeId);
  const palette = activeTheme.chartPalette;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Donut Chart: Alokasi Anggaran per Kategori */}
      <div className="rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-2xs">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[#2C2E2C]">
            Alokasi Anggaran per Kategori
          </h3>
          <p className="text-xs text-[#666B66]">
            Distribusi biaya aktual (harga deal) di setiap pos pernikahan
          </p>
        </div>
        {budgetData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#666B66]">
            Belum ada data anggaran.
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
            <div className="h-60 sm:col-span-3">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={2}
                  >
                    {budgetData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={palette[idx % palette.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatRupiah(value)}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E7E1D8',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 sm:col-span-2">
              {budgetData.slice(0, 6).map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: palette[idx % palette.length] }}
                    />
                    <span className="truncate text-[#2C2E2C]">{item.name}</span>
                  </div>
                  <span className="shrink-0 font-medium text-[#666B66]">
                    {formatShortRupiah(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bar Chart: Progres Checklist per Fase */}
      <div className="rounded-2xl border border-[#E7E1D8] bg-white p-5 shadow-2xs">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[#2C2E2C]">
            Progres Checklist per Fase Waktu
          </h3>
          <p className="text-xs text-[#666B66]">
            Persentase penyelesaian tugas dari H-12 bulan hingga Hari-H
          </p>
        </div>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={phaseData}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
              <XAxis
                dataKey="shortPhase"
                tick={{ fontSize: 11, fill: '#666B66' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#666B66' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value, _name, props) => {
                  const row = props?.payload as PhaseProgressChartItem | undefined;
                  const detail = row ? ` (${row.selesai}/${row.total} tugas)` : '';
                  return [`${value}%${detail}`, 'Progres'] as [string, string];
                }}
                labelFormatter={(_label, payload) => {
                  const row = payload?.[0]?.payload as
                    | PhaseProgressChartItem
                    | undefined;
                  return row?.phase || '';
                }}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E7E1D8',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="persentase"
                fill={activeTheme.primary}
                radius={[8, 8, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
