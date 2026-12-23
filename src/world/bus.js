// Sayfadaki düğmeler ile 3B adalar arasındaki küçük haberleşme hattı.
// Örnek: send("kirmizi-buton", "press") → ada butonu indirir.
const channel = typeof EventTarget === "undefined" ? null : new EventTarget();

export function send(island, type, data) {
  channel?.dispatchEvent(new CustomEvent(`${island}:${type}`, { detail: data }));
}

/** @returns {() => void} dinlemeyi bırakan fonksiyon */
export function listen(island, type, handler) {
  const name = `${island}:${type}`;
  const listener = (event) => handler(event.detail);
  channel?.addEventListener(name, listener);
  return () => channel?.removeEventListener(name, listener);
}
