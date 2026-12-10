"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import { AGES, CHARACTERS, KINDS, PLACES, POWERS, REGIONS, RINGS, ROUTES, SCENES, TALES, TIERS } from "./data";
import type { Kind } from "./data";

function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tilt(el: HTMLElement | null, e: PointerEvent<HTMLElement>, max: number) {
  if (!el) return;
  const b = e.currentTarget.getBoundingClientRect();
  el.style.setProperty("--ry", `${(((e.clientX - b.left) / b.width - 0.5) * max).toFixed(2)}deg`);
  el.style.setProperty("--rx", `${((0.5 - (e.clientY - b.top) / b.height) * max * 0.7).toFixed(2)}deg`);
}

function untilt(el: HTMLElement | null) {
  el?.style.removeProperty("--rx");
  el?.style.removeProperty("--ry");
}

export function Stamp({ id, label, size = 120 }: { id: string; label: string; size?: number }) {
  return (
    <svg className="stamp" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id={id} d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" /></defs>
      <circle cx="60" cy="60" r="56" />
      <circle cx="60" cy="60" r="31" />
      <text><textPath href={`#${id}`}>{label}</textPath></text>
      <path className="stamp-star" d="M60 38 L64.6 55.4 L82 60 L64.6 64.6 L60 82 L55.4 64.6 L38 60 L55.4 55.4Z" />
    </svg>
  );
}

export function Leaf({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={`leaf ${className}`} style={style} viewBox="0 0 40 60" aria-hidden="true">
      <path d="M20 2 C34 16 37 34 20 56 C3 34 6 16 20 2Z" />
      <path className="vein" d="M20 9 L20 59" />
    </svg>
  );
}

export function SceneHead({ kicker, title, note }: { kicker: string; title: string; note?: string }) {
  return (
    <header className="head">
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {note && <p className="lede">{note}</p>}
    </header>
  );
}

export function Rail() {
  const [active, setActive] = useState(SCENES[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SCENES.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="rail" aria-label="Scenes">
      {SCENES.map((s) => (
        <a key={s.id} href={`#${s.id}`} className={s.id === active ? "on" : ""} aria-current={s.id === active ? "true" : undefined}>
          <span>{s.label}</span><i />
        </a>
      ))}
    </nav>
  );
}

const LEAVES = (() => {
  const r = rng(7);
  return Array.from({ length: 24 }, (_, i) => ({
    x: (r() * 100).toFixed(1),
    y: (r() * 100).toFixed(1),
    z: Math.round(-560 + r() * 940),
    w: Math.round(28 + r() * 44),
    rot: Math.round(r() * 360),
    dur: (8 + r() * 9).toFixed(1),
    delay: (-r() * 12).toFixed(1),
    tone: i % 3,
  }));
})();

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  return (
    <section id="music" className="scene hero" onPointerMove={(e) => tilt(stage.current, e, 12)} onPointerLeave={() => untilt(stage.current)}>
      <div className="stage" ref={stage}>
        {LEAVES.map((l, i) => (
          <span
            key={i}
            className={`drift${l.z > 160 ? " near" : l.z < -200 ? " far" : ""}`}
            style={{ left: `${l.x}%`, top: `${l.y}%`, transform: `translateZ(${l.z}px)` }}
          >
            <Leaf className={`tone-${l.tone}`} style={{ width: l.w, rotate: `${l.rot}deg`, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` }} />
          </span>
        ))}
        <h1 className="title">
          <span className="t-a">A world,</span>
          <span className="t-b">sung into</span>
          <span className="t-c">being.</span>
        </h1>
      </div>
      <div className="wrap hero-foot">
        <p>The whole of the legendarium, from the first chord of creation to the last ship into the West. Read it scene by scene.</p>
        <a className="cue" href="#maker">scroll down</a>
      </div>
    </section>
  );
}

export function Powers() {
  const [i, setI] = useState(0);
  const p = POWERS[i];
  return (
    <div className="powers">
      <div>
        {TIERS.map((t) => (
          <div className="tier" key={t.id}>
            <p className="label">{t.label}</p>
            <div className="chips">
              {POWERS.map((v, k) => v[2] === t.id && (
                <button key={v[0]} className={`chip${k === i ? " on" : ""}`} onClick={() => setI(k)}>
                  {v[3] ? "✦ " : ""}{v[0]}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="fine">✦ marks the Aratar, the eight chief Valar.</p>
      </div>
      <article className="sheet note" key={p[0]}>
        <p className="label">{TIERS.find((t) => t.id === p[2])!.label}{p[3] ? ", one of the Aratar" : ""}</p>
        <h3>{p[0]}</h3>
        <p className="epithet">{p[1]}</p>
        <p>{p[4]}</p>
      </article>
    </div>
  );
}

export function Ages() {
  const [id, setId] = useState("third");
  const age = AGES.find((a) => a.id === id)!;
  return (
    <>
      <div className="chips" role="tablist" aria-label="Ages">
        {AGES.map((a) => (
          <button key={a.id} role="tab" aria-selected={a.id === id} className={`chip${a.id === id ? " on" : ""}`} onClick={() => setId(a.id)}>{a.label}</button>
        ))}
      </div>
      <div className="span-bar" aria-hidden="true">
        {AGES.filter((a) => a.years).map((a) => (
          <button key={a.id} tabIndex={-1} style={{ flexGrow: a.years }} className={a.id === id ? "on" : ""} onClick={() => setId(a.id)}>
            {a.label}, {a.years!.toLocaleString("en-US")} years
          </button>
        ))}
      </div>
      <div className="age">
        <aside>
          <h3>{age.label}</h3>
          <p className="label">{age.span}</p>
          <p>{age.blurb}</p>
        </aside>
        <ol className="list events">
          {age.events.map(([y, t, d]) => (
            <li key={y + t}><span className="yr">{y}</span><div><strong>{t}</strong><p>{d}</p></div></li>
          ))}
        </ol>
      </div>
    </>
  );
}

const RANGES: [number, number, number, number, number][] = [
  [72, 30, 96, 178, 8], [96, 220, 112, 285, 4], [352, 30, 360, 318, 17], [395, 58, 505, 62, 9], [575, 88, 615, 90, 3],
  [345, 392, 468, 392, 10], [528, 345, 650, 345, 9], [514, 354, 516, 446, 7], [522, 452, 650, 452, 9], [460, 328, 476, 332, 2],
];
const WOODS: [number, number, number, number, number, 0 | 1][] = [
  [459, 185, 33, 84, 90, 0], [378, 320, 11, 11, 16, 0], [203, 214, 6, 6, 6, 0], [400, 286, 9, 9, 12, 1],
];
const TERRAIN = (() => {
  const r = rng(11);
  const peaks: [number, number][] = [];
  RANGES.forEach(([x1, y1, x2, y2, n]) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      peaks.push([x1 + (x2 - x1) * t + (r() - 0.5) * 3, y1 + (y2 - y1) * t + (r() - 0.5) * 3]);
    }
  });
  const trees: [number, number, 0 | 1][] = [];
  WOODS.forEach(([cx, cy, rx, ry, n, gold]) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283;
      const d = Math.sqrt(r());
      trees.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, gold]);
    }
  });
  return { peaks, trees };
})();

const TOGGLES = [["ring", "Road of the Ring-bearer"], ["thorin", "Thorin and company"], ["names", "Names"]] as const;

export function MapScene() {
  const sheet = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(0);
  const [show, setShow] = useState({ ring: true, thorin: true, names: true });
  const p = PLACES[sel];
  const line = (pts: [number, number][]) => pts.map((q) => q.join(",")).join(" ");
  return (
    <div className="map-grid">
      <div className="map-tilt" onPointerMove={(e) => tilt(sheet.current, e, 8)} onPointerLeave={() => untilt(sheet.current)}>
        <div className="sheet map-sheet" ref={sheet}>
          <svg viewBox="0 0 680 500" role="img" aria-label="Map of the north-west of Middle-earth at the end of the Third Age">
            <path className="sea" d="M0,0 L28,0 L40,60 L30,120 L55,170 L100,190 L113,198 L100,206 L62,214 L72,252 L95,300 L140,340 L190,372 L240,395 L290,410 L340,428 L380,436 L400,452 L430,442 L455,452 L482,462 L470,480 L456,500 L0,500Z" />
            <path className="wood" d="M425,95 C455,85 500,95 500,130 C505,170 495,220 480,255 C470,280 440,285 428,270 C415,245 420,200 418,160 C415,130 415,105 425,95Z" />
            <circle className="wood" cx="378" cy="320" r="14" />
            <circle className="wood" cx="203" cy="214" r="8" />
            <circle className="glade" cx="400" cy="286" r="12" />
            <rect className="waste" x="518" y="350" width="140" height="100" rx="8" />
            <ellipse className="sea" cx="616" cy="240" rx="24" ry="14" />
            <ellipse className="sea" cx="523" cy="134" rx="3.5" ry="8" />
            <g className="rivers">
              <path d="M405,55 C400,120 395,170 400,220 S420,300 440,320 S458,350 470,370 S495,400 492,420 S488,445 482,460" />
              <path d="M188,120 C182,160 178,200 190,240 S196,300 175,362" />
              <path d="M523,142 C545,170 575,200 596,234" />
            </g>
            {TERRAIN.trees.map(([x, y, gold], i) => (
              <circle key={i} className={gold ? "tr gold" : "tr"} cx={x.toFixed(1)} cy={y.toFixed(1)} r="2.1" />
            ))}
            {TERRAIN.peaks.map(([x, y], i) => (
              <path key={i} className="peak" d={`M${(x - 6).toFixed(1)} ${(y + 3).toFixed(1)}L${x.toFixed(1)} ${(y - 6).toFixed(1)}L${(x + 6).toFixed(1)} ${(y + 3).toFixed(1)}Z`} />
            ))}
            <path className="doom" d="M549,408 L557,394 L563,394 L571,408Z" />
            <path className="tower" d="M587,382 L587,366 L590,360 L593,366 L593,382Z" />
            {show.thorin && <polyline className="route r-thorin" points={line(ROUTES.thorin)} />}
            {show.ring && <polyline className="route r-ring" points={line(ROUTES.ring)} />}
            {show.names && REGIONS.map(([n, x, y]) => <text key={n} className="region" x={x} y={y}>{n}</text>)}
            {PLACES.map((pl, i) => (
              <g
                key={pl[0]}
                className={`pin${i === sel ? " on" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={pl[0]}
                onClick={() => setSel(i)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(i); } }}
              >
                <circle className="hit" cx={pl[1]} cy={pl[2]} r="11" />
                {i === sel && <circle className="halo" cx={pl[1]} cy={pl[2]} r="9" />}
                <circle className="dot" cx={pl[1]} cy={pl[2]} r={pl[3] ? 4.5 : 3} />
              </g>
            ))}
            {show.names && PLACES.map((pl) => pl[4] && (
              <text key={pl[0]} className="place" x={pl[1] + pl[4][0]} y={pl[2] + pl[4][1]} textAnchor={pl[4][2]}>{pl[0]}</text>
            ))}
            <g className="compass" transform="translate(628 52)">
              <circle r="16" />
              <path d="M0 -22 L4 0 L0 22 L-4 0Z" />
              <text y="-26">N</text>
            </g>
          </svg>
        </div>
      </div>
      <aside className="map-note">
        <p className="label">Marker {sel + 1} of {PLACES.length}</p>
        <h3>{p[0]}</h3>
        <p>{p[5]}</p>
        <div className="chips">
          {TOGGLES.map(([key, label]) => (
            <button key={key} className={`chip${show[key] ? " on" : ""}`} aria-pressed={show[key]} onClick={() => setShow({ ...show, [key]: !show[key] })}>
              <i className={`sw sw-${key}`} />{label}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export function Tales() {
  const [i, setI] = useState(0);
  const [w, setW] = useState(400);
  const [it, setIt] = useState(false);
  const t = TALES[i];
  return (
    <div className="tales">
      <div>
        <ol className="tale-list">
          {TALES.map((x, k) => (
            <li key={x.title}>
              <button className={k === i ? "on" : ""} aria-pressed={k === i} onClick={() => setI(k)}>{x.title}</button>
            </li>
          ))}
        </ol>
        <div className="setter">
          <label className="label" htmlFor="wght">Weight {w}</label>
          <input id="wght" type="range" min={300} max={800} step={10} value={w} onChange={(e) => setW(Number(e.target.value))} />
          <button className={`chip${it ? " on" : ""}`} aria-pressed={it} onClick={() => setIt(!it)}><i>Italic</i></button>
        </div>
      </div>
      <div className="pond">
        <i className="ripple" /><i className="ripple r2" /><i className="ripple r3" />
        <Leaf className="float f1 tone-0" /><Leaf className="float f2 tone-1" /><Leaf className="float f3 tone-2" />
        <article className="sheet page" key={t.title} style={{ fontWeight: w, fontStyle: it ? "italic" : "normal" }}>
          <p className="label">{t.source}</p>
          <h3>{t.title}</h3>
          {t.body.map((para, k) => <p key={k} className={k === 0 ? "first" : undefined}>{para}</p>)}
          {t.screen && <p className="margin-note">{t.screen}</p>}
        </article>
      </div>
    </div>
  );
}

export function Rings() {
  const [k, setK] = useState("one");
  const at = (deg: number, R: number) => {
    const a = (deg * Math.PI) / 180;
    return [Math.round(340 + R * Math.cos(a)), Math.round(190 + R * Math.sin(a))];
  };
  const ring = (key: string, id: string, group: string, deg: number, R: number, r: number, gem?: string) => {
    const [x, y] = at(deg, R);
    return (
      <g key={key} className={`ring ${group}${k === id || k === group ? " on" : ""}`} onClick={() => setK(id)}>
        <circle className="hit" cx={x} cy={y} r={r + 7} />
        <circle className="band" cx={x} cy={y} r={r} />
        {gem && <circle cx={x} cy={y - r} r="3.6" fill={gem} />}
      </g>
    );
  };
  return (
    <div className="rings">
      <svg viewBox="0 0 680 380" role="img" aria-label="The twenty Rings of Power: the One at the centre, circled by the Three, the Seven and the Nine">
        {[68, 118, 165].map((R) => <circle key={R} className="orbit" cx="340" cy="190" r={R} />)}
        {Array.from({ length: 9 }, (_, i) => ring(`n${i}`, "nine", "nine", -90 + i * 40, 165, 9))}
        {Array.from({ length: 7 }, (_, i) => ring(`s${i}`, "seven", "seven", -90 + (i * 360) / 7, 118, 10, "#e6a93a"))}
        {ring("narya", "narya", "three", -90, 68, 12, "#d8452f")}
        {ring("nenya", "nenya", "three", 30, 68, 12, "#f4f1e6")}
        {ring("vilya", "vilya", "three", 150, 68, 12, "#4d8fd6")}
        <g className={`ring one${k === "one" ? " on" : ""}`} onClick={() => setK("one")}>
          <circle className="hit" cx="340" cy="190" r="36" />
          <circle className="band" cx="340" cy="190" r="25" />
        </g>
      </svg>
      <div className="ring-note">
        <div className="chips">
          {Object.keys(RINGS).map((id) => (
            <button key={id} className={`chip${k === id ? " on" : ""}`} aria-pressed={k === id} onClick={() => setK(id)}>
              {RINGS[id][0].split(",")[0]}
            </button>
          ))}
        </div>
        <h3>{RINGS[k][0]}</h3>
        <p>{RINGS[k][1]}</p>
      </div>
    </div>
  );
}

const AGE_NAMES: Record<string, string> = { "1": "First", "2": "Second", "3": "Third" };

export function Company() {
  const [kind, setKind] = useState<Kind | "all">("all");
  const [age, setAge] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return CHARACTERS.filter(
      (c) => (kind === "all" || c[2] === kind) && (age === "all" || c[3].includes(age)) && (!s || `${c[0]} ${c[1]} ${c[4]} ${c[5]}`.toLowerCase().includes(s))
    );
  }, [kind, age, q]);
  const kinds = Object.keys(KINDS) as Kind[];
  return (
    <>
      <div className="chips">
        <button className={`chip${kind === "all" ? " on" : ""}`} onClick={() => setKind("all")}>All peoples</button>
        {kinds.map((id) => (
          <button key={id} className={`chip${kind === id ? " on" : ""}`} onClick={() => setKind(id)}>{KINDS[id].label}</button>
        ))}
      </div>
      <div className="chips">
        {["all", "1", "2", "3"].map((a) => (
          <button key={a} className={`chip${age === a ? " on" : ""}`} onClick={() => setAge(a)}>{a === "all" ? "All ages" : `${AGE_NAMES[a]} Age`}</button>
        ))}
      </div>
      <div className="search">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search names, deeds or actors" aria-label="Search characters" />
        <span className="yr">{list.length} of {CHARACTERS.length}</span>
      </div>
      {list.length === 0 && <p className="lede">No one matches that. Clear the filters or try another name.</p>}
      <ul className="cards">
        {list.map((c) => (
          <li key={c[0]}>
            <button
              className={`sheet tag${open === c[0] ? " open" : ""}`}
              aria-expanded={open === c[0]}
              onClick={() => setOpen(open === c[0] ? null : c[0])}
              style={{ "--tint": KINDS[c[2]].tint } as CSSProperties}
            >
              <span className="seal">{c[0][0]}</span>
              <span className="tag-head"><strong>{c[0]}</strong><em>{c[1]}</em></span>
              <span className="tag-meta">{KINDS[c[2]].label}, {c[3].split("").map((a) => AGE_NAMES[a]).join(" and ")} Age</span>
              <span className="tag-bio">{c[4]}</span>
              <span className="tag-screen">On screen: {c[5]}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Door() {
  const [v, setV] = useState("");
  const [hint, setHint] = useState(false);
  const open = v.trim().toLowerCase() === "mellon";
  return (
    <div className={`door${open ? " open" : ""}`}>
      <div className="gate" aria-hidden="true">
        <div className="beyond">Namárië</div>
        <span className="valve vl" /><span className="valve vr" />
      </div>
      <div className="prompt">
        <label htmlFor="password">The doors are shut. Type the Elvish word for friend.</label>
        <div className="term">
          <span aria-hidden="true">&gt;</span>
          <input id="password" value={v} onChange={(e) => setV(e.target.value)} autoComplete="off" spellCheck={false} placeholder="one word" />
        </div>
        <p className="door-msg" role="status">
          {open
            ? "The doors swing inward. Thank you for reading to the end."
            : hint
              ? "It is the first word in the glossary of the kindreds scene."
              : ""}
        </p>
        {!open && !hint && <button className="chip" onClick={() => setHint(true)}>Give me a hint</button>}
      </div>
    </div>
  );
}