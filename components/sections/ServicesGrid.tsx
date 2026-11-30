import {
  Bot, Briefcase, Calculator, CalendarDays, BookOpen, ClipboardCheck,
  Eye, Globe, GraduationCap, HeartHandshake, Handshake, LineChart,
  ListChecks, Megaphone, MessageCircleQuestion, MousePointerClick, Package,
  Receipt, Route, Search, ShoppingBag, Sparkles, Target, Telescope,
  TrendingUp, Users, Workflow, type LucideIcon,
} from "lucide-react";

// Service ka title exact same hona chahiye jo CMS/data mein hai
const iconMap: Record<string, LucideIcon> = {
  "Generative AI": Sparkles,
  "Agentic AI & AI Agents": Bot,
  "AI Workflow Automation": Workflow,
  "Brand Strategy & Consulting": Target,
  "Marketing Strategy & Consulting": LineChart,
  "Digital Marketing & Advertising": Megaphone,
  "Search Engine Optimization (SEO)": Search,
  "Search Engine Marketing (SEM)": MousePointerClick,
  "Shopify & E-Commerce": ShoppingBag,
  "Product Research & Hunting": Telescope,
  "Product Sourcing": Package,
  "Supplier Research & Evaluation": Handshake,
  "Import Duties & Taxation Guidance": Receipt,
  "Product Costing & Profitability": Calculator,
  "Product Listing Optimization": ListChecks,
  "Shopify Store Audit & Optimization": ClipboardCheck,
  "E-Commerce Growth Strategy": TrendingUp,
  "Business Consulting": Briefcase,
  "Education Consulting": GraduationCap,
  "Counselling & Guidance": HeartHandshake,
  "Academic Planning": CalendarDays,
  "Course & Curriculum Development": BookOpen,
  "Corporate Training": Users,
  "Generative Engine Optimization (GEO)": Globe,
  "Answer Engine Optimization (AEO)": MessageCircleQuestion,
  "AI Optimization (AIO)": Eye,
  "Search Experience Optimization (SXO)": Route,
};

type Service = {
  title: string;
  text?: string;
};

type Props = {
  items: Service[];
  cols?: 2 | 3;
};

export function ServicesGrid({ items, cols = 3 }: Props) {
  return (
    <ul
      className={`grid gap-4 sm:grid-cols-2 ${
        cols === 3 ? "lg:grid-cols-3" : ""
      }`}
    >
      {items.map((service) => {
        const Icon = iconMap[service.title] ?? Sparkles;
        return (
          <li
            key={service.title}
            className="group rounded-panel bg-card p-6 transition-colors duration-300 hover:bg-brand"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-card bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-white group-hover:text-brand">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="mt-5 text-lg font-semibold tracking-tight transition-colors duration-300 group-hover:text-white">
              {service.title}
            </h3>

            {service.text && (
              <p className="mt-2 text-sm leading-relaxed text-muted transition-colors duration-300 group-hover:text-white/90">
                {service.text}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
