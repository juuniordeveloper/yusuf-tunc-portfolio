// Adaların ışığı, durdukları saate göre. sun: güneş ya da ay, sky/ground: gölgeleri dolduran ışık.
export const LIGHT = {
  morning: { sun: "#fff0d2", sunPower: 3.3, sky: "#bfe0ff", ground: "#b9a27a", fill: 0.7, env: 0.3, from: [-5, 8, 6] },
  noon: { sun: "#ffffff", sunPower: 3.3, sky: "#c8ecff", ground: "#b8c890", fill: 0.75, env: 0.3, from: [-3, 10, 5] },
  afternoon: { sun: "#ffe3a8", sunPower: 3.6, sky: "#ffeccb", ground: "#c28f4a", fill: 0.62, env: 0.28, from: [-7, 7, 5] },
  sunset: { sun: "#ffb46b", sunPower: 3.8, sky: "#ffc7b0", ground: "#b0607a", fill: 0.7, env: 0.3, from: [-8, 4.5, 4] },
  dusk: { sun: "#ff9d7a", sunPower: 3.6, sky: "#ffb3c8", ground: "#8a4a8a", fill: 0.75, env: 0.3, from: [-8, 3.8, 4.5] },
  night: { sun: "#b9a8ff", sunPower: 2.4, sky: "#8d7bff", ground: "#ff3b7a", fill: 0.6, env: 0.4, from: [-5, 7, 5] },
  ember: { sun: "#ffb489", sunPower: 2.3, sky: "#8f7bb8", ground: "#ff5a1c", fill: 0.75, env: 0.4, from: [-4, 7, 6] },
  storm: { sun: "#a9c2ff", sunPower: 2.6, sky: "#7f9fe0", ground: "#0c1428", fill: 0.55, env: 0.22, from: [-6, 7, -1] },
};
