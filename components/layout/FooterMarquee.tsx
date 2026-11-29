export function FooterMarquee() {
  const items = ["Contact Me", "Contact Me", "Contact Me", "Contact Me"];

  return (
    <div className="overflow-hidden py-6">
      <div className="footer-marquee flex w-max gap-12 whitespace-nowrap text-6xl font-semibold tracking-tight md:text-8xl">
        {[...items, ...items].map((text, i) => (
          <span key={i} className="flex items-center gap-12">
            {text}
            <span>•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
