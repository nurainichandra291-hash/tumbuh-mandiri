import type { EvaluationRecord, Gender, RatingCode, Student } from '../types/evaluation.ts';

interface SeedChildConfig {
  id: string;
  name: string;
  gender: Gender;
  group: string;
  ageLabel: string;
  parentName: string;
  baseProfile: RatingCode[];
  note: string;
  tip: string;
}

const SEED_CHILDREN: SeedChildConfig[] = [
  // 8 Anak Laki-laki
  {
    id: 'std-arkan',
    name: 'Arkan Pratama',
    gender: 'Laki-laki',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 8 bulan',
    parentName: 'Bapak Hendra & Ibu Ratna',
    baseProfile: ['BSB', 'BSB', 'BSH', 'BSB', 'BSH', 'BSB', 'BSH', 'BSB'],
    note: 'Arkan menunjukkan kemandirian yang sangat baik minggu ini. Ia selalu sigap memakai sepatu sendiri dan bahkan membantu temannya merapikan balok kayu setelah jam bermain selesai.',
    tip: 'Pertahankan kebiasaan baik di rumah dengan memberi kesempatan Arkan menyiapkan tas dan botol minumnya sendiri setiap malam.',
  },
  {
    id: 'std-alif',
    name: 'Muhammad Alif',
    gender: 'Laki-laki',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 10 bulan',
    parentName: 'Bapak Yusuf & Ibu Aminah',
    baseProfile: ['BSH', 'BSB', 'BSH', 'BSH', 'BSB', 'BSH', 'BSH', 'BSH'],
    note: 'Alif sangat tertib dalam rutinitas kebersihan diri. Saat waktu makan tiba, ia langsung mengantre mencuci tangan dengan sabun tanpa perlu diingatkan guru.',
    tip: 'Ajak Alif memilih pakaian dan merapikan sepatunya di rak khusus agar rasa tanggung jawabnya semakin kuat.',
  },
  {
    id: 'std-rafa',
    name: 'Rafa Aditya',
    gender: 'Laki-laki',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 6 bulan',
    parentName: 'Bapak Dimas & Ibu Wulan',
    baseProfile: ['BSH', 'BSH', 'MB', 'BSH', 'BSH', 'MB', 'BSH', 'MB'],
    note: 'Rafa sudah terampil membuka kotak bekal dan memakai sepatunya sendiri. Saat bermain balok, sesekali ia masih perlu diingatkan dengan lembut untuk mengembalikan mainan ke keranjang.',
    tip: 'Jadikan kegiatan merapikan mainan di rumah sebagai permainan berhitung bersama agar terasa menyenangkan bagi Rafa.',
  },
  {
    id: 'std-zidan',
    name: 'Zidan Fathur',
    gender: 'Laki-laki',
    group: 'Kelompok B1',
    ageLabel: '6 tahun 0 bulan',
    parentName: 'Bapak Fajar & Ibu Lestari',
    baseProfile: ['BSB', 'BSH', 'BSB', 'BSB', 'BSH', 'BSB', 'BSB', 'BSH'],
    note: 'Zidan memiliki fokus yang sangat baik saat menuntaskan tugas prakarya. Ia juga percaya diri menyampaikan keinginannya dengan kata-kata yang sopan kepada guru dan teman.',
    tip: 'Berikan tugas kecil di rumah seperti menyiram tanaman atau menata meja makan sederhana untuk melatih inisiatifnya.',
  },
  {
    id: 'std-danish',
    name: 'Danish Putra',
    gender: 'Laki-laki',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 7 bulan',
    parentName: 'Bapak Aditya & Ibu Nita',
    baseProfile: ['MB', 'BSH', 'BSH', 'MB', 'BSH', 'BSH', 'MB', 'BSH'],
    note: 'Danish semakin percaya diri dalam berinteraksi dan sabar menunggu giliran saat mencuci tangan. Untuk merekatkan tali sepatu dan menutup tas, ia masih sesekali meminta bantuan ringan.',
    tip: 'Latih motorik halus Danish di rumah dengan aktivitas mengancingkan baju atau merekatkan perekat sepatu secara perlahan.',
  },
  {
    id: 'std-rayyan',
    name: 'Rayyan Akbar',
    gender: 'Laki-laki',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 9 bulan',
    parentName: 'Bapak Rizki & Ibu Maya',
    baseProfile: ['BSH', 'BSB', 'BSB', 'BSH', 'BSH', 'BSH', 'BSB', 'BSH'],
    note: 'Rayyan sangat antusias merapikan buku cerita ke rak perpustakaan mini kelas. Ia juga teliti menjaga barang pribadinya agar tidak tertukar dengan milik teman.',
    tip: 'Berikan pujian spesifik atas ketelitian Rayyan saat membereskan perlengkapan belajar di rumah.',
  },
  {
    id: 'std-farhan',
    name: 'Farhan Maulana',
    gender: 'Laki-laki',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 11 bulan',
    parentName: 'Bapak Agus & Ibu Rina',
    baseProfile: ['BSB', 'BSH', 'BSH', 'BSB', 'BSB', 'BSH', 'BSH', 'BSB'],
    note: 'Farhan selalu menampakkan sikap peduli dengan membantu teman yang kesulitan membawa tas atau merapikan kursi. Kemandirian hariannya berkembang sangat baik.',
    tip: 'Libatkan Farhan dalam rutinitas akhir pekan keluarga seperti membereskan kamar tidur bersama.',
  },
  {
    id: 'std-naufal',
    name: 'Naufal Rizky',
    gender: 'Laki-laki',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 5 bulan',
    parentName: 'Bapak Arif & Ibu Dewi',
    baseProfile: ['BSH', 'BSH', 'MB', 'BSH', 'MB', 'BSH', 'BSH', 'MB'],
    note: 'Naufal berani mengungkapkan keinginannya dengan bahasa yang baik dan mampu mencuci tangan dengan benar. Saat kegiatan berpindah, ia masih perlu arahan ringan untuk menuntaskan tugasnya.',
    tip: 'Gunakan pengingat waktu yang lembut di rumah, misalnya memberi aba-aba 5 menit sebelum selesai bermain.',
  },

  // 8 Anak Perempuan
  {
    id: 'std-aisyah',
    name: 'Aisyah Putri',
    gender: 'Perempuan',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 9 bulan',
    parentName: 'Bapak Budi & Ibu Siti',
    baseProfile: ['BSB', 'BSB', 'BSB', 'BSH', 'BSB', 'BSB', 'BSH', 'BSB'],
    note: 'Aisyah konsisten menjalankan seluruh rutinitas pagi dengan mandiri, mulai dari melepas dan menata sepatu di rak hingga mencuci tangan dengan langkah yang tepat.',
    tip: 'Terus beri ruang bagi Aisyah untuk membuat pilihan sederhana sendiri, seperti memilih menu bekal sehatnya.',
  },
  {
    id: 'std-naura',
    name: 'Naura Safitri',
    gender: 'Perempuan',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 7 bulan',
    parentName: 'Bapak Ilham & Ibu Kartika',
    baseProfile: ['BSH', 'BSH', 'BSB', 'BSH', 'BSH', 'BSH', 'BSH', 'BSH'],
    note: 'Naura sangat rapi ketika mengembalikan alat gambar dan mainan ke tempat semula. Ia juga mulai terbiasa menutup botol minum dengan rapat agar tidak tumpah di dalam tas.',
    tip: 'Apresiasi usaha Naura setiap kali ia menata meja belajarnya sendiri di rumah.',
  },
  {
    id: 'std-zahra',
    name: 'Zahra Aulia',
    gender: 'Perempuan',
    group: 'Kelompok B1',
    ageLabel: '6 tahun 1 bulan',
    parentName: 'Bapak Anton & Ibu Nadia',
    baseProfile: ['BSB', 'BSB', 'BSH', 'BSB', 'BSB', 'BSH', 'BSB', 'BSB'],
    note: 'Zahra menunjukkan kemandirian matang sesuai usianya. Ia tekun menyelesaikan kegiatan menggunting dan menempel hingga selesai serta senang membantu teman sebangkunya.',
    tip: 'Dorong Zahra untuk menceritakan kembali aktivitas mandirinya di sekolah saat makan malam bersama.',
  },
  {
    id: 'std-alya',
    name: 'Alya Ramadhani',
    gender: 'Perempuan',
    group: 'Kelompok B1',
    ageLabel: '5 tahun 8 bulan',
    parentName: 'Bapak Eko & Ibu Fitri',
    baseProfile: ['BSH', 'BSB', 'BSH', 'BSH', 'BSH', 'MB', 'BSH', 'BSH'],
    note: 'Alya sangat terampil merawat kebersihan diri dan selalu rapi menyimpan bekalnya. Dalam menyampaikan keinginan di depan kelompok besar, ia terus berlatih agar semakin berani.',
    tip: 'Sering-seringlah mengajak Alya berdiskusi ringan di rumah dan dengarkan pendapatnya dengan penuh perhatian.',
  },
  {
    id: 'std-kayla',
    name: 'Kayla Maharani',
    gender: 'Perempuan',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 10 bulan',
    parentName: 'Bapak Surya & Ibu Indah',
    baseProfile: ['BSB', 'BSH', 'BSB', 'BSB', 'BSH', 'BSB', 'BSB', 'BSH'],
    note: 'Kayla sangat cekatan menata sepatu, merapikan tas, dan mengantre dengan sabar. Ia menjadi contoh positif bagi teman-temannya di Kelompok B2.',
    tip: 'Beri tanggung jawab ringan di rumah seperti merawat barang kesayangannya agar karakter mandirinya makin terjaga.',
  },
  {
    id: 'std-syifa',
    name: 'Syifa Nabila',
    gender: 'Perempuan',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 6 bulan',
    parentName: 'Bapak Taufik & Ibu Putri',
    baseProfile: ['BSH', 'BSH', 'BSH', 'MB', 'BSH', 'BSH', 'MB', 'BSH'],
    note: 'Syifa sabar menunggu giliran dan rajin mencuci tangan memakai sabun. Untuk merapikan ritsleting tas ransel yang penuh, ia sesekali masih membutuhkan bantuan.',
    tip: 'Beri kesempatan Syifa berlatih membuka dan menutup tas sekolahnya sendiri tanpa terburu-buru di pagi hari.',
  },
  {
    id: 'std-amira',
    name: 'Amira Zahwa',
    gender: 'Perempuan',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 11 bulan',
    parentName: 'Bapak Dedi & Ibu Lina',
    baseProfile: ['BSB', 'BSB', 'BSH', 'BSB', 'BSB', 'BSB', 'BSH', 'BSB'],
    note: 'Amira memiliki inisiatif tinggi dalam menjaga kerapian kelas dan sangat komunikatif saat meminta izin atau bantuan dengan bahasa yang santun.',
    tip: 'Libatkan Amira dalam menyusun jadwal kegiatan akhir pekan sederhana agar keterampilan merencanakannya terasah.',
  },
  {
    id: 'std-hana',
    name: 'Hana Kirana',
    gender: 'Perempuan',
    group: 'Kelompok B2',
    ageLabel: '5 tahun 8 bulan',
    parentName: 'Bapak Bagus & Ibu Sari',
    baseProfile: ['BSH', 'BSB', 'BSB', 'BSH', 'BSH', 'BSH', 'BSH', 'BSB'],
    note: 'Hana sangat senang merapikan buku dan balok kayu bersama teman-temannya. Kebiasaan mencuci tangan dan membereskan alat makan dilakukan dengan konsisten.',
    tip: 'Ajak Hana menyiapkan pakaian sekolahnya sendiri sebelum tidur agar pagi hari berjalan lebih tenang dan mandiri.',
  },
];

const INDICATOR_IDS = [
  'memakai_sepatu',
  'mencuci_tangan',
  'merapikan_mainan',
  'menyiapkan_perlengkapan',
  'mengantre_giliran',
  'mengungkapkan_kebutuhan',
  'menuntaskan_kegiatan',
  'inisiatif_membantu',
];

function downgradeOneStep(code: RatingCode): RatingCode {
  if (code === 'BSB') return 'BSH';
  if (code === 'BSH') return 'MB';
  return 'BB';
}

export function createInitialStudents(): Student[] {
  return SEED_CHILDREN.map((c) => ({
    id: c.id,
    name: c.name,
    gender: c.gender,
    group: c.group,
    ageLabel: c.ageLabel,
    parentName: c.parentName,
    createdAt: '2026-07-15T08:00:00.000Z',
  }));
}

interface PeriodTemplate {
  date: string;
  periodLabel: string;
  stepBack: number;
  noteSuffix: string;
}

const PERIOD_TEMPLATES: PeriodTemplate[] = [
  {
    date: '2026-12-02',
    periodLabel: 'Pekan 1 Desember 2026',
    stepBack: 0,
    noteSuffix: '',
  },
  {
    date: '2026-11-25',
    periodLabel: 'Pekan 4 November 2026',
    stepBack: 1,
    noteSuffix: ' Dibanding pekan sebelumnya, perkembangan konsistensi anak terlihat semakin mantap.',
  },
  {
    date: '2026-11-18',
    periodLabel: 'Pekan 3 November 2026',
    stepBack: 2,
    noteSuffix: ' Anak menunjukkan semangat belajar mandiri selama kegiatan pagi di kelas.',
  },
];

export function createInitialEvaluations(): EvaluationRecord[] {
  const records: EvaluationRecord[] = [];

  for (const child of SEED_CHILDREN) {
    const teacherName =
      child.group === 'Kelompok B1' ? 'Ibu Sari Dewi, S.Pd' : 'Ibu Melati Kusuma, S.Pd';

    PERIOD_TEMPLATES.forEach((tpl, periodIdx) => {
      const scores: Record<string, RatingCode> = {};
      INDICATOR_IDS.forEach((indId, idx) => {
        let code = child.baseProfile[idx];
        // Slight realistic progression across weeks so parents see growth over time
        if (tpl.stepBack === 1 && idx % 3 === 0) {
          code = downgradeOneStep(code);
        } else if (tpl.stepBack === 2 && idx % 2 === 0) {
          code = downgradeOneStep(code);
        }
        scores[indId] = code;
      });

      const note =
        periodIdx === 0
          ? child.note
          : `${child.note}${tpl.noteSuffix}`;

      records.push({
        id: `eval-${child.id}-${tpl.date}`,
        studentId: child.id,
        date: tpl.date,
        periodLabel: tpl.periodLabel,
        teacherName,
        scores,
        teacherNote: note,
        homeTip: child.tip,
        updatedAt: `${tpl.date}T10:30:00.000Z`,
      });
    });
  }

  return records;
}
