import React from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Baby,
  Building2,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  Info,
  PhoneCall,
  ShieldAlert,
  Stethoscope,
  XOctagon,
} from 'lucide-react';
import { SafeImage } from '../../../shared';
import { CprProtocolId, EmergencyTopic } from '../types/emergency.types';

interface EmergencyDetailViewProps {
  topic: EmergencyTopic;
  onBack: () => void;
  onOpenCprSection?: (protocolId: CprProtocolId) => void;
  onRequestEmergencyCall?: () => void;
}

export const EmergencyDetailView: React.FC<EmergencyDetailViewProps> = ({
  topic,
  onBack,
  onOpenCprSection,
  onRequestEmergencyCall,
}) => {
  const urgencyColor =
    topic.urgencyLevel === 'Immediate 112 / Critical'
      ? 'text-red-700 dark:text-red-400'
      : topic.urgencyLevel === 'Urgent Hospital Care'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-[#008577] dark:text-emerald-400';

  return (
    <article className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-slate-100 inline-flex items-center gap-2 hover:border-[#00A896]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Emergency Topics</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {topic.relatedCprSectionId && onOpenCprSection && (
            <button
              type="button"
              onClick={() => onOpenCprSection(topic.relatedCprSectionId!)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <HeartPulse className="w-4 h-4" />
              <span>Open Step-by-Step CPR Guide</span>
            </button>
          )}

          {onRequestEmergencyCall && (
            <button
              type="button"
              onClick={onRequestEmergencyCall}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call 112</span>
            </button>
          )}
        </div>
      </div>

      {/* Section 1: What the emergency is */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {topic.filterGroup}
          </span>
          <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${urgencyColor}`}>
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{topic.urgencyLevel}</span>
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-[#102A43] dark:text-white">
          {topic.title}
        </h2>

        <div className="pt-2 space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#008577] dark:text-emerald-400 flex items-center gap-1.5">
            <Info className="w-4 h-4" />
            <span>1. What This Emergency Is</span>
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {topic.whatItIs}
          </p>
        </div>
      </section>

      {/* Sections 2 & 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>2. Common Warning Signs</span>
          </h3>
          <ul className="space-y-2">
            {topic.warningSigns.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-5 rounded-3xl bg-[#DFF7F0]/55 dark:bg-emerald-950/30 border border-[#00A896]/30 space-y-3">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00A896] shrink-0" />
            <span>3. Immediate Actions To Take</span>
          </h3>
          <ol className="space-y-2.5">
            {topic.immediateActions.map((step, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-[#102A43] dark:text-slate-100 flex items-start gap-2.5 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-[#00A896] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Sections 4 & 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="p-5 rounded-3xl bg-red-500/5 border border-red-500/25 space-y-3">
          <h3 className="text-sm font-bold text-red-900 dark:text-red-300 flex items-center gap-2">
            <XOctagon className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>4. What NOT To Do</span>
          </h3>
          <ul className="space-y-2">
            {topic.whatNotToDo.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-red-950 dark:text-red-100 flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>5. When Emergency Medical Assistance Is Required</span>
          </h3>
          <ul className="space-y-2">
            {topic.whenEmergencyHelpRequired.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Sections 6 & 7 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#00A896] shrink-0" />
            <span>6. What Information To Give Emergency Responders</span>
          </h3>
          <ul className="space-y-2">
            {topic.infoForResponders.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00A896] mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#102A43] dark:text-[#00A896] shrink-0" />
            <span>7. What To Expect At The Hospital</span>
          </h3>
          <ul className="space-y-2">
            {topic.whatToExpectAtHospital.map((item, idx) => (
              <li key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-[#102A43] dark:bg-slate-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Child & Infant Safety Precautions */}
      <section className="p-5 rounded-3xl bg-sky-500/10 border border-sky-500/30 space-y-2">
        <h3 className="text-sm font-bold text-[#102A43] dark:text-sky-200 flex items-center gap-2">
          <Baby className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>Child &amp; Infant Safety Precautions</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
          {topic.childSpecificPrecautions}
        </p>
      </section>

      {/* Section 8: Practical Illustrations */}
      {topic.illustrations.length > 0 && (
        <section className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-[#00A896] shrink-0" />
            <span>8. Clear Practical Illustrations</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topic.illustrations.map((ill) => (
              <figure
                key={ill.id}
                className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                <SafeImage
                  src={ill.src}
                  alt={ill.alt}
                  fallbackLabel={topic.title}
                  className="w-full h-56 object-contain bg-white dark:bg-slate-950"
                />
                <figcaption className="p-3 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800 leading-relaxed">
                  {ill.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
