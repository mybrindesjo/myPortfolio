import {
  Accessibility, ArrowDown, ArrowRight, ArrowUp, BriefcaseBusiness, Check, ChevronDown, CircleHelp,
  CircleStop, ClipboardCheck, Code, Copy, Cpu, Download, ExternalLink, Eye, File, Folder, Globe, GraduationCap, HatGlasses, Info, Leaf, Mail, MessageCircle, Mic,
  Minus, Monitor, Moon, Palette, PanelLeft, Paperclip, Pause, PenLine, Play, Plus, Printer, RotateCw, ScanLine, Search, Send, Settings,
  Share, SkipBack, Smartphone, SkipForward, Sparkle, Sun, ThumbsDown, ThumbsUp, Trash2, User, Users, VenetianMask,
  Volume2, X,
  type LucideIcon,
} from 'lucide-react'
import type { CSSProperties } from 'react'

// Linjeikoner från lucide-react (24×24, 1.75 px linje). Alltid dekorativa:
// knappen eller länken bredvid ska ha en egen text. Namnen är projektets egna,
// så att komponenterna inte behöver veta vilket ikonbibliotek som används.
const icons: Record<string, LucideIcon> = {
  user: User,
  star: Sparkle,
  access: Accessibility,
  folder: Folder,
  graduation: GraduationCap,
  briefcase: BriefcaseBusiness,
  code: Code,
  leaf: Leaf,
  cpu: Cpu,
  mail: Mail,
  help: CircleHelp,
  edit: PenLine,
  chat: MessageCircle,
  search: Search,
  panel: PanelLeft,
  settings: Settings,
  share: Share,
  play: Play,
  pause: Pause,
  skipBack: SkipBack,
  skipForward: SkipForward,
  eye: Eye,
  close: X,
  trash: Trash2,
  clip: Paperclip,
  file: File,
  download: Download,
  arrowUp: ArrowUp,
  arrowDown: ArrowDown,
  arrowRight: ArrowRight,
  copy: Copy,
  check: Check,
  speaker: Volume2,
  stop: CircleStop,
  retry: RotateCw,
  mic: Mic,
  thumb: ThumbsUp,
  thumbDown: ThumbsDown,
  chevron: ChevronDown,
  sun: Sun,
  moon: Moon,
  globe: Globe,
  send: Send,
  info: Info,
  match: ClipboardCheck,
  scan: ScanLine,
  minus: Minus,
  users: Users,
  external: ExternalLink,
  monitor: Monitor,
  palette: Palette,
  plus: Plus,
  phone: Smartphone,
  print: Printer,
  incognito: HatGlasses, // Inkognito chatt i Ragnar (#172)
  temporary: VenetianMask, // Temporär chatt, före namnbytet (#172)
}

type Props = { name: string; size?: number; style?: CSSProperties }

export default function Icon({ name, size = 18, style }: Props) {
  const Svg = icons[name]
  if (!Svg) return null
  return <Svg size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" style={style} />
}
