import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Printer,
  Search,
  UserCheck,
  MessageSquareHeart,
  Lightbulb,
  History,
  CheckCircle2,
  Award,
  Sprout,
  HelpCircle,
} from 'lucide-react';
import {
  DOMAIN_META,
  INDEPENDENCE_INDICATORS,
  RATING_DETAILS,
  RATING_ORDER,
  calculateAverageScore,
  getOverallCategory,
  type DomainKey,
  type EvaluationRecord,
  type RatingCode,
  type Student,
} from '../types/evaluation';
import { formatTanggalIndonesia } from '../lib/api';
import { RatingIndicator } from './RatingBadge';
import { ResilientImage } from './ResilientImage';

interface ParentDashboardProps {
  students: Student[];
  evaluations: EvaluationRecord[];
  isLoading: boolean;
}

const HERO_IMAGE = '/src/assets/images/hero_tumbuh_mandiri_1796270699716.jpg';

const ACTIVITY_SHOWCASE = [
  {
    id: 'sepatu',
    domain: 'Kemandirian Diri',
    title: 'Belajar Memakai Sepatu',
    description:
      'Anak berlatih memasang, merekatkan tali atau velcro, serta menata sepatu di rak kelas secara tertib tanpa bantuan.',
    image: '/src/assets/images/ilustrasi_pakai_sepatu_1796270700258.jpg',
    surface: 'bg-[#F1F6F2]',
  },
  {
    id: 'cuci-tangan',
    domain: 'Kebersihan Tubuh',
    title: 'Mencuci Tangan dengan Sabun',
    description:
      'Anak terbiasa mencuci tangan sebelum makan dan sesudah bermain dengan langkah bersih dan rapi.',
    image: '/src/assets/images/ilustrasi_cuci_tangan_1796270700187.jpg',
    surface: 'bg-[#EFF6FB]',
  },
  {
    id: 'rapikan-mainan',
    domain: 'Tanggung Jawab',
    title: 'Merapikan Mainan Kembali',
    description:
      'Anak mengembalikan balok kayu, puzzle, dan buku cerita ke keranjang atau rak semula setelah bermain.',
    image: '/src/assets/images/ilustrasi_rapikan_mainan_1796270700884.jpg',
    surface: 'bg-[#FDF4EE]',
  },
  {
    id: 'aktivitas-mandiri',
    domain: 'Kesiapan Harian',
    title: 'Menyiapkan Tas & Bekal Mandiri',
    description:
      'Anak mampu membuka kotak bekal, menyimpan botol minum, dan merapikan tas sekolahnya sendiri.',
    image: '/src/assets/images/ilustrasi_aktivitas_mandiri_1796270700839.jpg',
    surface: 'bg-[#F6F5F0]',
  },
];

const SCALE_ICONS: Record<RatingCode, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  BB: HelpCircle,
  MB: Sprout,
  BSH: CheckCircle2,
  BSB: Award,
};

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  students,
  evaluations,
  isLoading,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-02');
  const [activeQuery, setActiveQuery] = useState<{
    studentId: string;
    date: string;
  } | null>(null);

  const reportSectionRef = useRef<HTMLElement | null>(null);

  // Initialize selection automatically once students & evaluations load
  useEffect(() => {
    if (students.length === 0) return;

    const currentValid = students.some((s) => s.id === selectedStudentId);
    const chosenId = currentValid ? selectedStudentId : students[0].id;

    const childEvals = evaluations
      .filter((ev) => ev.studentId === chosenId)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (!currentValid) {
      setSelectedStudentId(chosenId);
      const latestDate = childEvals[0]?.date ?? '2026-12-02';
      setSelectedDate(latestDate);
      setActiveQuery({ studentId: chosenId, date: latestDate });
    } else if (!activeQuery) {
      const latestDate = childEvals[0]?.date ?? selectedDate;
      setSelectedDate(latestDate);
      setActiveQuery({ studentId: chosenId, date: latestDate });
    }
  }, [students, evaluations, selectedStudentId, selectedDate, activeQuery]);

  const boysList = useMemo(
    () => students.filter((s) => s.gender === 'Laki-laki'),
    [students]
  );
  const girlsList = useMemo(
    () => students.filter((s) => s.gender === 'Perempuan'),
    [students]
  );

  const formChildDates = useMemo(() => {
    return evaluations
      .filter((ev) => ev.studentId === selectedStudentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [evaluations, selectedStudentId]);

  const handleStudentDropdownChange = (nextId: string) => {
    setSelectedStudentId(nextId);
    const nextChildEvals = evaluations
      .filter((ev) => ev.studentId === nextId)
      .sort((a, b) => b.date.localeCompare(a.date));
    if (nextChildEvals.length > 0 && !nextChildEvals.some((ev) => ev.date === selectedDate)) {
      setSelectedDate(nextChildEvals[0].date);
    }
  };

  const handleViewEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    setActiveQuery({ studentId: selectedStudentId, date: selectedDate });
    reportSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectQuickDate = (date: string) => {
    setSelectedDate(date);
    setActiveQuery({ studentId: selectedStudentId, date });
  };

  // Active report data based on activeQuery
  const queriedStudent = useMemo(() => {
    const id = activeQuery?.studentId ?? selectedStudentId;
    return students.find((s) => s.id === id) ?? null;
  }, [students, activeQuery, selectedStudentId]);

  const queriedStudentEvals = useMemo(() => {
    if (!queriedStudent) return [];
    return evaluations
      .filter((ev) => ev.studentId === queriedStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [evaluations, queriedStudent]);

  const activeEvaluation = useMemo(() => {
    if (!activeQuery) return null;
    return (
      evaluations.find(
        (ev) => ev.studentId === activeQuery.studentId && ev.date === activeQuery.date
      ) ?? null
    );
  }, [evaluations, activeQuery]);

  const reportSummary = useMemo(() => {
    if (!activeEvaluation) return null;
    const avg = calculateAverageScore(activeEvaluation.scores);
    const overallCode = getOverallCategory(avg);
    const totalIndicators = INDEPENDENCE_INDICATORS.length;
    const strongCount = INDEPENDENCE_INDICATORS.filter((ind) => {
      const code = activeEvaluation.scores[ind.id];
      return code === 'BSH' || code === 'BSB';
    }).length;

    const domainScores = (Object.keys(DOMAIN_META) as DomainKey[]).map((domainKey) => {
      const items = INDEPENDENCE_INDICATORS.filter((i) => i.domain === domainKey);
      const vals = items
        .map((i) => RATING_DETAILS[activeEvaluation.scores[i.id]]?.numericValue ?? 0)
        .filter((v) => v > 0);
      const domainAvg =
        vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      const domainCode = getOverallCategory(domainAvg);
      return {
        domainKey,
        meta: DOMAIN_META[domainKey],
        items,
        domainCode,
      };
    });

    return {
      avg,
      overallCode,
      totalIndicators,
      strongCount,
      domainScores,
    };
  }, [activeEvaluation]);

  return (
    <div className="pb-20">
      {/* Hero Section & Parent Lookup Panel */}
      <section id="beranda" className="border-b border-[#E3E8E1] bg-[#FAF9F5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column: Identity + Lookup Form */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-[#3D6B52] tracking-wide mb-3">
                  TUMBUH MANDIRI · Sistem Evaluasi Kemandirian Anak Usia Dini (5–6 Tahun)
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1F2924] leading-[1.15] tracking-tight [text-wrap:balance]">
                  Selamat Datang di Tumbuh Mandiri
                </h1>
                <p className="mt-3 text-base sm:text-lg font-medium text-[#2F5741]">
                  “Setiap Anak Bertumbuh, Setiap Kemandirian Terpantau.”
                </p>
                <p className="mt-3 text-base text-[#4D5D53] leading-relaxed max-w-xl">
                  Pantau perkembangan kemandirian buah hati melalui hasil pengamatan guru.
                  Orang tua dapat langsung melihat laporan perkembangan tanpa perlu masuk atau
                  membuat akun.
                </p>
              </div>

              {/* Parent Lookup Card */}
              <form
                onSubmit={handleViewEvaluation}
                className="no-print bg-white border border-[#DCE3DA] rounded-2xl p-5 sm:p-6"
              >
                <div className="mb-4">
                  <h2 className="text-base font-bold text-[#1F2924]">
                    Cek Laporan Kemandirian Anak
                  </h2>
                  <p className="text-sm text-[#58675E] mt-0.5">
                    Pilih nama buah hati dan tanggal pengamatan untuk menampilkan laporan guru.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="parent-student-select"
                      className="block text-sm font-semibold text-[#1F2924] mb-1.5"
                    >
                      Nama Anak
                    </label>
                    <div className="relative">
                      <select
                        id="parent-student-select"
                        value={selectedStudentId}
                        onChange={(e) => handleStudentDropdownChange(e.target.value)}
                        disabled={isLoading || students.length === 0}
                        className="w-full appearance-none bg-[#FAF9F5] border border-[#CFD8CE] text-[#1F2924] text-sm font-medium rounded-xl px-3.5 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-[#3D6B52] focus:border-[#3D6B52] cursor-pointer"
                      >
                        {students.length === 0 ? (
                          <option value="">Memuat daftar anak...</option>
                        ) : (
                          <>
                            {boysList.length > 0 && (
                              <optgroup label="Anak Laki-laki">
                                {boysList.map((child) => (
                                  <option key={child.id} value={child.id}>
                                    {child.name} ({child.group})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {girlsList.length > 0 && (
                              <optgroup label="Anak Perempuan">
                                {girlsList.map((child) => (
                                  <option key={child.id} value={child.id}>
                                    {child.name} ({child.group})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </>
                        )}
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-[#4D5D53] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="parent-date-picker"
                      className="block text-sm font-semibold text-[#1F2924] mb-1.5"
                    >
                      Tanggal Evaluasi
                    </label>
                    <div className="relative">
                      <input
                        id="parent-date-picker"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-[#1F2924] text-sm font-medium rounded-xl px-3.5 py-3 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3D6B52] focus:border-[#3D6B52]"
                      />
                    </div>
                  </div>
                </div>

                {/* Available period quick selector buttons */}
                {formChildDates.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-[#EEF2ED]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[#58675E] mr-1">
                        Periode tersedia:
                      </span>
                      {formChildDates.slice(0, 4).map((ev) => {
                        const isSelected = selectedDate === ev.date;
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => handleSelectQuickDate(ev.date)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                              isSelected
                                ? 'bg-[#E2ECE4] border-[#3D6B52] text-[#254A36]'
                                : 'bg-[#FAF9F5] border-[#DCE3DA] text-[#4D5D53] hover:bg-[#F1F6F2]'
                            }`}
                          >
                            {formatTanggalIndonesia(ev.date)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#58675E]">
                    Data pengamatan diisi langsung oleh wali kelas kelompok usia 5–6 tahun.
                  </p>
                  <button
                    type="submit"
                    disabled={isLoading || !selectedStudentId}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#3D6B52] hover:bg-[#2F5741] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6B52] focus-visible:ring-offset-2"
                  >
                    <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Lihat Hasil Evaluasi</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Hero Classroom Illustration */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-[#DCE3DA] bg-[#F1F6F2] flex flex-col">
                <div className="flex-1 min-h-[280px] lg:min-h-0">
                  <ResilientImage
                    src={HERO_IMAGE}
                    alt="Ilustrasi anak usia dini belajar mandiri memakai sepatu dan merawat tanaman di kelas PAUD"
                    fallbackTitle="Suasana Kelas Tumbuh Mandiri"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-5 py-3.5 bg-white border-t border-[#E6ECE5] flex items-center justify-between gap-4 text-xs text-[#58675E]">
                  <span>Aktivitas kemandirian harian di kelas</span>
                  <span className="tabular-nums font-medium text-[#2F5741]">Usia 5–6 Tahun</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evaluation Report Section */}
      <section
        id="laporan-evaluasi"
        ref={reportSectionRef}
        className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#3D6B52] mb-1">
              Laporan Pengamatan Guru
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924]">
              Hasil Evaluasi Kemandirian Anak
            </h2>
          </div>

          {activeEvaluation && (
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#2F5741] bg-white border border-[#CFD8CE] hover:bg-[#F1F6F2] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Cetak Laporan</span>
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="bg-white border border-[#DCE3DA] rounded-2xl p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-[#EEF2ED] rounded w-1/3" />
              <div className="h-4 bg-[#EEF2ED] rounded w-1/2" />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
                <div className="h-20 bg-[#F1F6F2] rounded-xl" />
                <div className="h-20 bg-[#EFF6FB] rounded-xl" />
                <div className="h-20 bg-[#FDF4EE] rounded-xl" />
                <div className="h-20 bg-[#F6F5F0] rounded-xl" />
              </div>
            </div>
          </div>
        ) : !queriedStudent ? (
          <div className="bg-white border border-[#DCE3DA] rounded-2xl p-8 text-center">
            <p className="text-base font-medium text-[#1F2924]">
              Silakan pilih nama anak terlebih dahulu pada formulir di atas.
            </p>
          </div>
        ) : !activeEvaluation || !reportSummary ? (
          <div className="bg-white border border-[#DCE3DA] rounded-2xl p-6 sm:p-8">
            <div className="max-w-2xl">
              <h3 className="text-lg font-bold text-[#1F2924]">
                Belum Ada Catatan Evaluasi pada Tanggal Ini
              </h3>
              <p className="mt-2 text-sm text-[#4D5D53] leading-relaxed">
                Untuk <span className="font-semibold text-[#1F2924]">{queriedStudent.name}</span>{' '}
                pada tanggal{' '}
                <span className="font-semibold text-[#1F2924] tabular-nums">
                  {formatTanggalIndonesia(activeQuery?.date ?? selectedDate)}
                </span>
                , belum terdapat laporan evaluasi yang diinput oleh guru.
              </p>

              {queriedStudentEvals.length > 0 ? (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#58675E] mb-2.5">
                    Pilih salah satu tanggal evaluasi yang sudah tersedia untuk{' '}
                    {queriedStudent.name}:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {queriedStudentEvals.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudentId(queriedStudent.id);
                          setSelectedDate(ev.date);
                          setActiveQuery({ studentId: queriedStudent.id, date: ev.date });
                        }}
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#2F5741] bg-[#F1F6F2] hover:bg-[#E2ECE4] border border-[#C8DCCD] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                      >
                        <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {formatTanggalIndonesia(ev.date)} ({ev.periodLabel})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#58675E]">
                  Guru belum menambahkan catatan evaluasi untuk anak ini.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="print-report bg-white border border-[#DCE3DA] rounded-2xl overflow-hidden">
            {/* Student Profile Header */}
            <div className="p-6 sm:p-8 border-b border-[#E7ECE6] bg-[#FCFBF8]">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#58675E] mb-1.5">
                    <span>{queriedStudent.group}</span>
                    <span aria-hidden="true">·</span>
                    <span>{queriedStudent.gender}</span>
                    <span aria-hidden="true">·</span>
                    <span>Usia {queriedStudent.ageLabel}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#1F2924]">
                    {queriedStudent.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#4D5D53]">
                    Orang Tua / Wali: {queriedStudent.parentName}
                  </p>
                </div>

                <div className="flex flex-col md:items-end gap-2">
                  <RatingIndicator code={reportSummary.overallCode} />
                  <div className="text-xs text-[#58675E] flex flex-wrap md:justify-end items-center gap-x-2 gap-y-1 tabular-nums">
                    <span>Tanggal: {formatTanggalIndonesia(activeEvaluation.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeEvaluation.periodLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Pengamat: {activeEvaluation.teacherName}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-[#E7ECE6] divide-y sm:divide-y-0 sm:divide-x divide-[#E7ECE6]">
              <div className="p-5 bg-[#F1F6F2]/55">
                <p className="text-xs font-medium text-[#58675E]">Capaian Keseluruhan</p>
                <p className="mt-1.5 text-lg font-bold text-[#1F2924]">
                  {RATING_DETAILS[reportSummary.overallCode].label}
                </p>
                <p className="mt-0.5 text-xs text-[#2F5741] tabular-nums">
                  Skor rata-rata {reportSummary.avg.toFixed(2)} dari 4,00
                </p>
              </div>

              <div className="p-5 bg-[#EFF6FB]/55">
                <p className="text-xs font-medium text-[#58675E]">Indikator Mandiri Konsisten</p>
                <p className="mt-1.5 text-lg font-bold text-[#1F2924] tabular-nums">
                  {reportSummary.strongCount} / {reportSummary.totalIndicators} Indikator
                </p>
                <p className="mt-0.5 text-xs text-[#2D6488]">
                  Capaian BSH dan BSB
                </p>
              </div>

              <div className="p-5 bg-[#FDF4EE]/55">
                <p className="text-xs font-medium text-[#58675E]">Kebersihan &amp; Kerapian</p>
                <p className="mt-1.5 text-lg font-bold text-[#1F2924]">
                  {
                    RATING_DETAILS[
                      reportSummary.domainScores[0]?.domainCode ?? reportSummary.overallCode
                    ].shortLabel
                  }
                </p>
                <p className="mt-0.5 text-xs text-[#9A5233]">
                  Sepatu, cuci tangan, mainan
                </p>
              </div>

              <div className="p-5 bg-[#FAF9F5]">
                <p className="text-xs font-medium text-[#58675E]">Sosial &amp; Inisiatif</p>
                <p className="mt-1.5 text-lg font-bold text-[#1F2924]">
                  {
                    RATING_DETAILS[
                      reportSummary.domainScores[2]?.domainCode ?? reportSummary.overallCode
                    ].shortLabel
                  }
                </p>
                <p className="mt-0.5 text-xs text-[#5A5342]">
                  Antre, komunikasi, ketuntasan
                </p>
              </div>
            </div>

            {/* 4 Domains Detailed Breakdown */}
            <div className="p-6 sm:p-8 space-y-8">
              <div>
                <h4 className="text-lg font-bold text-[#1F2924]">
                  Rincian Aspek Kemandirian Anak
                </h4>
                <p className="text-sm text-[#58675E] mt-0.5">
                  Penilaian berdasarkan pengamatan langsung guru selama kegiatan belajar dan
                  bermain di sekolah.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {reportSummary.domainScores.map(({ domainKey, meta, items, domainCode }) => (
                  <div
                    key={domainKey}
                    className={`rounded-xl border ${meta.borderClass} ${meta.surfaceClass} p-5 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2 pb-3.5 border-b border-black/8">
                        <div>
                          <h5 className={`text-base font-bold ${meta.accentTextClass}`}>
                            {meta.label}
                          </h5>
                          <p className="text-xs text-[#4D5D53] mt-0.5">{meta.subtitle}</p>
                        </div>
                        <RatingIndicator code={domainCode} compact />
                      </div>

                      <div className="divide-y divide-black/6 mt-2">
                        {items.map((indicator) => {
                          const scoreCode = activeEvaluation.scores[indicator.id] ?? 'BSH';
                          const scoreIdx = RATING_ORDER.indexOf(scoreCode);
                          return (
                            <div key={indicator.id} className="py-3.5 first:pt-2 last:pb-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-[#1F2924]">
                                  {indicator.title}
                                </p>
                                <span className="text-xs font-semibold text-[#2F5741]">
                                  {scoreCode} · {RATING_DETAILS[scoreCode].label}
                                </span>
                              </div>
                              <p className="text-xs text-[#4D5D53] mt-1 leading-relaxed">
                                {indicator.description}
                              </p>
                              {/* 4-step segmented progress visual */}
                              <div
                                className="mt-2.5 grid grid-cols-4 gap-1.5"
                                aria-label={`Tingkat capaian ${RATING_DETAILS[scoreCode].label}`}
                              >
                                {RATING_ORDER.map((stepCode, idx) => {
                                  const filled = idx <= scoreIdx;
                                  return (
                                    <div key={stepCode} className="space-y-1">
                                      <div
                                        className={`h-1.5 rounded-full transition-colors ${
                                          filled ? 'bg-[#3D6B52]' : 'bg-black/10'
                                        }`}
                                      />
                                      <span
                                        className={`block text-[11px] tabular-nums ${
                                          stepCode === scoreCode
                                            ? 'font-bold text-[#1F2924]'
                                            : 'text-[#6B776F]'
                                        }`}
                                      >
                                        {stepCode}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Teacher Notes & Home Tip */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="rounded-xl border border-[#DCE3DA] bg-[#FAF9F5] p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1F2924] mb-2">
                    <MessageSquareHeart
                      className="w-4 h-4 text-[#3D6B52] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Catatan Pengamatan Guru</span>
                  </div>
                  <p className="text-sm text-[#36423B] leading-relaxed">
                    {activeEvaluation.teacherNote ||
                      'Guru mengamati anak mengikuti kegiatan harian dengan baik dan penuh semangat.'}
                  </p>
                  <p className="mt-3 text-xs font-medium text-[#58675E] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Dicatat oleh {activeEvaluation.teacherName}</span>
                  </p>
                </div>

                <div className="rounded-xl border border-[#CFE2F0] bg-[#EFF6FB] p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1F2924] mb-2">
                    <Lightbulb
                      className="w-4 h-4 text-[#2D6488] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Saran Pendampingan di Rumah</span>
                  </div>
                  <p className="text-sm text-[#2D4555] leading-relaxed">
                    {activeEvaluation.homeTip ||
                      'Berikan kesempatan anak melakukan kebiasaan kecil secara mandiri setiap hari dengan pujian hangat.'}
                  </p>
                </div>
              </div>

              {/* Evaluation History for this Child */}
              {queriedStudentEvals.length > 1 && (
                <div className="no-print pt-6 border-t border-[#E7ECE6]">
                  <div className="flex items-center gap-2 mb-3">
                    <History className="w-4 h-4 text-[#3D6B52]" aria-hidden="true" />
                    <h4 className="text-sm font-bold text-[#1F2924]">
                      Riwayat Periode Evaluasi {queriedStudent.name}
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E3E8E1] text-xs font-semibold text-[#58675E]">
                          <th className="py-2.5 pr-4">Tanggal</th>
                          <th className="py-2.5 pr-4">Periode</th>
                          <th className="py-2.5 pr-4">Capaian</th>
                          <th className="py-2.5 pr-4">Rata-rata</th>
                          <th className="py-2.5 text-right">Tindakan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2ED]">
                        {queriedStudentEvals.map((ev) => {
                          const avg = calculateAverageScore(ev.scores);
                          const code = getOverallCategory(avg);
                          const isCurrent = ev.id === activeEvaluation.id;
                          return (
                            <tr
                              key={ev.id}
                              className={isCurrent ? 'bg-[#F1F6F2]/70' : 'hover:bg-[#FAF9F5]'}
                            >
                              <td className="py-3 pr-4 font-medium text-[#1F2924] tabular-nums whitespace-nowrap">
                                {formatTanggalIndonesia(ev.date)}
                              </td>
                              <td className="py-3 pr-4 text-[#4D5D53] whitespace-nowrap">
                                {ev.periodLabel}
                              </td>
                              <td className="py-3 pr-4">
                                <RatingIndicator code={code} compact />
                              </td>
                              <td className="py-3 pr-4 font-medium text-[#1F2924] tabular-nums">
                                {avg.toFixed(2)} / 4,00
                              </td>
                              <td className="py-3 text-right">
                                {isCurrent ? (
                                  <span className="text-xs font-semibold text-[#3D6B52]">
                                    Sedang Ditampilkan
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedStudentId(ev.studentId);
                                      setSelectedDate(ev.date);
                                      setActiveQuery({
                                        studentId: ev.studentId,
                                        date: ev.date,
                                      });
                                    }}
                                    className="text-xs font-semibold text-[#2D6488] hover:underline cursor-pointer whitespace-nowrap"
                                  >
                                    Buka Laporan
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4 Activity Illustrations Section */}
      <section
        id="aspek-kemandirian"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16"
      >
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold tracking-wide text-[#3D6B52] mb-1">
            Pembiasaan Usia 5–6 Tahun
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] [text-wrap:balance]">
            Aktivitas Kemandirian yang Dipantau Setiap Hari
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#4D5D53] leading-relaxed">
            Kemandirian anak dibangun melalui rutinitas kecil yang dilakukan berulang dengan
            dukungan penuh kasih dari guru di sekolah dan orang tua di rumah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ACTIVITY_SHOWCASE.map((item) => (
            <article
              key={item.id}
              className={`rounded-2xl border border-[#DCE3DA] ${item.surface} overflow-hidden flex flex-col`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-black/6 bg-white">
                <ResilientImage
                  src={item.image}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#58675E] mb-1">{item.domain}</p>
                <h3 className="text-base font-bold text-[#1F2924]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4D5D53] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Scale Guide Section */}
      <section id="panduan-skala" className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-16">
        <div className="bg-white border border-[#DCE3DA] rounded-2xl p-6 sm:p-8">
          <div className="max-w-2xl mb-6">
            <p className="text-xs font-semibold tracking-wide text-[#3D6B52] mb-1">
              Panduan Membaca Laporan
            </p>
            <h2 className="text-2xl font-bold text-[#1F2924]">
              Mengenal Empat Tahap Perkembangan Kemandirian
            </h2>
            <p className="mt-1.5 text-sm text-[#4D5D53]">
              Setiap anak memiliki laju tumbuh kembang yang unik. Skala ini membantu orang tua
              memahami tingkat dukungan yang dibutuhkan buah hati.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RATING_ORDER.map((code) => {
              const meta = RATING_DETAILS[code];
              const Icon = SCALE_ICONS[code];
              return (
                <div
                  key={code}
                  className="rounded-xl border border-[#E5EAE4] bg-[#FAF9F5] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-bold text-[#1F2924]">{meta.code}</span>
                      <Icon className="w-4 h-4 text-[#3D6B52]" aria-hidden={true} />
                    </div>
                    <h3 className="text-sm font-bold text-[#2F5741]">{meta.label}</h3>
                    <p className="mt-1.5 text-xs text-[#4D5D53] leading-relaxed">
                      {meta.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
