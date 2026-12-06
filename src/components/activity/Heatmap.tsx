import { useLayoutEffect, useRef } from "react";
import type { HeatDay } from "@/lib/activity-types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Row labels like the reference: Mon, Wed and Fri only. */
const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

/**
 * Month label above the first week that starts in a new month. None in the last
 * two columns: a label there would hang past the edge and add a scrollbar.
 */
function monthLabels(weeks: HeatDay[][]): (string | null)[] {
  let last = -1;
  return weeks.map((week, i) => {
    const month = new Date(`${week[0].date}T00:00:00`).getMonth();
    if (month === last) return null;
    last = month;
    return i >= weeks.length - 2 ? null : MONTHS[month];
  });
}

interface HeatmapProps<T extends HeatDay> {
  /** Columns of up to 7 days, oldest week first. */
  weeks: T[][];
  /** Read by screen readers instead of the squares. */
  summary: string;
  /** Tooltip text for one day. */
  describe: (day: T) => string;
}

/**
 * Year heat-map: weekday labels on the left, months on top, Less/More legend.
 * Squares grow to fill the card; below 11px they stop and the map scrolls,
 * starting on the newest week.
 */
export function Heatmap<T extends HeatDay>({ weeks, summary, describe }: HeatmapProps<T>) {
  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const pin = () => {
      el.scrollLeft = el.scrollWidth;
    };
    pin();
    const observer = new ResizeObserver(pin);
    observer.observe(el);
    return () => observer.disconnect();
  }, [weeks]);

  const labels = monthLabels(weeks);
  const columns = { gridTemplateColumns: `1.75rem repeat(${weeks.length}, minmax(11px, 1fr))` };
  const minWidth = 28 + 3 + weeks.length * 11 + (weeks.length - 1) * 3;

  return (
    <div ref={scroller} tabIndex={0} role="region" aria-label="Activity calendar, scrollable" className="overflow-x-auto pb-2">
      <div role="img" aria-label={summary} className="flex flex-col gap-1" style={{ minWidth }}>
        <div className="grid gap-x-[3px] font-mono text-[10px] leading-3 text-muted" style={columns} aria-hidden="true">
          <span />
          {labels.map((label, i) => (
            <span key={i} className="overflow-visible whitespace-nowrap">
              {label ?? ""}
            </span>
          ))}
        </div>
        <div className="grid gap-[3px]" style={{ ...columns, gridTemplateRows: "repeat(7, auto)" }} aria-hidden="true">
          {WEEKDAY_LABELS.map((label, row) => (
            <span
              key={`label-${row}`}
              className="self-center font-mono text-[10px] leading-none text-muted"
              style={{ gridColumn: 1, gridRow: row + 1 }}
            >
              {label}
            </span>
          ))}
          {weeks.map((week, w) =>
            week.map((day) => (
              <span
                key={day.date}
                title={describe(day)}
                className="heat-cell aspect-square w-full rounded-[2px]"
                data-level={day.level}
                // Place by weekday so a part-week at either end lines up.
                style={{ gridColumn: w + 2, gridRow: new Date(`${day.date}T00:00:00`).getDay() + 1 }}
              />
            )),
          )}
        </div>
        <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[10px] text-muted" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="heat-cell size-[11px] rounded-[2px]" data-level={level} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
