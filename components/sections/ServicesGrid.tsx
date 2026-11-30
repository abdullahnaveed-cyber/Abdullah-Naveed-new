type Service = {
  title: string;
  text?: string;
  icon?: string | null; // backend se uploaded icon ka URL
};

type Props = {
  items: Service[];
  cols?: 2 | 3;
};

export function ServicesGrid({ items, cols = 3 }: Props) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 ${cols === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((service) => (
        <li
          key={service.title}
          className="group rounded-panel bg-card p-6 transition-colors duration-300 hover:bg-brand"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-card bg-brand/10 transition-colors duration-300 group-hover:bg-white/20">
            {service.icon ? (
              <span
                aria-hidden="true"
                className="block h-6 w-6 bg-brand transition-colors duration-300 group-hover:bg-white"
                style={{
                  WebkitMaskImage: `url(${service.icon})`,
                  maskImage: `url(${service.icon})`,
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
              />
            ) : null}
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
      ))}
    </ul>
  );
}
