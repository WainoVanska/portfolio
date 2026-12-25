"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

// Keeps the last hovered project's description open until the pointer reaches another main project or leaves
// Projects. Without it, moving down to the smaller projects closes the description and pulls them away.
export function ProjectSection({ children }: { children: ReactNode }) {
  const openEntry = useRef<HTMLElement | null>(null);

  const open = (entry: HTMLElement | null) => {
    openEntry.current?.removeAttribute("data-open");
    entry?.setAttribute("data-open", "");
    openEntry.current = entry;
  };

  const handlePointerOver = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") {
      return;
    }

    const entry = (event.target as Element).closest<HTMLElement>(
      ".project-entry"
    );
    if (entry && entry !== openEntry.current) {
      open(entry);
    }
  };

  return (
    <section
      className="projects shell section"
      id="projects"
      onPointerOver={handlePointerOver}
      onPointerLeave={() => open(null)}
    >
      {children}
    </section>
  );
}
