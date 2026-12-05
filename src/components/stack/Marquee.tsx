import type { StackItem } from "@/data/portfolio";
import { Monogram } from "@/components/stack/Monogram";

interface MarqueeRowProps {
  items: StackItem[];
  direction: "left" | "right";
}

function MarqueeRow({ items, direction }: MarqueeRowProps) {
  // The list is rendered twice so the -50% translate loops seamlessly.
  const copies = [0, 1];
  return (
    <div className="marquee overflow-hidden py-1">
      <div className="marquee-track" data-direction={direction}>
        {copies.map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-3 pr-3" {...(copy === 1 ? { "data-clone": "" } : {})}>
            {items.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-2 rounded-chip border border-line bg-surface py-1.5 pr-3 pl-1.5 font-mono text-sm whitespace-nowrap"
              >
                <Monogram item={item} className="size-6 text-[10px]" />
                {item.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** Two infinite rows: languages + databases scroll left, frameworks scroll right. Decorative. */
export function Marquee({ stack }: { stack: StackItem[] }) {
  const row1 = stack.filter((s) => s.category !== "framework");
  const row2 = stack.filter((s) => s.category === "framework");
  return (
    <div aria-hidden="true" className="space-y-3">
      <MarqueeRow items={row1} direction="left" />
      <MarqueeRow items={row2} direction="right" />
    </div>
  );
}
