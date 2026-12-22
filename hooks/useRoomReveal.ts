import { useEffect } from "react";

// Cuánto de la lista tiene que verse para que empiece a aparecer
const REVEAL_RATIO = 0.3;

// Marca con data-away las listas que no están en pantalla; al quitarla, el CSS
// las hace aparecer. Se marca desde aquí y no en el HTML para que sin
// JavaScript todo se vea igual.
export function useRoomReveal(rooms: { id: string }[]) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, intersectionRatio } of entries) {
          if (!isIntersecting) target.setAttribute("data-away", "");
          else if (intersectionRatio >= REVEAL_RATIO) target.removeAttribute("data-away");
        }
      },
      // -1px: la lista vecina toca justo el borde, y eso ya contaría como visible
      { threshold: [0, REVEAL_RATIO], rootMargin: "-1px 0px" }
    );
    for (const { id } of rooms) {
      const room = document.getElementById(id);
      if (room) observer.observe(room);
    }
    return () => observer.disconnect();
  }, [rooms]);
}
