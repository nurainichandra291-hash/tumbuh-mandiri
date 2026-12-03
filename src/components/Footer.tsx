import React from 'react';
import type { AppMode } from './Header';

interface FooterProps {
  onChangeMode: (next: AppMode) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onChangeMode, onNavigateSection }) => {
  return (
    <footer className="border-t border-[#E3E8E1] bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#1F2924]">
            TUMBUH MANDIRI · Sistem Evaluasi Kemandirian Anak Usia Dini
          </p>
          <p className="text-xs text-[#58675E] mt-1">
            Setiap Anak Bertumbuh, Setiap Kemandirian Terpantau.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4D5D53]">
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('beranda');
            }}
            className="hover:text-[#1F2924] cursor-pointer"
          >
            Dashboard Orang Tua
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('teacher')}
            className="hover:text-[#1F2924] cursor-pointer"
          >
            Dashboard Guru
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeMode('parent');
              onNavigateSection('panduan-skala');
            }}
            className="hover:text-[#1F2924] cursor-pointer"
          >
            Panduan Skala
          </button>
        </div>
      </div>
    </footer>
  );
};
