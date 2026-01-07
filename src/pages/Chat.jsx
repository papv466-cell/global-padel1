import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, CardPad } from "../components/UI.jsx";

export default function Chat(){
  const loc = useLocation();
  const nav = useNavigate();
  const context = loc.state?.context || "Chat";

  const [messages, setMessages] = useState([
    { from: "ellos", text: "¡Hola! ¿Te viene bien jugar/dar clase?" },
    { from: "yo", text: "¡Sí! ¿Qué hora te encaja?" }
  ]);
  const [draft, setDraft] = useState("");

  function send(){
    if(!draft.trim()) return;
    setMessages(m => [...m, { from: "yo", text: draft.trim() }]);
    setDraft("");
  }

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="h2">{context}</div>
        <div className="p">Chat MVP: acuerdos por aquí (pagos y reservas en fase 2).</div>
        <div className="divider" />

        <div className="col">
          {messages.map((m, idx) => (
            <div key={idx} style={{
              alignSelf: m.from === "yo" ? "flex-end" : "flex-start",
              maxWidth:"85%",
              padding:"10px 12px",
              borderRadius: 16,
              border:"1px solid var(--border)",
              background: m.from === "yo" ? "rgba(94,234,212,.10)" : "rgba(255,255,255,.03)"
            }}>
              <div className="small" style={{marginBottom:4}}>{m.from === "yo" ? "Tú" : "Ellos"}</div>
              <div>{m.text}</div>
            </div>
          ))}
        </div>

        <div className="divider" />

        <div className="row">
          <input className="input" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Escribe un mensaje…" />
          <Button variant="primary" onClick={send}>Enviar</Button>
        </div>

        <div className="divider" />

        <div className="row" style={{justifyContent:"space-between"}}>
          <Button variant="primary" onClick={()=>nav("/rate")}>✔️ Confirmar quedada</Button>
          <Button variant="danger" onClick={()=>nav("/city")}>❌ Cancelar</Button>
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Checklist rápido</div>
        <div className="p">
          • Hora exacta<br/>
          • Club/pista (si aplica)<br/>
          • ¿Quién lleva bolas?<br/>
          • ¿Necesitas pala?<br/>
          • Idioma y nivel esperado
        </div>
        <div className="divider" />
        <Button onClick={()=>nav("/city")}>Volver a ciudad</Button>
      </CardPad>
    </div>
  );
}
