"use client";

import { useRef } from "react";
import { animate, useMotionValue } from "motion/react";

const SWIPE_THRESHOLD_PX = 70; // bu kadar sürüklenirse proje değişir
const DRAG_START_PX = 6; // bundan az hareket tıklama sayılır
const DRAG_RESISTANCE = 0.35; // sahne parmağı/fareyi bu oranda takip eder

/**
 * Fareyle yatay sürükleyerek önceki/sonraki projeye geçiş.
 * Sürükleme sırasında sahne hafifçe kayar (offsetX), bırakınca yerine döner.
 * Sürüklemeden sonra gelen tıklama yutulur; böylece kart yanlışlıkla açılmaz.
 */
export default function useDragSwipe({ onPrev, onNext }) {
  const offsetX = useMotionValue(0);
  const dragRef = useRef({ startX: 0, pointerId: null, isDragging: false, wasDragged: false });

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = { startX: event.clientX, pointerId: event.pointerId, isDragging: false, wasDragged: false };
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;

    if (!drag.isDragging && Math.abs(deltaX) > DRAG_START_PX) {
      drag.isDragging = true;
      // Yakalamayı ancak sürükleme başlayınca alıyoruz; yoksa kartlara tıklama ulaşmaz
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.isDragging) offsetX.set(deltaX * DRAG_RESISTANCE);
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;

    if (drag.isDragging) {
      drag.wasDragged = true;
      if (deltaX <= -SWIPE_THRESHOLD_PX) onNext();
      if (deltaX >= SWIPE_THRESHOLD_PX) onPrev();
    }
    drag.pointerId = null;
    drag.isDragging = false;
    animate(offsetX, 0, { type: "spring", stiffness: 260, damping: 28 });
  };

  const onClickCapture = (event) => {
    if (!dragRef.current.wasDragged) return;
    dragRef.current.wasDragged = false;
    event.stopPropagation();
    event.preventDefault();
  };

  return {
    offsetX,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onClickCapture,
      onDragStart: (event) => event.preventDefault(), // tarayıcının görsel sürükleme hayaleti çıkmasın
    },
  };
}
