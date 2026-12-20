'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { useWedding } from '@/context/WeddingContext';
import {
  TASK_PHASES,
  TaskPhase,
  TaskPic,
  TaskPriority,
  TaskStatus,
  WEDDING_CATEGORIES,
  WeddingTask,
} from '@/types/wedding';
import { formatTanggal } from '@/lib/format';

const STATUS_BADGE: Record<TaskStatus, string> = {
  'Belum Mulai': 'bg-[var(--bg-muted)] text-[#666B66]',
  Proses: 'bg-amber-50 text-amber-700 border border-amber-200',
  Selesai: 'bg-[var(--accent-sage-light)] text-[var(--accent-sage)] border border-[#C8D6CA]',
};

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  Tinggi: 'bg-rose-50 text-rose-700',
  Sedang: 'bg-amber-50 text-amber-700',
  Rendah: 'bg-slate-100 text-slate-600',
};

const EMPTY_FORM: Omit<WeddingTask, 'id'> = {
  title: '',
  phase: 'H-8 hingga H-6 Bulan',
  category: 'Venue',
  status: 'Belum Mulai',
  priority: 'Sedang',
  pic: 'Bersama',
  due_date: '',
  notes: '',
};

export default function ChecklistPage() {
  const { tasks, toggleTaskDone, addTask, updateTask, deleteTask } =
    useWedding();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Semua');
  const [filterPriority, setFilterPriority] = useState<string>('Semua');
  const [filterPic, setFilterPic] = useState<string>('Semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<WeddingTask, 'id'>>(EMPTY_FORM);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filterStatus !== 'Semua' && t.status !== filterStatus) return false;
      if (filterPriority !== 'Semua' && t.priority !== filterPriority)
        return false;
      if (filterPic !== 'Semua' && t.pic !== filterPic) return false;
      if (
        search.trim() &&
        !t.title.toLowerCase().includes(search.toLowerCase()) &&
        !t.category.toLowerCase().includes(search.toLowerCase()) &&
        !t.notes.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, filterStatus, filterPriority, filterPic, search]);

  const totalDone = tasks.filter((t) => t.status === 'Selesai').length;
  const totalPct =
    tasks.length > 0 ? Math.round((totalDone / tasks.length) * 100) : 0;

  const openAddModal = (defaultPhase?: TaskPhase) => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      phase: defaultPhase || 'H-8 hingga H-6 Bulan',
    });
    setModalOpen(true);
  };

  const openEditModal = (task: WeddingTask) => {
    setEditingId(task.id);
    setForm({
      title: task.title,
      phase: task.phase,
      category: task.category,
      status: task.status,
      priority: task.priority,
      pic: task.pic,
      due_date: task.due_date,
      notes: task.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editingId) {
      updateTask(editingId, form);
    } else {
      addTask(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2C2E2C]">
            Checklist & Timeline Persiapan
          </h1>
          <p className="mt-1 text-sm text-[#666B66]">
            {totalDone} dari {tasks.length} tugas selesai ({totalPct}%)
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAddModal()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-sm font-medium text-white shadow-2xs transition-colors hover:bg-[var(--accent-sage-hover)]"
        >
          <Plus className="h-4 w-4" />
          Tambah Tugas
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-warm)] bg-white p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666B66]" />
          <input
            type="text"
            placeholder="Cari tugas atau catatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] py-2 pr-3 pl-9 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
          />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Status</option>
          <option value="Belum Mulai">Belum Mulai</option>
          <option value="Proses">Proses</option>
          <option value="Selesai">Selesai</option>
        </select>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua Prioritas</option>
          <option value="Tinggi">Prioritas Tinggi</option>
          <option value="Sedang">Prioritas Sedang</option>
          <option value="Rendah">Prioritas Rendah</option>
        </select>

        <select
          value={filterPic}
          onChange={(e) => setFilterPic(e.target.value)}
          className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
        >
          <option value="Semua">Semua PIC</option>
          <option value="Pria">PIC: Pria</option>
          <option value="Wanita">PIC: Wanita</option>
          <option value="Bersama">PIC: Bersama</option>
          <option value="WO">PIC: WO</option>
        </select>
      </div>

      {/* Grouped Phases */}
      <div className="space-y-6">
        {TASK_PHASES.map(({ phase, subtitle }) => {
          const phaseAll = tasks.filter((t) => t.phase === phase);
          const phaseDone = phaseAll.filter((t) => t.status === 'Selesai').length;
          const phaseItems = filteredTasks.filter((t) => t.phase === phase);

          return (
            <section
              key={phase}
              className="rounded-2xl border border-[var(--border-warm)] bg-white shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] px-5 py-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-semibold text-[#2C2E2C]">
                      {phase}
                    </h2>
                    <span className="rounded-full bg-[var(--accent-sage-light)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-sage)]">
                      {phaseDone}/{phaseAll.length} selesai
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#666B66]">{subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => openAddModal(phase)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-warm)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-sage)] hover:bg-[var(--bg-ivory)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah di fase ini
                </button>
              </div>

              {phaseItems.length === 0 ? (
                <div className="px-5 py-6 text-center text-xs text-[#666B66]">
                  Tidak ada tugas yang sesuai filter pada fase ini.
                </div>
              ) : (
                <div className="divide-y divide-[#EFEAE2]">
                  {phaseItems.map((task) => {
                    const isDone = task.status === 'Selesai';
                    return (
                      <div
                        key={task.id}
                        className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-[var(--bg-ivory)]/70 sm:flex-row sm:items-start"
                      >
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => toggleTaskDone(task.id)}
                            aria-label={`Tandai ${task.title}`}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              isDone
                                ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)] text-white'
                                : 'border-[#C8C0B4] bg-white hover:border-[var(--accent-sage)]'
                            }`}
                          >
                            {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                          </button>

                          <div className="space-y-1">
                            <p
                              className={`text-sm font-medium ${
                                isDone
                                  ? 'text-[#666B66] line-through'
                                  : 'text-[#2C2E2C]'
                              }`}
                            >
                              {task.title}
                            </p>
                            {task.notes && (
                              <p className="text-xs text-[#666B66]">
                                {task.notes}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                  STATUS_BADGE[task.status]
                                }`}
                              >
                                {task.status}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                  PRIORITY_BADGE[task.priority]
                                }`}
                              >
                                {task.priority}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] text-[#666B66]">
                                <UserCheck className="h-3 w-3" />
                                {task.pic}
                              </span>
                              <span className="rounded-md bg-[var(--bg-ivory)] px-2 py-0.5 text-[11px] text-[#666B66] border border-[var(--border-warm)]">
                                {task.category}
                              </span>
                              {task.due_date && (
                                <span className="inline-flex items-center gap-1 text-[11px] text-[#666B66]">
                                  <Calendar className="h-3 w-3" />
                                  {formatTanggal(task.due_date)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 self-end sm:self-start">
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            className="rounded-lg p-1.5 text-[#666B66] hover:bg-[var(--bg-muted)] hover:text-[#2C2E2C]"
                            title="Edit tugas"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            className="rounded-lg p-1.5 text-[#666B66] hover:bg-rose-50 hover:text-rose-600"
                            title="Hapus tugas"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Add/Edit Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-warm)] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#2C2E2C]">
                {editingId ? 'Edit Tugas Persiapan' : 'Tambah Tugas Baru'}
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
                  Judul Tugas
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Survei gedung akad & resepsi"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Fase Waktu
                  </label>
                  <select
                    value={form.phase}
                    onChange={(e) =>
                      setForm({ ...form, phase: e.target.value as TaskPhase })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    {TASK_PHASES.map((p) => (
                      <option key={p.phase} value={p.phase}>
                        {p.phase}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    {WEDDING_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as TaskStatus })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Belum Mulai">Belum Mulai</option>
                    <option value="Proses">Proses</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    Prioritas
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        priority: e.target.value as TaskPriority,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                    PIC
                  </label>
                  <select
                    value={form.pic}
                    onChange={(e) =>
                      setForm({ ...form, pic: e.target.value as TaskPic })
                    }
                    className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                  >
                    <option value="Bersama">Bersama</option>
                    <option value="Pria">Pria</option>
                    <option value="Wanita">Wanita</option>
                    <option value="WO">WO</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Target Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) =>
                    setForm({ ...form, due_date: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--bg-ivory)] px-3 py-2 text-sm focus:border-[var(--accent-sage)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#2C2E2C]">
                  Catatan Detail
                </label>
                <textarea
                  rows={3}
                  placeholder="Tambahkan detail, nama kontak, atau link referensi..."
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
                  {editingId ? 'Simpan Perubahan' : 'Tambah Tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
