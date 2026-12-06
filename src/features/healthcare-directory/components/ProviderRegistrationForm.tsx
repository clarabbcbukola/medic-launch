
import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { ALL_NIGERIAN_STATE_NAMES } from '../../../shared';
import {
  PROVIDER_CATEGORIES,
  ProviderCategory,
  ProviderRegistrationSubmission,
} from '../types/directory.types';

interface ProviderRegistrationFormProps {
  onSubmit: (submission: ProviderRegistrationSubmission) => Promise<{ ok: boolean; error?: string }>;
}

export const ProviderRegistrationForm: React.FC<ProviderRegistrationFormProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProviderCategory>('Public and Private Hospitals');
  const [state, setState] = useState('Lagos');
  const [cityOrLga, setCityOrLga] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [publicContactConsent, setPublicContactConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [openingHours, setOpeningHours] = useState('Mon–Sat · 08:00 AM – 06:00 PM');
  const [twentyFourHours, setTwentyFourHours] = useState(false);
  const [specialtiesText, setSpecialtiesText] = useState('');
  const [servicesText, setServicesText] = useState('');
  const [regulatoryBodyHint, setRegulatoryBodyHint] = useState(
    'State Ministry of Health / HEFAMAA / PCN / MDCN'
  );

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const result = await onSubmit({
        name,
        category,
        state,
        cityOrLga,
        address,
        phone,
        email,
        publicContactConsent,
        website,
        openingHours: twentyFourHours ? 'Open 24 Hours' : openingHours,
        twentyFourHours,
        specialties: specialtiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        services: servicesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        regulatoryBodyHint,
      });

      if (result.ok) {
        setFeedback({
          ok: true,
          message:
            'Your facility registration has been submitted for review. It will not appear in the verified public directory until an administrator has reviewed and approved it.',
        });

        setName('');
        setCityOrLga('');
        setAddress('');
        setPhone('');
        setEmail('');
        setPublicContactConsent(false);
        setWebsite('');
        setOpeningHours('Mon–Sat · 08:00 AM – 06:00 PM');
        setTwentyFourHours(false);
        setSpecialtiesText('');
        setServicesText('');
        setRegulatoryBodyHint(
          'State Ministry of Health / HEFAMAA / PCN / MDCN'
        );
      } else {
        setFeedback({
          ok: false,
          message: result.error || 'Could not submit facility registration.',
        });
      }
    } catch {
      setFeedback({
        ok: false,
        message: 'An unexpected error occurred. Please check your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-base font-bold text-[#102A43] dark:text-white">
          <ClipboardCheck className="w-5 h-5 text-[#00A896]" />
          <span>Register a Nigerian Healthcare Facility</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          All submissions enter{' '}
          <strong className="text-amber-700 dark:text-amber-400">
            Pending Review
          </strong>{' '}
          status and never display a Verified badge until approved by an administrator.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
            feedback.ok
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-500/10 border-red-500/30 text-red-900 dark:text-red-200'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Facility / Practice Name *
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Surulere Specialist Medical Centre"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Provider Category *
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProviderCategory)}
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            {PROVIDER_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          State *
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          >
            {ALL_NIGERIAN_STATE_NAMES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          City / LGA *
          <input
            required
            type="text"
            value={cityOrLga}
            onChange={(e) => setCityOrLga(e.target.value)}
            placeholder="e.g. Obio-Akpor, Ikeja, Wuse II"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200 md:col-span-2">
          Street Address &amp; Landmark *
          <input
            required
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full street address and recognisable landmark"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Contact Phone *
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 800 000 0000"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Official Email (Optional)
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="desk@clinic.example.ng"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Website (Optional, https://)
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://clinic-example.ng"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Opening Hours
          <input
            type="text"
            disabled={twentyFourHours}
            value={twentyFourHours ? 'Open 24 Hours' : openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm disabled:opacity-60"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Specialties (comma-separated)
          <input
            type="text"
            value={specialtiesText}
            onChange={(e) => setSpecialtiesText(e.target.value)}
            placeholder="Emergency Medicine, Obstetrics, Paediatrics"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200">
          Services Offered (comma-separated)
          <input
            type="text"
            value={servicesText}
            onChange={(e) => setServicesText(e.target.value)}
            placeholder="24h Trauma Bay, Lab Screening, Antenatal Care"
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>

        <label className="block text-xs font-semibold text-[#102A43] dark:text-slate-200 md:col-span-2">
          Nigerian Regulatory Body Reference (For Admin Review — Do Not Enter Private Passwords)
          <input
            type="text"
            value={regulatoryBodyHint}
            onChange={(e) => setRegulatoryBodyHint(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </label>
      </div>

      <label className="flex items-start gap-2.5 text-xs font-semibold text-[#102A43] dark:text-slate-200 cursor-pointer">
        <input
          type="checkbox"
          checked={publicContactConsent}
          onChange={(e) => setPublicContactConsent(e.target.checked)}
          className="w-4 h-4 mt-0.5 accent-[#00A896] shrink-0"
        />
        <span>
          I authorise Medic Launch to display this facility's contact phone and
          email publicly after the facility has been approved. If unchecked,
          these details will remain private for verification.
        </span>
      </label>

      <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#102A43] dark:text-slate-200 cursor-pointer min-h-[44px]">
        <input
          type="checkbox"
          checked={twentyFourHours}
          onChange={(e) => setTwentyFourHours(e.target.checked)}
          className="w-4 h-4 accent-[#00A896]"
        />
        <span>
          Operates 24 hours / 7 days (Emergency or Round-the-Clock Availability)
        </span>
      </label>

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#00A896] hover:bg-[#008577] disabled:opacity-60 text-white text-xs sm:text-sm font-bold"
        >
          {submitting ? 'Submitting for Review...' : 'Submit Facility for Verification Review'}
        </button>
      </div>
    </form>
  );
};
