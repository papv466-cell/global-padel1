import React, { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useAppState } from "./state.jsx";
import { Button, CardPad, Toast } from "./components/UI.jsx";
import Welcome from "./pages/Welcome.jsx";
import Profile from "./pages/Profile.jsx";
import CityMode from "./pages/CityMode.jsx";
import CityHome from "./pages/CityHome.jsx";
import Chat from "./pages/Chat.jsx";
import Rate from "./pages/Rate.jsx";
import PublicProfile from "./pages/PublicProfile.jsx";
import ShopPopup from "./pages/ShopPopup.jsx";
import OnboardingOverlay from "./components/OnboardingOverlay.jsx";
import PhoneFrame from "./components/PhoneFrame.jsx";

function TopBar({ phonePreview, setPhonePreview }) {
  const { state, signOut } = useAppState();
  const loc = useLocation();
  const title = useMemo(()=>{
    if (loc.pathname.startsWith("/city")) return state.cityMode.active ? `${state.cityMode.city}` : "Ciudad";
    if (loc.pathname.startsWith("/profile/")) return "Perfil";
    if (loc.pathname === "/profile") return "Tu perfil";
    if (loc.pathname === "/mode") return "Estoy en esta ciudad";
    if (loc.pathname === "/chat") return "Chat";
    if (loc.pathname === "/rate") return "Valoración";
    return "Global Padel";
  }, [loc.pathname, state.cityMode.active, state.cityMode.city]);

  return (
    <div className="topbar">
      <div className="topbarInner">
        <div className="brand">
          <img src="/icon-48.png" alt="Global Padel" className="brandMark" />
          <span>{title}</span>
          <span className="badge">MVP</span>
        </div>
        <div className="topbarActions">
          {state.auth.isAuthed ? (
            <>
              <Button
                variant={phonePreview ? "primary" : "ghost"}
                title="Vista iPhone (preview)"
                onClick={() => {
                  const next = !phonePreview;
                  setPhonePreview(next);
                  try { localStorage.setItem("gp_phone_preview", next ? "1" : "0"); } catch {}
                }}
              >
                📱
              </Button>
              <Button variant="ghost" onClick={signOut} title="Salir">Salir</Button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FooterNav() {
  const { state } = useAppState();
  const loc = useLocation();
  const nav = useNavigate();

  if (!state.auth.isAuthed) return null;

  const items = [
    { to: "/city", label: "Jugar", icon:"🎾" },
    { to: "/mode", label: "Ciudad", icon:"🌍" },
    { to: "/profile", label: "Perfil", icon:"👤" },
  ];

  return (
    <div className="footerNav">
      <div className="footerNavInner">
        {items.map(it => {
          const active = loc.pathname === it.to || (it.to === "/city" && loc.pathname.startsWith("/city"));
          return (
            <div
              key={it.to}
              className={"navBtn " + (active ? "navBtnActive" : "")}
              role="button"
              tabIndex={0}
              onClick={()=>nav(it.to)}
              onKeyDown={(e)=>{ if(e.key==="Enter"||e.key===" "){ nav(it.to);} }}
            >
              <div>{it.icon}</div>
              <div className="small">{it.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Protected({ children }) {
  const { state } = useAppState();
  const loc = useLocation();
  if (!state.auth.isAuthed) return <Navigate to="/" replace state={{ from: loc.pathname }} />;
  return children;
}

export default function App(){
  const { state } = useAppState();
  const [phonePreview, setPhonePreview] = useState(false);

  useEffect(() => {
    try {
      setPhonePreview(localStorage.getItem("gp_phone_preview") === "1");
    } catch {
      // ignore
    }
  }, []);

  return (
    <>
      <OnboardingOverlay />
      <TopBar phonePreview={phonePreview} setPhonePreview={setPhonePreview} />
      <PhoneFrame enabled={phonePreview}>
        <div className="container">
          {!state.auth.isAuthed ? (
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          ) : (
            <Routes>
              <Route path="/profile" element={<Protected><Profile /></Protected>} />
              <Route path="/mode" element={<Protected><CityMode /></Protected>} />
              <Route path="/city" element={<Protected><CityHome /></Protected>} />
              <Route path="/chat" element={<Protected><Chat /></Protected>} />
              <Route path="/rate" element={<Protected><Rate /></Protected>} />
              <Route path="/profile/:id" element={<Protected><PublicProfile /></Protected>} />
              <Route path="*" element={<Navigate to="/city" replace />} />
            </Routes>
          )}
        </div>
      </PhoneFrame>
      <FooterNav />
      <ShopPopup />
      <Toast message={state.cityMode.active ? `Modo ciudad activo: ${state.cityMode.city} (${state.cityMode.from}–${state.cityMode.to})` : ""} />
    </>
  );
}
