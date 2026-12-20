export type CollaboratorRole = 'pria' | 'wanita';
export type PlanTier = 'free' | 'pro';
export type ThemeColorId =
  | 'sage'
  | 'rose'
  | 'terracotta'
  | 'navy'
  | 'lavender'
  | 'emerald';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
}

export type TaskPhase =
  | 'H-12 hingga H-9 Bulan'
  | 'H-8 hingga H-6 Bulan'
  | 'H-5 hingga H-3 Bulan'
  | 'H-2 hingga H-1 Bulan'
  | 'Minggu Terakhir & Hari-H';

export type TaskStatus = 'Belum Mulai' | 'Proses' | 'Selesai';
export type TaskPriority = 'Tinggi' | 'Sedang' | 'Rendah';
export type TaskPic = 'Pria' | 'Wanita' | 'Bersama' | 'WO';

export type PaymentStatus = 'Belum Bayar' | 'DP' | 'Cicilan' | 'Lunas';

export type VendorStatus =
  | 'Riset'
  | 'Survei/Tanya'
  | 'Shortlist'
  | 'Terpilih/Deal'
  | 'Ditolak';

export type GuestGroup =
  | 'Keluarga Pria'
  | 'Keluarga Wanita'
  | 'Kantor'
  | 'Teman Kuliah'
  | 'VIP';

export type InvitationType = 'Digital' | 'Cetak';
export type RsvpStatus = 'Menunggu' | 'Hadir' | 'Tidak Hadir' | 'Ragu';
export type ExtraChecklistType = 'kua' | 'seserahan' | 'panitia';

export interface WeddingSettings {
  id: string;
  owner_id?: string;
  groom_name: string;
  bride_name: string;
  wedding_date: string; // YYYY-MM-DD
  akad_time: string;
  reception_time: string;
  location: string;
  total_budget_target: number;
  plan_tier?: PlanTier;
  theme_color?: ThemeColorId;
  invite_code?: string;
  updated_at: string;
}

export interface WeddingTask {
  id: string;
  title: string;
  phase: TaskPhase;
  category: string;
  status: TaskStatus;
  priority: TaskPriority;
  pic: TaskPic;
  due_date: string; // YYYY-MM-DD
  notes: string;
  updated_by?: CollaboratorRole;
}

export interface BudgetItem {
  id: string;
  category: string;
  item_name: string;
  estimated_cost: number;
  actual_cost: number;
  paid_amount: number;
  due_date: string; // YYYY-MM-DD
  payment_status: PaymentStatus;
  vendor_id?: string | null;
  proof_url?: string;
  notes?: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  contact_number: string; // e.g. 6281234567890
  social_link: string;
  selected_package?: string;
  price_quote: number;
  status: VendorStatus;
  notes: string;
}

export interface Guest {
  id: string;
  name: string;
  group: GuestGroup;
  pax: number;
  invitation_type: InvitationType;
  rsvp_status: RsvpStatus;
  souvenir_received?: boolean;
  notes: string;
}

export interface ExtraChecklistItem {
  id: string;
  type: ExtraChecklistType;
  title: string;
  is_checked: boolean;
  notes: string;
  contact?: string;
}

export const TASK_PHASES: { phase: TaskPhase; subtitle: string }[] = [
  {
    phase: 'H-12 hingga H-9 Bulan',
    subtitle: 'Konsep, Budget, Tanggal, Venue, WO',
  },
  {
    phase: 'H-8 hingga H-6 Bulan',
    subtitle: 'Catering, Dekorasi, MUA, Busana, Fotografer',
  },
  {
    phase: 'H-5 hingga H-3 Bulan',
    subtitle: 'Dokumen KUA/Catatan Sipil, Cincin, Undangan, Souvenir, Seragam Keluarga',
  },
  {
    phase: 'H-2 hingga H-1 Bulan',
    subtitle: 'Fitting, Technical Meeting, Pre-wedding, Finalisasi Tamu',
  },
  {
    phase: 'Minggu Terakhir & Hari-H',
    subtitle: 'Gladi resik, pelunasan vendor, serah terima seserahan',
  },
];

export const WEDDING_CATEGORIES = [
  'Venue',
  'Catering',
  'Dekorasi',
  'MUA & Busana',
  'Dokumentasi',
  'Wedding Organizer',
  'Undangan & Souvenir',
  'Cincin & Seserahan',
  'Hiburan & MC',
  'KUA & Administrasi',
  'Lainnya',
];
