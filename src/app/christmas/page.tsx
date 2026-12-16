import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { publicNavigation } from "@/lib/site";
import shared from "../page.module.css";
import ChristmasBook from "./christmas-book";
import styles from "./page.module.css";

const title = "Christmas through the years · Shirley + Cris";
const description = "Our Christmas scrapbook, from Radley’s little red antlers to December sunshine at Crystal Cove. The two of us, the places we've been, and all our little ones.";
const images = ["https://www.shirleyandcris.com/media/christmas/2024-201-large.webp"];

export const metadata: Metadata = {
  title: "Christmas through the years",
  description,
  openGraph: { title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function ChristmasPage() {
  return (
    <main id="christmas" className={styles.page}>
      <div className={styles.topTape} aria-hidden="true" />
      <header className={shared.siteHeader}>
        <Link href="/" className={shared.brand} aria-label="Shirley and Cris home">
          <Image src="/media/brand/monogram.png" alt="" width={78} height={78} />
          <span>
            <strong>Shirley + Cris</strong>
            <small>our little book of us</small>
          </span>
        </Link>
        <nav className={shared.nav} aria-label="Our story chapters">
          {publicNavigation.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === "/christmas" ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <ChristmasBook film={{
        src: "/media/video/our-christmas-tree-2026.mp4",
        poster: "/media/video/our-christmas-tree-2026-poster.jpg",
      }} />
      <footer className={styles.footer}>
        <Link href="/ten-years">← Ten Years</Link>
        <span>Shirley + Cris <i>♡</i></span>
        <Link href="/">Home ↗</Link>
      </footer>
    </main>
  );
}
