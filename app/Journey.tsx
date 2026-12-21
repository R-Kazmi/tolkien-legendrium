"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { AGES, BIO, BOOKS, CHARACTERS, COLOPHON, HAND_NOTE, KINDS, OTHER_TONGUES, PEOPLES, PLACES, POWERS, REGIONS, RINGS, ROUTES, SCREEN, SILMARILS, STATS, TALES, TIERS, TIMELINE, WORDS } from "./data";
import Community from "./Community";
import { journey } from "./state";
import { POWER_NOTES } from "./powers";
import { TALE_NOTES } from "./tales";
import { PERSON_NOTES } from "./people";
import { createWorld } from "./world";

const CHAPTERS = [
  { n: "", name: "Prologue" },
  { n: "I", name: "The Music" },
  { n: "II", name: "The Two Trees" },
  { n: "III", name: "The First Age" },
  { n: "IV", name: "The Second Age" },
  { n: "V", name: "The Third Age" },
  { n: "VI", name: "The Grey Havens" },
  { n: "✦", name: "Afterword" },
];

type Reading = { kind: "tale"; i: number } | { kind: "who"; i: number } | null;
type Open = (r: Reading) => void;

/* ───────────── small building blocks ───────────── */

function Words({ children }: { children: string }) {
  return (
    <>
      {children.split(" ").map((w, i) => (
        <span key={i} className="w" style={{ "--i": i } as CSSProperties}>{w} </span>
      ))}
    </>
  );
}

function Beat({ t, year, side = "c", say, children }: { t: number; year: string; side?: "c" | "l" | "r"; say?: string; children?: ReactNode }) {
  return (
    <section className={`beat ${side}`} data-t={t} data-year={year}>
      <div className="beat-in">
        {say && <h3 className="say"><Words>{say}</Words></h3>}
        {children}
      </div>
    </section>
  );
}

function Title({ t, ch, span, year }: { t: number; ch: number; span: string; year: string }) {
  const c = CHAPTERS[ch];
  return (
    <section className="beat c title-card" data-t={t} data-year={year}>
      <div className="beat-in">
        <p className="mono">Chapter</p>
        <p className="numeral">{c.n}</p>
        <h2 className="spaced" aria-label={c.name}>{c.name.split(" ").map((word, k, all) => (
          <span key={k} className="word">{word.split("").map((l, i) => <span key={i} style={{ "--i": all.slice(0, k).join(" ").length + i } as CSSProperties}>{l}</span>)}</span>
        ))}</h2>
        <p className="hand">{span}</p>
      </div>
    </section>
  );
}

/** An invisible mark that pins a moment of the 3D timeline to this point of the page. */
const At = ({ t }: { t: number }) => <i className="at" data-t={t} aria-hidden="true" />;

function Kin({ names }: { names: string[] }) {
  return (
    <div className="kin rv">
      {names.map((n) => {
        const p = PEOPLES.find((x) => x[0] === n)!;
        return (
          <aside key={n}>
            <p className="mono">A people enters the tale</p>
            <h4>{p[0]}</h4>
            <p className="hand">{p[1]}</p>
            <p>{p[2]}</p>
          </aside>
        );
      })}
    </div>
  );
}

function Leaf({ title, open }: { title: string; open: Open }) {
  const i = TALES.findIndex((x) => x.title === title);
  return (
    <div className="rv">
      <button className="beacon" onClick={() => open({ kind: "tale", i })}>
        <span className="gem" aria-hidden="true"><i /><i /><b /></span>
        <span className="beacon-text">
          <span className="mono">A tale within the tale</span>
          <strong>{TALES[i].title}</strong>
          <em>{TALES[i].source}</em>
          <span className="go">Open the tale</span>
        </span>
      </button>
    </div>
  );
}

type Star = [string, string, string];

/** A run of events as a constellation: scrolling lights each star in turn, and any star can be picked. */
function Constellation({ label, title, sub, items, t, year }: { label: string; title: string; sub?: string; items: Star[]; t: number; year: string }) {
  const box = useRef<HTMLElement>(null);
  const [act, setAct] = useState(0);
  const n = items.length;
  const pts = useMemo(() => items.map((_, i) => {
    const f = n > 1 ? i / (n - 1) : 0.5;
    const wob = Math.sin(i * 12.9898 + n) * 43758.5453;
    const round = (v: number) => Math.round(v * 10) / 10;
    return [round(6 + f * 88), round(50 + Math.sin(f * Math.PI * 2.4 + n) * 26 + ((wob - Math.floor(wob)) - 0.5) * 22)] as [number, number];
  }), [items, n]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const i = Math.round(p * (n - 1));
      setAct((prev) => (prev === i ? prev : i));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [n]);

  const pick = (i: number) => {
    const el = box.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (n > 1 ? i / (n - 1) : 0) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };
  const line = (upTo: number) => pts.slice(0, upTo + 1).map((q) => q.join(",")).join(" ");
  const [y, name, text] = items[act];

  return (
    <section className="stars" ref={box} data-year={year} style={{ height: `calc(100vh + ${n * 17}vh)` }}>
      <At t={t} />
      <div className="stars-stick">
        <header>
          <p className="mono">{label}</p>
          <h3>{title}</h3>
          {sub && <p className="hand">{sub}</p>}
        </header>
        <div className="stars-sky">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline className="thread" points={line(n - 1)} />
            <polyline className="thread lit" points={line(act)} />
          </svg>
          {items.map(([yr, nm], i) => (
            <button
              key={yr + nm + i}
              className={`star${i === act ? " on" : i < act ? " past" : ""}${i % 2 ? " under" : ""}`}
              style={{ left: `${pts[i][0]}%`, top: `${pts[i][1]}%`, "--i": i } as CSSProperties}
              aria-pressed={i === act}
              aria-label={`${yr}${nm ? `: ${nm}` : ""}`}
              onClick={() => pick(i)}
            >
              <i /><span className="mono">{yr}</span>
            </button>
          ))}
        </div>
        <div className="stars-say" aria-live="polite">
          <div key={act}>
            <p className="mono"><b>{y}</b> · {act + 1} of {n}</p>
            {name && <h4>{name}</h4>}
            {text && <p>{text}</p>}
          </div>
          <p className="fine">Scroll to follow the thread, or pick any star.</p>
        </div>
      </div>
      <At t={t} />
    </section>
  );
}

function Annals({ id, t, year, open, tale }: { id: string; t: number; year: string; open: Open; tale?: string }) {
  const age = AGES.find((a) => a.id === id)!;
  return (
    <>
      <Constellation label={`The annals · ${age.span}`} title={age.label} sub={age.blurb} items={age.events} t={t} year={year} />
      {tale && <section className="aside" data-t={t}><Leaf title={tale} open={open} /></section>}
    </>
  );
}

function Cast({ age, t, year, open }: { age: string; t: number; year: string; open: Open }) {
  const list = CHARACTERS.map((c, i) => ({ c, i })).filter(({ c }) => c[3].includes(age));
  return (
    <section className="company" data-year={year}>
      <At t={t} />
      <header className="rv">
        <p className="mono">Those who walked this age</p>
        <h3>The company</h3>
        <p className="lede">Pick a seal to read who they were, and who has played them.</p>
      </header>
      <ul className="seals">
        {list.map(({ c, i }, k) => (
          <li key={c[0]} className="rv" style={{ "--i": k } as CSSProperties}>
            <button onClick={() => open({ kind: "who", i })} style={{ "--tint": KINDS[c[2]].tint } as CSSProperties}>
              <span className="seal">{c[0][0]}</span>
              <strong>{c[0]}</strong>
              <em>{c[1]}</em>
            </button>
          </li>
        ))}
      </ul>
      <At t={t} />
    </section>
  );
}

/** The Ainur, one kindred at a time, circling the world they sang. Scrolling brings each voice forward in turn. */
function Choir() {
  const N = POWERS.length;
  const box = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGLineElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const dots = useRef<Record<number, HTMLButtonElement | null>>({});
  const [sel, setSel] = useState(0);
  const tier = POWERS[sel][2];
  const members = useMemo(() => POWERS.map((p, i) => ({ p, i })).filter((x) => x.p[2] === tier).map((x) => x.i), [tier]);
  const live = useRef({ sel, members });
  useEffect(() => { live.current = { sel, members }; }, [sel, members]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const i = Math.round(p * (N - 1));
      setSel((prev) => (prev === i ? prev : i));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [N]);

  const pick = (i: number) => {
    const el = box.current;
    if (!el) return;
    const j = Math.min(N - 1, Math.max(0, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (j / (N - 1)) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  useEffect(() => {
    const el = stage.current, sec = box.current;
    if (!el || !sec) return;
    let raf = 0, seen = false, off = 0, lastKey = "";
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!seen) return;
      const { sel: s, members: m } = live.current;
      const n = m.length, k = Math.max(0, m.indexOf(s));
      const w = el.clientWidth, h = el.clientHeight, wide = w >= 860;
      const cx = wide ? w * 0.33 : w / 2, cy = wide ? h * 0.5 : h * 0.29;
      const rx = wide ? Math.min(h * 0.4, w * 0.24) : Math.min(w * 0.4, h * 0.19), ry = wide ? rx * 0.86 : rx * 0.8;
      const front = wide ? 0 : Math.PI / 2;
      const target = front - (k / n) * Math.PI * 2;
      const key = m.join(",");
      if (key !== lastKey) { off = target; lastKey = key; }
      let d = target - off;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      off += d * 0.07;
      let sx = cx, sy = cy;
      m.forEach((idx, j) => {
        const b = dots.current[idx];
        if (!b) return;
        const g = off + (j / n) * Math.PI * 2;
        const x = cx + Math.cos(g) * rx, y = cy + Math.sin(g) * ry + Math.sin(now / 900 + j) * 3;
        b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        const side = Math.cos(g) < -0.15 ? "lft" : "rgt";
        if (b.dataset.side !== side) b.dataset.side = side;
        if (idx === s) { sx = x; sy = y; }
      });
      const pr = panel.current?.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (thread.current && pr) {
        const tx = wide ? pr.left - er.left - 26 : sx, ty = wide ? sy : pr.top - er.top - 14;
        thread.current.setAttribute("x1", (wide ? sx + 20 : sx).toFixed(1)); thread.current.setAttribute("y1", (wide ? sy : sy + 20).toFixed(1));
        thread.current.setAttribute("x2", tx.toFixed(1)); thread.current.setAttribute("y2", ty.toFixed(1));
      }
      if (hint.current) hint.current.style.transform = `translate(${cx.toFixed(0)}px, ${(cy + ry + (wide ? 46 : 30)).toFixed(0)}px) translateX(-50%)`;
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { rootMargin: "20% 0px" });
    io.observe(sec);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const p = POWERS[sel];
  const n = POWER_NOTES[p[0]];
  return (
    <section className="choir-sec" ref={box} data-year="The Descent" style={{ height: `calc(100vh + ${N * 15}vh)` }}>
      <At t={1.8} />
      <div className="orb-stage" ref={stage}>
        <svg className="orb-thread" aria-hidden="true"><line ref={thread} /></svg>
        {members.map((i) => (
          <button
            key={i}
            ref={(el) => { dots.current[i] = el; }}
            className={`orb t-${POWERS[i][2]}${POWERS[i][3] ? " aratar" : ""}${i === sel ? " on" : ""}`}
            aria-pressed={i === sel}
            aria-label={`Hear about ${POWERS[i][0]}`}
            onClick={() => pick(i)}
          >
            <i /><b /><span>{POWERS[i][0]}</span>
          </button>
        ))}
        <p className="orb-hint hand" ref={hint}>{members.length > 1 ? "click a light to hear its voice" : "scroll on to meet the choir"}</p>

        <div className="orb-say" ref={panel}>
          <nav className="orb-tabs" aria-label="Kindreds of the Ainur">
            {TIERS.map((t) => (
              <button key={t.id} className={t.id === tier ? "on" : ""} aria-pressed={t.id === tier} onClick={() => pick(POWERS.findIndex((x) => x[2] === t.id))}>{t.label}</button>
            ))}
          </nav>
          <article key={p[0]} aria-live="polite">
            <h4>{p[0]}</h4>
            <p className="hand">{p[1]}{p[3] ? " · one of the eight Aratar" : ""}</p>
            <p className="tell">{p[4]}</p>
            {n && (
              <dl>
                <div><dt className="mono">Realm</dt><dd>{n.realm}</dd></div>
                <div><dt className="mono">Bound to</dt><dd>{n.bond}</dd></div>
                <div><dt className="mono">In the tale</dt><dd>{n.later}</dd></div>
              </dl>
            )}
          </article>
          <div className="orb-nav">
            <button onClick={() => pick(sel - 1)} disabled={sel === 0} aria-label="Previous voice">←</button>
            <span className="mono">Voice {sel + 1} of {N}</span>
            <button onClick={() => pick(sel + 1)} disabled={sel === N - 1} aria-label="Next voice">→</button>
            <span className="fine">or just keep scrolling</span>
          </div>
        </div>
      </div>
      <At t={1.8} />
    </section>
  );
}

function RingChooser() {
  const [k, setK] = useState("one");
  const pick = (id: string) => { setK(id); journey.ring = id; };
  return (
    <div className="ringpick rv">
      <div className="chips">
        {Object.keys(RINGS).map((id) => (
          <button key={id} className={`chip${k === id ? " on" : ""}`} aria-pressed={k === id} onClick={() => pick(id)}>{RINGS[id][0].split(",")[0]}</button>
        ))}
      </div>
      <div key={k} className="ring-note">
        <h4>{RINGS[k][0]}</h4>
        <p>{RINGS[k][1]}</p>
      </div>
    </div>
  );
}

/* ───────────── the map: one leg of a road, drawn by the scroll ───────────── */

function measureRoute(pts: [number, number][]) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const stops = pts.map(([x, y]) => {
    let best = -1, bd = 15;
    PLACES.forEach((p, k) => { const d = Math.hypot(p[1] - x, p[2] - y); if (d < bd) { bd = d; best = k; } });
    return best;
  });
  return { cum, stops, d: "M" + pts.map((p) => p.join(",")).join("L") };
}
const RING_ROUTE = measureRoute(ROUTES.ring);
const THORIN_ROUTE = measureRoute(ROUTES.thorin);

const RANGES: [number, number, number, number, number][] = [
  [72, 30, 96, 178, 8], [96, 220, 112, 285, 4], [352, 30, 360, 318, 17], [395, 58, 505, 62, 9], [575, 88, 615, 90, 3],
  [345, 392, 468, 392, 10], [528, 345, 650, 345, 9], [514, 354, 516, 446, 7], [522, 452, 650, 452, 9],
];
const PEAKS = RANGES.flatMap(([x1, y1, x2, y2, n]) => Array.from({ length: n }, (_, i) => [x1 + ((x2 - x1) * i) / (n - 1), y1 + ((y2 - y1) * i) / (n - 1)]));

function MapLeg({ route, from, to, t0, t1, year, caption }: { route: "ring" | "thorin"; from: number; to: number; t0: number; t1: number; year: string; caption: string }) {
  const R = route === "ring" ? RING_ROUTE : THORIN_ROUTE;
  const pts = ROUTES[route];
  const box = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const dot = useRef<SVGGElement>(null);
  const [stop, setStop] = useState(R.stops[from]);
  const total = R.cum[R.cum.length - 1];

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const len = R.cum[from] + (R.cum[to] - R.cum[from]) * p;
      line.current?.setAttribute("stroke-dasharray", `${len} ${total + 10}`);
      let i = 0;
      while (i < pts.length - 2 && R.cum[i + 1] <= len) i++;
      const f = Math.min(1, (len - R.cum[i]) / Math.max(1e-6, R.cum[i + 1] - R.cum[i]));
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      dot.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      let s = -1;
      const reached = f > 0.97 ? i + 1 : i;
      for (let k = reached; k >= 0 && s < 0; k--) s = R.stops[k];
      setStop((prev) => (prev === s ? prev : s));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [R, from, to, pts, total]);

  const place = stop >= 0 ? PLACES[stop] : null;
  return (
    <section className="mapleg" ref={box} data-year={year}>
      <At t={t0} />
      <div className="map-stick">
        <div className="map-sheet">
          <svg viewBox="0 0 680 500" role="img" aria-label={`Map of the north-west of Middle-earth: ${caption}`}>
            <path className="sea" d="M0,0 L28,0 L40,60 L30,120 L55,170 L100,190 L113,198 L100,206 L62,214 L72,252 L95,300 L140,340 L190,372 L240,395 L290,410 L340,428 L380,436 L400,452 L430,442 L455,452 L482,462 L470,480 L456,500 L0,500Z" />
            <path className="wood" d="M425,95 C455,85 500,95 500,130 C505,170 495,220 480,255 C470,280 440,285 428,270 C415,245 420,200 418,160 C415,130 415,105 425,95Z" />
            <circle className="wood" cx="378" cy="320" r="14" /><circle className="wood" cx="203" cy="214" r="8" /><circle className="glade" cx="400" cy="286" r="12" />
            <rect className="waste" x="518" y="350" width="140" height="100" rx="8" />
            <ellipse className="sea" cx="616" cy="240" rx="24" ry="14" />
            <g className="rivers">
              <path d="M405,55 C400,120 395,170 400,220 S420,300 440,320 S458,350 470,370 S495,400 492,420 S488,445 482,460" />
              <path d="M188,120 C182,160 178,200 190,240 S196,300 175,362" />
              <path d="M523,142 C545,170 575,200 596,234" />
            </g>
            {PEAKS.map(([x, y], i) => <path key={i} className="peak" d={`M${x - 6} ${y + 3}L${x} ${y - 6}L${x + 6} ${y + 3}Z`} />)}
            <path className="doom" d="M549,408 L557,394 L563,394 L571,408Z" />
            {REGIONS.map(([n, x, y]) => <text key={n} className="region" x={x} y={y}>{n}</text>)}
            {route === "ring" && <path className="route ghost" d={THORIN_ROUTE.d} />}
            {route === "ring" && from > 0 && <path className="route done" d={R.d} strokeDasharray={`${R.cum[from]} ${total + 10}`} />}
            <path className={`route live ${route}`} d={R.d} ref={line} strokeDasharray={`0 ${total + 10}`} />
            {PLACES.map((pl, i) => (
              <g key={pl[0]} className={`pin${i === stop ? " on" : ""}`}>
                <circle cx={pl[1]} cy={pl[2]} r={pl[3] ? 3.6 : 2.4} />
                {pl[4] && <text x={pl[1] + pl[4][0]} y={pl[2] + pl[4][1]} textAnchor={pl[4][2]}>{pl[0]}</text>}
              </g>
            ))}
            <g ref={dot} className={`walker ${route}`}><circle r="9" className="halo" /><circle r="4" /></g>
            <g className="compass" transform="translate(636 46)"><circle r="15" /><path d="M0 -21 L4 0 L0 21 L-4 0Z" /><text y="-25">N</text></g>
          </svg>
        </div>
        <aside className="map-note" aria-live="polite">
          <p className="mono">{caption}</p>
          <h4 key={place?.[0] ?? "road"}>{place ? place[0] : "On the road"}</h4>
          <p key={(place?.[0] ?? "road") + "d"}>{place ? place[5] : "Wild country between one name and the next."}</p>
        </aside>
      </div>
      <At t={t1} />
    </section>
  );
}

function Door() {
  const [v, setV] = useState("");
  const [hint, setHint] = useState(false);
  const open = v.trim().toLowerCase() === "mellon";
  useEffect(() => { journey.door = open; }, [open]);
  return (
    <div className="rv"><div className={`door${open ? " open" : ""}`}>
      <svg className="gate" viewBox="0 0 200 260" aria-hidden="true">
        <path className="arch" d="M30 250 V110 A70 70 0 0 1 170 110 V250" />
        <path className="arch thin" d="M44 250 V112 A56 56 0 0 1 156 112 V250" />
        <path className="star8" d="M100 92 l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5Z" />
        <path className="tree-l" d="M62 250 V170 q-14 -6 -12 -24 q12 4 12 16 q2 -18 14 -22 q2 16 -10 26" />
        <path className="tree-r" d="M138 250 V170 q14 -6 12 -24 q-12 4 -12 16 q-2 -18 -14 -22 q-2 16 10 26" />
        <path className="crown" d="M82 150 h36 l-4 -12 -7 7 -7 -11 -7 11 -7 -7Z" />
        <rect className="seam" x="99.5" y="60" width="1" height="190" />
      </svg>
      <div className="prompt">
        <label htmlFor="password">The doors are shut. Say the Elvish word for <em>friend</em>, and enter.</label>
        <div className="term">
          <span aria-hidden="true">&gt;</span>
          <input id="password" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off" spellCheck={false} placeholder="one word" />
        </div>
        <p className="door-msg" role="status">
          {open ? "The doors swing inward, into the dark." : hint ? "The Elves gave you the word, long ago, when they first began to name things." : ""}
        </p>
        {!open && !hint && <button className="chip" onClick={() => setHint(true)}>Give me a hint</button>}
      </div>
    </div></div>
  );
}

/* ───────────── sound: a quiet chord for each chapter ───────────── */

const CHORDS = [
  [73.4, 110, 146.8, 185, 220], [73.4, 110, 146.8, 185, 220], [98, 146.8, 196, 246.9, 293.7], [82.4, 123.5, 164.8, 196, 246.9],
  [65.4, 98, 130.8, 155.6, 196], [87.3, 130.8, 174.6, 220, 261.6], [73.4, 110, 146.8, 185, 329.6], [73.4, 110, 146.8, 220, 293.7],
];
function useChord(on: boolean, chapter: number) {
  const audio = useRef<{ ctx: AudioContext; master: GainNode; osc: OscillatorNode[] } | null>(null);
  useEffect(() => {
    if (on && !audio.current) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = 0;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.4;
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.37;
      const fb = ctx.createGain(); fb.gain.value = 0.35;
      master.connect(lp); lp.connect(ctx.destination); lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(ctx.destination);
      const osc = CHORDS[0].map((f, i) => {
        const o = ctx.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = (i - 2) * 4;
        const g = ctx.createGain(); g.gain.value = 0.16 / (1 + i * 0.5);
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + i * 0.03;
        const lg = ctx.createGain(); lg.gain.value = 0.05 / (1 + i * 0.5);
        lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master); o.start(); lfo.start();
        return o;
      });
      audio.current = { ctx, master, osc };
    }
    const a = audio.current;
    if (!a) return;
    if (on) a.ctx.resume();
    a.master.gain.setTargetAtTime(on ? 0.55 : 0, a.ctx.currentTime, 0.6);
    CHORDS[chapter].forEach((f, i) => a.osc[i].frequency.setTargetAtTime(f, a.ctx.currentTime, 1.2));
  }, [on, chapter]);
  useEffect(() => () => { audio.current?.ctx.close(); }, []);
}

/* ───────────── the journey ───────────── */

export default function Journey() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const holdRing = useRef<SVGCircleElement>(null);
  const [started, setStarted] = useState(false);
  const [sound, setSound] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [year, setYear] = useState("Before time");
  const [reading, setReading] = useState<Reading>(null);
  const [flat, setFlat] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  useChord(sound, chapter);

  /* the world */
  useEffect(() => {
    if (!canvas.current || !veil.current) return;
    try { return createWorld(canvas.current, veil.current); } catch { setFlat(true); }
  }, []);

  /* begin */
  const begin = useCallback((travel = true) => {
    journey.started = true;
    setStarted(true);
    document.documentElement.classList.remove("locked");
    if (travel) requestAnimationFrame(() => window.scrollTo({ top: window.innerHeight * 1.15, behavior: "smooth" }));
  }, []);
  useEffect(() => {
    if (window.scrollY > 40 || window.location.hash) begin(false);
    else document.documentElement.classList.add("locked");
    return () => document.documentElement.classList.remove("locked");
  }, [begin]);

  /* press and hold */
  const holding = useRef(false);
  useEffect(() => {
    if (started) { journey.hold = 0; return; }
    let raf = 0, last = performance.now(), h = 0;
    const loop = (now: number) => {
      const dt = (now - last) / 1000; last = now;
      h = Math.min(1, Math.max(0, h + (holding.current ? dt / 1.3 : -dt * 1.6)));
      journey.hold = h;
      holdRing.current?.setAttribute("stroke-dashoffset", String(1 - h));
      if (h >= 1) { begin(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const down = (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && !e.repeat && (e.target as HTMLElement).tagName !== "BUTTON") { e.preventDefault(); holding.current = true; } };
    const up = () => { holding.current = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("pointerup", up); window.addEventListener("blur", up);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("pointerup", up); window.removeEventListener("blur", up); };
  }, [started, begin]);

  /* reveal, year, chapter, progress */
  useEffect(() => {
    const show = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); show.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    document.querySelectorAll(".beat, .rv").forEach((el) => show.observe(el));
    const mid = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      if (el.dataset.year) setYear(el.dataset.year);
      if (el.dataset.ch) setChapter(Number(el.dataset.ch));
    }), { rootMargin: "-50% 0px -50% 0px" });
    document.querySelectorAll("[data-year], [data-ch]").forEach((el) => mid.observe(el));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("--p", String(max > 0 ? window.scrollY / max : 0));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { show.disconnect(); mid.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  /* the reader */
  const open: Open = useCallback((r) => { lastFocus.current = document.activeElement as HTMLElement; setReading(r); }, []);
  const close = useCallback(() => { setReading(null); lastFocus.current?.focus(); }, []);
  useEffect(() => {
    if (!reading) return;
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [reading, close]);

  const sheet = useMemo(() => {
    if (!reading) return null;
    if (reading.kind === "tale") {
      const t = TALES[reading.i];
      const n = TALE_NOTES[t.title];
      return { label: t.source, title: t.title, sub: "", body: [...t.body, ...(n?.more ?? [])], foot: t.screen ?? "", tint: "#e3b55c", seal: "", facts: n ? [["When", n.when], ["Where", n.where]] : [], thread: n?.thread, who: n?.who, read: n?.read };
    }
    const c = CHARACTERS[reading.i];
    const ages = c[3].split("").map((a) => ({ "1": "First", "2": "Second", "3": "Third" })[a]).join(" and ");
    const n = PERSON_NOTES[c[0]];
    return { label: `${KINDS[c[2]].label}, ${ages} Age`, title: c[0], sub: c[1], body: [c[4], ...(n?.more ?? [])], foot: `On screen: ${c[5]}`, tint: KINDS[c[2]].tint, seal: c[0][0], facts: n ? [["Home", n.home], ["Kin", n.kin]] : [], thread: n?.thread, who: undefined, read: n?.read };
  }, [reading]);

  const ch = CHAPTERS[chapter];

  return (
    <div className={`journey${started ? " started" : ""}${flat ? " flat" : ""}`} data-chapter={chapter}>
      <canvas ref={canvas} className="world" aria-hidden="true" />
      <div ref={veil} className="veil" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {/* ── the frame: no navigation, only where and when you are ── */}
      <aside className="hud" ref={bar} aria-label="Where you are in the tale">
        <div className="hud-ch"><span className="mono">Chapter</span><b key={ch.n}>{ch.n || "·"}</b><em key={ch.name}>{ch.name}</em></div>
        <div className="hud-year"><span className="mono">The year</span><b key={year}>{year}</b></div>
        <div className="hud-tools">
          <Community />
          <button className="hud-sound mono" onClick={() => setSound(!sound)} aria-pressed={sound}>Sound <i className={sound ? "on" : ""}>on</i><i className={sound ? "" : "on"}>off</i></button>
          <a className="hud-support mono" href="https://kamzi1.gumroad.com/l/coffee" target="_blank" rel="noopener noreferrer" aria-label="Support this site, buy me a coffee (opens in a new tab)" title="Buy me a coffee">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12.5 3v3" /></svg>
            Support
          </a>
        </div>
        <div className="hud-rule" aria-hidden="true">{CHAPTERS.map((c, i) => <i key={i} className={i <= chapter ? "past" : ""} />)}<span /></div>
        <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
      </aside>

      <main>
        {/* ── Prologue ── */}
        <div className="chapter" data-ch="0">
          <section className="beat c gate-beat in" data-t="0" data-year="Before time">
            <div className="beat-in">
              <p className="mono">An unofficial telling of Tolkien&rsquo;s legendarium</p>
              <h1 className="spaced big" aria-label="Arda">{"ARDA".split("").map((l, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{l}</span>)}</h1>
              <p className="hand">the whole tale, from the first music to the last ship</p>
              {!started ? (
                <div className="hold">
                  <button
                    className="hold-btn"
                    onPointerDown={(e) => { e.preventDefault(); holding.current = true; }}
                    onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); holding.current = true; } }}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" className="track" /><circle cx="50" cy="50" r="46" pathLength={1} strokeDasharray="1" strokeDashoffset="1" ref={holdRing} className="fill" /><path d="M50 30 l5 15 15 5 -15 5 -5 15 -5 -15 -15 -5 15 -5Z" className="spark" /></svg>
                    <span className="mono">Press &amp; hold<br />to kindle the flame</span>
                  </button>
                  <button className="skip mono" onClick={() => begin()}>or simply begin</button>
                  <p className="fine">Best with a large screen. Sound is off until you turn it on.</p>
                </div>
              ) : (
                <p className="cue mono">scroll to travel through time ↓</p>
              )}
            </div>
          </section>
        </div>

        {/* ── I. The Music ── */}
        <div className="chapter" data-ch="1">
          <Title t={1} ch={1} span="before the count of time" year="Before time" />
          <Beat t={1.1} year="Before time" say="First there was Eru, the One, whom the Elves call Ilúvatar.">
            <p>Before anything else he made the Ainur, the Holy Ones, the offspring of his thought. There was no world yet. There was no light, and no dark to miss it.</p>
          </Beat>
          <Beat t={1.25} year="Before time" say="He gave them a theme, and they sang.">
            <p>One voice at first, then a few together, then every voice at once, until the emptiness itself rang with it.</p>
          </Beat>
          <Beat t={1.4} year="Before time" side="r" say="One voice would not blend.">
            <p>Melkor, mightiest of them all, wove in thoughts of his own. Around him the song faltered, and those who sang nearest to him fell out of tune.</p>
          </Beat>
          <Beat t={1.55} year="Before time" say="Twice Ilúvatar answered with a new theme. The third time, he ended the Music on a single chord.">
            <p>No theme, he told them, can be played that does not have its source in him. Even the discord would turn out to be part of the design.</p>
          </Beat>
          <Beat t={1.7} year="The Vision" say="Eä.">
            <p className="lead">Let it be. And what the Music had described became a world: a small bright globe, alone in the deeps of time.</p>
          </Beat>
          <Beat t={1.76} year="The Descent" say="Those who loved it most went down into it.">
            <p>The great among them are the Valar, the Powers of the World. The lesser are the Maiar. They are bound to Arda until its end, and they still circle it.</p>
          </Beat>
          <Choir />
          <Beat t={1.9} year="Spring of Arda" say="They lit the young world with two great lamps.">
            <p>Illuin in the north and Ormal in the south, on pillars taller than any mountain. Under them the first green things grew. Then Melkor threw both lamps down, and their fire broke the symmetry of the lands and seas for ever.</p>
          </Beat>
          <Beat t={1.95} year="The Withdrawal" say="The Powers withdrew into the uttermost West.">
            <p>They raised a wall of mountains and behind it built Valinor. Middle-earth they left in twilight, to Melkor.</p>
          </Beat>
          <Annals id="lamps" t={1.955} year="The Withdrawal" open={open} tale="The Music and the Powers" />
        </div>

        {/* ── II. The Two Trees ── */}
        <div className="chapter" data-ch="2">
          <Title t={2} ch={2} span="about 1,500 Valian years" year="Years of the Trees" />
          <Beat t={2.14} year="Years of the Trees" side="l" say="On a green mound before the gates of Valmar, Yavanna sang.">
            <p>Two trees rose out of the song. Telperion the elder shone silver; Laurelin the younger, gold. Each waxed to full and waned again in turn, and twice in every day their lights mingled.</p>
            <p className="lead">With their first shining, the Count of Time began.</p>
          </Beat>
          <Beat t={2.3} year="The Awakening" say="Far to the east, under new stars, the Elves awoke.">
            <p>Varda had kindled the brightest stars for their coming. By the waters of Cuiviénen the Firstborn opened their eyes, and the first thing they ever saw was starlight.</p>
            <Kin names={["Elves", "Dwarves"]} />
          </Beat>
          <Beat t={2.37} year="The Awakening" say="And they began to give things names.">
            <p>The languages came before the stories. A few of the words that carry this tale:</p>
            <ul className="words rv">
              {WORDS.map(([w, m, l]) => <li key={w}><strong>{w}</strong><span>{m}</span><em className="mono">{l}</em></li>)}
            </ul>
            <details className="tongues rv">
              <summary className="mono">The tongues of Arda</summary>
              <p>From Primitive Quendian came Common Eldarin, and from it <b>Quenya</b>, the Elven-Latin of lore and song, and Common Telerin, which became <b>Telerin</b> beside the sea, <b>Sindarin</b>, the living tongue of Middle-earth, and <b>Nandorin</b> among the Green-elves. The <b>Avarin</b> tongues belong to those who never went West.</p>
              <ul>{OTHER_TONGUES.map(([n, g]) => <li key={n}><b>{n}</b>, {g}</li>)}</ul>
            </details>
          </Beat>
          <Beat t={2.45} year="The Great Journey" side="r" say="For their sake the Valar made war on Melkor, chained him, and called the Elves into the West.">
            <p>Three kindreds set out: the Vanyar, the Noldor and the Teleri. Many turned aside on the long road. One king, Thingol, walked into a wood, met the Maia Melian there, and never finished the journey.</p>
          </Beat>
          <Beat t={2.55} year="The Noontide of Valinor" side="l" say="Fëanor caught the light of the Trees in three jewels.">
            <p>The Silmarils. Varda hallowed them so that no evil hand could touch them and not be burned. And Fëanor, who had made them, began to love them with a greedy love.</p>
          </Beat>
          <Beat t={2.63} year="The Unchaining" side="l" say="Melkor, pardoned, walked free among them and whispered.">
            <p>Lies about the Valar, about thrones, about forging swords. Fëanor drew steel on his own half-brother and was sent into exile in the north.</p>
          </Beat>
          <Beat t={2.72} year="The Darkening" side="r" say="Then Melkor came with Ungoliant, and the Trees died.">
            <p>The great spider drank their light and gave back a Darkness that was more than the absence of it. In the north Melkor slew Finwë the king and took the jewels. Fëanor named him Morgoth: the Black Foe of the World.</p>
          </Beat>
          <Beat t={2.84} year="The Flight of the Noldor" say="Fëanor and his seven sons swore an oath that could not be unsworn.">
            <p>To hunt down anyone, of any kind, who kept a Silmaril from them. For ships they killed their own kin at Alqualondë. Mandos pronounced their doom. Fëanor burned the ships, and those he abandoned crossed the Grinding Ice on foot.</p>
          </Beat>
          <Beat t={2.94} year="Last light" say="From Telperion's last flower the Valar made the Moon. From Laurelin's last fruit, the Sun.">
            <p>The light of the Trees now lived only in the Silmarils, and Morgoth wore them in an iron crown.</p>
          </Beat>
          <Annals id="trees" t={2.965} year="Last light" open={open} tale="The war of the jewels" />
        </div>

        {/* ── III. The First Age ── */}
        <div className="chapter" data-ch="3">
          <Title t={3} ch={3} span="590 years of the Sun" year="First Age · 1" />
          <Beat t={3.08} year="First Age · 1" say="The Sun rose for the first time, and Men awoke.">
            <p>The Elves named them the Followers. They are quick, restless and short-lived, and their strange gift is that they do not stay in the world.</p>
            <Kin names={["Men"]} />
          </Beat>
          <Beat t={3.17} year="First Age · 60" side="l" say="The Noldor came back to Middle-earth to make war for the jewels.">
            <p>Fëanor was dead within the year, burned by Balrogs. His people fought on. For nearly four hundred years they held Morgoth besieged in Angband, under the three smoking peaks of Thangorodrim.</p>
            <Kin names={["Orcs and Trolls"]} />
          </Beat>
          <Beat t={3.3} year="First Age · 455" say="Then rivers of flame ran down from Thangorodrim.">
            <p>The siege broke in a single night. Fingolfin, High King of the Noldor, rode alone to the gates of Angband and called Morgoth out. He wounded him seven times before he fell.</p>
            <Kin names={["Dragons and Balrogs"]} />
          </Beat>
          <Beat t={3.42} year="First Age · 466" side="r" say="A mortal man and an immortal maiden walked into hell together, and came out with a Silmaril.">
            <Leaf title="Beren and Lúthien" open={open} />
          </Beat>
          <Beat t={3.52} year="First Age · 472" side="l" say="Hope gathered one last time, and was betrayed.">
            <p>The Battle of Unnumbered Tears destroyed the great alliance. Húrin was taken alive and set on a high seat of stone, to watch Morgoth&rsquo;s curse work on his children.</p>
            <Leaf title="The Children of Húrin" open={open} />
          </Beat>
          <Beat t={3.62} year="First Age · 510" side="r" say="One city stayed hidden, white inside a ring of mountains.">
            <p>Gondolin stood for nearly four hundred years. It fell in one night, betrayed from within.</p>
            <Leaf title="The Fall of Gondolin" open={open} />
          </Beat>
          <Beat t={3.72} year="First Age · 542" side="l" say="A mariner sailed west with a Silmaril on his brow, to ask for pardon.">
            <p>Eärendil, half-elven, a child of Gondolin&rsquo;s fall. The Valar heard him. He was not allowed to go back; his ship was lifted into the sky, and the jewel became the evening star.</p>
          </Beat>
          <Beat t={3.84} year="First Age · 587" say="The host of the West came, and the north of the world broke.">
            <p>The War of Wrath lasted more than forty years. Eärendil cast Ancalagon the Black down upon Thangorodrim. Morgoth was thrust through the Door of Night into the Void, and Beleriand sank beneath the sea.</p>
          </Beat>
          <Beat t={3.93} year="First Age · 590" say="Three jewels, three endings.">
            <div className="fates rv">
              {SILMARILS.map(([where, d]) => <div key={where}><span aria-hidden="true">◆</span><h4>{where}</h4><p>{d}</p></div>)}
            </div>
          </Beat>
          <Cast age="1" t={3.96} year="First Age · 590" open={open} />
          <Annals id="first" t={3.97} year="First Age · 590" open={open} />
        </div>

        {/* ── IV. The Second Age ── */}
        <div className="chapter" data-ch="4">
          <Title t={4} ch={4} span="3,441 years" year="Second Age · 1" />
          <Beat t={4.12} year="Second Age · 32" side="l" say="For the Men who had stood with the Elves, a land was raised out of the sea.">
            <p>Númenor, shaped like a five-pointed star, within sight of the Undying Lands. Elros, brother of Elrond, chose to be counted among Men, and became its first king.</p>
          </Beat>
          <Beat t={4.22} year="Second Age · 1200" side="r" say="In Middle-earth a stranger came to the Elven-smiths, fair and wise, calling himself the Lord of Gifts.">
            <p>Annatar. He taught them a great deal. He was Sauron, Morgoth&rsquo;s lieutenant, wearing a face they would trust.</p>
          </Beat>
          <Beat t={4.34} year="Second Age · 1500" say="Together they made Rings of Power.">
            <p>Nine for mortal Men. Seven for the Dwarf-lords. Then Celebrimbor, working alone, made the three fairest of all, and Sauron never touched them.</p>
          </Beat>
          <Beat t={4.44} year="Second Age · 1600" side="l" say="And in the fire of Orodruin, in secret, Sauron made one more.">
            <RingChooser />
          </Beat>
          <Beat t={4.55} year="Second Age · 1697" side="r" say="The moment he put it on, the Elves knew him, and took their rings off.">
            <p>He came against them in open war. Eregion was laid waste and Celebrimbor slain; Elrond founded Rivendell as a refuge. The Nine did their work: nine great lords of Men faded, and became the Ringwraiths.</p>
          </Beat>
          <Beat t={4.66} year="Second Age · 3262" side="r" say="Númenor grew mighty, and afraid of death.">
            <p>Its last king, Ar-Pharazôn the Golden, landed in Middle-earth with such power that Sauron&rsquo;s own armies deserted him. Sauron came to Númenor as a prisoner. Within a few years he was the king&rsquo;s closest counsellor.</p>
          </Beat>
          <Beat t={4.76} year="Second Age · 3319" say="The king sailed against the Undying Lands. And the world was changed.">
            <p>A chasm opened in the sea. Númenor went down with all its towers and all its people. The Undying Lands were taken away beyond reach, and the flat world was bent into a globe.</p>
            <Leaf title="The Downfall of Númenor" open={open} />
          </Beat>
          <Beat t={4.83} year="Second Age · 3320" say="Nine ships outran the wave.">
            <p>Elendil and his sons were cast up on the shores of Middle-earth, and founded Arnor in the north and Gondor in the south. Sauron&rsquo;s body was lost in the wreck. His spirit went back to Mordor, and to the Ring.</p>
          </Beat>
          <Beat t={4.91} year="Second Age · 3441" say="Elves and Men marched together one last time.">
            <p>On the slopes of Mount Doom Gil-galad and Elendil fell, and Sauron with them. Isildur cut the Ring from his hand with the shards of his father&rsquo;s sword. He could have ended it there, in the fire a few steps away. He kept it.</p>
            <Leaf title="Of the Rings of Power" open={open} />
          </Beat>
          <Cast age="2" t={4.95} year="Second Age · 3441" open={open} />
          <Annals id="second" t={4.96} year="Second Age · 3441" open={open} />
          <Beat t={4.985} year="Third Age · 2" say="Two years later the Ring betrayed him. It slipped from his finger in the river Anduin, and was lost.">
            <p>For two and a half thousand years it lay in the mud, and waited.</p>
          </Beat>
        </div>

        {/* ── V. The Third Age ── */}
        <div className="chapter" data-ch="5">
          <Title t={5} ch={5} span="3,021 years" year="Third Age · 2" />
          <Beat t={5.08} year="Third Age · 1601" say="Kingdoms rose and failed. Wizards came out of the West. And in one small green country, nobody noticed any of it.">
            <Kin names={["Hobbits", "Istari"]} />
          </Beat>
          <Beat t={5.14} year="Third Age · 2941" side="l" say="Then a hobbit, lost in the dark under the mountains, put his hand on a ring.">
            <p>Bilbo Baggins had been hired as a burglar by thirteen dwarves and a wizard. He came home with a little gold, a coat of mail, and a secret.</p>
            <Leaf title="The Hobbit" open={open} />
          </Beat>
          <MapLeg route="thorin" from={0} to={ROUTES.thorin.length - 1} t0={5.16} t1={5.2} year="Third Age · 2941" caption="There and back again: Thorin's road to the Lonely Mountain" />
          <Beat t={5.212} year="Third Age · 22 September 3001" side="l" say="Sixty years later he gave a party, put on the ring in the middle of his own speech, and vanished.">
            <p>It was his eleventy-first birthday, and Frodo&rsquo;s coming of age. There were lanterns in the Party Tree, and Gandalf&rsquo;s fireworks, and a dragon of fire that roared over the crowd and burst above Bywater. Bilbo left the Shire that night. The ring stayed behind, in an envelope on the mantelpiece.</p>
          </Beat>
          <Beat t={5.232} year="Third Age · 3018" side="r" say="Seventeen years after that, Gandalf threw the ring into a fire and read what was written on it.">
            <p>It was the One. It could not be used, and it could not be hidden for ever. It could only be unmade, in the fire where it was forged. At the Council of Elrond a hobbit said he would take it, though he did not know the way.</p>
            <p className="lead">Nine walkers set out: four hobbits, two Men, an Elf, a Dwarf and a wizard.</p>
          </Beat>
          <MapLeg route="ring" from={0} to={8} t0={5.25} t1={5.36} year="Third Age · 3018" caption="The road of the Ring: the Shire to the gates of Moria" />
          <Beat t={5.42} year="Third Age · 13 January 3019" say="The west-door of Moria was shut, and the mountain would not let them pass above.">
            <Door />
          </Beat>
          <Beat t={5.47} year="Third Age · 15 January 3019" say="Deep under the mountain, something had been woken.">
            <p>On the bridge of Khazad-dûm Gandalf stood alone against a Balrog of Morgoth, a thing out of the First Age. He broke the bridge under it, and it dragged him down into the dark.</p>
          </Beat>
          <Beat t={5.53} year="Third Age · February 3019" say="They came grieving into Lothlórien, where the leaves fall gold and time runs like a slow river.">
            <p>Galadriel was offered the Ring freely. She looked at what she would become, and refused it.</p>
          </Beat>
          <MapLeg route="ring" from={8} to={12} t0={5.545} t1={5.565} year="Third Age · February 3019" caption="The road of the Ring: Moria to the Falls of Rauros" />
          <Beat t={5.575} year="Third Age · 26 February 3019" side="l" say="At Amon Hen the Fellowship broke.">
            <p>Boromir tried to take the Ring, and died defending Merry and Pippin from the Orcs who carried them off. Frodo and Sam slipped away east, alone.</p>
          </Beat>
          <Beat t={5.6} year="Third Age · March 3019" side="r" say="So the others made as much noise as they could.">
            <p>Gandalf came back from death, robed in white. Rohan rode to war and held Helm&rsquo;s Deep through the night. The trees themselves marched on Isengard. Before the White City, a woman and a hobbit killed the Witch-king, whom no man could kill; and Aragorn came up the river under a black sail with the dead behind him.</p>
            <Kin names={["Ents", "Eagles"]} />
          </Beat>
          <Beat t={5.66} year="Third Age · March 3019" side="l" say="Meanwhile two hobbits walked into Mordor, with Gollum for a guide.">
            <p>Everything the armies did was a feint, to keep one lidless Eye looking the wrong way.</p>
          </Beat>
          <MapLeg route="ring" from={12} to={19} t0={5.68} t1={5.74} year="Third Age · March 3019" caption="The road of the Ring: Amon Hen to the Mountain of Fire" />
          <Beat t={5.77} year="Third Age · 25 March 3019" say="At the Cracks of Doom, Frodo could not let it go.">
            <p>He claimed the Ring for his own. Gollum, spared long ago by Bilbo and again by Frodo, bit it from his hand, danced on the brink, and fell.</p>
          </Beat>
          <Beat t={5.84} year="Third Age · 25 March 3019" say="The Ring was unmade. The Dark Tower fell, and the Shadow passed like smoke on the wind.">
            <p>Eagles lifted two small figures off the burning mountain.</p>
          </Beat>
          <Beat t={5.94} year="Third Age · 1 May 3019" say="And the King came back to the White City.">
            <p>Aragorn was crowned, and at midsummer he married Arwen, who gave up the West for him as Lúthien once had for Beren. The hobbits went home, found the Shire in ruins, and put it right. Sam planted trees.</p>
          </Beat>
          <Cast age="3" t={5.96} year="Third Age · 3019" open={open} />
          <Annals id="third" t={5.97} year="Third Age · 3021" open={open} tale="The Lord of the Rings" />
        </div>

        {/* ── VI. The Grey Havens ── */}
        <div className="chapter" data-ch="6">
          <Title t={6} ch={6} span="the end of the Third Age" year="Third Age · 3021" />
          <Beat t={6.12} year="Third Age · 29 September 3021" side="l" say="But some wounds do not heal in Middle-earth.">
            <p>Frodo had saved the Shire, though not for himself. Two years after the Ring went into the fire he rode to the Havens with Bilbo, Gandalf, Elrond and Galadriel. The Three Rings went with them, their work finished.</p>
          </Beat>
          <Beat t={6.3} year="Third Age · 29 September 3021" side="r" say="A white ship went down the long grey firth.">
            <p>Sam, Merry and Pippin stood on the quay until it was only a glimmer on the water.</p>
          </Beat>
          <Beat t={6.5} year="The Straight Road" say="And the ship did not follow the bent world.">
            <p>For the Elves there is still a Straight Road: the old way west, leaving the curve of the sea behind it like a bridge in the air, to the land that was taken away.</p>
          </Beat>
          <Beat t={6.62} year="Third Age · 6 October 3021" say="Sam turned back to the lights of home, where supper was waiting.">
            <p>He kept the Red Book. The last pages, Frodo had told him, were for him.</p>
          </Beat>
          <Constellation label="Afterwards" title="Then the world belonged to Men." sub={AGES[5].blurb} items={AGES[5].events} t={6.75} year="The Fourth Age" />
          <Beat t={6.9} year="Fourth Age · 120" say="When the King died, Legolas built a grey ship, and took Gimli with him.">
            <p className="lead">With that ship, the last of the Fellowship left Middle-earth.</p>
          </Beat>
        </div>

        {/* ── Afterword ── */}
        <div className="chapter" data-ch="7">
          <Beat t={7.05} year="Our own age" say="All of it came out of one man's notebooks.">
            <p className="hand big-hand">{HAND_NOTE}</p>
          </Beat>
          <section className="plain" data-year="1892 to 1973" data-t="7.2">
            <header className="rv"><p className="mono">The maker</p><h3>John Ronald Reuel Tolkien</h3><p className="hand">philologist, soldier, professor, sub-creator</p></header>
            <div className="stats rv">{STATS.map(([n, l]) => <div key={n}><strong>{n}</strong><span className="mono">{l}</span></div>)}</div>
            {BIO.map((p) => <p key={p.slice(0, 20)} className="rv bio">{p}</p>)}
          </section>
          <Constellation label="The maker" title="One life" sub="1892 to 1973" items={TIMELINE.map(([y, d]) => [y, "", d] as Star)} t={7.35} year="1892 to 1973" />
          <Constellation label="Where the road goes next" title="On the shelf" sub="Start with The Hobbit, then The Lord of the Rings, then The Silmarillion." items={BOOKS} t={7.55} year="The shelf" />
          <Constellation label="Where the road goes next" title="On screen" sub="Half a century of adaptations, and more to come." items={SCREEN.map(([y, n, d, b]) => [y, n, b ? `${b}. ${d}` : d] as Star)} t={7.75} year="The screen" />
          <section className="beat c end" data-t="8" data-year="Namárië">
            <div className="beat-in">
              <p className="mono">The tale is told</p>
              <h2 className="say"><Words>Namárië.</Words></h2>
              <p className="hand">farewell</p>
              <button className="chip again" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Walk the road again</button>
              <p className="fine">{COLOPHON}</p>
            </div>
          </section>
        </div>
      </main>

      {/* ── the reader ── */}
      {sheet && (
        <div className="reader" role="dialog" aria-modal="true" aria-label={sheet.title} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <button ref={closeBtn} className="reader-x mono" onClick={close}>Close ✕</button>
          <article style={{ "--tint": sheet.tint } as CSSProperties}>
            {sheet.seal ? <span className="seal">{sheet.seal}</span> : <span className="gem big" aria-hidden="true"><i /><i /><b /></span>}
            <p className="mono">{sheet.label}</p>
            <h3>{sheet.title}</h3>
            {sheet.sub && <p className="hand">{sheet.sub}</p>}
            {sheet.facts.length > 0 && (
              <dl className="facts">
                {sheet.facts.map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
            {sheet.body.map((p, i) => <p key={i} className={i === 0 ? "first" : undefined}>{p}</p>)}
            {sheet.thread && <p className="thread-line">{sheet.thread}</p>}
            {sheet.who && (
              <>
                <p className="mono sec">Who is in it</p>
                <ul className="who">{sheet.who.map((w) => <li key={w}>{w}</li>)}</ul>
              </>
            )}
            {sheet.read && (
              <>
                <p className="mono sec">Where to read {sheet.seal ? "of them" : "it"}</p>
                <p className="read">{sheet.read}</p>
              </>
            )}
            {sheet.foot && <p className="foot">{sheet.foot}</p>}
          </article>
        </div>
      )}
    </div>
  );
}
