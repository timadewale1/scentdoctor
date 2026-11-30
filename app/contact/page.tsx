import type { Metadata } from "next";
import Nav from "@/components/Nav";
import CopyButton from "@/components/CopyButton";

export const metadata: Metadata = {
  title: "Contact | Joy Edebo Idoko, Scent Doctor",
  description: "Book a scent consultation with me on WhatsApp or by email.",
};

const EMAIL = "edebojoy900@gmail.com";
const PHONE_DISPLAY = "0814 127 0623";
const WA_NUMBER = "2348141270623"; // 08141270623 in international format, no plus or spaces
const WA_TEXT = encodeURIComponent("Hello Joy, I'd like to book a scent consultation.");
const WA_LINK = `https://wa.me/${WA_NUMBER}?text=${WA_TEXT}`;
const MAIL_LINK = `mailto:${EMAIL}?subject=${encodeURIComponent("Scent consultation enquiry")}`;

const tips = [
  ["The place", "Is it a home, a hotel, a shop or an office? Roughly how big is the space?"],
  ["The feeling", "Warm and rich, clean and calm, bold and memorable? Describe it in your own words."],
  ["The timing", "Is there an opening, event or move-in date we should work towards?"],
];

export default function Contact() {
  return (
    <main>
      <Nav />

      <section className="ct-hero wrap">
        <div className="smoke s1" /><div className="smoke s2" />
        <div className="ct-hero-copy">
          <h1>Let&apos;s talk scent.</h1>
          <p>The quickest way to reach me is on WhatsApp. Tell me about the person, brand or space, and I&apos;ll get back to you about a consultation.</p>
        </div>
        <img className="ct-bottle" src="/scent/oud.png" alt="Oud fragrance" />
      </section>

      <section className="ct-cards wrap" aria-label="Contact options">
        <article className="ct-card ct-wa">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" /></svg>
          <h2>WhatsApp</h2>
          <p className="ct-value">{PHONE_DISPLAY}</p>
          <p className="ct-hint">Best for quick questions and booking a consultation.</p>
          <div className="ct-actions">
            <a className="pill gold" href={WA_LINK} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            <CopyButton text={PHONE_DISPLAY.replace(/\s/g, "")} label="phone number" />
          </div>
        </article>

        <article className="ct-card ct-mail">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7" /></svg>
          <h2>Email</h2>
          <p className="ct-value">{EMAIL}</p>
          <p className="ct-hint">Best for projects, collaborations and longer briefs.</p>
          <div className="ct-actions">
            <a className="pill solid" href={MAIL_LINK}>Send an email</a>
            <CopyButton text={EMAIL} label="email address" />
          </div>
        </article>
      </section>

      <section className="ct-tips wrap">
        <h2>It helps to mention</h2>
        <ul>{tips.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
      </section>

      <footer className="footer wrap"><span>© 2026 Joy Edebo Idoko</span><span>Scent · Space · Lifestyle</span></footer>
    </main>
  );
}