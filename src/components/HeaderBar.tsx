import type { User } from 'firebase/auth';
import { LogIn, LogOut, Menu, PhoneCall, ShieldAlert } from 'lucide-react';
import { CHHATTISGARH_DISTRICTS } from '../lib/chhattisgarh';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language } from '../types';

interface HeaderBarProps {
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  selectedDistrict: string;
  user: User | null;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenEmergencyHub: () => void;
  onToggleMobileSidebar: () => void;
}

export function HeaderBar({
  language,
  onToggleLanguage,
  selectedDistrict,
  user,
  signingIn,
  onSignIn,
  onSignOut,
  onOpenEmergencyHub,
  onToggleMobileSidebar,
}: HeaderBarProps) {
  const t = TRANSLATIONS[language];
  const districtObj = CHHATTISGARH_DISTRICTS.find((d) => d.id === selectedDistrict);
  const districtLabel = districtObj
    ? language === 'hi'
      ? districtObj.nameHi
      : districtObj.nameEn
    : selectedDistrict;

  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 lg:px-5 flex items-center justify-between gap-4 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Toggle directory"
          className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            {t.appTitle}
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
            {t.stateName}
          </span>
          <span className="hidden md:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="hidden md:inline text-xs font-medium text-slate-700 truncate max-w-[180px]">
            {districtLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200"
          role="group"
          aria-label="Language switch"
        >
          <button
            type="button"
            onClick={() => onToggleLanguage('en')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onToggleLanguage('hi')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              language === 'hi'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            हिन्दी
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenEmergencyHub}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>{t.emergencyAction}</span>
        </button>

        {user ? (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <span className="hidden xl:inline text-xs font-medium text-slate-700 max-w-[140px] truncate">
              {user.displayName || user.email}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              title={t.signOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.signOut}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {signingIn ? (
              <ShieldAlert className="w-3.5 h-3.5" />
            ) : (
              <LogIn className="w-3.5 h-3.5" />
            )}
            <span>{signingIn ? t.signingIn : t.signIn}</span>
          </button>
        )}
      </div>
    </header>
  );
}
