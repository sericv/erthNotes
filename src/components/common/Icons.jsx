import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Calendar,
  Bookmark,
  MapPin,
  Feather,
  Plus,
  Search,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Filter,
  Tag,
  Compass,
  SlidersHorizontal,
  MoreHorizontal,
  ChevronDown,
  CheckSquare,
  Square,
  Layers,
  History,
  BarChart3,
  Settings,
  Image as ImageIcon,
  Sparkles,
  ListTodo,
  FileText,
  Pin,
  ExternalLink,
  RotateCcw,
  Download,
  Upload,
  CalendarDays,
  Flame,
  CheckCheck,
  ShieldCheck,
  AlertCircle,
  Wifi,
  WifiOff
} from 'lucide-react';

export {
  BookOpen,
  CheckCircle2,
  Clock,
  Calendar,
  Bookmark,
  MapPin,
  Feather,
  Plus,
  Search,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Filter,
  Tag,
  Compass,
  SlidersHorizontal,
  MoreHorizontal,
  ChevronDown,
  CheckSquare,
  Square,
  Layers,
  History,
  BarChart3,
  Settings,
  ImageIcon,
  Sparkles,
  ListTodo,
  FileText,
  Pin,
  ExternalLink,
  RotateCcw,
  Download,
  Upload,
  CalendarDays,
  Flame,
  CheckCheck,
  ShieldCheck,
  AlertCircle,
  Wifi,
  WifiOff
};

// Brand Icon for "أثر" - Bespoke Monogram / Ripple Line Art
export function AtharLogo({ className = "w-8 h-8 text-accent" }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="3 3" />
      <path
        d="M20 7C12.82 7 7 12.82 7 20C7 27.18 12.82 33 20 33C27.18 33 33 27.18 33 20C33 12.82 27.18 7 20 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M20 12C15.58 12 12 15.58 12 20C12 24.42 15.58 28 20 28"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2.5" fill="currentColor" />
    </svg>
  );
}

// Gentle Line Art for Empty States - No Emojis
export function EmptyNotesArt({ className = "w-28 h-28 text-sand-400" }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="25" y="20" width="70" height="85" rx="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
      <rect x="32" y="15" width="70" height="85" rx="8" fill="#FAF8F5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="44" y1="36" x2="88" y2="36" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="44" y1="48" x2="80" y2="48" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="44" y1="60" x2="68" y2="60" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="46" cy="76" r="2" fill="currentColor" />
      <line x1="56" y1="76" x2="84" y2="76" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyTasksArt({ className = "w-28 h-28 text-sand-400" }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="60" cy="60" r="42" stroke="currentColor" strokeWidth="1.5" />
      <path d="M44 60L55 71L76 50" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.6" />
    </svg>
  );
}
