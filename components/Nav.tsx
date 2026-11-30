"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["Practice", "/#practice"],
  ["Scent", "/#scent"],
  ["Space", "/#space"],
  ["Lifestyle", "/#lifestyle"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  // close the menu after navigating
  useEffect(() => setOpen(false), [path]);

  // lock page scroll and allow Esc while the menu is open
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [open]);

  const current = (href: string) => (href === "/gallery" && path.startsWith("/gallery") ? "page" : undefined);

  return (
    <>
      {open && <div className="sn-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
      <header className="sn">
        <div className="sn-bar">
          <Link className="sn-logo" href="/" aria-label="Scent Doctor home">
            <img src="/logo.png" alt="Scent Doctor, scent space lifestyle" />
          </Link>

          <nav className="sn-links" aria-label="Main">
            {LINKS.map(([label, href]) => (
              <Link key={label} href={href} aria-current={current(href)}>{label}</Link>
            ))}
          </nav>

          <div className="sn-end">
            <Link className="pill gold sn-book" href="/contact">Book a consultation</Link>
            <button
              className={`sn-burger${open ? " open" : ""}`}
              onClick={() => setOpen(o => !o)}
              aria-expanded={open}
              aria-controls="sn-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>

        <nav id="sn-menu" className={`sn-menu${open ? " open" : ""}`} aria-label="Mobile">
          {LINKS.map(([label, href]) => (
            <Link key={label} href={href} aria-current={current(href)} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>{label}</Link>
          ))}
          <Link className="pill gold" href="/contact" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Book a consultation</Link>
        </nav>
      </header>
    </>
  );
}