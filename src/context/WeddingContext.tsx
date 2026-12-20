'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  BudgetItem,
  CollaboratorRole,
  ExtraChecklistItem,
  Guest,
  UserProfile,
  Vendor,
  WeddingSettings,
  WeddingTask,
} from '@/types/wedding';
import {
  INITIAL_BUDGET_ITEMS,
  INITIAL_EXTRA_CHECKLISTS,
  INITIAL_GUESTS,
  INITIAL_SETTINGS,
  INITIAL_TASKS,
  INITIAL_VENDORS,
} from '@/data/seed';
import { generateId } from '@/lib/format';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { ThemeId } from '@/lib/themes';

const STORAGE_KEY = 'wedding_tracker_state_v1';
const THEME_STORAGE_KEY = 'wedding_tracker_theme_v1';
const PUBLIC_PATHS = ['/login', '/register', '/onboarding'];

export type SyncStatus = 'synced' | 'syncing' | 'local';

interface PersistedState {
  settings: WeddingSettings;
  tasks: WeddingTask[];
  budgetItems: BudgetItem[];
  vendors: Vendor[];
  guests: Guest[];
  extraChecklists: ExtraChecklistItem[];
  activeCollaborator: CollaboratorRole;
}

interface WeddingContextValue extends PersistedState {
  isHydrated: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string;
  user: UserProfile | null;
  weddingId: string | null;
  themeId: ThemeId;
  setThemeId: (theme: ThemeId) => void;
  setActiveCollaborator: (role: CollaboratorRole) => void;
  updateSettings: (updates: Partial<WeddingSettings>) => void;
  addTask: (task: Omit<WeddingTask, 'id'>) => void;
  updateTask: (id: string, updates: Partial<WeddingTask>) => void;
  deleteTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => void;
  updateBudgetItem: (id: string, updates: Partial<BudgetItem>) => void;
  deleteBudgetItem: (id: string) => void;
  addVendor: (vendor: Omit<Vendor, 'id'>) => void;
  updateVendor: (id: string, updates: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
  addGuest: (guest: Omit<Guest, 'id'>) => void;
  updateGuest: (id: string, updates: Partial<Guest>) => void;
  deleteGuest: (id: string) => void;
  addExtraItem: (item: Omit<ExtraChecklistItem, 'id'>) => void;
  updateExtraItem: (id: string, updates: Partial<ExtraChecklistItem>) => void;
  deleteExtraItem: (id: string) => void;
  toggleExtraItem: (id: string) => void;
  resetDemoData: () => void;
  signOut: () => Promise<void>;
}

const WeddingContext = createContext<WeddingContextValue | undefined>(undefined);

const DEFAULT_STATE: PersistedState = {
  settings: INITIAL_SETTINGS,
  tasks: INITIAL_TASKS,
  budgetItems: INITIAL_BUDGET_ITEMS,
  vendors: INITIAL_VENDORS,
  guests: INITIAL_GUESTS,
  extraChecklists: INITIAL_EXTRA_CHECKLISTS,
  activeCollaborator: 'wanita',
};

const EMPTY_STATE: PersistedState = {
  settings: {
    id: '',
    groom_name: '',
    bride_name: '',
    wedding_date: '',
    akad_time: '08:00 WIB',
    reception_time: '11:00 - 14:00 WIB',
    location: '',
    total_budget_target: 0,
    updated_at: '',
  },
  tasks: [],
  budgetItems: [],
  vendors: [],
  guests: [],
  extraChecklists: [],
  activeCollaborator: 'wanita',
};

function makeRowId(prefix: string, useUuid: boolean): string {
  if (useUuid && typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return generateId(prefix);
}

export function WeddingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<PersistedState>(
    isSupabaseConfigured ? EMPTY_STATE : DEFAULT_STATE
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [weddingId, setWeddingId] = useState<string | null>(null);
  const [themeId, setThemeIdState] = useState<ThemeId>('sage');

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (savedTheme) {
      setThemeIdState(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  }, []);

  const setThemeId = useCallback(
    (nextTheme: ThemeId) => {
      setThemeIdState(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // ignore storage errors
      }
      if (weddingId && supabase) {
        supabase
          .from('weddings')
          .update({ theme_color: nextTheme })
          .eq('id', weddingId)
          .then(() => {});
      }
    },
    [weddingId]
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? 'synced' : 'local'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('Baru saja');

  const markSynced = useCallback((cloud: boolean) => {
    const nowLabel = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    setSyncStatus(cloud ? 'synced' : 'local');
    setLastSyncedAt(`Pukul ${nowLabel}`);
  }, []);

  useEffect(() => {
    async function loadInitial() {
      try {
        if (isSupabaseConfigured && supabase) {
          const {
            data: { user: authUser },
          } = await supabase.auth.getUser();

          if (!authUser) {
            setUser(null);
            setWeddingId(null);
            setIsHydrated(true);
            return;
          }

          setUser({
            id: authUser.id,
            email: authUser.email || '',
            full_name:
              (authUser.user_metadata?.full_name as string) ||
              authUser.email?.split('@')[0] ||
              'Pengguna',
          });

          const { data: membership } = await supabase
            .from('wedding_members')
            .select('wedding_id, role')
            .eq('user_id', authUser.id)
            .limit(1)
            .maybeSingle();

          if (!membership?.wedding_id) {
            if (!PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
              router.push('/onboarding');
            }
            setIsHydrated(true);
            return;
          }

          const activeWeddingId = membership.wedding_id as string;
          setWeddingId(activeWeddingId);

          const [
            weddingRes,
            tasksRes,
            budgetRes,
            vendorsRes,
            guestsRes,
            extraRes,
          ] = await Promise.all([
            supabase
              .from('weddings')
              .select('*')
              .eq('id', activeWeddingId)
              .single(),
            supabase
              .from('tasks')
              .select('*')
              .eq('wedding_id', activeWeddingId)
              .order('created_at', { ascending: false }),
            supabase
              .from('budget_items')
              .select('*')
              .eq('wedding_id', activeWeddingId)
              .order('created_at', { ascending: false }),
            supabase
              .from('vendors')
              .select('*')
              .eq('wedding_id', activeWeddingId)
              .order('created_at', { ascending: false }),
            supabase
              .from('guests')
              .select('*')
              .eq('wedding_id', activeWeddingId)
              .order('created_at', { ascending: false }),
            supabase
              .from('checklists_extra')
              .select('*')
              .eq('wedding_id', activeWeddingId)
              .order('created_at', { ascending: false }),
          ]);

          const loadedSettings =
            (weddingRes.data as WeddingSettings | null) || INITIAL_SETTINGS;
          if (loadedSettings.theme_color) {
            setThemeIdState(loadedSettings.theme_color);
            document.documentElement.setAttribute(
              'data-theme',
              loadedSettings.theme_color
            );
          }
          setState({
            settings: loadedSettings,
            tasks: (tasksRes.data as WeddingTask[]) || [],
            budgetItems: (budgetRes.data as BudgetItem[]) || [],
            vendors: (vendorsRes.data as Vendor[]) || [],
            guests: (guestsRes.data as Guest[]) || [],
            extraChecklists: (extraRes.data as ExtraChecklistItem[]) || [],
            activeCollaborator:
              membership.role === 'pria' ? 'pria' : 'wanita',
          });
          markSynced(true);
          setIsHydrated(true);
          return;
        }

        // Mode Demo Lokal (tanpa Supabase)
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
          }));
        }
      } catch (err) {
        console.error('Gagal memuat data awal:', err);
      } finally {
        setIsHydrated(true);
      }
    }

    loadInitial();
  }, [pathname, router, markSynced]);

  const persistLocal = useCallback(
    (next: PersistedState) => {
      if (weddingId && isSupabaseConfigured) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSyncStatus('syncing');
        setTimeout(() => markSynced(false), 300);
      } catch (err) {
        console.error('Gagal menyimpan ke localStorage:', err);
      }
    },
    [weddingId, markSynced]
  );

  const runCloudMutation = useCallback(
    async (op: () => PromiseLike<unknown>) => {
      if (!weddingId || !supabase) return;
      setSyncStatus('syncing');
      try {
        await op();
        markSynced(true);
      } catch (err) {
        console.error('Gagal sinkronisasi Supabase:', err);
        markSynced(true);
      }
    },
    [weddingId, markSynced]
  );

  const updateAndPersist = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setState((prev) => {
        const next = updater(prev);
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const setActiveCollaborator = useCallback(
    (role: CollaboratorRole) => {
      updateAndPersist((prev) => ({ ...prev, activeCollaborator: role }));
    },
    [updateAndPersist]
  );

  const updateSettings = useCallback(
    (updates: Partial<WeddingSettings>) => {
      const updatedAt = new Date().toISOString();
      updateAndPersist((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...updates,
          updated_at: updatedAt,
        },
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('weddings')
            .update({ ...updates, updated_at: updatedAt })
            .eq('id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const addTask = useCallback(
    (task: Omit<WeddingTask, 'id'>) => {
      const id = makeRowId('t', Boolean(weddingId));
      const newTask: WeddingTask = {
        ...task,
        id,
        updated_by: state.activeCollaborator,
      };
      updateAndPersist((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!.from('tasks').insert({
            ...newTask,
            due_date: newTask.due_date || null,
            wedding_id: weddingId,
          })
        );
      }
    },
    [updateAndPersist, weddingId, state.activeCollaborator, runCloudMutation]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<WeddingTask>) => {
      updateAndPersist((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? { ...t, ...updates, updated_by: prev.activeCollaborator }
            : t
        ),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('tasks')
            .update({
              ...updates,
              due_date:
                updates.due_date === '' ? null : updates.due_date,
              updated_by: state.activeCollaborator,
            })
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, state.activeCollaborator, runCloudMutation]
  );

  const deleteTask = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('tasks')
            .delete()
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const toggleTaskDone = useCallback(
    (id: string) => {
      const target = state.tasks.find((t) => t.id === id);
      const nextStatus =
        target?.status === 'Selesai' ? 'Belum Mulai' : 'Selesai';
      updateTask(id, { status: nextStatus });
    },
    [state.tasks, updateTask]
  );

  const addBudgetItem = useCallback(
    (item: Omit<BudgetItem, 'id'>) => {
      const id = makeRowId('b', Boolean(weddingId));
      const newItem: BudgetItem = { ...item, id };
      updateAndPersist((prev) => ({
        ...prev,
        budgetItems: [newItem, ...prev.budgetItems],
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!.from('budget_items').insert({
            ...newItem,
            due_date: newItem.due_date || null,
            vendor_id: newItem.vendor_id || null,
            wedding_id: weddingId,
          })
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const updateBudgetItem = useCallback(
    (id: string, updates: Partial<BudgetItem>) => {
      updateAndPersist((prev) => ({
        ...prev,
        budgetItems: prev.budgetItems.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('budget_items')
            .update({
              ...updates,
              due_date: updates.due_date === '' ? null : updates.due_date,
              vendor_id: updates.vendor_id === '' ? null : updates.vendor_id,
            })
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const deleteBudgetItem = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        budgetItems: prev.budgetItems.filter((b) => b.id !== id),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('budget_items')
            .delete()
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const addVendor = useCallback(
    (vendor: Omit<Vendor, 'id'>) => {
      const id = makeRowId('v', Boolean(weddingId));
      const newVendor: Vendor = { ...vendor, id };
      updateAndPersist((prev) => ({
        ...prev,
        vendors: [newVendor, ...prev.vendors],
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!.from('vendors').insert({
            ...newVendor,
            wedding_id: weddingId,
          })
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const updateVendor = useCallback(
    (id: string, updates: Partial<Vendor>) => {
      updateAndPersist((prev) => ({
        ...prev,
        vendors: prev.vendors.map((v) => (v.id === id ? { ...v, ...updates } : v)),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('vendors')
            .update(updates)
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const deleteVendor = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        vendors: prev.vendors.filter((v) => v.id !== id),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('vendors')
            .delete()
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const addGuest = useCallback(
    (guest: Omit<Guest, 'id'>) => {
      const id = makeRowId('g', Boolean(weddingId));
      const newGuest: Guest = { ...guest, id };
      updateAndPersist((prev) => ({
        ...prev,
        guests: [newGuest, ...prev.guests],
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!.from('guests').insert({
            ...newGuest,
            wedding_id: weddingId,
          })
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const updateGuest = useCallback(
    (id: string, updates: Partial<Guest>) => {
      updateAndPersist((prev) => ({
        ...prev,
        guests: prev.guests.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('guests')
            .update(updates)
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const deleteGuest = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        guests: prev.guests.filter((g) => g.id !== id),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('guests')
            .delete()
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const addExtraItem = useCallback(
    (item: Omit<ExtraChecklistItem, 'id'>) => {
      const id = makeRowId('ex', Boolean(weddingId));
      const newItem: ExtraChecklistItem = { ...item, id };
      updateAndPersist((prev) => ({
        ...prev,
        extraChecklists: [newItem, ...prev.extraChecklists],
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!.from('checklists_extra').insert({
            ...newItem,
            wedding_id: weddingId,
          })
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const updateExtraItem = useCallback(
    (id: string, updates: Partial<ExtraChecklistItem>) => {
      updateAndPersist((prev) => ({
        ...prev,
        extraChecklists: prev.extraChecklists.map((e) =>
          e.id === id ? { ...e, ...updates } : e
        ),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('checklists_extra')
            .update(updates)
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const deleteExtraItem = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        extraChecklists: prev.extraChecklists.filter((e) => e.id !== id),
      }));
      if (weddingId && supabase) {
        runCloudMutation(() =>
          supabase!
            .from('checklists_extra')
            .delete()
            .eq('id', id)
            .eq('wedding_id', weddingId)
        );
      }
    },
    [updateAndPersist, weddingId, runCloudMutation]
  );

  const toggleExtraItem = useCallback(
    (id: string) => {
      const target = state.extraChecklists.find((e) => e.id === id);
      updateExtraItem(id, { is_checked: !target?.is_checked });
    },
    [state.extraChecklists, updateExtraItem]
  );

  const resetDemoData = useCallback(() => {
    persistLocal(DEFAULT_STATE);
    setState(DEFAULT_STATE);
  }, [persistLocal]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setWeddingId(null);
    router.push('/login');
    router.refresh();
  }, [router]);

  return (
    <WeddingContext.Provider
      value={{
        ...state,
        isHydrated,
        syncStatus,
        lastSyncedAt,
        user,
        weddingId,
        themeId,
        setThemeId,
        setActiveCollaborator,
        updateSettings,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskDone,
        addBudgetItem,
        updateBudgetItem,
        deleteBudgetItem,
        addVendor,
        updateVendor,
        deleteVendor,
        addGuest,
        updateGuest,
        deleteGuest,
        addExtraItem,
        updateExtraItem,
        deleteExtraItem,
        toggleExtraItem,
        resetDemoData,
        signOut,
      }}
    >
      {children}
    </WeddingContext.Provider>
  );
}

export function useWedding() {
  const ctx = useContext(WeddingContext);
  if (!ctx) {
    throw new Error('useWedding harus digunakan di dalam WeddingProvider');
  }
  return ctx;
}
