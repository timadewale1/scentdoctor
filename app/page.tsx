"use client";
import { useEffect, useRef, useState } from "react";
import Nav from "@/components/Nav";

const u = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
const SCENT_IMAGES = [
  "/scent/oud.png",
  "/scent/woody.png",
  "/scent/flora.png",
  "/scent/gourmand.png",
  "/scent/niche.png",
] as const;
const IMG = {
  residential: u("1643717714673-830d9cb8ea26"), // leather sofa + scented candle
  hospitality: u("1759038086403-c607d67bb245"), // hotel lobby, curved wood walls
  commercial: u("1758448500688-3ababa93fd67"),  // marble reception, pendant lights
  model1: "/model/a-optimized.jpg",
  model2: "/model/b-optimized.jpg",
};

const families = [
  { name: "Oud & oriental", color: "#5a1f2b", img: "/scent/oud.png", notes: ["Oud", "Amber", "Incense"], text: "Resinous, smoky and warm. Scents that arrive before you do and linger after you leave." },
  { name: "Woody & aromatic", color: "#33472f", img: "/scent/woody.png", notes: ["Cedar", "Vetiver", "Leather"], text: "Dry, grounded and composed. Quiet confidence for studies, offices and showrooms." },
  { name: "Floral & fresh", color: "#8a3f5c", img: "/scent/flora.png", notes: ["Rose", "Neroli", "Green tea"], text: "Light, clean and open. Made for homes, spas and spaces that should feel easy." },
  { name: "Gourmand & amber", color: "#8a5a1c", img: "/scent/gourmand.png", notes: ["Vanilla", "Caramel", "Tonka"], text: "Soft, sweet and enveloping. Comfort with a little indulgence in it." },
  { name: "Niche & luxury", color: "#2a2a4a", img: "/scent/niche.png", notes: ["Iris", "Musk", "Rare resins"], text: "Distinctive and made to be noticed. Signature territory for individuals and brands." },
];

const spaces = [
  { t: "Residential", d: "Homes, villas and luxury apartments", img: IMG.residential },
  { t: "Hospitality", d: "Hotels, lounges, restaurants and spas", img: IMG.hospitality },
  { t: "Commercial", d: "Offices, retail stores and showrooms", img: IMG.commercial },
];

const more = ["Signature scent curation", "Scenting system selection and installation", "Perfume, niche, designer and oud selection", "Odour assessment and solutions", "Professional scent consultation"];

const steps = [
  ["Consult", "We talk through the space, the person or the brand, and the feeling you want to leave behind."],
  ["Compose", "I build a fragrance profile around your taste, the room's size, its ventilation and how long the scent should last."],
  ["Install", "I recommend and set up the right diffusion: machines, diffusers, candles or sprays."],
];

const MAIL = "mailto:edebojoy900@gmail.com";

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const [fam, setFam] = useState(0);
  const [centerScent, setCenterScent] = useState<string>(SCENT_IMAGES[0]);

  useEffect(() => {
    setCenterScent(SCENT_IMAGES[Math.floor(Math.random() * SCENT_IMAGES.length)]);
  }, []);

  const move = (e: React.MouseEvent) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
    el.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
  };

  return (
    <main>
      <Nav />

      <section className="hero" id="top" ref={heroRef} onMouseMove={move}>
        <div className="smoke s1" /><div className="smoke s2" /><div className="smoke s3" />
        <div className="orb" />
        <h1 className="hero-title"><span className="t1">Scent</span><span className="t2">is</span><span className="t3">memory</span></h1>
        <img className="portrait" src="/hero/joy.png" alt="Portrait of me, Joy Edebo Idoko, professional scent doctor" />
        <div className="hero-left">
          <p>Fragrance strategy and scent curation for people, brands and spaces that want to be remembered.</p>
          <div className="hero-cta"><a className="pill solid" href="#space">See what I do</a><a className="pill ghost" href="#lifestyle">Meet me</a></div>
        </div>
        <ul className="chips" aria-label="Fragrance structure">
          <li className="chip c1"><b>Top</b> Bergamot, pink pepper</li>
          <li className="chip c2"><b>Heart</b> Rose, iris, oud</li>
          <li className="chip c3"><b>Base</b> Amber, musk, cedar</li>
        </ul>
      </section>

      <section className="orbit" aria-label="Scent, space, lifestyle">
        <div className="orbit-stage">
          <svg className="ring r1" viewBox="0 0 600 600" aria-hidden="true">
            <defs><path id="rc1" d="M300,300 m-255,0 a255,255 0 1,1 510,0 a255,255 0 1,1 -510,0" /></defs>
            <text><textPath href="#rc1" textLength="1590" lengthAdjust="spacing">Fragrance • Environmental scenting • Perfumery • Sensory experience • Spatial aesthetics • Oud • Signature scent • </textPath></text>
          </svg>
          <svg className="ring r2" viewBox="0 0 600 600" aria-hidden="true">
            <defs><path id="rc2" d="M300,300 m-198,0 a198,198 0 1,1 396,0 a198,198 0 1,1 -396,0" /></defs>
            <text><textPath href="#rc2" textLength="1235" lengthAdjust="spacing">Scent • Space • Lifestyle • Modelling • Scent • Space • Lifestyle • Modelling • </textPath></text>
          </svg>
          <img className="bottle" src={centerScent} alt="A scent from my fragrance collection" />
        </div>
      </section>

      <section className="practice wrap" id="practice">
        <h2>A room is never silent. It always smells like something.</h2>
        <div className="practice-body">
          <p className="lead">I turn the invisible language of scent into atmosphere you can feel, remember and return to.</p>
          <p>I combine technical knowledge of fragrance composition with refined taste to scent homes, businesses and hospitality spaces. Every individual, brand and environment has an identity. It deserves a scent that says so.</p>
          <p className="sig">Joy Edebo Idoko</p>
        </div>
      </section>

      <section className="families" id="scent" style={{ ["--fam" as string]: families[fam].color }}>
        <div className="wrap fam-grid">
          <div>
            <h2>Choose a direction and feel the room change.</h2>
            <div className="tabs" role="tablist">
              {families.map((f, i) => (
                <button key={f.name} role="tab" aria-selected={i === fam} className={i === fam ? "on" : ""} onClick={() => setFam(i)}>{f.name}</button>
              ))}
            </div>
            <p className="fam-text" key={"t" + fam}>{families[fam].text}</p>
            <ul className="notes" key={"n" + fam}>{families[fam].notes.map(n => <li key={n}>{n}</li>)}</ul>
          </div>
          <div className="fam-media">
            {families.map((f, i) => <img key={f.name} src={f.img} alt={`${f.name} mood`} className={i === fam ? "on" : ""} />)}
            <div className="fam-tint" />
          </div>
        </div>
      </section>

      <section className="services wrap" id="space">
        <div className="sv-head"><h2>Where I scent</h2><p>Tailored scent solutions for the places people live, work, host and unwind.</p></div>
        <div className="env-grid">
          {spaces.map(e => (
            <article className="env" key={e.t}>
              <img src={e.img} alt={`${e.t} interior`} loading="lazy" />
              <div><h3>{e.t}</h3><p>{e.d}</p></div>
            </article>
          ))}
        </div>
        <ul className="more">{more.map(m => <li key={m}>{m}</li>)}</ul>
      </section>

      <section className="process wrap">
        <h2>How we work together</h2>
        <ol>{steps.map(([t, d], i) => <li key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <section className="lifestyle" id="lifestyle">
        <div className="wrap life-grid">
          <div className="life-imgs">
            <img className="li-a" src={IMG.model1} alt="Studio portrait with pearls and satin gloves" loading="eager" fetchPriority="low" decoding="async" />
            <img className="li-b" src={IMG.model2} alt="Editorial portrait in a white top" loading="eager" fetchPriority="low" decoding="async" />
          </div>
          <div className="life-copy">
            <h2>Scent is worn. Presence is seen.</h2>
            <p>Beyond scent, I work as a model, bringing a professional eye for fashion, personal presentation and visual storytelling. It is the same craft: elegance, confidence and the impression a person leaves in a room.</p>
            <p>That sensibility, together with my love of interior design, shapes how I compose a space, so the scent, the light and the objects in it work as one.</p>
            <a className="pill solid" href={MAIL}>Enquire about collaborations</a>
          </div>
        </div>
      </section>

      <section className="quote">
        <img src={IMG.hospitality} alt="" loading="lazy" />
        <blockquote>Every space deserves an identity, and every identity deserves a signature scent.<cite>Joy Edebo Idoko</cite></blockquote>
      </section>

      <section className="closing wrap">
        <img className="closing-logo" src="/logo.png" alt="Scent Doctor" />
        <h2>What should your space feel like?</h2>
        <a className="pill gold big" href={MAIL}>edebojoy900@gmail.com</a>
      </section>

      <footer className="footer wrap"><span>© 2026 Joy Edebo Idoko</span><span>Scent · Space · Lifestyle</span></footer>
    </main>
  );
}