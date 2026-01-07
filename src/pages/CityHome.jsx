import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, CardPad, Field, LevelDot, Modal } from "../components/UI.jsx";
import { useAppState } from "../state.jsx";
import { LEVELS, SAMPLE, CLUB_COORDS } from "../data.js";
import CityMap from "../components/CityMap.jsx";

function bandForLevel(lvl){
  if (lvl <= 2.0) return "low";
  if (lvl <= 3.5) return "mid";
  if (lvl <= 4.5) return "high";
  return "pro";
}

function includesLanguage(langFilter, itemLang){
  if (!langFilter || langFilter === "ALL") return true;
  const s = String(itemLang || "").toUpperCase();
  return s.includes(langFilter);
}

export default function CityHome(){
  const { state, addMatch, joinMatch, showShopPopup, addRacketOffer, addClubFromCourt } = useAppState();
  const nav = useNavigate();

  const city = state.cityMode.active ? state.cityMode.city : "Almería";

  // Tabs
  const [tab, setTab] = useState("play"); // play|classes|players|rackets
  const [createOpen, setCreateOpen] = useState(false);
  const [racketOpen, setRacketOpen] = useState(false);

  // Real filters (MVP 1.1)
  const [fLevel, setFLevel] = useState(3.5);
  const [fLang, setFLang] = useState("ALL");
  const [fClub, setFClub] = useState("");
  const [fOnlyVisitors, setFOnlyVisitors] = useState(false);
  const [fOnlyNeedsRacket, setFOnlyNeedsRacket] = useState(false);
  const [fPriceMax, setFPriceMax] = useState(60);
  const [selectedCourt, setSelectedCourt] = useState(null);

  const matchesAll = useMemo(() => state.data.matches.filter(m => m.city === city), [state.data.matches, city]);
  const teachersAll = useMemo(() => state.data.teachers.filter(t => t.city === city), [state.data.teachers, city]);
  const playersAll = useMemo(() => state.data.players.filter(p => p.city === city), [state.data.players, city]);
  const racketsAll = useMemo(() => (state.data.racketOffers || []).filter(r => r.city === city), [state.data.racketOffers, city]);

  const clubs = useMemo(()=> {
    const set = new Set();
    matchesAll.map(m=>m.club).filter(Boolean).forEach(c => set.add(c));
    (state.custom?.clubsByCity?.[city] || []).forEach(c => set.add(c.name));
    return Array.from(set);
  }, [matchesAll, state.custom, city]);

  const clubCoords = useMemo(() => ({ ...CLUB_COORDS, ...(state.custom?.clubCoords || {}) }), [state.custom]);

  // Set default club once we know clubs
  React.useEffect(() => {
    if (!fClub && clubs.length) setFClub(clubs[0]);
  }, [clubs, fClub]);

  const matches = useMemo(() => {
    return matchesAll.filter(m => {
      const levelOk = fLevel >= (m.levelMin ?? 1) && fLevel <= (m.levelMax ?? 5);
      const langOk = includesLanguage(fLang, m.language);
      const clubOk = !fClub || m.club === fClub;
      return levelOk && langOk && clubOk;
    });
  }, [matchesAll, fLevel, fLang, fClub]);

  const teachers = useMemo(() => {
    return teachersAll.filter(t => {
      const levelOk = fLevel >= (t.levelMin ?? 1) && fLevel <= (t.levelMax ?? 5);
      const langOk = !fLang || fLang === "ALL" ? true : (t.languages || []).map(x=>String(x).toUpperCase()).includes(fLang);
      const priceOk = (t.price ?? 0) <= fPriceMax;
      return levelOk && langOk && priceOk;
    });
  }, [teachersAll, fLevel, fLang, fPriceMax]);

  const players = useMemo(() => {
    return playersAll.filter(p => {
      const levelOk = Math.abs((p.level ?? 3) - fLevel) <= 0.5;
      const langOk = !fLang || fLang === "ALL" ? true : (p.languages || []).map(x=>String(x).toUpperCase()).includes(fLang);
      const visitorsOk = fOnlyVisitors ? !!p.isVisitor : true;
      const needsRacketOk = fOnlyNeedsRacket ? !!p.needsRacket : true;
      return levelOk && langOk && visitorsOk && needsRacketOk;
    });
  }, [playersAll, fLevel, fLang, fOnlyVisitors, fOnlyNeedsRacket]);

  const rackets = useMemo(() => {
    return racketsAll.filter(r => {
      const langOk = true;
      const needsOk = true;
      const clubOk = true;
      return langOk && needsOk && clubOk;
    });
  }, [racketsAll]);

  function onCreateMatchPublished(match){
    addMatch({ ...match, city });
    setCreateOpen(false);
    if (match.club && SAMPLE.shopsByClub?.[match.club]) {
      showShopPopup({ club: match.club });
    }
  }

  function onRacketPublished(offer){
    addRacketOffer({ ...offer, city, source: "user", ownerName: state.profile.name || "Yo" });
    setRacketOpen(false);
  }

  function openShopForClub(club){
    if (club && SAMPLE.shopsByClub?.[club]) showShopPopup({ club });
  }

  return (
    <div className="grid grid-2">
      <div className="col">
        <CardPad>
          <div className="row" style={{justifyContent:"space-between"}}>
            <div>
              <div className="h1">{city}</div>
              <div className="small">{state.cityMode.from}–{state.cityMode.to}</div>
            </div>
            <div className="row" style={{gap:8}}>
              <Button variant="ghost" onClick={()=>setRacketOpen(true)}>+ Pala</Button>
              <Button variant="primary" onClick={()=>setCreateOpen(true)}>+ Partido</Button>
            </div>
          </div>

          <div className="divider" />

          <div className="tabs">
            <div className={"tab " + (tab==="play" ? "tabActive":"")} onClick={()=>setTab("play")}>🎾 Jugar</div>
            <div className={"tab " + (tab==="classes" ? "tabActive":"")} onClick={()=>setTab("classes")}>🎓 Clases</div>
            <div className={"tab " + (tab==="players" ? "tabActive":"")} onClick={()=>setTab("players")}>👥 Jugadores</div>
            <div className={"tab " + (tab==="rackets" ? "tabActive":"")} onClick={()=>setTab("rackets")}>🎒 Palas</div>
          </div>
        </CardPad>

        {tab === "play" ? (
          <CardPad>
            <div className="h2">Partidos abiertos</div>
            <div className="p">Filtrados por tu nivel objetivo y club (si lo seleccionas).</div>
            <div className="divider" />
            {matches.length ? (
              <div className="col">
                {matches.map(m => (
                  <div className="listItem" key={m.id}>
                    <div>
                      <div className="row" style={{gap:8}}>
                        <LevelDot band={bandForLevel(m.levelMax)} />
                        <div style={{fontWeight:700}}>{m.date} · {m.time}</div>
                      </div>
                      <div className="small">Nivel: {m.levelMin}–{m.levelMax} · Faltan: {m.missing} · Idioma: {m.language}</div>
                      <div className="small">{m.club ? `Club: ${m.club}` : ""}</div>
                      {m.note ? <div className="small">{m.note}</div> : null}
                    </div>
                    <div className="col" style={{alignItems:"flex-end"}}>
                      <Button variant="primary" onClick={() => { joinMatch(m.id); nav("/chat", { state: { context: `Partido ${m.date} ${m.time}` } }); }}>
                        Unirme
                      </Button>
                      <Button variant="ghost" onClick={() => openShopForClub(m.club)}>
                        Ver tienda
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="p">No hay partidos con estos filtros.</div>
                <div className="row" style={{marginTop:12}}>
                  <Button variant="primary" onClick={()=>setCreateOpen(true)}>Crear partido</Button>
                  <Button onClick={()=>setTab("classes")}>Ver clases</Button>
                </div>
              </div>
            )}
          </CardPad>
        ) : null}

        {tab === "classes" ? (
          <CardPad>
            <div className="h2">Clases</div>
            <div className="p">Profesores con huecos libres (incluye viajeros si activan la ciudad).</div>
            <div className="divider" />
            {teachers.length ? (
              <div className="col">
                {teachers.map(t => (
                  <div className="listItem" key={t.id}>
                    <div>
                      <div style={{fontWeight:800}}>{t.name}</div>
                      <div className="small">Idiomas: {t.languages.join(" / ")} · Disponible: {t.slot}</div>
                      <div className="small">Niveles: {t.levelMin}–{t.levelMax} · ~{t.price} €/h</div>
                      <div className="small">⭐ {t.rating} ({t.reviews})</div>
                    </div>
                    <div className="col" style={{alignItems:"flex-end"}}>
                      <Button variant="primary" onClick={()=>nav("/chat", { state: { context: `Clase con ${t.name}` } })}>Contactar</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="p">No hay profesores con estos filtros.</div>
                <div className="row" style={{marginTop:12}}>
                  <Button variant="primary" onClick={()=>setTab("players")}>Ver jugadores</Button>
                </div>
              </div>
            )}
          </CardPad>
        ) : null}

        {tab === "players" ? (
          <CardPad>
            <div className="h2">Jugadores disponibles</div>
            <div className="p">Locales y de paso. Ideal para montar partido espontáneo.</div>
            <div className="divider" />
            {players.length ? (
              <div className="col">
                {players.map(p => (
                  <div className="listItem" key={p.id}>
                    <div>
                      <div className="row" style={{gap:8}}>
                        <LevelDot band={bandForLevel(p.level)} />
                        <div style={{fontWeight:800}}>{p.name} {p.isVisitor ? <span className="pill">de paso</span> : <span className="pill">local</span>}</div>
                      </div>
                      <div className="small">Nivel: {p.level} · Idiomas: {p.languages.join(" / ")} · Hasta: {p.until}</div>
                      <div className="small">Pala: {p.hasRacket ? "Trae" : "No trae"} {p.needsRacket ? "· Necesita" : ""}</div>
                      <div className="small">{p.reviews ? `⭐ ${p.rating} (${p.reviews})` : "Sin valoraciones aún"}</div>
                    </div>
                    <div className="col" style={{alignItems:"flex-end"}}>
                      <Button variant="primary" onClick={()=>nav("/chat", { state: { context: `Chat con ${p.name}` } })}>Escribir</Button>
                      <Button variant="ghost" onClick={()=>nav(`/profile/${p.id}`)}>Ver perfil</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p">No hay jugadores con estos filtros.</div>
            )}
          </CardPad>
        ) : null}

        {tab === "rackets" ? (
          <CardPad>
            <div className="h2">Palas (compartidas y de tienda)</div>
            <div className="p">Modo MVP: acuerdos por chat. Puedes ofrecer la tuya o pedir una.</div>
            <div className="divider" />
            {rackets.length ? (
              <div className="col">
                {rackets.map(r => (
                  <div className="listItem" key={r.id}>
                    <div>
                      <div style={{fontWeight:800}}>🎒 {r.model}</div>
                      <div className="small">{r.source === "shop" ? "Tienda" : "Jugador"}: {r.ownerName}</div>
                      <div className="small">{r.pricePerDay ? `${r.pricePerDay} €/día` : r.terms}</div>
                      <div className="small">Disponible hasta: {r.availableUntil}</div>
                      {r.reviews ? <div className="small">⭐ {r.rating} ({r.reviews})</div> : null}
                    </div>
                    <div className="col" style={{alignItems:"flex-end"}}>
                      <Button variant="primary" onClick={()=>nav("/chat", { state: { context: `Pala: ${r.model} (${r.ownerName})` } })}>Pedir / negociar</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p">No hay palas anunciadas en esta ciudad aún.</div>
            )}
          </CardPad>
        ) : null}
      </div>

      <div className="col">
        <CardPad>
          <div className="h2">Mapa + filtros</div>
          <div className="p">Mapa real (OpenStreetMap). Filtros aplican a listas y mapa.</div>
          <div className="divider" />

          <div className="grid" style={{gridTemplateColumns:"1fr 1fr", gap:10}}>
            <Field label="Nivel objetivo">
              <select className="select" value={String(fLevel)} onChange={(e)=>setFLevel(parseFloat(e.target.value))}>
                {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </Field>
            <Field label="Idioma">
              <select className="select" value={fLang} onChange={(e)=>setFLang(e.target.value)}>
                <option value="ALL">Todos</option>
                <option value="ES">ES</option>
                <option value="EN">EN</option>
              </select>
            </Field>

            <Field label="Club / zona (muestra tienda)">
              <select
                className="select"
                value={fClub}
                onChange={(e)=>{ const club=e.target.value; setFClub(club); openShopForClub(club); }}
              >
                {clubs.length ? clubs.map(c => <option key={c} value={c}>{c}</option>) : <option value="">—</option>}
              </select>
            </Field>

            <Field label="Precio máx. profesor (€/h)">
              <input className="input" type="number" min={10} max={200} value={fPriceMax} onChange={(e)=>setFPriceMax(parseInt(e.target.value || "0", 10))} />
            </Field>
          </div>

          <div className="row" style={{marginTop:10, gap:10, flexWrap:"wrap"}}>
            <label className="pill" style={{cursor:"pointer"}}>
              <input type="checkbox" checked={fOnlyVisitors} onChange={(e)=>setFOnlyVisitors(e.target.checked)} />{" "}
              Solo de paso
            </label>
            <label className="pill" style={{cursor:"pointer"}}>
              <input type="checkbox" checked={fOnlyNeedsRacket} onChange={(e)=>setFOnlyNeedsRacket(e.target.checked)} />{" "}
              Solo quienes necesitan pala
            </label>
            <Button variant="ghost" onClick={()=>nav("/rate")}>Simular valoración</Button>
          </div>

          {selectedCourt ? (
            <div className="notice" style={{ marginTop: 10 }}>
              <div style={{ fontWeight: 800 }}>📍 Pista seleccionada (real)</div>
              <div className="small" style={{ opacity: 0.9 }}>{selectedCourt.name}{selectedCourt.addr ? ` · ${selectedCourt.addr}` : ""}</div>
              <div className="row" style={{ marginTop: 8, gap: 10, flexWrap: "wrap" }}>
                <Button variant="ghost" onClick={() => setSelectedCourt(null)}>
                  Quitar selección
                </Button>
              </div>
            </div>
          ) : null}

          <div className="divider" />

          <CityMap
            city={city}
            matches={matches}
            teachers={teachers}
            players={players}
            racketOffers={rackets}
            focusClub={fClub}
            focusPoint={selectedCourt ? { lat: selectedCourt.lat, lng: selectedCourt.lng } : null}
            clubCoords={clubCoords}
            onSelectRealCourt={(c) => {
              setSelectedCourt(c);
              if (c?.name) {
                addClubFromCourt(city, c);
                setFClub(String(c.name));
                // Optional: show nearby shop promo (MVP demo)
                showShopPopup({ club: String(c.name), city });
              }
            }}
          />
        </CardPad>
      </div>

      {createOpen ? (
        <CreateMatchModal
          city={city}
          clubs={clubs}
          onClose={()=>setCreateOpen(false)}
          onPublish={onCreateMatchPublished}
        />
      ) : null}

      {racketOpen ? (
        <CreateRacketModal
          until={state.cityMode.to}
          onClose={()=>setRacketOpen(false)}
          onPublish={onRacketPublished}
        />
      ) : null}
    </div>
  );
}

function CreateMatchModal({ city, clubs, onClose, onPublish }){
  const [date, setDate] = useState("2026-01-12");
  const [time, setTime] = useState("19:00");
  const [levelMin, setLevelMin] = useState(3.5);
  const [levelMax, setLevelMax] = useState(4.0);
  const [missing, setMissing] = useState(1);
  const [language, setLanguage] = useState("ES");
  const [note, setNote] = useState("");
  const [club, setClub] = useState(clubs?.[0] || "Club Padel Mediterráneo");

  function publish(){
    onPublish({ city, date, time, levelMin, levelMax, missing, language, note, club });
  }

  return (
    <Modal
      title="Crear partido"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={publish}>Publicar partido</Button>
        </>
      }
    >
      <div className="grid">
        <div className="grid" style={{gridTemplateColumns:"1fr 1fr", gap:10}}>
          <Field label="Fecha">
            <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
          </Field>
          <Field label="Hora">
            <input className="input" type="time" value={time} onChange={e=>setTime(e.target.value)} />
          </Field>
        </div>

        <div className="grid" style={{gridTemplateColumns:"1fr 1fr", gap:10}}>
          <Field label="Nivel mínimo">
            <select className="select" value={String(levelMin)} onChange={e=>setLevelMin(parseFloat(e.target.value))}>
              {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </Field>
          <Field label="Nivel máximo">
            <select className="select" value={String(levelMax)} onChange={e=>setLevelMax(parseFloat(e.target.value))}>
              {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid" style={{gridTemplateColumns:"1fr 1fr", gap:10}}>
          <Field label="Faltan">
            <select className="select" value={missing} onChange={e=>setMissing(parseInt(e.target.value,10))}>
              {[1,2,3].map(n=> <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>
          <Field label="Idioma">
            <select className="select" value={language} onChange={e=>setLanguage(e.target.value)}>
              <option value="ES">ES</option>
              <option value="EN">EN</option>
              <option value="ES/EN">ES/EN</option>
            </select>
          </Field>
        </div>

        <Field label="Club / zona">
          <select className="select" value={club} onChange={e=>setClub(e.target.value)}>
            {(clubs?.length ? clubs : ["Club Padel Mediterráneo", "Padel Alborán"]).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Comentario (opcional)">
          <textarea className="textarea" value={note} onChange={e=>setNote(e.target.value)} placeholder="Ej: Pista cerca del centro, buen rollo." />
        </Field>
      </div>
    </Modal>
  );
}

function CreateRacketModal({ until, onClose, onPublish }){
  const [model, setModel] = useState("Mi pala");
  const [mode, setMode] = useState("swap"); // swap | price | free
  const [pricePerDay, setPricePerDay] = useState(5);
  const [terms, setTerms] = useState("Te la dejo si tú pagas la pista");
  const [availableUntil, setAvailableUntil] = useState(until || "2026-01-12");

  function publish(){
    const payload = {
      model,
      availableUntil,
      pricePerDay: mode === "price" ? pricePerDay : 0,
      terms: mode === "price" ? "Alquiler" : (mode === "free" ? "Gratis" : terms),
      rating: 0,
      reviews: 0
    };
    onPublish(payload);
  }

  return (
    <Modal
      title="Anunciar pala"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={publish}>Publicar</Button>
        </>
      }
    >
      <div className="grid">
        <Field label="Modelo">
          <input className="input" value={model} onChange={(e)=>setModel(e.target.value)} placeholder="Ej: Bullpadel Vertex" />
        </Field>

        <Field label="Disponible hasta">
          <input className="input" type="date" value={availableUntil} onChange={(e)=>setAvailableUntil(e.target.value)} />
        </Field>

        <Field label="Modalidad">
          <select className="select" value={mode} onChange={(e)=>setMode(e.target.value)}>
            <option value="swap">Trueque (ej: tú pagas pista)</option>
            <option value="price">Alquiler €/día</option>
            <option value="free">Gratis</option>
          </select>
        </Field>

        {mode === "swap" ? (
          <Field label="Condiciones">
            <input className="input" value={terms} onChange={(e)=>setTerms(e.target.value)} />
          </Field>
        ) : null}

        {mode === "price" ? (
          <Field label="Precio (€/día)">
            <input className="input" type="number" min={1} max={50} value={pricePerDay} onChange={(e)=>setPricePerDay(parseInt(e.target.value || "0", 10))} />
          </Field>
        ) : null}
      </div>
    </Modal>
  );
}
