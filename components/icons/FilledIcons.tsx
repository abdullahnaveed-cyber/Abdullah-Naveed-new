// Solid Font Awesome 5 SVGs via the existing react-icons dependency.
// Icon artwork: Font Awesome Free, CC BY 4.0. See /icon-credits.txt.
import type { IconBaseProps, IconType } from "react-icons";
import { FaArrowUp, FaStar, FaRegStar } from "react-icons/fa";
export type FilledIcon = IconType;
export {
  FaArrowDown as ArrowDown,
  FaDownload as ArrowDownToLine,
  FaArrowLeft as ArrowLeft,
  FaArrowRight as ArrowRight,
  FaAward as Award,
  FaBookOpen as BookOpen,
  FaRobot as Bot,
  FaBriefcase as Briefcase,
  FaBriefcase as BriefcaseBusiness,
  FaCalculator as Calculator,
  FaCalendarAlt as CalendarDays,
  FaChevronDown as ChevronDown,
  FaChevronLeft as ChevronLeft,
  FaChevronRight as ChevronRight,
  FaClipboardCheck as ClipboardCheck,
  FaClock as Clock,
  FaCode as Code,
  FaCode as Code2,
  FaDownload as Download,
  FaExternalLinkAlt as ExternalLink,
  FaEye as Eye,
  FaEyeSlash as EyeOff,
  FaFileAlt as FileText,
  FaFilm as Film,
  FaGlobe as Globe,
  FaGraduationCap as GraduationCap,
  FaHandshake as Handshake,
  FaQuestionCircle as HelpCircle,
  FaImages as Images,
  FaInbox as Inbox,
  FaLayerGroup as Layers,
  FaThLarge as LayoutDashboard,
  FaColumns as LayoutTemplate,
  FaLightbulb as Lightbulb,
  FaChartLine as LineChart,
  FaSignOutAlt as LogOut,
  FaEnvelope as Mail,
  FaMapMarkerAlt as MapPin,
  FaExpand as Maximize2,
  FaBullhorn as Megaphone,
  FaBars as Menu,
  FaComment as MessageCircle,
  FaQuestionCircle as MessageCircleQuestion,
  FaDesktop as Monitor,
  FaMousePointer as MousePointerClick,
  FaLocationArrow as Navigation,
  FaNewspaper as Newspaper,
  FaBox as Package,
  FaPaintBrush as Paintbrush,
  FaPalette as Palette,
  FaPencilAlt as Pencil,
  FaPhoneAlt as Phone,
  FaPlay as Play,
  FaPlug as Plug,
  FaChalkboardTeacher as Presentation,
  FaQuoteLeft as Quote,
  FaReceipt as Receipt,
  FaRocket as Rocket,
  FaSearch as Search,
  FaPaperPlane as Send,
  FaCog as Settings,
  FaShoppingBag as ShoppingBag,
  FaMobileAlt as Smartphone,
  FaMagic as Sparkles,
  FaBullseye as Target,
  FaTrophy as Trophy,
  FaUserCircle as UserRound,
  FaUsers as Users,
  FaProjectDiagram as Workflow,
  FaWrench as Wrench,
  FaTimes as X,
  FaWhatsapp as WhatsApp,
} from "react-icons/fa";

// North-east arrow for internal and external links; retains the existing icon size.
export function ArrowUpRight({ style, ...props }: IconBaseProps) {
  return <FaArrowUp {...props} style={{ ...style, transform: `${style?.transform ? style.transform + " " : ""}rotate(45deg)` }} />;
}

// Empty stars communicate unrated points; never turn them into filled ratings.
export function Star({ fill, ...props }: IconBaseProps) {
  const Glyph = fill === "none" ? FaRegStar : FaStar;
  return <Glyph {...props} />;
}
