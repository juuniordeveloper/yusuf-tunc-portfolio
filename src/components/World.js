"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./World.module.css";

/** Adaların çizildiği tuval. 3B kod ayrı yüklenir; o gelene kadar adaların hazır görüntüsü durur. */
export default function World() {
  const ref = useRef(null);

  useEffect(() => {
    let world = null;
    let gone = false;
    import("@/world/stage")
      .then(({ createWorld }) => {
        if (!gone) world = createWorld(ref.current, { still: prefersReducedMotion() });
      })
      .catch((error) => console.warn("3B dünya başlatılamadı, hazır görüntüler gösteriliyor.", error));
    return () => {
      gone = true;
      world?.dispose();
    };
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      <canvas ref={ref} className={styles.world} />
    </div>
  );
}
