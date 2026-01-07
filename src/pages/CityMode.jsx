import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button, CardPad, Field } from "../components/UI.jsx";
import { useAppState } from "../state.jsx";
import { CITIES } from "../data.js";

export default function CityMode(){
  const { state, setCityMode, addVisitorPlayer } = useAppState();
  const nav = useNavigate();
  const m = state.cityMode;

  const canActivate = m.city && m.from && m.to;

  function activate() {
    setCityMode({ active: true });
    addVisitorPlayer(m.city);
    nav("/city");
  }

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="h2">Estoy en esta ciudad</div>
        <div className="p">Esto activa el modo viajero/local: otros podrán encontrarte durante estas fechas.</div>
        <div className="divider" />

        <div className="grid">
          <Field label="Ciudad">
            <select className="select" value={m.city} onChange={e=>setCityMode({ city: e.target.value })}>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <div className="grid" style={{gridTemplateColumns:"1fr 1fr", gap:10}}>
            <Field label="Desde">
              <input className="input" type="date" value={m.from} onChange={e=>setCityMode({ from: e.target.value })} />
            </Field>
            <Field label="Hasta">
              <input className="input" type="date" value={m.to} onChange={e=>setCityMode({ to: e.target.value })} />
            </Field>
          </div>

          <div className="row">
            <label className="row" style={{gap:8}}>
              <input type="checkbox" checked={m.showPlayer} onChange={e=>setCityMode({ showPlayer: e.target.checked })} />
              <span>Mostrarme como jugador disponible</span>
            </label>
          </div>

          <div className="row">
            <label className="row" style={{gap:8}}>
              <input type="checkbox" checked={m.showTeacher} onChange={e=>setCityMode({ showTeacher: e.target.checked })} />
              <span>Mostrarme como profesor disponible</span>
            </label>
          </div>
        </div>

        <div className="divider" />
        <div className="row" style={{justifyContent:"space-between"}}>
          <Button variant="primary" disabled={!canActivate} onClick={activate}>Activar ciudad</Button>
          {m.active ? <Button variant="danger" onClick={()=>setCityMode({ active:false })}>Desactivar</Button> : null}
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Qué pasa cuando activas ciudad</div>
        <div className="p">
          • Verás partidos abiertos y podrás crear uno<br/>
          • Verás profesores con horas libres (y podrás contactar)<br/>
          • Verás jugadores disponibles (locales y de fuera)
        </div>
        <div className="divider" />
        <div className="small">MVP: sin pagos ni reservas. Próxima fase: pagos, alquiler formal de palas y tiendas completas.</div>
      </CardPad>
    </div>
  );
}
