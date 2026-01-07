# Global Padel (MVP Web App)

Web app demo (React + Vite) del MVP de **Global Padel**:
- Perfil jugador/profesor
- “Estoy en esta ciudad” (viajeros + locales)
- Partidos abiertos (crear / unirte)
- Profesores con horas libres
- Jugadores disponibles
- Chat básico + confirmar/cancelar
- Valoración post-partido/clase
- Pop-up de tienda contextual (light)
- 🗺️ Mapa con pistas reales (OpenStreetMap)
- 📱 Vista previa estilo iPhone (botón 📱 en la barra superior, solo en escritorio)

> Nota: Es una demo. Datos y estado se guardan en `localStorage`.

## Pistas reales (OpenStreetMap)

Para poder mostrar **tantas pistas como sea posible en cualquier país**, el mapa consulta datos abiertos de
OpenStreetMap (Overpass API) en el área visible del mapa.

- Activa/desactiva con: **“Mostrar pistas reales (OSM)”**
- Si estás muy alejado (zoom out), te pedirá que acerques el zoom.

## Ejecutar en local
```bash
npm install
npm run dev
```

## Deploy en Netlify
- Build command: `npm run build`
- Publish directory: `dist`

Incluye `netlify.toml` con redirect SPA listo.
