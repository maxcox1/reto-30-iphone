function demo3D(e) {
  const id = Object.keys(E).find((k) => E[k] === e);
  return `<div class="studio" data-ex="${id}"><div class="stage"><img src="poses/${id}.webp" alt="${esc(e.n)}"><div class="speed"></div></div><div class="angles" hidden><button data-angle="0">Frente</button><button data-angle="1.57">Lado</button><button data-angle="3.14">Espalda</button><button class="play"></button></div></div>`;
}
function createStudio() {
  const T = window.THREE,
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: false,
    });
  renderer.setSize(800, 600, false);
  const canvas = renderer.domElement,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  const light = (color, strength, x, y, z) => {
    const l = new T.DirectionalLight(color, strength);
    l.position.set(x, y, z);
    scene.add(l);
  };
  scene.add(new T.HemisphereLight(0xe9f3ff, 0xb2b9d0, 1.52));
  light(0xfff2dd, 2.1, 3, 5, 3);
  light(0xc7f9ff, 2.7, -3, 2, -3);
  const profiles = {
    torso: [
      [0, 0.69],
      [0.1, 0.74],
      [0.26, 0.694],
      [0.59, 0.903],
      [0.77, 1],
      [0.87, 0.98],
      [0.94, 0.78],
      [1, 0.36],
    ],
    thigh: [
      [-0.08, 0.48],
      [0, 0.88],
      [0.24, 1],
      [0.44, 0.95],
      [0.84, 0.687],
      [1, 0.63],
    ],
    calf: [
      [0, 0.78],
      [0.18, 0.93],
      [0.32, 1],
      [0.61, 0.72],
      [0.91, 0.49],
      [1, 0.53],
    ],
    shorts: [
      [-0.08, 0.53],
      [0, 0.92],
      [0.24, 1.04],
      [0.64, 1],
      [1, 0.91],
    ],
    plate: [
      [0, 0.82],
      [0.13, 1],
      [0.87, 1],
      [1, 0.82],
    ],
    bar: [
      [0, 1],
      [1, 1],
    ],
    pad: [
      [0, 1],
      [1, 1],
    ],
  };
  const shapes = { oval: new T.SphereGeometry(1, 24, 16) },
    colors = new Map(),
    pool = [],
    Y = new T.Vector3(0, 1, 0),
    delta = new T.Vector3();
  for (const [key, list] of Object.entries(profiles)) {
    const points = [[list[0][0], 0], ...list, [list.at(-1)[0], 0]].map(
      ([y, x]) => new T.Vector2(x, y),
    );
    shapes[key] = new T.LatheGeometry(points, key === "plate" ? 8 : 24);
  }
  let count = 0;
  function draw(a, b, [x, y, z], color, type) {
    if (!colors.has(color))
      colors.set(color, new T.MeshStandardMaterial({ color, roughness: 0.64 }));
    let mesh = pool[count++];
    if (!mesh) {
      mesh = new T.Mesh(shapes.oval, colors.get(color));
      pool.push(mesh);
      scene.add(mesh);
    }
    mesh.visible = true;
    mesh.geometry = shapes[type] || shapes.oval;
    mesh.material = colors.get(color);
    mesh.position.fromArray(a);
    if (y) {
      mesh.rotation.set(type, 0, 0);
      mesh.scale.set(x, y, z);
    } else {
      delta.fromArray(b).sub(mesh.position);
      mesh.scale.set(x, delta.length(), z);
      mesh.quaternion.setFromUnitVectors(Y, delta.normalize());
    }
  }
  const texture = document.createElement("canvas");
  texture.width = texture.height = 128;
  const ctx = texture.getContext("2d"),
    gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#000c");
  gradient.addColorStop(1, "#0000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(texture),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  function paint(id, t, angle) {
    count = 0;
    athlete(id, t, draw);
    for (let i = count; i < pool.length; i++) pool[i].visible = false;
    const low = ["flex", "plan", "bici", "puente"].includes(id),
      high = ["press", "tri"].includes(id),
      row = ["remo", "remoi"].includes(id);
    const height = low ? 1.85 : high ? 2.47 : row ? 1.75 : 2.13,
      cy = low ? 0.413 : high ? 1.115 : row ? 0.697 : 0.899;
    shadow.scale.set(
      low ? 1.15 : 1.44,
      low || row || id === "zanc" ? 2.54 : 1.05,
      1,
    );
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = (height * 2) / 3;
    camera.left = -camera.right;
    camera.position.set(
      5 * Math.sin(angle),
      cy + (low ? 1.42 : 0.94),
      5 * Math.cos(angle),
    );
    camera.lookAt(0, cy, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  return { canvas, paint };
}
const viewAngle = {
  sent: 0.98,
  zanc: 1.16,
  flex: 1.17,
  plan: 1.3,
  puente: 1.68,
  bici: 1.86,
  remo: 1.08,
  remoi: 1.03,
  press: 0.42,
  curl: 0.66,
  tri: 1.19,
  card: 0.57,
};
let studio, activeStage, frame;
function mountStudio() {
  const stage = document.querySelector(".studio");
  if (activeStage === stage) return;
  activeStage = stage;
  cancelAnimationFrame(frame);
  if (!stage) return;
  try {
    studio ??= createStudio();
  } catch {
    return;
  }
  const id = stage.dataset.ex,
    { canvas, paint } = studio,
    play = stage.querySelector(".play"),
    controls = stage.querySelector(".angles");
  let angle = viewAngle[id],
    time = 0,
    paused =
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      id === "plan" ||
      (Q.active && !Q.run),
    speed = 1,
    last = 0,
    drag = null;
  const period =
    id === "card"
      ? 1.35
      : id === "bici"
        ? 2.6
        : id === "zanc"
          ? 6.6
          : info(current).tempo
            ? 6
            : 3.6;
  function update() {
    paint(id, time, angle);
    play.textContent = paused ? "Ver" : "Pausa";
    play.setAttribute(
      "aria-label",
      paused ? "Reproducir demostración" : "Pausar demostración",
    );
    controls
      .querySelectorAll("[data-angle]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          Math.abs(angle - Number(b.dataset.angle)) < 0.01,
        ),
      );
  }
  function tick(now) {
    if (paused || !stage.isConnected || document.hidden) return;
    if (now - last >= 32) {
      time += (Math.min(80, now - last) * speed) / (1000 * period);
      last = now;
      paint(id, time, angle);
    }
    frame = requestAnimationFrame(tick);
  }
  update();
  stage.querySelector("img").hidden = true;
  stage.querySelector(".stage").prepend(canvas);
  canvas.setAttribute("aria-label", E[id].n + " · arrastra para girar");
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag !== null) {
      angle -= (e.clientX - drag) * 0.016;
      drag = e.clientX;
      update();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
  controls.hidden = false;
  controls.onclick = (e) => {
    if (e.target.dataset.angle) angle = +e.target.dataset.angle;
    if (e.target === play) {
      paused = !paused;
      cancelAnimationFrame(frame);
      if (!paused) frame = requestAnimationFrame(tick);
    }
    update();
  };
  if (id === "plan") play.hidden = true;
  else {
    const btn = document.createElement("button");
    btn.textContent = "1×";
    btn.setAttribute("aria-label", "Cambiar velocidad de demostración");
    btn.onclick = () => {
      speed = speed === 1 ? 0.5 : 1;
      btn.textContent = speed === 1 ? "1×" : "0,5×";
    };
    stage.querySelector(".speed").replaceChildren(btn);
  }
  if (!paused) frame = requestAnimationFrame(tick);
}
document.addEventListener("DOMContentLoaded", () => {
  new MutationObserver(mountStudio).observe(
    document.getElementById("overlay"),
    { childList: true },
  );
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && activeStage) {
      activeStage = null;
      mountStudio();
    }
  });
});
