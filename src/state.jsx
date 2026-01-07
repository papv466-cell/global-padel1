import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadState, saveState, uid } from "./storage";
import { SAMPLE } from "./data";

const Ctx = createContext(null);

const defaultState = {
  auth: { isAuthed: false },
  profile: {
    name: "",
    cityBase: "Málaga",
    level: 3.0,
    hand: "Derecha",
    languages: ["ES"],
    isTeacher: false,
    teacher: { levelMin: 2.5, levelMax: 4.0, price: 35, certification: "" },
    hasRacket: true,
  },
  cityMode: { active: false, city: "Almería", from: "2026-01-10", to: "2026-01-12", showPlayer: true, showTeacher: false },
  data: {
    matches: SAMPLE.matches,
    teachers: SAMPLE.teachers,
    players: SAMPLE.players,
    racketOffers: SAMPLE.racketOffers
  },
  custom: {
    // Real clubs/courts selected from the map (OpenStreetMap)
    clubCoords: {},
    clubsByCity: {}
  },
  ui: { shopPopup: null }
};

export function AppStateProvider({ children }) {
  // Load persisted state, but keep the landing/welcome screen unblocked.
  // If a previous session left a modal open, clear it unless the user is authed.
  const [state, setState] = useState(()=> {
    const s = loadState();
    if (!s) return defaultState;
    if (!s?.auth?.isAuthed) {
      return { ...s, ui: { ...(s.ui || {}), shopPopup: null } };
    }
    return s;
  });

  useEffect(()=>{ saveState(state); }, [state]);

  const api = useMemo(()=>({
    state,
    setState,
    signIn() {
      setState(s => ({ ...s, auth: { isAuthed: true } }));
    },
    signOut() {
      setState(defaultState);
    },
    updateProfile(patch) {
      setState(s => ({ ...s, profile: { ...s.profile, ...patch } }));
    },
    setCityMode(patch) {
      setState(s => ({ ...s, cityMode: { ...s.cityMode, ...patch } }));
    },
    addMatch(match) {
      setState(s => ({ ...s, data: { ...s.data, matches: [{...match, id: uid("m")}, ...s.data.matches] } }));
    },
    joinMatch(matchId) {
      setState(s => ({
        ...s,
        data: {
          ...s.data,
          matches: s.data.matches.map(m => m.id === matchId ? { ...m, missing: Math.max(0, m.missing - 1) } : m)
        }
      }));
    },
    showShopPopup(payload) {
      setState(s => ({ ...s, ui: { ...s.ui, shopPopup: payload } }));
    },
    closeShopPopup() {
      setState(s => ({ ...s, ui: { ...s.ui, shopPopup: null } }));
    },
    addVisitorPlayer(city) {
      // ensure the signed-in user appears in Players tab when city mode active
      setState(s => {
        const meId = "me";
        const existing = s.data.players.find(p => p.id === meId);
        const until = s.cityMode?.to ?? s.cityMode?.from ?? "2026-01-12";
        const me = {
          id: meId,
          city,
          name: s.profile.name || "Yo",
          level: s.profile.level,
          languages: s.profile.languages,
          until,
          isVisitor: s.profile.cityBase !== city,
          hasRacket: s.profile.hasRacket,
          needsRacket: !s.profile.hasRacket,
          rating: existing?.rating ?? 0,
          reviews: existing?.reviews ?? 0
        };
        const players = existing
          ? s.data.players.map(p => p.id === meId ? me : p)
          : [me, ...s.data.players];
        return { ...s, data: { ...s.data, players } };
      });
    },

    addClubFromCourt(city, court) {
      // Persist a real padel court as a selectable “club/zona” in this city
      if (!court?.name || typeof court.lat !== "number" || typeof court.lng !== "number") return;
      setState(s => {
        const name = String(court.name).slice(0, 80);
        const clubCoords = { ...(s.custom?.clubCoords || {}), [name]: { lat: court.lat, lng: court.lng } };
        const prev = (s.custom?.clubsByCity?.[city] || []);
        const exists = prev.some(c => c.name === name);
        const nextList = exists ? prev : [{ name, lat: court.lat, lng: court.lng, addr: court.addr || "", source: "OSM" }, ...prev];
        const clubsByCity = { ...(s.custom?.clubsByCity || {}), [city]: nextList };
        return { ...s, custom: { ...(s.custom || {}), clubCoords, clubsByCity } };
      });
    },

    addRacketOffer(offer) {
      setState(s => ({
        ...s,
        data: {
          ...s.data,
          racketOffers: [{ ...offer, id: uid("r") }, ...s.data.racketOffers]
        }
      }));
    }
  }), [state]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error("AppStateProvider missing");
  return v;
}
