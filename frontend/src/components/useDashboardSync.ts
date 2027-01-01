import { useEffect } from "react";

export function useDashboardSync(
  sections: ReadonlySet<string>,
  defaultSection: string,
  select: (section: string) => void,
  refresh: () => Promise<void>,
  busy: boolean,
) {
  useEffect(() => {
    const reload = () => {
      if (!busy) void refresh();
    };
    const sync = () => {
      const hash = window.location.hash;
      select(sections.has(hash) ? hash : defaultSection);
      reload();
    };
    window.addEventListener("hashchange", sync);
    window.addEventListener("focus", reload);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("focus", reload);
    };
  }, [sections, defaultSection, select, refresh, busy]);
}
