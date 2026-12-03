import React from 'react';
import { Award, CheckCircle2, Sprout, HelpCircle } from 'lucide-react';
import { RATING_DETAILS, type RatingCode } from '../types/evaluation';

interface RatingLabelProps {
  code: RatingCode;
  compact?: boolean;
}

const RATING_STYLES: Record<
  RatingCode,
  {
    text: string;
    surface: string;
    border: string;
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }
> = {
  BSB: {
    text: 'text-[#254A36]',
    surface: 'bg-[#E2ECE4]',
    border: 'border-[#B8D1BE]',
    Icon: Award,
  },
  BSH: {
    text: 'text-[#245675]',
    surface: 'bg-[#E4F0F8]',
    border: 'border-[#BDD8EB]',
    Icon: CheckCircle2,
  },
  MB: {
    text: 'text-[#8C492B]',
    surface: 'bg-[#FCECE2]',
    border: 'border-[#EFCBB6]',
    Icon: Sprout,
  },
  BB: {
    text: 'text-[#5D5749]',
    surface: 'bg-[#F2EFE8]',
    border: 'border-[#DDD7C8]',
    Icon: HelpCircle,
  },
};

export const RatingIndicator: React.FC<RatingLabelProps> = ({ code, compact = false }) => {
  const meta = RATING_DETAILS[code];
  const style = RATING_STYLES[code];
  const Icon = style.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${style.surface} ${style.border} ${style.text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
      <span>{compact ? `${code} · ${meta.shortLabel}` : `${code} · ${meta.label}`}</span>
    </span>
  );
};
