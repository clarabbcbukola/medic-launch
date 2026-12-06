import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { VerificationLabel } from '../../../shared';
import { MedicineForumUser } from '../types/medicineSearch.types';

interface AccountRoleSwitcherProps {
  users: MedicineForumUser[];
  activeUser: MedicineForumUser;
  onSelectUser: (uid: string) => void;
  onOpenVerificationModal: () => void;
}

export const AccountRoleSwitcher: React.FC<AccountRoleSwitcherProps> = ({
  users,
  activeUser,
  onSelectUser,
  onOpenVerificationModal,
}) => {
  const roleLabel =
    activeUser.role === 'patient'
      ? 'Patient / Public Requester'
      : activeUser.role === 'registered_pharmacy'
        ? 'Registered Pharmacy'
        : activeUser.role === 'verified_pharmacist'
          ? 'Verified Pharmacist'
          : 'Administrator';

  return (
    <section className="p-4 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-2xl bg-[#DFF7F0] dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
          <UserCheck className="w-5 h-5 text-[#00A896]" />
        </span>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold text-[#102A43] dark:text-white">
              Demo Session: {activeUser.displayName}
            </p>
            {(activeUser.role === 'registered_pharmacy' ||
              activeUser.role === 'verified_pharmacist') && (
              <VerificationLabel
                verified={activeUser.verificationStatus === 'verified'}
                label={
                  activeUser.verificationStatus === 'verified'
                    ? 'Verified Responder'
                    : 'Unverified / Pending'
                }
              />
            )}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            Active Role: <strong>{roleLabel}</strong> · {activeUser.cityOrLga}, {activeUser.state}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
          <span>Test Account Role:</span>
          <select
            value={activeUser.uid}
            onChange={(e) => onSelectUser(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl bg-[#F3F6F9] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-white"
          >
            {users.map((u) => (
              <option key={u.uid} value={u.uid}>
                {u.displayName} ({u.role.replace('_', ' ')})
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onOpenVerificationModal}
          className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#00A896]/40 text-[#008577] dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#DFF7F0]/50 dark:hover:bg-emerald-950/30"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Pharmacy Verification</span>
        </button>
      </div>
    </section>
  );
};
