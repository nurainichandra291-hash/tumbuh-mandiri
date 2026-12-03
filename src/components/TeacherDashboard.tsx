import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  AlertTriangle,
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
  type Gender,
  type RatingCode,
  type Student,
} from '../types/evaluation';
import {
  createStudent,
  deleteEvaluation,
  deleteStudent,
  formatTanggalIndonesia,
  saveEvaluation,
  updateEvaluation,
  updateStudent,
} from '../lib/api';
import { RatingIndicator } from './RatingBadge';

interface TeacherDashboardProps {
  students: Student[];
  evaluations: EvaluationRecord[];
  onRefreshData: () => Promise<void>;
}

type TeacherTab = 'evaluasi' | 'anak';

function createDefaultScores(): Record<string, RatingCode> {
  const initial: Record<string, RatingCode> = {};
  for (const ind of INDEPENDENCE_INDICATORS) {
    initial[ind.id] = 'BSH';
  }
  return initial;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  students,
  evaluations,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<TeacherTab>('evaluasi');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Evaluation form state
  const [editingEvalId, setEditingEvalId] = useState<string | null>(null);
  const [evalStudentId, setEvalStudentId] = useState<string>(students[0]?.id ?? '');
  const [evalDate, setEvalDate] = useState<string>('2026-12-02');
  const [evalPeriodLabel, setEvalPeriodLabel] = useState<string>('Pekan 1 Desember 2026');
  const [evalTeacherName, setEvalTeacherName] = useState<string>('Ibu Sari Dewi, S.Pd');
  const [evalScores, setEvalScores] = useState<Record<string, RatingCode>>(createDefaultScores);
  const [evalNote, setEvalNote] = useState<string>('');
  const [evalHomeTip, setEvalHomeTip] = useState<string>('');

  // Evaluation filter state
  const [evalSearch, setEvalSearch] = useState('');
  const [evalFilterGroup, setEvalFilterGroup] = useState('Semua');

  // Student management state
  const [studentSearch, setStudentSearch] = useState('');
  const [studentGenderFilter, setStudentGenderFilter] = useState<'Semua' | Gender>('Semua');
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formGender, setFormGender] = useState<Gender>('Laki-laki');
  const [formGroup, setFormGroup] = useState('Kelompok B1');
  const [formAge, setFormAge] = useState('5 tahun 8 bulan');
  const [formParent, setFormParent] = useState('');

  // In-app delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState<
    | { kind: 'student'; item: Student }
    | { kind: 'evaluation'; item: EvaluationRecord; studentName: string }
    | null
  >(null);

  const studentById = useMemo(() => {
    const map = new Map<string, Student>();
    for (const s of students) map.set(s.id, s);
    return map;
  }, [students]);

  // Keep evalStudentId valid if students list changes
  const effectiveEvalStudentId = useMemo(() => {
    if (students.some((s) => s.id === evalStudentId)) return evalStudentId;
    return students[0]?.id ?? '';
  }, [students, evalStudentId]);

  // Summary metrics
  const metrics = useMemo(() => {
    const boysCount = students.filter((s) => s.gender === 'Laki-laki').length;
    const girlsCount = students.filter((s) => s.gender === 'Perempuan').length;
    const latestDate =
      evaluations.length > 0
        ? [...evaluations].sort((a, b) => b.date.localeCompare(a.date))[0].date
        : '-';
    const avgClass =
      evaluations.length > 0
        ? evaluations.reduce((acc, ev) => acc + calculateAverageScore(ev.scores), 0) /
          evaluations.length
        : 0;
    return {
      totalStudents: students.length,
      boysCount,
      girlsCount,
      totalEvaluations: evaluations.length,
      latestDate,
      avgClass,
    };
  }, [students, evaluations]);

  const filteredEvaluations = useMemo(() => {
    const q = evalSearch.trim().toLowerCase();
    return evaluations
      .filter((ev) => {
        const child = studentById.get(ev.studentId);
        if (!child) return false;
        if (evalFilterGroup !== 'Semua' && child.group !== evalFilterGroup) return false;
        if (
          q &&
          !child.name.toLowerCase().includes(q) &&
          !ev.periodLabel.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [evaluations, studentById, evalSearch, evalFilterGroup]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (studentGenderFilter !== 'Semua' && s.gender !== studentGenderFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.group.toLowerCase().includes(q) &&
        !s.parentName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, studentSearch, studentGenderFilter]);

  const resetEvaluationForm = () => {
    setEditingEvalId(null);
    setEvalDate('2026-12-02');
    setEvalPeriodLabel('Pekan 1 Desember 2026');
    setEvalScores(createDefaultScores());
    setEvalNote('');
    setEvalHomeTip('');
  };

  const handleEditEvaluation = (ev: EvaluationRecord) => {
    setEditingEvalId(ev.id);
    setEvalStudentId(ev.studentId);
    setEvalDate(ev.date);
    setEvalPeriodLabel(ev.periodLabel);
    setEvalTeacherName(ev.teacherName);
    setEvalScores({ ...createDefaultScores(), ...ev.scores });
    setEvalNote(ev.teacherNote);
    setEvalHomeTip(ev.homeTip);
    setActiveTab('evaluasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveEvalStudentId) {
      setFeedback({ type: 'error', message: 'Pilih nama anak terlebih dahulu.' });
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const childName = studentById.get(effectiveEvalStudentId)?.name ?? 'Anak';
      if (editingEvalId) {
        await updateEvaluation(editingEvalId, {
          date: evalDate,
          periodLabel: evalPeriodLabel,
          teacherName: evalTeacherName,
          scores: evalScores,
          teacherNote: evalNote,
          homeTip: evalHomeTip,
        });
        setFeedback({
          type: 'success',
          message: `Evaluasi ${childName} pada ${formatTanggalIndonesia(evalDate)} berhasil diperbarui.`,
        });
      } else {
        const res = await saveEvaluation({
          studentId: effectiveEvalStudentId,
          date: evalDate,
          periodLabel: evalPeriodLabel,
          teacherName: evalTeacherName,
          scores: evalScores,
          teacherNote: evalNote,
          homeTip: evalHomeTip,
        });
        setFeedback({
          type: 'success',
          message: res.updatedExisting
            ? `Catatan evaluasi ${childName} untuk tanggal ${formatTanggalIndonesia(evalDate)} berhasil diperbarui.`
            : `Evaluasi baru untuk ${childName} (${formatTanggalIndonesia(evalDate)}) berhasil disimpan dan langsung tersedia bagi orang tua.`,
        });
      }
      await onRefreshData();
      resetEvaluationForm();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal menyimpan evaluasi.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openAddStudentForm = () => {
    setEditingStudentId(null);
    setFormName('');
    setFormGender('Laki-laki');
    setFormGroup('Kelompok B1');
    setFormAge('5 tahun 8 bulan');
    setFormParent('');
    setShowStudentForm(true);
  };

  const openEditStudentForm = (student: Student) => {
    setEditingStudentId(student.id);
    setFormName(student.name);
    setFormGender(student.gender);
    setFormGroup(student.group);
    setFormAge(student.ageLabel);
    setFormParent(student.parentName);
    setShowStudentForm(true);
  };

  const handleSubmitStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFeedback({ type: 'error', message: 'Nama anak wajib diisi.' });
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (editingStudentId) {
        await updateStudent(editingStudentId, {
          name: formName.trim(),
          gender: formGender,
          group: formGroup.trim() || 'Kelompok B1',
          ageLabel: formAge.trim() || '5 tahun 8 bulan',
          parentName: formParent.trim() || 'Orang Tua / Wali',
        });
        setFeedback({
          type: 'success',
          message: `Data ${formName.trim()} berhasil diperbarui.`,
        });
      } else {
        const created = await createStudent({
          name: formName.trim(),
          gender: formGender,
          group: formGroup.trim() || 'Kelompok B1',
          ageLabel: formAge.trim() || '5 tahun 8 bulan',
          parentName: formParent.trim() || 'Orang Tua / Wali',
        });
        setEvalStudentId(created.id);
        setFeedback({
          type: 'success',
          message: `Anak baru atas nama ${created.name} berhasil ditambahkan.`,
        });
      }
      await onRefreshData();
      setShowStudentForm(false);
      setEditingStudentId(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal menyimpan data anak.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (confirmDelete.kind === 'student') {
        await deleteStudent(confirmDelete.item.id);
        setFeedback({
          type: 'success',
          message: `Data ${confirmDelete.item.name} beserta riwayat evaluasinya telah dihapus.`,
        });
      } else {
        await deleteEvaluation(confirmDelete.item.id);
        setFeedback({
          type: 'success',
          message: `Laporan evaluasi ${confirmDelete.studentName} tanggal ${formatTanggalIndonesia(confirmDelete.item.date)} telah dihapus.`,
        });
      }
      await onRefreshData();
      setConfirmDelete(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal menghapus data.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-20">
      {/* Header Title & Subtext */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E3E8E1]">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#3D6B52] mb-1">
            Panel Pengelolaan Guru PAUD
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2924]">
            Dashboard Guru TUMBUH MANDIRI
          </h1>
          <p className="mt-1.5 text-sm text-[#4D5D53]">
            Kelola daftar anak usia 5–6 tahun serta catat hasil evaluasi kemandirian yang dapat
            langsung dilihat oleh orang tua.
          </p>
        </div>

        {/* Workspace Segmented Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#EAEFE9] rounded-xl self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('evaluasi')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'evaluasi'
                ? 'bg-white text-[#1F2924] shadow-xs'
                : 'text-[#4D5D53] hover:text-[#1F2924]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Input &amp; Riwayat Evaluasi</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('anak')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'anak'
                ? 'bg-white text-[#1F2924] shadow-xs'
                : 'text-[#4D5D53] hover:text-[#1F2924]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kelola Data Anak</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mt-6 rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-[#E2ECE4] border-[#B8D1BE] text-[#254A36]'
              : 'bg-[#FCECE2] border-[#EFCBB6] text-[#8C492B]'
          }`}
        >
          <span className="font-medium">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="p-1 rounded-md hover:bg-black/5 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4-Column Teacher KPI Strip */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE3DA] rounded-2xl divide-y sm:divide-y-0 sm:divide-x divide-[#E7ECE6] overflow-hidden">
        <div className="p-5">
          <p className="text-xs font-medium text-[#58675E]">Total Anak Terdaftar</p>
          <p className="mt-1 text-2xl font-bold text-[#1F2924] tabular-nums">
            {metrics.totalStudents} Anak
          </p>
          <p className="mt-0.5 text-xs text-[#4D5D53] tabular-nums">
            {metrics.boysCount} Laki-laki · {metrics.girlsCount} Perempuan
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#58675E]">Total Laporan Evaluasi</p>
          <p className="mt-1 text-2xl font-bold text-[#1F2924] tabular-nums">
            {metrics.totalEvaluations} Catatan
          </p>
          <p className="mt-0.5 text-xs text-[#4D5D53]">Tersedia untuk orang tua</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#58675E]">Rata-rata Capaian Kelas</p>
          <p className="mt-1 text-2xl font-bold text-[#1F2924] tabular-nums">
            {metrics.avgClass.toFixed(2)} / 4,00
          </p>
          <p className="mt-0.5 text-xs text-[#2F5741]">
            Kategori {RATING_DETAILS[getOverallCategory(metrics.avgClass)].label}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-[#58675E]">Pengamatan Terkini</p>
          <p className="mt-1 text-2xl font-bold text-[#1F2924] tabular-nums">
            {metrics.latestDate === '-' ? '-' : formatTanggalIndonesia(metrics.latestDate)}
          </p>
          <p className="mt-0.5 text-xs text-[#4D5D53]">Pembaruan otomatis tersimpan</p>
        </div>
      </div>

      {/* TAB 1: Input & Riwayat Evaluasi */}
      {activeTab === 'evaluasi' && (
        <div className="mt-8 space-y-10">
          {/* Input / Edit Evaluation Form */}
          <form
            onSubmit={handleSaveEvaluation}
            className="bg-white border border-[#DCE3DA] rounded-2xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E7ECE6]">
              <div>
                <h2 className="text-lg font-bold text-[#1F2924]">
                  {editingEvalId
                    ? 'Ubah Catatan Evaluasi Kemandirian'
                    : 'Input Evaluasi Kemandirian Baru'}
                </h2>
                <p className="text-sm text-[#58675E] mt-0.5">
                  Pilih nama anak, tentukan tanggal pengamatan, dan nilai setiap aspek kemandirian.
                </p>
              </div>
              {editingEvalId && (
                <button
                  type="button"
                  onClick={resetEvaluationForm}
                  className="px-3.5 py-2 text-xs font-semibold text-[#4D5D53] bg-[#FAF9F5] border border-[#CFD8CE] hover:bg-[#F1F6F2] rounded-lg cursor-pointer"
                >
                  Batalkan Ubah
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <div>
                <label
                  htmlFor="guru-eval-student"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Nama Anak
                </label>
                <select
                  id="guru-eval-student"
                  value={effectiveEvalStudentId}
                  onChange={(e) => setEvalStudentId(e.target.value)}
                  disabled={Boolean(editingEvalId) || students.length === 0}
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm font-medium text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.group})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="guru-eval-date"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Tanggal Evaluasi
                </label>
                <input
                  id="guru-eval-date"
                  type="date"
                  value={evalDate}
                  onChange={(e) => setEvalDate(e.target.value)}
                  required
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm font-medium text-[#1F2924] rounded-xl px-3 py-2.5 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>

              <div>
                <label
                  htmlFor="guru-eval-period"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Periode Evaluasi
                </label>
                <input
                  id="guru-eval-period"
                  type="text"
                  value={evalPeriodLabel}
                  onChange={(e) => setEvalPeriodLabel(e.target.value)}
                  placeholder="Misal: Pekan 1 Desember 2026"
                  required
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>

              <div>
                <label
                  htmlFor="guru-eval-teacher"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Nama Guru Pengamat
                </label>
                <input
                  id="guru-eval-teacher"
                  type="text"
                  value={evalTeacherName}
                  onChange={(e) => setEvalTeacherName(e.target.value)}
                  placeholder="Ibu Sari Dewi, S.Pd"
                  required
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>
            </div>

            {/* 4 Domain Rating Matrix */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(Object.keys(DOMAIN_META) as DomainKey[]).map((domainKey) => {
                const meta = DOMAIN_META[domainKey];
                const items = INDEPENDENCE_INDICATORS.filter((i) => i.domain === domainKey);
                return (
                  <div
                    key={domainKey}
                    className={`rounded-xl border ${meta.borderClass} ${meta.surfaceClass} p-5`}
                  >
                    <h3 className={`text-sm font-bold ${meta.accentTextClass} mb-3`}>
                      {meta.label}
                    </h3>
                    <div className="space-y-4">
                      {items.map((indicator) => {
                        const selectedCode = evalScores[indicator.id] ?? 'BSH';
                        return (
                          <div
                            key={indicator.id}
                            className="bg-white/85 border border-black/6 rounded-xl p-3.5"
                          >
                            <p className="text-sm font-semibold text-[#1F2924]">
                              {indicator.title}
                            </p>
                            <p className="text-xs text-[#58675E] mt-0.5 mb-3">
                              {indicator.description}
                            </p>
                            <div className="grid grid-cols-4 gap-1.5">
                              {RATING_ORDER.map((code) => {
                                const isActive = selectedCode === code;
                                return (
                                  <button
                                    key={code}
                                    type="button"
                                    onClick={() =>
                                      setEvalScores((prev) => ({
                                        ...prev,
                                        [indicator.id]: code,
                                      }))
                                    }
                                    className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                                      isActive
                                        ? 'bg-[#3D6B52] border-[#2F5741] text-white'
                                        : 'bg-[#FAF9F5] border-[#DCE3DA] text-[#4D5D53] hover:bg-[#F1F6F2]'
                                    }`}
                                    title={RATING_DETAILS[code].label}
                                  >
                                    {code}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Qualitative Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <label
                  htmlFor="guru-eval-note"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Catatan Pengamatan Guru
                </label>
                <textarea
                  id="guru-eval-note"
                  rows={3}
                  value={evalNote}
                  onChange={(e) => setEvalNote(e.target.value)}
                  placeholder="Tuliskan perkembangan sikap mandiri anak yang terlihat selama di sekolah..."
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>
              <div>
                <label
                  htmlFor="guru-eval-tip"
                  className="block text-xs font-semibold text-[#1F2924] mb-1.5"
                >
                  Saran Pendampingan di Rumah
                </label>
                <textarea
                  id="guru-eval-tip"
                  rows={3}
                  value={evalHomeTip}
                  onChange={(e) => setEvalHomeTip(e.target.value)}
                  placeholder="Tuliskan saran aktivitas sederhana untuk dilanjutkan orang tua di rumah..."
                  className="w-full bg-[#FAF9F5] border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={isSubmitting || students.length === 0}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#3D6B52] hover:bg-[#2F5741] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : editingEvalId
                      ? 'Perbarui Evaluasi'
                      : 'Simpan Hasil Evaluasi'}
                </span>
              </button>
            </div>
          </form>

          {/* Evaluation History Table */}
          <div className="bg-white border border-[#DCE3DA] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7ECE6]">
              <div>
                <h2 className="text-lg font-bold text-[#1F2924]">
                  Riwayat Evaluasi Tersimpan
                </h2>
                <p className="text-sm text-[#58675E]">
                  Daftar seluruh laporan evaluasi yang dapat diakses langsung oleh orang tua.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#58675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={evalSearch}
                    onChange={(e) => setEvalSearch(e.target.value)}
                    placeholder="Cari nama anak..."
                    aria-label="Cari riwayat evaluasi"
                    className="pl-9 pr-3 py-2 text-sm bg-[#FAF9F5] border border-[#CFD8CE] rounded-xl text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                  />
                </div>
                <select
                  value={evalFilterGroup}
                  onChange={(e) => setEvalFilterGroup(e.target.value)}
                  aria-label="Filter kelompok"
                  className="px-3 py-2 text-sm bg-[#FAF9F5] border border-[#CFD8CE] rounded-xl text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                >
                  <option value="Semua">Semua Kelompok</option>
                  <option value="Kelompok B1">Kelompok B1</option>
                  <option value="Kelompok B2">Kelompok B2</option>
                </select>
              </div>
            </div>

            {filteredEvaluations.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#58675E]">
                Tidak ada catatan evaluasi yang sesuai dengan pencarian.
              </div>
            ) : (
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E3E8E1] text-xs font-semibold text-[#58675E]">
                      <th className="py-3 pr-4">Tanggal</th>
                      <th className="py-3 pr-4">Nama Anak</th>
                      <th className="py-3 pr-4">Periode</th>
                      <th className="py-3 pr-4">Capaian</th>
                      <th className="py-3 pr-4 text-right">Rata-rata</th>
                      <th className="py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2ED]">
                    {filteredEvaluations.map((ev) => {
                      const child = studentById.get(ev.studentId);
                      const avg = calculateAverageScore(ev.scores);
                      const overall = getOverallCategory(avg);
                      return (
                        <tr key={ev.id} className="hover:bg-[#FAF9F5]">
                          <td className="py-3 pr-4 font-medium text-[#1F2924] tabular-nums whitespace-nowrap">
                            {formatTanggalIndonesia(ev.date)}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#1F2924]">{child?.name}</p>
                            <p className="text-xs text-[#58675E]">{child?.group}</p>
                          </td>
                          <td className="py-3 pr-4 text-[#4D5D53] whitespace-nowrap">
                            {ev.periodLabel}
                          </td>
                          <td className="py-3 pr-4">
                            <RatingIndicator code={overall} compact />
                          </td>
                          <td className="py-3 pr-4 text-right font-medium text-[#1F2924] tabular-nums whitespace-nowrap">
                            {avg.toFixed(2)}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditEvaluation(ev)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#2F5741] bg-[#F1F6F2] hover:bg-[#E2ECE4] rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Ubah</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    kind: 'evaluation',
                                    item: ev,
                                    studentName: child?.name ?? 'Anak',
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#8C492B] bg-[#FCECE2] hover:bg-[#F7DFD0] rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Kelola Data Anak */}
      {activeTab === 'anak' && (
        <div className="mt-8 space-y-6">
          <div className="bg-white border border-[#DCE3DA] rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7ECE6]">
              <div>
                <h2 className="text-lg font-bold text-[#1F2924]">Daftar Anak Usia 5–6 Tahun</h2>
                <p className="text-sm text-[#58675E]">
                  Tambah, ubah, atau hapus data anak. Perubahan akan langsung terlihat di pilihan
                  Dashboard Orang Tua.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddStudentForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3D6B52] hover:bg-[#2F5741] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tambah Data Anak</span>
              </button>
            </div>

            {/* Inline Add/Edit Student Form */}
            {showStudentForm && (
              <form
                onSubmit={handleSubmitStudent}
                className="mt-6 p-5 rounded-xl border border-[#C8DCCD] bg-[#F1F6F2]/70 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#1F2924]">
                    {editingStudentId ? 'Ubah Data Anak' : 'Tambah Anak Baru'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowStudentForm(false)}
                    className="text-xs font-semibold text-[#4D5D53] hover:text-[#1F2924] cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="std-form-name"
                      className="block text-xs font-semibold text-[#1F2924] mb-1"
                    >
                      Nama Lengkap Anak
                    </label>
                    <input
                      id="std-form-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Contoh: Kirana Putri"
                      required
                      className="w-full bg-white border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="std-form-gender"
                      className="block text-xs font-semibold text-[#1F2924] mb-1"
                    >
                      Jenis Kelamin
                    </label>
                    <select
                      id="std-form-gender"
                      value={formGender}
                      onChange={(e) => setFormGender(e.target.value as Gender)}
                      className="w-full bg-white border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="std-form-group"
                      className="block text-xs font-semibold text-[#1F2924] mb-1"
                    >
                      Kelompok / Kelas
                    </label>
                    <input
                      id="std-form-group"
                      type="text"
                      value={formGroup}
                      onChange={(e) => setFormGroup(e.target.value)}
                      placeholder="Kelompok B1"
                      className="w-full bg-white border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="std-form-age"
                      className="block text-xs font-semibold text-[#1F2924] mb-1"
                    >
                      Usia Anak
                    </label>
                    <input
                      id="std-form-age"
                      type="text"
                      value={formAge}
                      onChange={(e) => setFormAge(e.target.value)}
                      placeholder="5 tahun 8 bulan"
                      className="w-full bg-white border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="std-form-parent"
                      className="block text-xs font-semibold text-[#1F2924] mb-1"
                    >
                      Nama Orang Tua / Wali
                    </label>
                    <input
                      id="std-form-parent"
                      type="text"
                      value={formParent}
                      onChange={(e) => setFormParent(e.target.value)}
                      placeholder="Contoh: Bapak Andi & Ibu Dewi"
                      className="w-full bg-white border border-[#CFD8CE] text-sm text-[#1F2924] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStudentForm(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#4D5D53] bg-white border border-[#CFD8CE] rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#3D6B52] hover:bg-[#2F5741] rounded-xl cursor-pointer"
                  >
                    {isSubmitting
                      ? 'Menyimpan...'
                      : editingStudentId
                        ? 'Simpan Perubahan'
                        : 'Tambahkan Anak'}
                  </button>
                </div>
              </form>
            )}

            {/* Search & Gender Segmented Filter */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 bg-[#F1F6F2] rounded-xl">
                {(['Semua', 'Laki-laki', 'Perempuan'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setStudentGenderFilter(g)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      studentGenderFilter === g
                        ? 'bg-white text-[#1F2924] shadow-xs'
                        : 'text-[#4D5D53] hover:text-[#1F2924]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#58675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Cari nama anak atau wali..."
                  aria-label="Cari data anak"
                  className="pl-9 pr-3 py-2 text-sm bg-[#FAF9F5] border border-[#CFD8CE] rounded-xl text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#3D6B52]"
                />
              </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E3E8E1] text-xs font-semibold text-[#58675E]">
                    <th className="py-3 pr-4">Nama Anak</th>
                    <th className="py-3 pr-4">Jenis Kelamin</th>
                    <th className="py-3 pr-4">Kelompok</th>
                    <th className="py-3 pr-4">Usia</th>
                    <th className="py-3 pr-4">Orang Tua / Wali</th>
                    <th className="py-3 pr-4 text-right">Evaluasi</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2ED]">
                  {filteredStudents.map((student) => {
                    const evalCount = evaluations.filter(
                      (ev) => ev.studentId === student.id
                    ).length;
                    return (
                      <tr key={student.id} className="hover:bg-[#FAF9F5]">
                        <td className="py-3.5 pr-4 font-semibold text-[#1F2924] whitespace-nowrap">
                          {student.name}
                        </td>
                        <td className="py-3.5 pr-4 text-[#4D5D53] whitespace-nowrap">
                          {student.gender}
                        </td>
                        <td className="py-3.5 pr-4 text-[#4D5D53] whitespace-nowrap">
                          {student.group}
                        </td>
                        <td className="py-3.5 pr-4 text-[#4D5D53] tabular-nums whitespace-nowrap">
                          {student.ageLabel}
                        </td>
                        <td className="py-3.5 pr-4 text-[#4D5D53]">{student.parentName}</td>
                        <td className="py-3.5 pr-4 text-right tabular-nums text-[#2F5741] font-medium whitespace-nowrap">
                          {evalCount} laporan
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEvalStudentId(student.id);
                                setEditingEvalId(null);
                                setActiveTab('evaluasi');
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-[#2D6488] bg-[#EFF6FB] hover:bg-[#DFEEF9] rounded-lg cursor-pointer"
                            >
                              Nilai
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditStudentForm(student)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#2F5741] bg-[#F1F6F2] hover:bg-[#E2ECE4] rounded-lg cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Ubah</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete({ kind: 'student', item: student })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#8C492B] bg-[#FCECE2] hover:bg-[#F7DFD0] rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* In-app Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
        >
          <div className="bg-white border border-[#DCE3DA] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#FCECE2] text-[#8C492B] shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 id="confirm-delete-title" className="text-base font-bold text-[#1F2924]">
                  {confirmDelete.kind === 'student'
                    ? 'Hapus Data Anak?'
                    : 'Hapus Catatan Evaluasi?'}
                </h3>
                <p className="mt-1.5 text-sm text-[#4D5D53] leading-relaxed">
                  {confirmDelete.kind === 'student'
                    ? `Data ${confirmDelete.item.name} beserta seluruh riwayat evaluasinya akan dihapus permanen.`
                    : `Laporan evaluasi ${confirmDelete.studentName} pada tanggal ${formatTanggalIndonesia(confirmDelete.item.date)} akan dihapus permanen.`}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-semibold text-[#4D5D53] bg-[#FAF9F5] border border-[#CFD8CE] hover:bg-[#F1F6F2] rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#B6492B] hover:bg-[#96381F] rounded-xl cursor-pointer"
              >
                {isSubmitting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
