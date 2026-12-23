import { useEffect, useState } from "react";

/** Öğe ekrana girince true olur; margin ile girmeden önce de haber verebilir. */
export function useInView(ref, margin = "0px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: margin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, margin]);

  return inView;
}
