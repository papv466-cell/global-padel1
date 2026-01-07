import React, { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, CardPad, LevelDot } from "../components/UI.jsx";
import { useAppState } from "../state.jsx";

function bandForLevel(lvl){
  if (lvl <= 2.0) return "low";
  if (lvl <= 3.5) return "mid";
  if (lvl <= 4.5) return "high";
  return "pro";
}

export default function PublicProfile(){
  const { id } = useParams();
  const { state } = useAppState();
  const nav = useNavigate();

  const person = useMemo(()=>{
    return state.data.players.find(p => p.id === id) || null;
  }, [state.data.players, id]);

  if(!person){
    return (
      <CardPad>
        <div className="h2">Perfil no encontrado</div>
        <div className="divider" />
        <Button onClick={()=>nav("/city")}>Volver</Button>
      </CardPad>
    );
  }

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="row" style={{gap:10}}>
          <LevelDot band={bandForLevel(person.level)} />
          <div>
            <div className="h1" style={{marginBottom:0}}>{person.name}</div>
            <div className="small">{person.isVisitor ? "Jugador de paso" : "Jugador local"} · {person.city}</div>
          </div>
        </div>

        <div className="divider" />

        <div className="p">
          Nivel: <b>{person.level}</b><br/>
          Idiomas: <b>{person.languages.join(" / ")}</b><br/>
          Disponible hasta: <b>{person.until}</b><br/>
          Pala: <b>{person.hasRacket ? "Trae" : "No trae"}</b>{person.needsRacket ? " · Necesita" : ""}<br/>
          {person.reviews ? <>Valoración: <b>⭐ {person.rating} ({person.reviews})</b></> : <>Valoración: <b>sin historial</b></>}
        </div>

        <div className="divider" />
        <div className="row" style={{justifyContent:"space-between"}}>
          <Button variant="primary" onClick={()=>nav("/chat", { state: { context: `Chat con ${person.name}` } })}>Escribir</Button>
          <Button onClick={()=>nav("/city")}>Volver</Button>
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Reputación humana</div>
        <div className="p">
          Puntualidad, buen rollo y nivel acorde. En Global Padel preferimos que todo el mundo juegue cómodo.
        </div>
      </CardPad>
    </div>
  );
}
