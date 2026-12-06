import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  HeartPulse,
  PhoneCall,
  Play,
  Square,
  ShieldAlert,
} from 'lucide-react';
import { SafeImage } from '../../../shared';
import { CprProtocol, CprProtocolId } from '../types/emergency.types';

interface CprVisualGuideProps {
  protocols: CprProtocol[];
  initialProtocolId?: CprProtocolId;
  onRequestEmergencyCall?: () => void;
}

export const CprVisualGuide: React.FC<CprVisualGuideProps> = ({
  protocols,
  initialProtocolId = 'unresponsive-collapse',
  onRequestEmergencyCall,
}) => {
  const [selectedId, setSelectedId] = useState<CprProtocolId>(initialProtocolId);
  const [cadenceActive, setCadenceActive] = useState(false);
  const [pulseOn, setPulseOn] = useState(false);

  useEffect(() => {
    setSelectedId(initialProtocolId);
  }, [initialProtocolId]);

  useEffect(() => {
    if (!cadenceActive) {
      setPulseOn(false);
      return;
    }
    // 110 compressions per minute -> ~545ms per compression beat
    const interval = window.setInterval(() => {
      setPulseOn((prev) => !prev);
    }, 273);
    return () => window.clearInterval(interval);
  }, [cadenceActive]);

  const activeProtocol =
    protocols.find((p) => p.id === selectedId) ?? protocols[0];

  if (!activeProtocol) return null;

  return (
    <div className="space-y-5">
      {/* Protocol Selector */}
      <div className="p-4 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#102A43] dark:text-white">
            <HeartPulse className="w-5 h-5 text-[#00A896]" />
            <span>CPR, Choking &amp; Basic Life Support Protocols</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCadenceActive((prev) => !prev)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
                cadenceActive
                  ? 'bg-[#102A43] text-white border-[#102A43]'
                  : 'bg-[#DFF7F0]/70 dark:bg-slate-800 text-[#102A43] dark:text-slate-100 border-[#00A896]/30'
              }`}
            >
              {cadenceActive ? (
                <Square className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>
                {cadenceActive ? 'Stop 110 BPM Visual Pace' : '110 BPM Visual Pace Guide'}
              </span>
            </button>

            {onRequestEmergencyCall && (
              <button
                type="button"
                onClick={onRequestEmergencyCall}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call 112</span>
              </button>
            )}
          </div>
        </div>

        {cadenceActive && (
          <div className="p-3 rounded-2xl bg-[#102A43] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-full transition-transform duration-150 ${
                  pulseOn ? 'scale-125 bg-emerald-400' : 'scale-90 bg-[#00A896]/60'
                }`}
              />
              <div className="text-xs">
                <p className="font-bold">Compression Cadence Guide: 110 beats/min</p>
                <p className="text-slate-300">
                  Target 100–120 chest compressions per minute. Allow full chest recoil on every release.
                </p>
              </div>
            </div>
            <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
          </div>
        )}

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="CPR and life support protocols">
          {protocols.map((protocol) => {
            const active = protocol.id === activeProtocol.id;
            return (
              <button
                key={protocol.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(protocol.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                  active
                    ? 'bg-[#00A896] text-white border-[#00A896] shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#00A896]/50'
                }`}
              >
                {protocol.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Protocol Header & Metrics */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#00A896]">
            {activeProtocol.ageScope}
          </p>
          <h2 className="text-xl font-bold text-[#102A43] dark:text-white">
            {activeProtocol.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {activeProtocol.summary}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/70">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Hand / Technique
            </p>
            <p className="text-xs font-semibold text-[#102A43] dark:text-slate-100 mt-1 leading-snug">
              {activeProtocol.compressionTechnique}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/70">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Depth / Check
            </p>
            <p className="text-xs font-semibold text-[#102A43] dark:text-slate-100 mt-1 leading-snug">
              {activeProtocol.compressionDepth}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/70">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Rate / Pace
            </p>
            <p className="text-xs font-semibold text-[#102A43] dark:text-slate-100 mt-1 leading-snug">
              {activeProtocol.compressionRate}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800/70">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Cycle Ratio
            </p>
            <p className="text-xs font-semibold text-[#102A43] dark:text-slate-100 mt-1 leading-snug">
              {activeProtocol.ratio}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
            <strong className="font-semibold">Critical Safety Note: </strong>
            {activeProtocol.safetyNote}
          </p>
        </div>

        {/* Sequential Steps */}
        <ol className="space-y-4">
          {activeProtocol.steps.map((step) => (
            <li
              key={`${activeProtocol.id}-step-${step.stepNumber}`}
              className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#102A43] dark:bg-[#00A896] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {step.stepNumber}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#102A43] dark:text-white">
                    {step.title}
                  </h3>
                </div>
                {step.keyMetric && (
                  <span className="text-xs font-semibold text-[#008577] dark:text-emerald-400 inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{step.keyMetric}</span>
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {step.instruction}
              </p>

              {step.illustration && (
                <figure className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <SafeImage
                    src={step.illustration.src}
                    alt={step.illustration.alt}
                    fallbackLabel={step.title}
                    className="w-full max-h-72 object-contain bg-slate-50 dark:bg-slate-950"
                  />
                  <figcaption className="p-3 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                    {step.illustration.caption}
                  </figcaption>
                </figure>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
