import React, { useMemo } from "react";
import { useAppState } from "../state.jsx";
import { Button, Modal } from "../components/UI.jsx";
import { SAMPLE } from "../data.js";

export default function ShopPopup(){
  const { state, closeShopPopup } = useAppState();

  // IMPORTANT: only show when explicitly triggered.
  // Otherwise the default cityMode.city would make this popup appear on the landing page.
  if (!state.ui?.shopPopup) return null;

  const club = state.ui.shopPopup?.club || null;
  const city = state.ui.shopPopup?.city || null;
  const payload = useMemo(() => {
    if (!club && !city) return null;
    return (club ? SAMPLE.shopsByClub?.[club] : null) || (city ? SAMPLE.shopsByCity?.[city] : null) || null;
  }, [club, city]);

  if((!club && !city) || !payload) return null;

  return (
    <Modal
      title="🎾 Cerca de tu partido"
      onClose={closeShopPopup}
      footer={
        <>
          <Button variant="ghost" onClick={closeShopPopup}>Cerrar</Button>
          <Button variant="primary" onClick={closeShopPopup}>Ver tienda</Button>
        </>
      }
    >
      <div className="p"><b>{payload.shopName}</b></div>
      <div className="small">{club || city} · {payload.distance} · {payload.offer}</div>
      <div className="divider" />
      <div className="col">
        {payload.items.slice(0,3).map((it, idx)=>(
          <div key={idx} className="listItem">
            <div>{it}</div>
            <div className="small">Promo GP</div>
          </div>
        ))}
      </div>
      <div className="divider" />
      <div className="small">MVP: pop-up contextual. Fase 2: catálogo completo + click&collect.</div>
    </Modal>
  );
}
