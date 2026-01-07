import React, { useEffect, useMemo, useState } from "react";

function detectPlatform() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    // iOS Safari
    window.navigator.standalone === true;
  return { isIOS, isAndroid, isStandalone };
}

function Step({ n, children }) {
  return (
    <div className="stepRow">
      <div className="stepNum">{n}</div>
      <div className="stepText">{children}</div>
    </div>
  );
}

export default function OnboardingOverlay() {
  const [showSplash, setShowSplash] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  const { isIOS, isAndroid, isStandalone } = useMemo(detectPlatform, []);

  useEffect(() => {
    // Splash for ~4s
    const t = window.setTimeout(() => setShowSplash(false), 4000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    // Show “Add to home screen” guide only a few first launches and only if not already installed
    try {
      const key = "gp_launch_count";
      const count = Number(localStorage.getItem(key) || "0") + 1;
      localStorage.setItem(key, String(count));
      if (!isStandalone && count <= 3) {
        // Let splash finish first
        const t = window.setTimeout(() => setShowGuide(true), 4200);
        return () => window.clearTimeout(t);
      }
    } catch {
      // ignore
    }
  }, [isStandalone]);

  if (showSplash) {
    return (
      <div className="splash">
        <div className="splashInner">
          <img className="splashLogo" src="/logo.svg" alt="Global Padel" />
          <div className="splashSub">Juega al pádel estés donde estés</div>
        </div>
      </div>
    );
  }

  if (!showGuide) return null;

  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="overlayCard">
        <div className="overlayTop">
          <img src="/logo.svg" alt="Global Padel" className="overlayLogo" />
          <button className="iconBtn" onClick={() => setShowGuide(false)} aria-label="Cerrar">✕</button>
        </div>
        <h3 style={{ margin: "6px 0 2px" }}>Pon Global Padel en tu pantalla de inicio</h3>
        <div className="small" style={{ opacity: 0.9 }}>
          Así se abre como una app (más rápido y a pantalla completa).
        </div>

        <div className="steps">
          {isIOS ? (
            <>
              <Step n={1}>Abre el menú de <b>Compartir</b> (icono <b>⬆︎</b>).</Step>
              <Step n={2}>Toca <b>Añadir a pantalla de inicio</b>.</Step>
              <Step n={3}>Pulsa <b>Añadir</b> arriba a la derecha.</Step>
            </>
          ) : isAndroid ? (
            <>
              <Step n={1}>Toca el menú <b>⋮</b> del navegador.</Step>
              <Step n={2}>Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar app</b>.</Step>
              <Step n={3}>Confirma con <b>Añadir</b> / <b>Instalar</b>.</Step>
            </>
          ) : (
            <>
              <Step n={1}>Abre el menú del navegador.</Step>
              <Step n={2}>Busca <b>Instalar</b> o <b>Añadir a pantalla de inicio</b>.</Step>
              <Step n={3}>Confirma.</Step>
            </>
          )}
        </div>

        <div className="overlayActions">
          <button className="btn" onClick={() => setShowGuide(false)}>Entendido</button>
        </div>
      </div>
    </div>
  );
}
