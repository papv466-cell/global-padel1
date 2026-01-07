import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, CardPad } from "../components/UI.jsx";
import { useAppState } from "../state.jsx";

export default function Welcome(){
  const { signIn, state } = useAppState();
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from || "/profile";

  return (
    <div className="grid grid-2">
      <CardPad>
        <div className="h1">Global Padel</div>
        <div className="p">Juega al pádel estés donde estés. Encuentra partidos, jugadores y profesores (locales o de paso) en segundos.</div>
        <div className="divider" />
        <div className="col">
          <Button variant="primary" onClick={() => { signIn(); nav(from); }}>Continuar con Google</Button>
          <Button onClick={() => { signIn(); nav(from); }}>Continuar con Apple</Button>
          <Button onClick={() => { signIn(); nav(from); }}>Continuar con Email</Button>
          <div className="small">Demo MVP: todo se guarda en tu navegador (localStorage).</div>
        </div>
      </CardPad>

      <CardPad>
        <div className="h2">Qué incluye este MVP</div>
        <div className="p">
          • Perfil jugador/profesor<br/>
          • “Estoy en esta ciudad” (viajeros + locales)<br/>
          • Partidos abiertos (crear / unirte)<br/>
          • Profesores con horas libres<br/>
          • Chat básico + confirmar/cancelar<br/>
          • Valoración post-partido/clase<br/>
          • Pop-up de tienda contextual (light)
        </div>
        <div className="divider" />
        <div className="small">Siguiente paso (fase 2): pagos, alquiler formal de palas, tiendas con catálogo completo y reservas de pista.</div>
      </CardPad>
    </div>
  );
}
