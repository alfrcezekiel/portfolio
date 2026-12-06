import { scrollToTarget } from "@/lib/scroll";
import { NavList } from "@/components/nav/NavList";
import { Logo, NavFooter, SearchButton } from "@/components/nav/NavParts";

/** Fixed left sidebar, desktop only (lg and up). */
export function SideNav({ active }: { active: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-bg lg:flex">
      <div className="flex flex-col gap-4 px-4 pt-5">
        <Logo className="px-3" />
        <SearchButton label="Search…" className="w-full" />
      </div>
      <nav aria-label="Sections" className="mt-4 min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <NavList active={active} onNavigate={scrollToTarget} />
      </nav>
      <div className="border-t border-line px-4 py-3">
        <NavFooter />
      </div>
    </aside>
  );
}
