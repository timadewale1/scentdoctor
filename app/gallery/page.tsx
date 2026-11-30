"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Nav from "@/components/Nav";
import { supabase } from "@/lib/supabase";

type Item = {
  id: string;
  type: "photo" | "video";
  category: "Scent" | "Spaces" | "Modelling";
  title: string;
  src: string;      // photo URL, or video file (.mp4 / .webm)
  poster?: string;  // videos only: still shown in the grid before playing
  ratio: number;    // width / height, keeps the masonry from jumping
  youtube?: string; // optional: YouTube video id instead of a file
};

const CATS = ["All", "Scent", "Spaces", "Modelling"] as const;
const TYPES = [["all", "Photos & videos"], ["photo", "Photos"], ["video", "Videos"]] as const;
const MAIL = "mailto:edebojoy900@gmail.com";

export default function Gallery() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [type, setType] = useState<"all" | "photo" | "video">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [remote, setRemote] = useState<Item[]>([]);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Show uploaded items, newest first.
  useEffect(() => {
    const pub = (p: string) => supabase.storage.from("gallery").getPublicUrl(p).data.publicUrl;
    supabase.from("gallery_items").select("*").order("created_at", { ascending: false }).then(({ data }: { data: { id: string; type: Item["type"]; category: Item["category"]; title: string; file_path: string; poster_path: string | null; ratio: number | string }[] | null }) => {
      if (!data) return;
      setRemote(data.map(r => ({
        id: r.id, type: r.type, category: r.category, title: r.title,
        src: pub(r.file_path), poster: r.poster_path ? pub(r.poster_path) : undefined, ratio: Number(r.ratio),
      })));
    });
  }, []);

  const list = useMemo(
    () => remote.filter(i => (cat === "All" || i.category === cat) && (type === "all" || i.type === type)),
    [remote, cat, type]
  );

  const step = useCallback((d: number) => setOpen(o => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [open, step]);

  const cur = open !== null ? list[open] : null;

  return (
    <main>
      <Nav />

      <section className="gal-hero wrap">
        <div className="smoke s1" /><div className="smoke s2" />
        <h1>The gallery</h1>
        <p>Scented spaces, signature bottles and the moments in between. Photographs and short films from my work in scent and modelling.</p>
      </section>

      <section className="gal-controls wrap" aria-label="Filter the gallery">
        <div className="gal-chips">{CATS.map(c => <button key={c} className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="gal-seg" role="group" aria-label="Media type">{TYPES.map(([k, l]) => <button key={k} className={k === type ? "on" : ""} onClick={() => setType(k)}>{l}</button>)}</div>
      </section>

      <section className="gal-grid wrap" aria-live="polite">
        {list.map((it, i) => (
          <button className="tile" key={it.id} style={{ aspectRatio: it.ratio }} onClick={() => setOpen(i)} aria-label={`Open ${it.type}: ${it.title}`}>
            <img src={it.type === "video" ? it.poster : it.src} alt="" loading="lazy" />
            {it.type === "video" && <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>}
            <span className="cap"><b>{it.title}</b><small>{it.type === "video" ? "Video · " : ""}{it.category}</small></span>
          </button>
        ))}
        {list.length === 0 && <p className="gal-empty">Nothing here yet. Try another filter.</p>}
      </section>

      <section className="closing wrap gal-cta">
        <h2>Want your space in this gallery?</h2>
        <a className="pill gold big" href={MAIL}>Book a consultation</a>
      </section>

      <footer className="footer wrap"><span>© 2026 Joy Edebo Idoko</span><span>Scent · Space · Lifestyle</span></footer>

      {cur && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={cur.title} onClick={() => setOpen(null)}>
          <button ref={closeRef} className="lb-x" onClick={() => setOpen(null)} aria-label="Close">×</button>
          <button className="lb-nav lb-prev" onClick={e => { e.stopPropagation(); step(-1); }} aria-label="Previous">‹</button>
          <figure onClick={e => e.stopPropagation()}>
            {cur.type === "photo" && <img src={cur.src} alt={cur.title} />}
            {cur.type === "video" && cur.youtube && <iframe key={cur.id} src={`https://www.youtube.com/embed/${cur.youtube}?autoplay=1&rel=0`} title={cur.title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />}
            {cur.type === "video" && !cur.youtube && <video key={cur.id} src={cur.src} poster={cur.poster} controls autoPlay playsInline />}
            <figcaption><b>{cur.title}</b><span>{cur.category} · {open! + 1} of {list.length}</span></figcaption>
          </figure>
          <button className="lb-nav lb-next" onClick={e => { e.stopPropagation(); step(1); }} aria-label="Next">›</button>
        </div>
      )}
    </main>
  );
}