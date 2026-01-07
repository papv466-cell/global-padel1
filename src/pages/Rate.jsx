import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, CardPad, Stars } from "../components/UI.jsx";

export default function Rate(){
  const nav = useNavigate();
  const [punctuality, setPunctuality] = useState(5);
  const [vibe, setVibe] = useState(5);
  const [levelOk, setLevelOk] = useState(4);
  const [repeat, setRepeat] = useState(true);

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="h2">¿Qué tal ha ido?</div>
        <div className="p">1 toque por ítem. Sin dramas: útil y rápido.</div>
        <div className="divider" />

        <div className="col">
          <div>
            <div className="label">Puntualidad</div>
            <Stars value={punctuality} onChange={setPunctuality} />
          </div>
          <div>
            <div className="label">Buen rollo</div>
            <Stars value={vibe} onChange={setVibe} />
          </div>
          <div>
            <div className="label">Nivel acorde</div>
            <Stars value={levelOk} onChange={setLevelOk} />
          </div>

          <div className="divider" />

          <div className="row" style={{gap:10}}>
            <Button variant={repeat ? "primary":"default"} onClick={()=>setRepeat(true)}>Repetiría</Button>
            <Button variant={!repeat ? "danger":"default"} onClick={()=>setRepeat(false)}>No repetiría</Button>
          </div>

          <div className="divider" />

          <Button variant="primary" onClick={()=>nav("/city")}>Enviar valoración</Button>
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Cómo usamos esto (MVP)</div>
        <div className="p">
          • Mejora el matching<br/>
          • Reduce fricción por niveles<br/>
          • Premia puntualidad y buen rollo
        </div>
        <div className="divider" />
        <div className="small">Fase 2: señal suave si alguien se auto-nivela demasiado alto/bajo.</div>
      </CardPad>
    </div>
  );
}
