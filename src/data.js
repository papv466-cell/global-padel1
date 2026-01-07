export const LEVELS = [
  { value: 1.0, label: "1.0 · Principiante", band: "low" },
  { value: 2.0, label: "2.0 · Iniciación", band: "low" },
  { value: 3.0, label: "3.0 · Intermedio", band: "mid" },
  { value: 3.5, label: "3.5 · Intermedio alto", band: "mid" },
  { value: 4.0, label: "4.0 · Avanzado", band: "high" },
  { value: 4.5, label: "4.5 · Avanzado alto", band: "high" },
  { value: 5.0, label: "5.0 · Competitivo", band: "pro" },
];

export const CITIES = ["Málaga", "Almería", "Madrid", "Barcelona", "Valencia", "Lisboa", "Londres", "París"];

// Coordenadas aproximadas (MVP). En fase 2 se reemplaza por datos reales por club.
export const CITY_COORDS = {
  "Málaga": { lat: 36.7213, lng: -4.4214 },
  "Almería": { lat: 36.8340, lng: -2.4637 },
  "Madrid": { lat: 40.4168, lng: -3.7038 },
  "Barcelona": { lat: 41.3874, lng: 2.1686 },
  "Valencia": { lat: 39.4699, lng: -0.3763 },
  "Lisboa": { lat: 38.7223, lng: -9.1393 },
  "Londres": { lat: 51.5072, lng: -0.1276 },
  "París": { lat: 48.8566, lng: 2.3522 },
};

export const CLUB_COORDS = {
  // Almería (ejemplos)
  "Club Padel Mediterráneo": { lat: 36.8408, lng: -2.4612 },
  "Padel Alborán": { lat: 36.8293, lng: -2.4538 },
};

export const SAMPLE = {
  matches: [
    { id: "m1", city: "Almería", date: "2026-01-10", time: "18:00", levelMin: 3.5, levelMax: 4.0, missing: 1, language: "ES", note: "Pista cerca del centro. Buen rollo.", club: "Club Padel Mediterráneo" },
    { id: "m2", city: "Almería", date: "2026-01-11", time: "20:00", levelMin: 3.0, levelMax: 3.5, missing: 2, language: "ES/EN", note: "Partido tranquilo. Si necesitas pala, avisa.", club: "Padel Alborán" },
  ],
  teachers: [
    { id: "t1", city: "Almería", name: "Carlos M.", languages: ["ES","EN"], price: 40, slot: "Mar 16:00–19:00", levelMin: 2.5, levelMax: 4.5, rating: 4.8, reviews: 23 },
    { id: "t2", city: "Almería", name: "Laura R.", languages: ["ES"], price: 30, slot: "Jue 10:00–12:00", levelMin: 1.0, levelMax: 3.5, rating: 4.6, reviews: 12 },
  ],
  players: [
    { id: "p1", city: "Almería", name: "Laura", level: 4.0, languages: ["ES"], until: "2026-01-12", isVisitor: false, hasRacket: true, needsRacket: false, rating: 4.9, reviews: 18 },
    { id: "p2", city: "Almería", name: "David", level: 3.5, languages: ["ES"], until: "2026-01-11", isVisitor: true, hasRacket: false, needsRacket: true, rating: 4.7, reviews: 9 },
    { id: "p3", city: "Almería", name: "Anna", level: 3.0, languages: ["EN","ES"], until: "2026-01-14", isVisitor: true, hasRacket: true, needsRacket: false, rating: 4.5, reviews: 6 },
  ],
  racketOffers: [
    { id: "r1", city: "Almería", source: "user", ownerName: "Laura", model: "Bullpadel Vertex", terms: "Te la dejo si tú pagas la pista", pricePerDay: 0, availableUntil: "2026-01-12", rating: 4.9, reviews: 18 },
    { id: "r2", city: "Almería", source: "shop", ownerName: "Padel Store Almería", model: "Nox AT10 (test)", terms: "Alquiler tienda", pricePerDay: 8, availableUntil: "2026-01-15", rating: 4.7, reviews: 52 },
  ],
  shopsByClub: {
    "Club Padel Mediterráneo": {
      shopName: "Padel Store Almería",
      distance: "300 m",
      offer: "-10% Global Padel",
      items: ["Pala Adidas Drive", "Overgrip Wilson", "Bolas Head 3-pack"]
    },
    "Padel Alborán": {
      shopName: "Smash Shop",
      distance: "450 m",
      offer: "Test de palas",
      items: ["Nox AT10 (test)", "Overgrip Bullpadel", "Protector de pala"]
    }
  },
  shopsByCity: {
    "Almería": {
      shopName: "Padel Store Almería",
      distance: "1.2 km",
      offer: "Envío en el día / recogida en club",
      items: ["Bolas Head 3-pack", "Overgrip Wilson", "Muñequeras", "Protector de marco"]
    },
    "Málaga": {
      shopName: "Padel Pro Málaga",
      distance: "2.0 km",
      offer: "-10% en grips con GP",
      items: ["Overgrips", "Bolas", "Paleteros", "Antivibradores"]
    }
  }
};
