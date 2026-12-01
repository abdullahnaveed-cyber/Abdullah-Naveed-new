import { SmartIcon } from "@/components/icons/SmartIcon";
import type { SmartIconFields } from "@/lib/smart-icons";

type Service = SmartIconFields & {
  title: string;
  text?: string;
  icon?: string | null; // uploaded icon (data URL from the admin)
};

type Props = {
  items: Service[];
  cols?: 2 | 3;
};

export function ServicesGrid({ items, cols = 3 }: Props) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((service) => {

        return (
          <li
            key={service.title}
            className="group rounded-panel bg-card p-6 transition-colors duration-300 hover:bg-brand"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-card bg-brand/10 transition-colors duration-300 group-hover:bg-white/20">
              <SmartIcon title={service.title} secondary={service.text} fields={service} legacyUrl={service.icon} className="text-brand transition-colors group-hover:text-white"/> 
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
