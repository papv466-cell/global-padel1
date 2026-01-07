import React from "react";

export function Card({ children, className="" }) {
  return <div className={"card " + className}>{children}</div>;
}

export function CardPad({ children, className="" }) {
  return <div className={"card cardPad " + className}>{children}</div>;
}

export function Button({ children, variant="default", ...props }) {
  const cls =
    variant === "primary" ? "btn btnPrimary" :
    variant === "danger" ? "btn btnDanger" :
    variant === "ghost" ? "btn btnGhost" :
    "btn";
  return <button className={cls} {...props}>{children}</button>;
}

export function Field({ label, children }) {
  return (
    <div>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, children, footer }) {
  return (
    <div
      className="modalBackdrop"
      // iOS Safari can be flaky with mouse events; pointer+click is more reliable.
      onPointerDown={onClose}
      onClick={onClose}
      // Extra safety for iOS/PWA where pointer events can be inconsistent.
      onTouchStart={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="card modal"
        onPointerDown={(e)=>e.stopPropagation()}
        onClick={(e)=>e.stopPropagation()}
        onTouchStart={(e)=>e.stopPropagation()}
      >
        <div className="modalHeader">
          <div className="h2">{title}</div>
          <Button
            variant="ghost"
            onClick={onClose}
            onTouchStart={onClose}
            aria-label="Cerrar"
          >
            ✕
          </Button>
        </div>
        <div className="modalBody">{children}</div>
        {footer ? <div className="modalFooter">{footer}</div> : null}
      </div>
    </div>
  );
}

export function LevelDot({ band="mid" }) {
  const cls = band === "low" ? "" : band === "mid" ? "mid" : band === "high" ? "high" : "pro";
  return <span className={"levelDot " + cls} />;
}

export function Toast({ message }) {
  if (!message) return null;
  return <div className="toast">{message}</div>;
}

export function Stars({ value=0, onChange }) {
  const stars = [1,2,3,4,5];
  return (
    <div className="starRow">
      {stars.map(s => (
        <div
          key={s}
          className={"star " + (s <= value ? "on" : "")}
          onClick={()=>onChange?.(s)}
          role="button"
          aria-label={`${s} estrellas`}
          tabIndex={0}
          onKeyDown={(e)=>{ if(e.key==="Enter"||e.key===" "){ onChange?.(s); } }}
        >
          ★
        </div>
      ))}
    </div>
  );
}
