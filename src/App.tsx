import { useCallback, useEffect, useState } from 'react';
import { Header, type AppMode } from './components/Header';
import { ParentDashboard } from './components/ParentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { Footer } from './components/Footer';
import { fetchEvaluations, fetchStudents } from './lib/api';
import type { EvaluationRecord, Student } from './types/evaluation';

export default function App() {
  const [mode, setMode] = useState<AppMode>('parent');
  const [students, setStudents] = useState<Student[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAllData = useCallback(async () => {
    try {
      const [studentsData, evaluationsData] = await Promise.all([
        fetchStudents(),
        fetchEvaluations(),
      ]);
      setStudents(studentsData);
      setEvaluations(evaluationsData);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Gagal memuat data evaluasi dari server.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const handleNavigateSection = (sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1F2924]">
      <Header
        mode={mode}
        onChangeMode={(next) => {
          setMode(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1">
        {loadError && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6">
            <div className="rounded-xl border border-[#EFCBB6] bg-[#FCECE2] text-[#8C492B] px-4 py-3 flex items-center justify-between gap-4 text-sm">
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => void loadAllData()}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#EFCBB6] rounded-lg cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {mode === 'parent' ? (
          <ParentDashboard
            students={students}
            evaluations={evaluations}
            isLoading={isLoading}
          />
        ) : (
          <TeacherDashboard
            students={students}
            evaluations={evaluations}
            onRefreshData={loadAllData}
          />
        )}
      </main>

      <Footer
        onChangeMode={(next) => {
          setMode(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSection={handleNavigateSection}
      />
    </div>
  );
}
