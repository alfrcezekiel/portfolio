import type { StackCategory, StackItem } from "@/data/portfolio";
import { StackLogo } from "@/components/stack/StackLogo";

interface MarqueeRowProps {
  items: StackItem[];
  direction: "left" | "right";
}

// Widest row (max-w-6xl content) and the space one tile takes (64px + 12px gap).
const ROW_PX = 1200;
const TILE_PX = 76;

function MarqueeRow({ items, direction }: MarqueeRowProps) {
  // The list is rendered twice so the -50% translate loops seamlessly. Each copy
  // must be wider than the row, so short lists are repeated inside a copy.
  const copies = [0, 1];
  const repeat = Math.max(1, Math.ceil(ROW_PX / (items.length * TILE_PX)));
  const tiles = Array.from({ length: repeat }, (_, r) => items.map((item) => ({ item, key: `${r}-${item.name}`, repeated: r > 0 }))).flat();
  return (
    <div className="marquee overflow-hidden py-1">
      <div className="marquee-track" data-direction={direction}>
        {copies.map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-3 pr-3" {...(copy === 1 ? { "data-clone": "" } : {})}>
            {tiles.map(({ item, key, repeated }) => (
              <li
                key={key}
                {...(repeated ? { "data-clone": "" } : {})}
                title={item.name}
                className="flex size-14 shrink-0 items-center justify-center rounded-card border border-line bg-surface sm:size-16"
              >
                <StackLogo logo={item.logo} className="size-10 sm:size-12" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

const ROW_1: StackCategory[] = ["language", "database", "devops", "ide"];

/**
 * Two infinite rows of logos. Languages, databases, DevOps and IDEs scroll left;
 * frameworks and tools scroll right. Decorative.
 */
export function Marquee({ stack }: { stack: StackItem[] }) {
  const row1 = stack.filter((s) => ROW_1.includes(s.category));
  const row2 = stack.filter((s) => !ROW_1.includes(s.category));
  return (
    <div aria-hidden="true" className="space-y-3">
      <MarqueeRow items={row1} direction="left" />
      <MarqueeRow items={row2} direction="right" />
    </div>
  );
}
