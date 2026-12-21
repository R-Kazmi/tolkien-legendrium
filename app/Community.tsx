"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

type Fact = { id: number; parentId: number | null; author: string; body: string; createdAt: string; own: boolean; score: number; mine: number };
type Snapshot = { likes: number; liked: boolean; facts: Fact[] };

const LIKED = "arda-liked";

function visitorId() {
  let v = localStorage.getItem("arda-visitor");
  if (!v) { v = crypto.randomUUID(); localStorage.setItem("arda-visitor", v); }
  return v;
}

function ago(iso: string) {
  const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** The heart, the fun-facts button, and the panel where fans add and discuss fun facts. */
export default function Community() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [liked, setLiked] = useState(false);
  const visitor = useRef("");
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    visitor.current = visitorId();
    setName(localStorage.getItem("arda-name") ?? "");
    // A like is given once. The browser remembers it, so the heart stays lit and cannot be pressed again.
    const remembered = localStorage.getItem(LIKED) === "1";
    setLiked(remembered);
    fetch(`/api/community?v=${visitor.current}`).then((r) => (r.ok ? r.json() : null)).then((d: Snapshot | null) => {
      if (!d) return;
      setData(d);
      if (d.liked) { localStorage.setItem(LIKED, "1"); setLiked(true); }
      else if (remembered) send({ action: "like" }); // remembered here but never reached the guest book: send it again
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = useCallback(async (payload: Record<string, unknown>) => {
    setNote("");
    try {
      const r = await fetch("/api/community", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, visitor: visitor.current }) });
      const d = await r.json();
      if (!r.ok) { setNote(d.error ?? "Something went wrong."); return false; }
      setData(d);
      return true;
    } catch { setNote("Could not reach the guest book. Check your connection."); return false; }
  }, []);

  const like = () => {
    if (liked || !data) return;
    localStorage.setItem(LIKED, "1");
    setLiked(true);
    setData((d) => d && { ...d, liked: true, likes: d.likes + (d.liked ? 0 : 1) });
    send({ action: "like" });
  };
  const vote = (f: Fact, value: number) => {
    const next = f.mine === value ? 0 : value;
    setData((d) => d && { ...d, facts: d.facts.map((x) => (x.id === f.id ? { ...x, mine: next, score: x.score - x.mine + next } : x)) });
    send({ action: "vote", id: f.id, value: next });
  };
  const post = async (e: FormEvent, parentId: number | null) => {
    e.preventDefault();
    const body = parentId == null ? text : replyText;
    if (busy) return;
    if (!name.trim()) { setNote("Tell us what to call you first."); return; }
    setBusy(true);
    localStorage.setItem("arda-name", name.trim());
    const ok = await send({ action: "fact", author: name, body, parentId });
    setBusy(false);
    if (ok) { if (parentId == null) setText(""); else { setReplyText(""); setReplyTo(null); } }
  };

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const threads = useMemo(() => {
    const facts = data?.facts ?? [];
    const tops = facts.filter((f) => f.parentId == null);
    tops.sort((a, b) => (sort === "top" ? b.score - a.score || +new Date(b.createdAt) - +new Date(a.createdAt) : +new Date(b.createdAt) - +new Date(a.createdAt)));
    return tops.map((f) => ({ f, replies: facts.filter((r) => r.parentId === f.id).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)) }));
  }, [data, sort]);
  const count = data?.facts.length ?? 0;

  const item = (f: Fact, isReply: boolean) => (
    <div className={`fact${isReply ? " reply" : ""}`}>
      <div className="votes">
        <button className={f.mine === 1 ? "on up" : "up"} onClick={() => vote(f, 1)} aria-label="Upvote" aria-pressed={f.mine === 1}>▲</button>
        <b className={f.score > 0 ? "pos" : f.score < 0 ? "neg" : ""}>{f.score}</b>
        <button className={f.mine === -1 ? "on down" : "down"} onClick={() => vote(f, -1)} aria-label="Downvote" aria-pressed={f.mine === -1}>▼</button>
      </div>
      <div className="fact-main">
        <p className="fact-by"><strong>{f.author}</strong><span>{ago(f.createdAt)}</span></p>
        <p className="fact-body">{f.body}</p>
        <p className="fact-acts">
          <button onClick={() => { setReplyTo(replyTo === f.id ? null : f.id); setReplyText(""); }}>{replyTo === f.id ? "Cancel" : "Reply"}</button>
          {f.own && <button onClick={() => send({ action: "remove", id: f.id })}>Delete mine</button>}
        </p>
        {replyTo === f.id && (
          <form className="fact-form small" onSubmit={(e) => post(e, f.id)}>
            <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder={`Reply to ${f.author}…`} maxLength={1200} rows={2} required autoFocus aria-label={`Reply to ${f.author}`} />
            <button className="send" disabled={busy}>Reply</button>
          </form>
        )}
      </div>
    </div>
  );

  return (
    <>
      <button className={`hud-heart${liked ? " on" : ""}`} onClick={like} aria-pressed={liked} aria-disabled={liked} aria-label={liked ? "You liked this site" : "Like this site"} title={liked ? "You liked this telling" : "Like this telling"}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.6 13.4a4.9 4.9 0 0 1 0-7 5 5 0 0 1 7 0l.4.4.4-.4a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z" /></svg>
        <b>{data ? data.likes : "·"}</b>
      </button>
      <button className="hud-facts mono" onClick={() => setOpen(true)}>Add a fun fact{count ? <b>{count}</b> : null}</button>

      {open && (
        <div className="facts-panel" role="dialog" aria-modal="true" aria-label="Fun facts from fellow travellers" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <button ref={closeBtn} className="reader-x mono" onClick={() => setOpen(false)}>Close ✕</button>
          <article>
            <p className="mono">The travellers&rsquo; book</p>
            <h3>Add a fun fact</h3>
            <p className="lede">Know something about Middle-earth that this telling left out? Write it down, reply to other travellers, and vote the best ones to the top.</p>

            <form className="fact-form" onSubmit={(e) => post(e, null)}>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name, or the one you travel under" maxLength={40} required aria-label="Your name" />
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Did you know that…" maxLength={1200} rows={3} required aria-label="Your fun fact" />
              <div><span className="fine">{text.length} / 1200</span><button className="send" disabled={busy}>{busy ? "Sending…" : "Share it"}</button></div>
            </form>
            {note && <p className="fact-note" role="alert">{note}</p>}

            <div className="facts-head">
              <p className="mono">{count === 0 ? "No facts yet" : `${count} ${count === 1 ? "entry" : "entries"}`}</p>
              <p className="facts-sort">
                <button className={sort === "top" ? "on" : ""} onClick={() => setSort("top")}>Best</button>
                <button className={sort === "new" ? "on" : ""} onClick={() => setSort("new")}>Newest</button>
              </p>
            </div>
            {!data && <p className="lede">Opening the book…</p>}
            {data && count === 0 && <p className="lede">The page is blank. Be the first to write on it.</p>}
            <ul className="facts">
              {threads.map(({ f, replies }) => (
                <li key={f.id}>
                  {item(f, false)}
                  {replies.length > 0 && <ul>{replies.map((r) => <li key={r.id}>{item(r, true)}</li>)}</ul>}
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}
    </>
  );
}
