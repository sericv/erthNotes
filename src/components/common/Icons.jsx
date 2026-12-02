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
  Copy,
  Terminal,
  Wifi,
  WifiOff,
  User,
  LogOut,
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  StickyNote,
  Paperclip,
  Globe,
  Users,
  Kanban,
  LayoutGrid,
  List,
  UserPlus,
  UserMinus,
  UserCheck,
  Crown,
  MessageSquare,
  Share2,
  Circle,
  ArrowUpDown,
  Link2,
  Send,
  Palette,
  Bell,
  BellRing,
  BellOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Bot,
  Wand2,
  Loader2,
  Play,
  GripVertical,
  ChevronLeft,
  HelpCircle,
  Sun,
  Moon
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
  Copy,
  Terminal,
  Wifi,
  WifiOff,
  User,
  LogOut,
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  StickyNote,
  Paperclip,
  Globe,
  Users,
  Kanban,
  LayoutGrid,
  List,
  UserPlus,
  UserMinus,
  UserCheck,
  Crown,
  MessageSquare,
  Share2,
  Circle,
  ArrowUpDown,
  Link2,
  Send,
  Palette,
  Bell,
  BellRing,
  BellOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Bot,
  Wand2,
  Loader2,
  Play,
  GripVertical,
  ChevronLeft,
  HelpCircle,
  Sun,
  Moon
};

// Clean Google SVG Icon
export function GoogleIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

// Brand Icon for "سير" (Saeer) - Bespoke Flowing S-Path Monogram
export function SaeerLogo({ className = "w-8 h-8 text-accent" }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.28" strokeDasharray="3 3" />
      <circle cx="20" cy="20" r="14.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.45" />
      <path
        d="M25.5 13.5C24.5 10.5 16 10.5 14.5 14C13 17.5 27 22.5 25.5 26C24 29.5 15.5 29.5 14.5 26.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="25.5" cy="13.5" r="2.1" fill="currentColor" />
      <circle cx="14.5" cy="26.5" r="1.7" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

// Backwards-compatible alias
export const AtharLogo = SaeerLogo;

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
