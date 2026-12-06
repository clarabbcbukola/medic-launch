import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  Droplets,
  Edit3,
  HeartPulse,
  Hospital,
  PhoneCall,
  Plus,
  Save,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { ConfirmDialog, sanitizeTelHref, VerificationLabel } from '../../../shared';
import { CprProtocolId, EmergencyContactConfig } from '../types/emergency.types';

interface EmergencyQuickScreenProps {
  contacts: EmergencyContactConfig[];
  onSaveContacts: (updated: EmergencyContactConfig[]) => Promise<void>;
  onSelectTopicId: (topicId: string) => void;
  onOpenCprSection: (protocolId?: CprProtocolId) => void;
  onOpenNearbyHospitals?: () => void;
}

const QUICK_TOPICS: Array<{
  id: string;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  cprId?: CprProtocolId;
}> = [
  {
    id: 'cpr-bls',
    label: 'CPR & Life Support',
    sublabel: 'Adult, child, infant & AED',
    icon: HeartPulse,
    tone: 'bg-red-600 text-white',
    cprId: 'adult-cpr',
  },
  {
    id: 'severe-bleeding',
    label: 'Severe Bleeding',
    sublabel: 'Direct pressure & shock',
    icon: Droplets,
    tone: 'bg-[#102A43] text-white',
  },
  {
    id: 'choking',
    label: 'Choking',
    sublabel: '5 back blows & 5 thrusts',
    icon: Wind,
    tone: 'bg-[#00A896] text-white',
  },
  {
    id: 'stroke',
    label: 'Stroke (FAST)',
    sublabel: 'Face, Arm, Speech, Time',
    icon: Brain,
    tone: 'bg-amber-600 text-white',
  },
  {
    id: 'heart-attack',
    label: 'Heart Attack',
    sublabel: 'Chest pain & rapid 112',
    icon: Activity,
    tone: 'bg-rose-700 text-white',
  },
  {
    id: 'poisoning',
    label: 'Poisoning',
    sublabel: 'Do NOT induce vomiting',
    icon: ShieldAlert,
    tone: 'bg-slate-800 text-white',
  },
];

export const EmergencyQuickScreen: React.FC<EmergencyQuickScreenProps> = ({
  contacts,
  onSaveContacts,
  onSelectTopicId,
  onOpenCprSection,
  onOpenNearbyHospitals,
}) => {
  const [editingContacts, setEditingContacts] = useState(false);
  const [draftContacts, setDraftContacts] = useState<EmergencyContactConfig[]>(contacts);
  const [newLabel, setNewLabel] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [pendingCall, setPendingCall] = useState<EmergencyContactConfig | null>(null);
  const [confirmedDialContact, setConfirmedDialContact] = useState<EmergencyContactConfig | null>(
    null
  );
  const [nearbyNotice, setNearbyNotice] = useState(false);

  const primary112 = contacts.find((c) => c.number.trim() === '112') ?? contacts[0];

  const handleConfirmCall = () => {
    if (!pendingCall) return;
    const href = sanitizeTelHref(pendingCall.number);
    setConfirmedDialContact(pendingCall);
    setPendingCall(null);
    if (href !== '#') {
      // Trigger native Android/browser tel link only after explicit confirmation click
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.click();
    }
  };

  const handleAddLocalContact = () => {
    const cleanLabel = newLabel.trim();
    const cleanNumber = newNumber.trim();
    if (!cleanLabel || !cleanNumber) return;
    const created: EmergencyContactConfig = {
      id: `custom-${Date.now()}`,
      label: cleanLabel,
      number: cleanNumber,
      scope: 'User-configured local emergency contact',
      verified: false,
      verificationNote:
        'Unverified custom number entered locally — test and confirm with your hospital/state dispatch before relying on it.',
      editable: true,
    };
    const next = [...draftContacts, created];
    setDraftContacts(next);
    setNewLabel('');
    setNewNumber('');
  };

  const handleSaveContacts = async () => {
    await onSaveContacts(draftContacts);
    setEditingContacts(false);
  };

  return (
    <div className="space-y-5">
      {/* Urgent Action Bar */}
      <section className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#102A43] via-[#153655] to-[#007D70] text-white shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Immediate Emergency Quick Access · Offline Ready
            </p>
            <h2 className="text-xl sm:text-2xl font-bold">
              Act Calmly. Protect Life. Call Help Early.
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Calling requires your explicit confirmation so nothing dials accidentally. Keep your phone on speaker while starting first aid.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {primary112 && primary112.number && (
              <button
                type="button"
                onClick={() => setPendingCall(primary112)}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-md"
              >
                <PhoneCall className="w-5 h-5" />
                <span>Call Emergency Services ({primary112.number})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (onOpenNearbyHospitals) {
                  onOpenNearbyHospitals();
                } else {
                  setNearbyNotice(true);
                }
              }}
              className="min-h-[48px] px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 border border-white/25"
            >
              <Hospital className="w-4 h-4" />
              <span>Nearby Hospitals</span>
            </button>
          </div>
        </div>

        {confirmedDialContact && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span>
              Confirmed dial target: <strong>{confirmedDialContact.label}</strong> (
              {confirmedDialContact.number}). If your WebView/browser did not open the phone dialer automatically, dial{' '}
              <a
                href={sanitizeTelHref(confirmedDialContact.number)}
                className="underline font-bold text-emerald-300"
              >
                {confirmedDialContact.number}
              </a>
              .
            </span>
            <button
              type="button"
              onClick={() => setConfirmedDialContact(null)}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {nearbyNotice && (
          <div className="p-3.5 rounded-2xl bg-amber-950/60 border border-amber-400/40 text-xs text-amber-100 leading-relaxed">
            <strong>Directory Integration Hook:</strong> Pass an{' '}
            <code className="px-1 py-0.5 rounded bg-black/30">onOpenNearbyHospitals</code> callback
            to <code className="px-1 py-0.5 rounded bg-black/30">EmergencyPage</code> so this button
            opens the Healthcare Provider Directory pre-filtered to nearby hospitals &amp; 24-hour emergency clinics.
          </div>
        )}
      </section>

      {/* Quick Life-Saving Shortcuts */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
          Fast-Access Life-Saving Guides
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_TOPICS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.cprId) {
                    onOpenCprSection(item.cprId);
                  } else {
                    onSelectTopicId(item.id);
                  }
                }}
                className="min-h-[68px] p-4 rounded-2xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left flex items-center gap-3.5 transition-all shadow-sm"
              >
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${item.tone}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#102A43] dark:text-white">
                    {item.label}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-300">
                    {item.sublabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Configurable Nigerian Emergency Numbers */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#102A43] dark:text-white">
              Nigerian &amp; Local Emergency Numbers
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Unverified state or hospital numbers are clearly flagged until confirmed locally.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (editingContacts) {
                void handleSaveContacts();
              } else {
                setDraftContacts(contacts);
                setEditingContacts(true);
              }
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-slate-100 inline-flex items-center gap-2 hover:border-[#00A896]"
          >
            {editingContacts ? (
              <>
                <Save className="w-4 h-4 text-[#00A896]" />
                <span>Save Local Numbers</span>
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4" />
                <span>Configure Local Numbers</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(editingContacts ? draftContacts : contacts).map((contact, idx) => (
            <div
              key={contact.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#102A43] dark:text-white">
                    {contact.label}
                  </p>
                  <VerificationLabel
                    verified={contact.verified}
                    label={contact.verified ? 'Verified Public Number' : 'Unverified Local Entry'}
                  />
                </div>

                {!editingContacts && contact.number.trim() && (
                  <button
                    type="button"
                    onClick={() => setPendingCall(contact)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#00A896] hover:bg-[#008577] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{contact.number}</span>
                  </button>
                )}
              </div>

              {editingContacts && contact.editable ? (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Phone Number
                    <input
                      type="tel"
                      value={contact.number}
                      placeholder="e.g. +234 800 000 0000"
                      onChange={(e) => {
                        const updated = [...draftContacts];
                        updated[idx] = {
                          ...updated[idx],
                          number: e.target.value,
                          verified: false,
                        };
                        setDraftContacts(updated);
                      }}
                      className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-sm text-[#102A43] dark:text-white"
                    />
                  </label>
                </div>
              ) : (
                !contact.number.trim() && (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>No local number saved yet. Tap Configure Local Numbers to add yours.</span>
                  </p>
                )
              )}

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {contact.scope} — {contact.verificationNote}
              </p>
            </div>
          ))}
        </div>

        {editingContacts && (
          <div className="p-4 rounded-2xl bg-[#DFF7F0]/50 dark:bg-slate-800 border border-[#00A896]/30 space-y-3">
            <p className="text-xs font-bold text-[#102A43] dark:text-white">
              Add Another Local Hospital / State Emergency Contact
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Label (e.g. State Ambulance / Family Doctor)"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-[#102A43] dark:text-white"
              />
              <input
                type="tel"
                value={newNumber}
                onChange={(e) => setNewNumber(e.target.value)}
                placeholder="Phone number"
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-[#102A43] dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddLocalContact}
                className="min-h-[44px] px-4 rounded-xl bg-[#102A43] hover:bg-[#193b5c] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Unverified Contact</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Explicit Confirmation Modal Before Calling */}
      <ConfirmDialog
        open={Boolean(pendingCall)}
        title={pendingCall ? `Confirm Call to ${pendingCall.label}` : 'Confirm Emergency Call'}
        description={
          pendingCall
            ? `You are about to open your phone dialer to call ${pendingCall.number}. ${
                pendingCall.verified
                  ? 'Verified Nigerian public emergency shortcode.'
                  : 'Warning: This is an unverified user-configured number.'
              }`
            : ''
        }
        confirmLabel={pendingCall ? `Call ${pendingCall.number} Now` : 'Call Now'}
        tone="danger"
        onConfirm={handleConfirmCall}
        onCancel={() => setPendingCall(null)}
      />
    </div>
  );
};
