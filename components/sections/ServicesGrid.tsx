import {
  Bot, Briefcase, Calculator, CalendarDays, BookOpen, ClipboardCheck,
  Eye, Globe, GraduationCap, HeartHandshake, Handshake, LineChart,
  ListChecks, Megaphone, MessageCircleQuestion, MousePointerClick, Package,
  Palette, Receipt, Route, Search, ShoppingBag, Sparkles, Target, Telescope,
  TrendingUp, Users, Workflow, type LucideIcon,
} from "lucide-react";

// Fallback icons: agar service ka uploaded icon nahi hai to yahan se title match hoga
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
  "AI-Powered Ad Creatives": Palette,
};

type Service = {
  title: string;
  text?: string;
  icon?: string | null; // admin se upload hua icon (data URL ya URL)
};

type Props = {
  items: Service[];
  cols?: 2 | 3;
};

export function ServicesGrid({ items, cols = 3 }: Props) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((service) => {
        const Fallback = iconMap[service.title] ?? Sparkles;
        const iconUrl = service.icon ? `url("${service.icon}")` : null;

        return (
          <li
            key={service.title}
            className="group rounded-panel bg-card p-6 transition-colors duration-300 hover:bg-brand"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-card bg-brand/10 transition-colors duration-300 group-hover:bg-white/20">
              {iconUrl ? (
                <span
                  aria-hidden="true"
                  className="block h-6 w-6 bg-brand transition-colors duration-300 group-hover:bg-white"
                  style={{
                    WebkitMaskImage: iconUrl,
                    maskImage: iconUrl,
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                />
              ) : (
                <Fallback
                  className="h-6 w-6 text-brand transition-colors duration-300 group-hover:text-white"
                  aria-hidden="true"
                />
              )}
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
