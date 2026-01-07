import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button, CardPad, Field } from "../components/UI.jsx";
import { useAppState } from "../state.jsx";
import { CITIES, LEVELS } from "../data.js";

export default function Profile(){
  const { state, updateProfile } = useAppState();
  const nav = useNavigate();
  const p = state.profile;

  const levelOptions = useMemo(()=> LEVELS.map(l => ({ value: l.value, label: l.label })), []);
  const langStr = p.languages.join(", ");

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="h2">Tu perfil</div>
        <div className="p">Rápido y humano. Esto se usa para emparejar nivel e idioma.</div>
        <div className="divider" />

        <div className="grid">
          <Field label="Nombre">
            <input className="input" value={p.name} onChange={e=>updateProfile({ name: e.target.value })} placeholder="Tu nombre" />
          </Field>

          <Field label="Ciudad base">
            <select className="select" value={p.cityBase} onChange={e=>updateProfile({ cityBase: e.target.value })}>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Nivel de juego">
            <select className="select" value={p.level} onChange={e=>updateProfile({ level: Number(e.target.value) })}>
              {levelOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>

          <Field label="Mano dominante">
            <select className="select" value={p.hand} onChange={e=>updateProfile({ hand: e.target.value })}>
              <option>Derecha</option>
              <option>Izquierda</option>
            </select>
          </Field>

          <Field label="Idiomas (separados por coma)">
            <input
              className="input"
              value={langStr}
              onChange={e=>updateProfile({ languages: e.target.value.split(",").map(s=>s.trim()).filter(Boolean) })}
              placeholder="ES, EN"
            />
          </Field>

          <div className="row">
            <label className="row" style={{gap:8}}>
              <input type="checkbox" checked={p.hasRacket} onChange={e=>updateProfile({ hasRacket: e.target.checked })} />
              <span>Tengo pala</span>
            </label>
          </div>

          <div className="row">
            <label className="row" style={{gap:8}}>
              <input type="checkbox" checked={p.isTeacher} onChange={e=>updateProfile({ isTeacher: e.target.checked })} />
              <span>Soy profesor</span>
            </label>
          </div>

          {p.isTeacher ? (
            <div className="cardPad" style={{borderRadius:16, background:"rgba(255,255,255,.02)"}}>
              <div className="h2">Datos de profesor</div>
              <div className="divider" />
              <div className="grid">
                <Field label="Nivel mínimo (alumnos)">
                  <input
                    className="input"
                    type="number"
                    step="0.5"
                    value={p.teacher.levelMin}
                    onChange={e=>updateProfile({ teacher: { ...p.teacher, levelMin: Number(e.target.value) } })}
                  />
                </Field>
                <Field label="Nivel máximo (alumnos)">
                  <input
                    className="input"
                    type="number"
                    step="0.5"
                    value={p.teacher.levelMax}
                    onChange={e=>updateProfile({ teacher: { ...p.teacher, levelMax: Number(e.target.value) } })}
                  />
                </Field>
                <Field label="Precio orientativo €/hora">
                  <input
                    className="input"
                    type="number"
                    value={p.teacher.price}
                    onChange={e=>updateProfile({ teacher: { ...p.teacher, price: Number(e.target.value) } })}
                  />
                </Field>
                <Field label="Certificación (opcional)">
                  <input
                    className="input"
                    value={p.teacher.certification}
                    onChange={e=>updateProfile({ teacher: { ...p.teacher, certification: e.target.value } })}
                    placeholder="(opcional)"
                  />
                </Field>
              </div>
            </div>
          ) : null}
        </div>

        <div className="divider" />
        <div className="row" style={{justifyContent:"space-between"}}>
          <Button variant="primary" onClick={()=>nav("/mode")}>Siguiente: estoy en una ciudad</Button>
          <Button variant="ghost" onClick={()=>nav("/city")}>Ir a la ciudad</Button>
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Cómo se usa</div>
        <div className="p">
          1) Completa perfil<br/>
          2) Activa “Estoy en esta ciudad” (fechas)<br/>
          3) Elige: partido, clase o jugadores disponibles
        </div>
        <div className="divider" />
        <div className="h2">Consejo de nivel</div>
        <div className="p">Si dudas entre dos niveles, elige el más bajo. Tendrás mejores partidos y menos fricción.</div>
      </CardPad>
    </div>
  );
}
