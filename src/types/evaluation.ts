export type Gender = 'Laki-laki' | 'Perempuan';

export type RatingCode = 'BB' | 'MB' | 'BSH' | 'BSB';

export type DomainKey =
  | 'kebersihan_diri'
  | 'kerapian_tanggung_jawab'
  | 'sosial_emosi'
  | 'inisiatif_mandiri';

export interface IndicatorDefinition {
  id: string;
  domain: DomainKey;
  domainLabel: string;
  title: string;
  description: string;
}

export interface Student {
  id: string;
  name: string;
  gender: Gender;
  group: string;
  ageLabel: string;
  parentName: string;
  createdAt: string;
}

export interface EvaluationRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  periodLabel: string;
  teacherName: string;
  scores: Record<string, RatingCode>;
  teacherNote: string;
  homeTip: string;
  updatedAt: string;
}

export interface RatingMeta {
  code: RatingCode;
  label: string;
  shortLabel: string;
  numericValue: number;
  description: string;
  badgeText: string;
}

export const RATING_ORDER: RatingCode[] = ['BB', 'MB', 'BSH', 'BSB'];

export const RATING_DETAILS: Record<RatingCode, RatingMeta> = {
  BB: {
    code: 'BB',
    label: 'Belum Berkembang',
    shortLabel: 'Perlu Bimbingan',
    numericValue: 1,
    description:
      'Anak masih memerlukan bimbingan penuh dan pendampingan langkah demi langkah dari guru atau orang tua.',
    badgeText: 'BB · Belum Berkembang',
  },
  MB: {
    code: 'MB',
    label: 'Mulai Berkembang',
    shortLabel: 'Mulai Mandiri',
    numericValue: 2,
    description:
      'Anak mulai mencoba melakukan aktivitas secara mandiri, sesekali masih perlu diingatkan dengan lembut.',
    badgeText: 'MB · Mulai Berkembang',
  },
  BSH: {
    code: 'BSH',
    label: 'Berkembang Sesuai Harapan',
    shortLabel: 'Mandiri Baik',
    numericValue: 3,
    description:
      'Anak sudah mampu melakukan tugas kemandirian dengan baik dan konsisten tanpa perlu terus diarahkan.',
    badgeText: 'BSH · Berkembang Sesuai Harapan',
  },
  BSB: {
    code: 'BSB',
    label: 'Berkembang Sangat Baik',
    shortLabel: 'Sangat Mandiri',
    numericValue: 4,
    description:
      'Anak melakukan kebiasaan mandiri dengan penuh inisiatif dan mampu menjadi teladan bagi teman sekelas.',
    badgeText: 'BSB · Berkembang Sangat Baik',
  },
};

export const DOMAIN_META: Record<
  DomainKey,
  {
    label: string;
    subtitle: string;
    surfaceClass: string;
    borderClass: string;
    accentTextClass: string;
  }
> = {
  kebersihan_diri: {
    label: 'Kebersihan & Perawatan Diri',
    subtitle: 'Kebiasaan merawat diri sebelum dan sesudah beraktivitas',
    surfaceClass: 'bg-[#EFF6FB]',
    borderClass: 'border-[#CFE2F0]',
    accentTextClass: 'text-[#2D6488]',
  },
  kerapian_tanggung_jawab: {
    label: 'Kerapian & Tanggung Jawab',
    subtitle: 'Menjaga barang pribadi dan merapikan lingkungan main',
    surfaceClass: 'bg-[#FDF4EE]',
    borderClass: 'border-[#F2DACB]',
    accentTextClass: 'text-[#9A5233]',
  },
  sosial_emosi: {
    label: 'Kemandirian Sosial & Emosi',
    subtitle: 'Kepercayaan diri, kesabaran, dan kepatuhan aturan',
    surfaceClass: 'bg-[#F1F6F2]',
    borderClass: 'border-[#D2E2D6]',
    accentTextClass: 'text-[#2F5741]',
  },
  inisiatif_mandiri: {
    label: 'Inisiatif & Aktivitas Harian',
    subtitle: 'Keberanian mengambil keputusan dan menuntaskan tugas',
    surfaceClass: 'bg-[#F6F5F0]',
    borderClass: 'border-[#E2DFD3]',
    accentTextClass: 'text-[#5A5342]',
  },
};

export const INDEPENDENCE_INDICATORS: IndicatorDefinition[] = [
  {
    id: 'memakai_sepatu',
    domain: 'kebersihan_diri',
    domainLabel: 'Kebersihan & Perawatan Diri',
    title: 'Memakai & Melepas Sepatu Sendiri',
    description: 'Mampu memasang, merekatkan velcro/tali, dan menata sepatu di rak secara mandiri.',
  },
  {
    id: 'mencuci_tangan',
    domain: 'kebersihan_diri',
    domainLabel: 'Kebersihan & Perawatan Diri',
    title: 'Mencuci Tangan dengan Sabun',
    description: 'Membiasakan mencuci tangan memakai sabun sebelum makan dan setelah bermain di luar.',
  },
  {
    id: 'merapikan_mainan',
    domain: 'kerapian_tanggung_jawab',
    domainLabel: 'Kerapian & Tanggung Jawab',
    title: 'Merapikan Mainan Setelah Bermain',
    description: 'Mengembalikan balok, buku, dan alat bermain ke keranjang atau rak sesuai tempatnya.',
  },
  {
    id: 'menyiapkan_perlengkapan',
    domain: 'kerapian_tanggung_jawab',
    domainLabel: 'Kerapian & Tanggung Jawab',
    title: 'Mengelola Tas & Bekal Pribadi',
    description: 'Membuka dan menutup kotak bekal, menyimpan botol minum, serta merapikan tas sekolah.',
  },
  {
    id: 'mengantre_giliran',
    domain: 'sosial_emosi',
    domainLabel: 'Kemandirian Sosial & Emosi',
    title: 'Sabar Menunggu Giliran',
    description: 'Mengantre dengan tertib saat cuci tangan, mengambil alat belajar, atau bermain bersama.',
  },
  {
    id: 'mengungkapkan_kebutuhan',
    domain: 'sosial_emosi',
    domainLabel: 'Kemandirian Sosial & Emosi',
    title: 'Menyampaikan Kebutuhan dengan Santun',
    description: 'Berani berbicara kepada guru atau teman ketika membutuhkan bantuan atau izin.',
  },
  {
    id: 'menuntaskan_kegiatan',
    domain: 'inisiatif_mandiri',
    domainLabel: 'Inisiatif & Aktivitas Harian',
    title: 'Menyelesaikan Tugas Hingga Tuntas',
    description: 'Fokus menyelesaikan aktivitas belajar atau karya sederhana sebelum berpindah kegiatan.',
  },
  {
    id: 'inisiatif_membantu',
    domain: 'inisiatif_mandiri',
    domainLabel: 'Inisiatif & Aktivitas Harian',
    title: 'Berinisiatif Menjaga Lingkungan & Membantu',
    description: 'Terbiasa membantu teman atau guru merapikan kelas tanpa harus diminta terlebih dahulu.',
  },
];

export function calculateAverageScore(scores: Record<string, RatingCode>): number {
  const values = Object.values(scores).map((code) => RATING_DETAILS[code]?.numericValue ?? 0);
  if (values.length === 0) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Number((sum / values.length).toFixed(2));
}

export function getOverallCategory(avg: number): RatingCode {
  if (avg >= 3.5) return 'BSB';
  if (avg >= 2.6) return 'BSH';
  if (avg >= 1.75) return 'MB';
  return 'BB';
}
