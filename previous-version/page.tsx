import { BIO, BOOKS, COLOPHON, HAND_NOTE, OTHER_TONGUES, PEOPLES, SCENES, SCREEN, SILMARILS, STATS, TIMELINE, WORDS } from "./data";
import { Ages, Company, Door, Hero, MapScene, Powers, Rail, Rings, SceneHead, Stamp, Tales } from "./scenes";

export default function Page() {
  return (
    <>
      <div className="loader" aria-hidden="true">
        <Stamp id="stamp-load" label="ARDA · LEGENDARIUM · MCMXVII · " size={128} />
        <p><span>Kindling the stars…</span><span>Unrolling the map…</span></p>
      </div>

      <header className="nav">
        <a href="#music" className="mark">Arda<sup>✦</sup></a>
        <nav aria-label="Main">
          <a href="#ages">Ages</a>
          <a href="#map">Map</a>
          <a href="#company">Company</a>
          <a href="#door" className="pill">The door</a>
        </nav>
      </header>
      <Rail />

      <main>
        <Hero />

        <section id="maker" className="scene">
          <div className="wrap">
            <SceneHead kicker="the maker" title="One professor, sixty years." note="A philologist who invented languages for pleasure, then spent a lifetime building them a history." />
            <div className="maker">
              <article className="sheet letter">
                <Stamp id="stamp-maker" label="OXFORD · MERTON · PHILOLOGY · " />
                <p className="label">John Ronald Reuel Tolkien, 1892 to 1973</p>
                {BIO.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                <p className="hand">{HAND_NOTE}</p>
              </article>
              <div>
                <div className="stats">
                  {STATS.map(([n, l]) => <div key={n}><strong>{n}</strong><span className="label">{l}</span></div>)}
                </div>
                <ol className="list">
                  {TIMELINE.map(([y, t]) => <li key={y}><span className="yr">{y}</span><p>{t}</p></li>)}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section id="powers" className="scene">
          <div className="wrap">
            <SceneHead kicker="the powers" title="First there was a music." note="Eru made the Ainur from his thought, and their chorus became the pattern of the world. Pick a name." />
            <Powers />
          </div>
        </section>

        <section id="ages" className="scene">
          <div className="wrap">
            <SceneHead kicker="the ages" title="Seven thousand years of the Sun." note="And uncounted ages before it. Choose an era to unroll its chronicle." />
            <Ages />
          </div>
        </section>

        <section id="map" className="scene">
          <div className="wrap">
            <SceneHead kicker="the map" title="The map leans toward you." note="The north-west of Middle-earth at the end of the Third Age. Move across the sheet, pick a marker, trace the two great roads." />
            <MapScene />
          </div>
        </section>

        <section id="tales" className="scene pond-scene">
          <div className="wrap">
            <SceneHead kicker="the tales" title="Leaves from the Red Book." note="A page adrift on the water. Choose a tale, then set the type heavier, lighter or slanted." />
            <Tales />
          </div>
        </section>

        <section id="rings" className="scene">
          <div className="wrap">
            <SceneHead kicker="the rings" title="Twenty rings, three jewels." note="Between them they drive the history of two ages. Pick a ring to read its fate." />
            <Rings />
            <div className="jewels">
              {SILMARILS.map(([t, d]) => (
                <div key={t}><span aria-hidden="true">◆</span><h3>{t}</h3><p>{d}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="kindreds" className="scene">
          <div className="wrap">
            <SceneHead kicker="the kindreds" title="Fair folk and foul." note="The Children of Ilúvatar, the adopted children of Aulë, and everything else that walks, delves or flies." />
            <ul className="rows">
              {PEOPLES.map(([n, e, d]) => <li key={n}><h3>{n}</h3><p className="label">{e}</p><p>{d}</p></li>)}
            </ul>
            <div className="tongues">
              <div>
                <p className="label">The Elvish family</p>
                <ul className="family">
                  <li>Primitive Quendian
                    <ul>
                      <li>Common Eldarin
                        <ul>
                          <li><b>Quenya</b> the Elven-Latin of lore and song</li>
                          <li>Common Telerin
                            <ul>
                              <li><b>Telerin</b> the sea-elves of Alqualondë</li>
                              <li><b>Sindarin</b> the living tongue of Middle-earth</li>
                              <li><b>Nandorin</b> the Green-elves and Silvan folk</li>
                            </ul>
                          </li>
                        </ul>
                      </li>
                      <li><b>Avarin</b> tongues of the Unwilling, who never went West</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div>
                <p className="label">Other tongues and scripts</p>
                <ul className="plain">
                  {OTHER_TONGUES.map(([n, g]) => <li key={n}><b>{n}</b> {g}</li>)}
                </ul>
              </div>
            </div>
            <ul className="words">
              {WORDS.map(([w, m, l]) => <li key={w}><strong>{w}</strong><span>{m}</span><em className="label">{l}</em></li>)}
            </ul>
          </div>
        </section>

        <section id="company" className="scene">
          <div className="wrap">
            <SceneHead kicker="the company" title="Everyone who matters." note="Heroes, kings, wizards and monsters across three ages. Filter, search, and open a tag to read on." />
            <Company />
          </div>
        </section>

        <section id="shelf" className="scene">
          <div className="wrap">
            <SceneHead kicker="shelf and screen" title="Read it, then watch it." note="Start with The Hobbit, then The Lord of the Rings with its Appendices, then The Silmarillion." />
            <div className="shelf">
              <div>
                <p className="label">The books</p>
                <ol className="list">
                  {BOOKS.map(([y, t, d]) => <li key={t}><span className="yr">{y}</span><div><strong>{t}</strong><p>{d}</p></div></li>)}
                </ol>
              </div>
              <div>
                <p className="label">On screen</p>
                <ol className="list">
                  {SCREEN.map(([y, t, d, b]) => (
                    <li key={t + y}><span className="yr">{y}</span><div><strong>{t}{b && <i className="badge">{b}</i>}</strong><p>{d}</p></div></li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section id="door" className="scene">
          <div className="wrap">
            <SceneHead kicker="the door" title="Now it is your turn." />
            <Door />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <p className="label">Scenes</p>
            <ul>{SCENES.slice(0, 6).map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ul>
          </div>
          <div>
            <p className="label">More scenes</p>
            <ul>{SCENES.slice(6).map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ul>
          </div>
          <div>
            <p className="label">Colophon</p>
            <p className="fine">{COLOPHON}</p>
          </div>
        </div>
        <p className="wordmark" aria-hidden="true">Arda</p>
      </footer>
    </>
  );
}