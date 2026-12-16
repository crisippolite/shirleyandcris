"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import seasons from "../../../content/christmas.json";
import styles from "./page.module.css";

type Photo = (typeof seasons)[number]["rows"][number][number];
const photos: Photo[] = seasons.flatMap(({ rows }) => rows.flat());
const firstYear = seasons[0].year;
const lastYear = seasons[seasons.length - 1].year;
const photoUrl = (photo: Photo, full = false) =>
  `/media/christmas/${photo.file}${full ? "-large" : ""}.webp`;
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const coverPortrait = photos.find(p => p.id === 201)!;
const coverPup = photos.find(p => p.id === 7)!;
const coverCat = photos.find(p => p.id === 165)!;

function Viewer({ initial, onClose }: { initial: Photo; onClose: () => void }) {
  const [index, setIndex] = useState(() => photos.indexOf(initial));
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const current = photos[index];
  const step = (delta: number) => setIndex(i => (i + delta + photos.length) % photos.length);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.viewer}
      aria-label="Christmas photo album"
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div className={styles.bar}>
        <span>Christmas &nbsp; · &nbsp; {index + 1} / {photos.length}</span>
        <button type="button" onClick={onClose} aria-label="Close photo">×</button>
      </div>
      <figure
        aria-live="polite"
        onTouchStart={e => {
          const t = e.touches[0];
          touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={e => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <Image unoptimized key={current.id} src={photoUrl(current, true)} alt={current.alt}
          width={current.width} height={current.height} loading="eager" />
        <figcaption>
          {current.note && <span>{current.note}</span>}
          <time dateTime={current.date}>{dateFormat.format(new Date(current.date))}</time>
        </figcaption>
      </figure>
      <button type="button" className={styles.back} aria-label="Previous photo" onClick={() => step(-1)}>←</button>
      <button type="button" className={styles.forward} aria-label="Next photo" onClick={() => step(1)}>→</button>
    </dialog>
  );
}

function YearIndex() {
  const [active, setActive] = useState(firstYear);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const pages = seasons.map(({ year }) => document.getElementById("year-" + year)!);
    const update = () => {
      let i = 0;
      while (i + 1 < pages.length && pages[i + 1].getBoundingClientRect().top < window.innerHeight * .34) i++;
      setActive(seasons[i].year);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const nav = rail.current!;
    const selected = nav.querySelector<HTMLElement>('[aria-current="location"]')!;
    const centerYear = () => {
      nav.scrollLeft = selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2;
    };
    const observer = new ResizeObserver(centerYear);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [active]);

  return (
    <div className={styles.index}>
      <nav ref={rail} aria-label="Christmas by year">
        {seasons.map(({year}) => (
          <a key={year} href={`#year-${year}`} aria-current={year === active ? "location" : undefined}>
            {year}
          </a>
        ))}
      </nav>
      <a className={styles.top} href="#christmas" aria-label="Back to the Christmas cover">↑</a>
    </div>
  );
}

type OrnamentFilm = { src: string; poster: string };

export default function ChristmasBook({ film }: { film?: OrnamentFilm }) {
  const [selected, setSelected] = useState<Photo | null>(null);
  const cover = useRef<HTMLElement>(null);
  const greens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const offset = reduced.matches ? 0 : window.scrollY;
      const drift = Math.min(1, offset / window.innerHeight);
      cover.current?.style.setProperty("--drift", drift * 26 + "px");
      greens.current?.style.setProperty("--pine", -(offset * .28 % 432) + "px");
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  function print(photo: Photo, position?: string) {
    const large = position === styles.portrait;
    const note = position ? "" : photo.note;
    return (
      <button
        key={photo.id}
        type="button"
        aria-label={`Enlarge photo · ${dateFormat.format(new Date(photo.date))} · ${photo.alt}`}
        className={`${styles.print} ${position ?? ""}`}
        style={{ flexGrow: photo.width / photo.height }}
        onClick={() => setSelected(photo)}
        aria-haspopup="dialog"
      >
        <span className={styles.tape} aria-hidden="true" />
        <Image unoptimized src={photoUrl(photo, large)} alt={photo.alt}
          width={photo.width} height={photo.height} loading={position ? "eager" : "lazy"}
          fetchPriority={large ? "high" : "auto"} />
        {large && <span className={styles.signed}>us ♡</span>}
        {note && <span className={styles.caption}>{note}</span>}
      </button>
    );
  }

  return (
    <>
      <section ref={cover} className={styles.cover} aria-labelledby="christmas-title">
        <div className={styles.coverPaper}>
          <Image className={styles.garland} src="/illustrations/christmas-garland.webp"
            width={2172} height={280} alt="" loading="eager" unoptimized />
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Our holiday album &nbsp; · &nbsp; {firstYear}–{lastYear}</p>
            <h1 id="christmas-title">Christmas <span>through the years</span></h1>
            <p className={styles.letter}>
              Shirley, I love how I can tell which Christmas it was by the living room,
              the stockings, and who’s curled up under the tree.
            </p>
            <div className={styles.coverLinks}>
              <a className={styles.start} href={`#year-${firstYear}`}>
                Start in {firstYear} <span aria-hidden="true">↓</span>
              </a>
              {film && <a href="#ornaments" className={styles.watch}>Watch our tree film <span aria-hidden="true">↓</span></a>}
            </div>
          </div>
          <div className={styles.collage}>
            {print(coverPortrait, styles.portrait)}
            {print(coverPup, styles.pup)}
            {print(coverCat, styles.cat)}
          </div>
          <Image className={styles.lamby} src="/illustrations/lamby-christmas.webp" unoptimized
            width={760} height={760} alt="Lamby wearing a Santa hat and hugging a candy cane" loading="eager" />
        </div>
      </section>
      <div className={styles.album}>
        <YearIndex />
        <div className={styles.margin} ref={greens} aria-hidden="true" />
        {seasons.map(({ year, title, memory, rows }) => (
          <section key={year} className={styles.season} id={`year-${year}`} aria-labelledby={`title-${year}`}>
            <header className={styles.yearHeading}>
              <h2 id={`title-${year}`}><span>{year}</span> {title}</h2>
              {memory && <p>{memory}</p>}
            </header>
            {rows.map((row, i) => (
              <div key={i} className={styles.row} data-count={row.length}>
                {row.map(photo => print(photo))}
              </div>
            ))}
            {year === 2026 && film && (
              <section id="ornaments" className={styles.film} aria-labelledby="ornaments-title">
                <div className={styles.filmNote}>
                  <p className={styles.eyebrow}>Our Christmas Tree &nbsp; · &nbsp; 3:39</p>
                  <h3 id="ornaments-title">The stories on our tree</h3>
                  <p className={styles.dedication}>
                    That sunny lawn in Peru, Lambeau asleep under the branches,
                    you and me in Charleston. Somehow it all fits on one tree.
                  </p>
                </div>
                <div className={styles.filmFrame}>
                  <span className={styles.tape} aria-hidden="true" />
                  <video controls playsInline preload="metadata" poster={film.poster} aria-labelledby="ornaments-title">
                    <source src={film.src} type="video/mp4" />
                  </video>
                </div>
                <a href={film.src} target="_blank" rel="noreferrer">Open the film in a new tab ↗</a>
              </section>
            )}
          </section>
        ))}
      </div>
      <div className={styles.end}>
        <p>Merry Christmas, Shirley. <span>Love, Cris ♡</span></p>
        <a href="#christmas">Back to the cover ↑</a>
      </div>
      {selected && <Viewer initial={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
