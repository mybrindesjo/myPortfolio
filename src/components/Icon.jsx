import {
  Accessibility, ArrowDown, ArrowRight, ArrowUp, BriefcaseBusiness, Check, ChevronDown, CircleHelp,
  CircleStop, ClipboardCheck, Code, Copy, Cpu, ExternalLink, Eye, File, Folder, Globe, Info, Leaf, Mail, Mic,
  Minus, Monitor, Moon, Palette, PanelLeft, Paperclip, Pause, PenLine, Play, RotateCw, ScanLine, Search, Send, Settings,
  Share, SkipBack, Smartphone, SkipForward, SlidersHorizontal, Sparkle, Sun, ThumbsDown, ThumbsUp, Trash2, User, Users,
  Volume2, X,
} from 'lucide-react'

// Linjeikoner från lucide-react (24×24, 1.75 px linje). Alltid dekorativa:
// knappen eller länken bredvid ska ha en egen text. Namnen är projektets egna,
// så att komponenterna inte behöver veta vilket ikonbibliotek som används.
const icons = {
  user: User,
  star: Sparkle,
  access: Accessibility,
  folder: Folder,
  briefcase: BriefcaseBusiness,
  code: Code,
  leaf: Leaf,
  cpu: Cpu,
  mail: Mail,
  help: CircleHelp,
  edit: PenLine,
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
  sliders: SlidersHorizontal,
  info: Info,
  match: ClipboardCheck,
  scan: ScanLine,
  minus: Minus,
  users: Users,
  external: ExternalLink,
  monitor: Monitor,
  palette: Palette,
  phone: Smartphone,
}

export default function Icon({ name, size = 18, style }) {
  const Svg = icons[name]
  if (!Svg) return null
  return <Svg size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" style={style} />
}
