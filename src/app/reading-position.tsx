"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Keep a bookmark in the content, not a pixel offset. Unfolding can turn
// thousands of pixels of stacked photos into a handful of short rows.
export default function ReadingPosition() {
  const path = usePathname();

  useEffect(() => {
    const page = document.querySelector("main");
    if (!page || path.startsWith("/studio")) return;

    const videos = [...page.querySelectorAll("video")];
    let width = window.innerWidth;
    let bookmark: { element: Element; fraction: number } | null = null;
    let frame = 0;

    function remember() {
      frame = 0;
      if (window.innerWidth !== width || document.querySelector("dialog[open]")) return;
      if (window.scrollY < 1) {
        bookmark = null;
        return;
      }
      const middle = window.innerHeight / 2;
      for (const video of videos) {
        const rect = video.getBoundingClientRect();
        if (rect.top < middle && rect.bottom > middle) {
          bookmark = { element: video, fraction: 0.5 };
          return;
        }
      }

      // A little left of center avoids the gutter between paired photos.
      const hit = document.elementFromPoint(width * 0.45, middle);
      const element = hit?.closest(
        'button[aria-haspopup="dialog"], figure, blockquote, h1, h2, h3, p, article, section, footer',
      );
      if (element) {
        const rect = element.getBoundingClientRect();
        bookmark = { element, fraction: (middle - rect.top) / Math.max(1, rect.height) };
      }
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(remember);
    }

    function onResize() {
      // Browser chrome and the on-screen keyboard only change the height.
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      if (!bookmark?.element.isConnected || document.fullscreenElement) return;
      // The portrait film has a dedicated landing point below the sticky year rail.
      const film = bookmark.element.closest("#ornaments");
      if (film && bookmark.element instanceof HTMLVideoElement) {
        film.scrollIntoView({ block: "start", behavior: "instant" });
        return;
      }
      const rect = bookmark.element.getBoundingClientRect();
      const offset = rect.top + rect.height * bookmark.fraction - window.innerHeight / 2;
      window.scrollTo({ top: window.scrollY + offset, behavior: "instant" });
    }

    remember();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, [path]);

  return null;
}
