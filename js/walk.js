// ===================== Lopen in de wijk (fase 5a) =====================
// Invoer voor de loopmodus: zwevende joystick (linkerhelft van het scherm), slepen rechts = camera draaien,
// toetsenbord WASD/pijltjes + Shift (rennen), muis slepen = camera. Geen afhankelijkheid van three.js.
export function createWalkInput(dom) {
  const S = { on: false, mx: 0, my: 0, run: false, dyaw: 0, dpitch: 0, touched: false };
  const keys = new Set();
  const ui = document.createElement("div"); ui.id = "joy"; ui.innerHTML = '<i class="ring"></i><i class="knob"></i>'; document.body.appendChild(ui);
  const ring = ui.querySelector(".ring"), knob = ui.querySelector(".knob");
  const R = 52;   // straal van de joystick in px
  let stick = null, cam = null;
  const home = () => { const r = dom.getBoundingClientRect(); return { x: r.left + (r.width >= 700 ? 92 : 78), y: r.bottom - (r.width >= 700 && r.height >= 600 ? 372 : 272) }; };
  function place(x, y, kx, ky) { ring.style.transform = `translate(${x}px,${y}px)`; knob.style.transform = `translate(${kx}px,${ky}px)`; }
  function rest() { const h = home(); place(h.x, h.y, h.x, h.y); ui.classList.remove("act"); }
  rest(); window.addEventListener("resize", rest);

  dom.addEventListener("pointerdown", e => {
    if (!S.on) return;
    const r = dom.getBoundingClientRect();
    if (e.pointerType !== "mouse" && e.clientX < r.left + r.width * 0.5 && !stick) {
      stick = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; place(e.clientX, e.clientY, e.clientX, e.clientY); ui.classList.add("act"); S.touched = true;
    } else if (!cam) cam = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  dom.addEventListener("pointermove", e => {
    if (!S.on) return;
    if (stick && e.pointerId === stick.id) {
      let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const L = Math.hypot(dx, dy);
      if (L > 6) stick.moved = true;
      if (L > R) { dx *= R / L; dy *= R / L; }
      S.mx = dx / R; S.my = dy / R; S.run = L > R * 1.35;
      place(stick.x, stick.y, stick.x + dx, stick.y + dy);
    } else if (cam && e.pointerId === cam.id) {
      S.dyaw -= (e.clientX - cam.x) * 0.0062; S.dpitch += (e.clientY - cam.y) * 0.004; cam.x = e.clientX; cam.y = e.clientY;
    }
  });
  const up = e => {
    if (stick && e.pointerId === stick.id) { stick = null; S.mx = S.my = 0; S.run = false; rest(); }
    if (cam && e.pointerId === cam.id) cam = null;
  };
  dom.addEventListener("pointerup", up); dom.addEventListener("pointercancel", up);
  const typing = () => { const a = document.activeElement; return a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"); };
  window.addEventListener("keydown", e => { if (!S.on || typing()) return; keys.add(e.code); if (/^(Arrow|Key[WASD])/.test(e.code)) { e.preventDefault(); S.touched = true; } });
  window.addEventListener("keyup", e => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());

  return {
    state: S,
    // true als de laatste aanraking een joystickbeweging was (dan geen tik op een gebouw)
    stickMoved: () => !!(stick && stick.moved),
    setOn(b) { S.on = b; ui.classList.toggle("on", b); if (!b) { stick = cam = null; S.mx = S.my = 0; keys.clear(); rest(); } },
    // leest toetsen en joystick; geeft {x, y, run} met y < 0 = vooruit
    read() {
      let x = S.mx, y = S.my, run = S.run;
      const k = c => keys.has(c);
      if (k("KeyW") || k("ArrowUp")) y = -1; if (k("KeyS") || k("ArrowDown")) y = 1;
      if (k("KeyA")) x = -1; if (k("KeyD")) x = 1;
      if (k("ArrowLeft")) S.dyaw += 0.04; if (k("ArrowRight")) S.dyaw -= 0.04;
      if (k("ShiftLeft") || k("ShiftRight")) run = true;
      const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; }
      return { x, y, run };
    },
    takeLook() { const a = S.dyaw, b = S.dpitch; S.dyaw = S.dpitch = 0; return [a, b]; },
  };
}
