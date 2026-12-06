import React from 'react';
import {
  Activity,
  AlertTriangle,
  Baby,
  BookOpenCheck,
  Brain,
  CalendarHeart,
  Droplets,
  FileSpreadsheet,
  FlaskConical,
  NotebookPen,
  Palette,
  PhoneCall,
  Scale,
  Search,
  ShieldPlus,
  Stethoscope,
} from 'lucide-react';
import { IconPackId, IconShape, IconSize } from '../types/medic';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Search,
  Baby,
  Droplets,
  PhoneCall,
  NotebookPen,
  BookOpenCheck,
  Activity,
  Brain,
  Stethoscope,
  ShieldPlus,
  CalendarHeart,
  FlaskConical,
  FileSpreadsheet,
  Scale,
  AlertTriangle,
  Palette,
};

interface AppIconTileProps {
  iconName: string;
  accentColor: string;
  shape: IconShape;
  size: IconSize;
  pack: IconPackId;
  badgeCount?: number;
  showBadges?: boolean;
}

export const AppIconTile: React.FC<AppIconTileProps> = ({
  iconName,
  accentColor,
  shape,
  size,
  pack,
  badgeCount,
  showBadges = true,
}) => {
  const IconComp = ICON_MAP[iconName] || Stethoscope;

  const shapeClass =
    shape === 'circle'
      ? 'rounded-full'
      : shape === 'rounded'
        ? 'rounded-xl'
        : shape === 'teardrop'
          ? 'rounded-t-2xl rounded-bl-2xl rounded-br-md'
          : 'rounded-[22%]';

  const sizeClass =
    size === 'compact'
      ? 'w-12 h-12'
      : size === 'large'
        ? 'w-16 h-16'
        : 'w-14 h-14';

  const iconInnerSize =
    size === 'compact' ? 'w-5 h-5' : size === 'large' ? 'w-7 h-7' : 'w-6 h-6';

  const getPackStyles = (): React.CSSProperties => {
    if (pack === 'navy-flat') {
      return {
        backgroundColor: '#102A43',
        color: '#DFF7F0',
        border: '1px solid rgba(255,255,255,0.12)',
      };
    }
    if (pack === 'teal-duotone') {
      return {
        backgroundColor: `${accentColor}1E`,
        color: accentColor,
        border: `1px solid ${accentColor}40`,
      };
    }
    if (pack === 'monochrome-pro') {
      return {
        backgroundColor: 'var(--ml-surface-elevated)',
        color: 'var(--ml-text)',
        border: '1px solid var(--ml-border)',
      };
    }
    // clinical-glass default
    return {
      background: `linear-gradient(145deg, ${accentColor}, ${accentColor}CC)`,
      color: '#FFFFFF',
      boxShadow: `0 8px 18px -6px ${accentColor}55`,
      border: '1px solid rgba(255,255,255,0.28)',
    };
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={`${sizeClass} ${shapeClass} ml-icon-tile flex items-center justify-center`}
        style={getPackStyles()}
      >
        <IconComp className={iconInnerSize} />
      </div>
      {showBadges && badgeCount && badgeCount > 0 ? (
        <span
          aria-label={`${badgeCount} notifications`}
          className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums shadow-sm ring-2 ring-white dark:ring-slate-950"
        >
          {badgeCount}
        </span>
      ) : null}
    </div>
  );
};
