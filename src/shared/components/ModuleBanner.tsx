import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

interface ModuleBannerProps {
  title: string;
  subtitle: string;
  notice?: {
    tone: 'safety' | 'demo' | 'emergency';
    text: string;
  };
  rightAction?: React.ReactNode;
}

export const ModuleBanner: React.FC<ModuleBannerProps> = ({
  title,
  subtitle,
  notice,
  rightAction,
}) => {
  const noticeStyles =
    notice?.tone === 'emergency'
      ? 'bg-red-500/10 border-red-600/30 text-red-900 dark:text-red-200'
      : notice?.tone === 'demo'
        ? 'bg-amber-500/10 border-amber-600/30 text-amber-950 dark:text-amber-200'
        : 'bg-[#DFF7F0]/75 dark:bg-[#00A896]/15 border-[#00A896]/30 text-[#102A43] dark:text-slate-100';

  const NoticeIcon =
    notice?.tone === 'emergency'
      ? ShieldAlert
      : notice?.tone === 'demo'
        ? AlertTriangle
        : Info;

  return (
    <section className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 ml-module-banner">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <h1 className="text-xl sm:text-2xl font-bold text-[#102A43] dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>

      {notice && (
        <div className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs leading-relaxed ${noticeStyles}`}>
          <NoticeIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{notice.text}</span>
        </div>
      )}
    </section>
  );
};

interface VerificationLabelProps {
  verified: boolean;
  label?: string;
}

export const VerificationLabel: React.FC<VerificationLabelProps> = ({ verified, label }) => {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label || 'Verified'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      <span>{label || 'Unverified / Pending Review'}</span>
    </span>
  );
};
