import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

export default function TocSidebar({ containerRef }: { containerRef: React.RefObject<HTMLElement> }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const nodes = Array.from(el.querySelectorAll("h2, h3")) as HTMLElement[];
    const items = nodes.map((n) => ({
      id: n.id,
      text: n.textContent ?? "",
      level: n.tagName === "H2" ? 2 : 3,
    }));
    setHeadings(items);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [containerRef]);

  if (headings.length === 0) return null;

  return (
    <nav className="sticky top-20 text-[13px]">
      <div className="mb-3 font-semibold text-text-primary">On this page</div>
      <ul className="space-y-2 border-l border-border-subtle">
        {headings.map((h) => (
          <li key={h.id} style={{ paddingLeft: h.level === 3 ? 24 : 12 }}>
            <a
              href={`#${h.id}`}
              className={`block leading-5 transition-colors ${
                activeId === h.id ? "text-brand-teal font-medium" : "text-text-muted hover:text-text-secondary"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
