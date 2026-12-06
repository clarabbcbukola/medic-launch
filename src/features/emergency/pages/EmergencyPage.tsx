import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  HeartPulse,
  PhoneCall,
  Search,
  ShieldAlert,
  WifiOff,
  Zap,
} from 'lucide-react';
import { ConfirmDialog, ModuleBanner, sanitizeTelHref } from '../../../shared';
import { CprVisualGuide } from '../components/CprVisualGuide';
import { EmergencyDetailView } from '../components/EmergencyDetailView';
import { EmergencyQuickScreen } from '../components/EmergencyQuickScreen';
import { emergencyService } from '../services/emergencyService';
import {
  CprProtocol,
  CprProtocolId,
  EmergencyContactConfig,
  EmergencyFilterGroup,
  EmergencyTopic,
} from '../types/emergency.types';

export interface EmergencyPageProps {
  /** Optional integration callback to open Healthcare Provider Directory near emergency hospitals */
  onOpenNearbyHospitals?: () => void;
  /** Optional initial emergency topic ID to open directly */
  initialTopicId?: string;
  /** Optional initial tab view */
  initialView?: 'quick' | 'topics' | 'cpr';
}

const FILTER_GROUPS: EmergencyFilterGroup[] = [
  'All',
  'Life-Threatening',
  'Trauma & Bites',
  'Medical',
  'Paediatric & Maternal',
];

export const EmergencyPage: React.FC<EmergencyPageProps> = ({
  onOpenNearbyHospitals,
  initialTopicId,
  initialView = 'quick',
}) => {
  const [view, setView] = useState<'quick' | 'topics' | 'cpr'>(
    initialTopicId ? 'topics' : initialView
  );
  const [topics, setTopics] = useState<EmergencyTopic[]>([]);
  const [cprProtocols, setCprProtocols] = useState<CprProtocol[]>([]);
  const [contacts, setContacts] = useState<EmergencyContactConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<EmergencyFilterGroup>('All');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(initialTopicId ?? null);
  const [activeCprProtocol, setActiveCprProtocol] =
    useState<CprProtocolId>('unresponsive-collapse');
  const [confirm112Open, setConfirm112Open] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [loadedTopics, loadedCpr, loadedContacts] = await Promise.all([
          emergencyService.getAllTopics(),
          emergencyService.getCprProtocols(),
          emergencyService.getEmergencyContacts(),
        ]);
        if (!active) return;
        setTopics(loadedTopics);
        setCprProtocols(loadedCpr);
        setContacts(loadedContacts);
      } catch {
        if (!active) return;
        setError('Unable to load offline emergency guides right now.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((topic) => {
      const matchesGroup = selectedFilter === 'All' || topic.filterGroup === selectedFilter;
      if (!matchesGroup) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.whatItIs.toLowerCase().includes(q) ||
        topic.warningSigns.some((w) => w.toLowerCase().includes(q)) ||
        topic.immediateActions.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [topics, searchQuery, selectedFilter]);

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) ?? null,
    [topics, selectedTopicId]
  );

  const handleSaveContacts = async (updated: EmergencyContactConfig[]) => {
    const saved = await emergencyService.saveEmergencyContacts(updated);
    setContacts(saved);
  };

  const handleOpenTopic = (id: string) => {
    setSelectedTopicId(id);
    setView('topics');
  };

  const handleOpenCpr = (protocolId: CprProtocolId = 'adult-cpr') => {
    setActiveCprProtocol(protocolId);
    setSelectedTopicId(null);
    setView('cpr');
  };

  const confirmDial112 = () => {
    setConfirm112Open(false);
    const anchor = document.createElement('a');
    anchor.href = sanitizeTelHref('112');
    anchor.click();
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <ModuleBanner
        title="Emergency"
        subtitle="Offline-ready first-aid, resuscitation, and emergency safety guidance designed for rapid action before professional help arrives."
        notice={{
          tone: 'emergency',
          text: 'Medical Disclaimer: This section provides emergency first-aid education for lay bystanders and health responders. It does NOT replace professional emergency care. In life-threatening situations, call 112 or proceed immediately to the nearest hospital.',
        }}
        rightAction={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008577] dark:text-emerald-400">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline Ready</span>
            </span>
            <button
              type="button"
              onClick={() => setConfirm112Open(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call 112</span>
            </button>
          </div>
        }
      />

      {/* Top Navigation Switcher */}
      <nav
        aria-label="Emergency sections"
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedTopicId(null);
            setView('quick');
          }}
          className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
            view === 'quick'
              ? 'bg-[#102A43] text-white'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Quick Access</span>
        </button>

        <button
          type="button"
          onClick={() => setView('topics')}
          className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
            view === 'topics'
              ? 'bg-[#102A43] text-white'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>All Emergencies ({topics.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedTopicId(null);
            setView('cpr');
          }}
          className={`min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
            view === 'cpr'
              ? 'bg-[#00A896] text-white'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HeartPulse className="w-4 h-4" />
          <span>CPR &amp; Basic Life Support</span>
        </button>
      </nav>

      {/* States */}
      {loading && (
        <div className="p-8 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-300">
          Loading offline emergency first-aid guides...
        </div>
      )}

      {error && !loading && (
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/30 text-sm text-red-900 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Quick Access Screen */}
      {!loading && !error && view === 'quick' && (
        <EmergencyQuickScreen
          contacts={contacts}
          onSaveContacts={handleSaveContacts}
          onSelectTopicId={handleOpenTopic}
          onOpenCprSection={handleOpenCpr}
          onOpenNearbyHospitals={onOpenNearbyHospitals}
        />
      )}

      {/* CPR Visual Guide */}
      {!loading && !error && view === 'cpr' && (
        <CprVisualGuide
          protocols={cprProtocols}
          initialProtocolId={activeCprProtocol}
          onRequestEmergencyCall={() => setConfirm112Open(true)}
        />
      )}

      {/* All Emergencies Browser / Detail View */}
      {!loading && !error && view === 'topics' && (
        <>
          {activeTopic ? (
            <EmergencyDetailView
              topic={activeTopic}
              onBack={() => setSelectedTopicId(null)}
              onOpenCprSection={handleOpenCpr}
              onRequestEmergencyCall={() => setConfirm112Open(true)}
            />
          ) : (
            <div className="space-y-4">
              {/* Search and Category Filters */}
              <div className="p-4 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <label className="relative block">
                  <span className="sr-only">Search emergency topics</span>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search emergencies (e.g. snake bite, burns, seizure, choking, pregnancy)..."
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#102A43] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00A896]"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  {FILTER_GROUPS.map((group) => {
                    const active = selectedFilter === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setSelectedFilter(group)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          active
                            ? 'bg-[#00A896] text-white border-[#00A896]'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredTopics.length === 0 ? (
                <div className="p-8 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                  <p className="text-sm font-bold text-[#102A43] dark:text-white">
                    No matching emergency topics found
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Try clearing your search or selecting &ldquo;All&rdquo; categories. In any life-threatening emergency, call 112 immediately.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredTopics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopicId(topic.id)}
                      className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left flex flex-col justify-between gap-3 transition-all shadow-sm"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                          <span className="text-slate-500 dark:text-slate-400">
                            {topic.filterGroup}
                          </span>
                          <span
                            className={
                              topic.urgencyLevel === 'Immediate 112 / Critical'
                                ? 'text-red-600 dark:text-red-400 font-bold'
                                : 'text-[#008577] dark:text-emerald-400'
                            }
                          >
                            {topic.urgencyLevel}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#102A43] dark:text-white leading-snug">
                          {topic.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                          {topic.whatItIs}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-[#00A896]">
                        <span>Read 8-step emergency guide</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirm112Open}
        title="Confirm Emergency Call (112)"
        description="You are about to open your device phone dialer to call Nigeria's toll-free National Emergency Number (112). Proceed only if you intend to place this call now."
        confirmLabel="Call 112 Now"
        tone="danger"
        onConfirm={confirmDial112}
        onCancel={() => setConfirm112Open(false)}
      />
    </div>
  );
};
