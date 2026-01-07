import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { CITY_COORDS } from "../data.js";

// Fix Leaflet default icon paths for Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url).toString(),
  iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url).toString(),
  shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url).toString(),
});

function clubLatLng(city, club, clubCoords) {
  if (club && clubCoords && clubCoords[club]) return clubCoords[club];
  return CITY_COORDS[city] || { lat: 36.8340, lng: -2.4637 };
}

// Overpass (OpenStreetMap) query to get padel courts worldwide.
// NOTE: We don't ship a static database; we fetch live OSM data for the current map area.
function buildOverpassQuery(bbox) {
  const [s, w, n, e] = bbox; // south, west, north, east
  // leisure=pitch + sport=padel is the cleanest tag; also include sport=padel on leisure=sports_centre.
  return `[
out:json][timeout:25];
(
  nwr["leisure"="pitch"]["sport"~"padel"](${s},${w},${n},${e});
  nwr["sport"~"padel"]["leisure"="sports_centre"](${s},${w},${n},${e});
);
out center tags;`;
}

async function fetchPadelCourts(bbox, signal) {
  // Avoid querying huge areas (Overpass will timeout / rate-limit).
  // bbox: [south, west, north, east]
  const [s, w, n, e] = bbox;
  const area = Math.abs((n - s) * (e - w));
  if (area > 4) {
    return { __tooWide: true, results: [] };
  }
  const query = buildOverpassQuery(bbox);
  // Primary endpoint; if it fails, we try one alternative.
  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];
  let lastErr = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "POST",
        body: query,
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        signal,
      });
      if (!res.ok) throw new Error(`Overpass error: ${res.status}`);
      const data = await res.json();

      const results = (data.elements || [])
        .map((el) => {
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          if (typeof lat !== "number" || typeof lng !== "number") return null;
          const name = el.tags?.name || el.tags?.operator || "Pista de pádel";
          const addr = [
            el.tags?.["addr:street"],
            el.tags?.["addr:housenumber"],
            el.tags?.["addr:city"],
          ].filter(Boolean).join(" ");
          return {
            id: `${el.type}-${el.id}`,
            lat,
            lng,
            name,
            addr,
            source: "OpenStreetMap",
            tags: el.tags || {},
          };
        })
        .filter(Boolean);

      return { __tooWide: false, results };
    } catch (e) {
      if (e?.name === "AbortError") throw e;
      lastErr = e;
    }
  }
  throw lastErr || new Error("Overpass error");
}

function roundBboxForCache(bbox) {
  // Reduce cache fragmentation by rounding coordinates.
  return bbox.map((x) => Math.round(x * 1000) / 1000);
}

function PadelCourtsLayer({ enabled, onLoadingChange, onError, onSelectCourt }) {
  const [courts, setCourts] = useState([]);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  const map = useMapEvents({
    moveend() {
      if (!enabled) return;

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(async () => {
        const b = map.getBounds();
        const bbox = [b.getSouth(), b.getWest(), b.getNorth(), b.getEast()];
        const rounded = roundBboxForCache(bbox);
        const cacheKey = `gp_osm_padel_${rounded.join("_")}`;

        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            setCourts(JSON.parse(cached));
            onLoadingChange?.(false);
            return;
          }

          if (abortRef.current) abortRef.current.abort();
          abortRef.current = new AbortController();
          onLoadingChange?.(true);

          const out = await fetchPadelCourts(bbox, abortRef.current.signal);
          if (out?.__tooWide) {
            setCourts([]);
            onLoadingChange?.(false);
            onError?.("Acerca el zoom para cargar pistas reales");
            return;
          }

          const results = out;
          setCourts(results);
          localStorage.setItem(cacheKey, JSON.stringify(results));
          onLoadingChange?.(false);
        } catch (e) {
          if (e?.name === "AbortError") return;
          onLoadingChange?.(false);
          onError?.(e);
        }
      }, 650);
    },
  });

  // First fetch after mount
  useEffect(() => {
    if (!enabled) {
      setCourts([]);
      return;
    }
    map.fire("moveend");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return (
    <>
      {courts.map((c) => (
        <CircleMarker key={c.id} center={[c.lat, c.lng]} radius={5}>
          <Popup>
            <b>🎾 {c.name}</b>
            <br />
            {c.addr ? (<>{c.addr}<br /></>) : null}
            <span className="small">Fuente: {c.source}</span>
            <div style={{ marginTop: 10 }}>
              <button className="btn" onClick={() => onSelectCourt?.(c)}>Usar esta pista</button>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

export default function CityMap({ city, matches, teachers, players, racketOffers, focusClub, focusPoint, clubCoords, onSelectRealCourt }) {
  const center = useMemo(() => focusPoint || clubLatLng(city, focusClub, clubCoords), [city, focusClub, focusPoint, clubCoords]);
  const [showOSMCourts, setShowOSMCourts] = useState(true);
  const [loadingOSM, setLoadingOSM] = useState(false);
  const [osmError, setOsmError] = useState(null);

  useEffect(() => {
    setOsmError(null);
  }, [city, focusClub]);

  return (
    <div className="mapWrap">
      <MapContainer center={[center.lat, center.lng]} zoom={13} scrollWheelZoom={false} style={{ height: 420, width: "100%" }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Clubs / matches */}
        {matches.map(m => {
          const pos = clubLatLng(city, m.club, clubCoords);
          return (
            <Marker key={`m-${m.id}`} position={[pos.lat, pos.lng]}>
              <Popup>
                <b>🎾 Partido</b><br />
                {m.date} · {m.time}<br />
                Nivel {m.levelMin}–{m.levelMax}<br />
                Faltan: {m.missing}<br />
                {m.club ? `Club: ${m.club}` : ""}
              </Popup>
            </Marker>
          );
        })}

        {/* Teachers */}
        {teachers.map(t => {
          const pos = clubLatLng(city, focusClub, clubCoords);
          return (
            <CircleMarker key={`t-${t.id}`} center={[pos.lat + 0.006, pos.lng + 0.004]} radius={8}>
              <Popup>
                <b>🎓 {t.name}</b><br />
                {t.slot}<br />
                Niveles {t.levelMin}–{t.levelMax}<br />
                ~{t.price} €/h
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Players */}
        {players.map(p => {
          const base = clubLatLng(city, focusClub, clubCoords);
          const jitterLat = (p.isVisitor ? 0.002 : -0.002) + (p.level % 1) * 0.001;
          const jitterLng = (p.isVisitor ? -0.003 : 0.003);
          return (
            <CircleMarker key={`p-${p.id}`} center={[base.lat + jitterLat, base.lng + jitterLng]} radius={7}>
              <Popup>
                <b>👥 {p.name}</b> {p.isVisitor ? "(de paso)" : "(local)"}<br />
                Nivel {p.level}<br />
                Hasta {p.until}<br />
                {p.needsRacket ? "Necesita pala" : (p.hasRacket ? "Trae pala" : "")}
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Racket offers */}
        {racketOffers.map(r => {
          const base = clubLatLng(city, focusClub, clubCoords);
          const jitterLat = r.source === "shop" ? 0.004 : -0.004;
          const jitterLng = r.source === "shop" ? 0.006 : -0.006;
          return (
            <CircleMarker key={`r-${r.id}`} center={[base.lat + jitterLat, base.lng + jitterLng]} radius={7}>
              <Popup>
                <b>🎒 Pala</b><br />
                {r.model}<br />
                {r.source === "shop" ? "Tienda" : "Jugador"}: {r.ownerName}<br />
                {r.pricePerDay ? `${r.pricePerDay} €/día` : r.terms}<br />
                Disponible hasta {r.availableUntil}
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Real padel courts from OpenStreetMap (worldwide) */}
        <PadelCourtsLayer
          enabled={showOSMCourts}
          onLoadingChange={setLoadingOSM}
          onError={(e) => setOsmError(typeof e === "string" ? e : (e?.message || "Error cargando pistas"))}
          onSelectCourt={onSelectRealCourt}
        />
      </MapContainer>

      <div className="mapTopControls">
        <label className="chip">
          <input
            type="checkbox"
            checked={showOSMCourts}
            onChange={(e) => setShowOSMCourts(e.target.checked)}
          />
          <span>Mostrar pistas reales (OSM)</span>
        </label>
        {loadingOSM ? <span className="small">Cargando pistas…</span> : null}
      </div>

      {osmError ? (
        <div className="notice warn small" style={{ marginTop: 8 }}>
          No he podido cargar pistas reales ahora mismo. Prueba a mover el mapa o recargar.
        </div>
      ) : null}

      <div className="mapLegend small">
        <span>🎾 Partidos</span>
        <span>🎓 Profesores</span>
        <span>👥 Jugadores</span>
        <span>🎒 Palas</span>
        <span>📍 Pistas reales</span>
      </div>
      <div className="small" style={{ opacity: 0.8 }}>
        *Pistas reales: datos abiertos de OpenStreetMap (según el área del mapa). Partidos/profes/jugadores siguen siendo “aproximados” en el MVP.
      </div>
    </div>
  );
}
