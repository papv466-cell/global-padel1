import React from "react";

/**
 * Desktop-only wrapper to preview the app inside an iPhone-like frame.
 * On real phones it does nothing.
 */
export default function PhoneFrame({ enabled, children }) {
  if (!enabled) return children;

  const isNarrow = typeof window !== "undefined" && window.innerWidth < 760;
  if (isNarrow) return children;

  return (
    <div className="phonePreviewWrap">
      <div className="phoneFrame" aria-label="Vista iPhone (preview)">
        <div className="phoneNotch" />
        <div className="phoneScreen">{children}</div>
      </div>
      <div className="small" style={{ textAlign: "center", opacity: 0.8, marginTop: 10 }}>
        Vista previa estilo iPhone (solo para revisar diseño en ordenador)
      </div>
    </div>
  );
}
