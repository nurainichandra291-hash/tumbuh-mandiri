import React from 'react';
import { LayoutDashboard, ArrowLeft } from 'lucide-react';

export type AppMode = 'parent' | 'teacher';

interface HeaderProps {
  mode: AppMode;
  onChangeMode: (next: AppMode) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onChangeMode,
  onNavigateSection,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E3E8E1]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            onChangeMode('parent');
            onNavigateSection('beranda');
          }}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#1F2924] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6B52] rounded-md px-1"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="8" fill="#E2ECE4" />
            <path
              d="M14 21V12M14 14C14 10.5 16.5 8 20.5 8C20.5 11.5 18 14 14 14ZM14 16.5C14 13.5 11.5 11 7.5 11C7.5 14.5 10 16.5 14 16.5Z"
              stroke="#2F5741"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>TUMBUH MANDIRI</span>
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D5D53]"
        >
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('beranda');
            }}
            className="hover:text-[#1F2924] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('laporan-evaluasi');
            }}
            className="hover:text-[#1F2924] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hasil Evaluasi
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('aspek-kemandirian');
            }}
            className="hover:text-[#1F2924] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Aspek Kemandirian
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('panduan-skala');
            }}
            className="hover:text-[#1F2924] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Panduan Skala
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          {mode === 'parent' ? (
            <button
              type="button"
              onClick={() => onChangeMode('teacher')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#3D6B52] hover:bg-[#2F5741] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6B52] focus-visible:ring-offset-2"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dashboard Guru</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onChangeMode('parent')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#2F5741] bg-[#E2ECE4] hover:bg-[#D2E2D6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6B52] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dashboard Orang Tua</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
