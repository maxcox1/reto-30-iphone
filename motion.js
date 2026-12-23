// Metres. +Y is up, +Z faces the viewer. Solve elbows and knees on a
// circle normal to the line between the two endpoints of each limb.
function athlete(id, time, draw) {
  const { sin, cos, PI, sqrt, max, min } = Math,
    T = time * 2 * PI;
  const v = (x, y, z) => [x, y, z],
    add = (a, b) => a.map((n, i) => n + b[i]),
    mul = (a, n) => a.map((x) => x * n);
  const sub = (a, b) => add(a, mul(b, -1)),
    dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
  const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1)),
    mix = (a, b, t) => add(a, mul(sub(b, a), t));
  function joint(a, b, pole, l, r) {
    const d = sub(b, a),
      n = unit(d),
      D = Math.hypot(...d),
      x = (D * D + l * l - r * r) / (2 * D);
    return add(
      mix(a, b, x / D),
      mul(unit(sub(pole, mul(n, dot(n, pole)))), sqrt(max(0, l * l - x * x))),
    );
  }
  const rep = (1 - cos(T)) / 2,
    side = sin(T) >= 0 ? 1 : -1,
    step = sin(T) ** 2;
  const squat = id === "sent",
    lunge = id === "zanc",
    push = id === "flex",
    plank = id === "plan",
    prone = push || plank,
    bridge = id === "puente",
    bike = id === "bici",
    run = id === "card",
    row = id === "remo",
    hinge = row || id === "remoi";
  let hip = [0, 0.995, 0],
    bend = 0,
    twist = 0;
  if (squat) {
    hip = [0, 0.995 - 0.465 * rep, -0.245 * rep];
    bend = 0.65 * rep;
  }
  if (lunge) hip = [0, 0.995 - 0.455 * step, 0.025 * step];
  if (hinge) {
    hip = [0, 0.868, -0.155];
    bend = row ? 1.26 : 1.03;
  }
  if (run) {
    hip = [0, 0.973 + 0.018 * step, 0];
    twist = 0.17 * sin(T);
  }
  if (prone) {
    const angle = plank ? 0.205 : 0.39 - 0.262 * rep;
    hip = [0, 0.095 + 0.92 * sin(angle), -0.91 + 0.92 * cos(angle)];
    bend = PI / 2 - angle;
  }
  if (bridge) {
    hip = [0, 0.141 + 0.326 * rep, -0.07 - 0.104 * rep];
    bend = -PI / 2 - Math.asin((hip[1] - 0.14) / 0.56);
  }
  if (bike) {
    hip = [0, 0.14, -0.06];
    bend = -1.295;
    twist = 0.4 * sin(T);
  }
  const up = [0, cos(bend), sin(bend)],
    front = [0, -sin(bend), cos(bend)];
  const at = (x, y, z) =>
    add(
      hip,
      add(
        mul(up, y),
        add(
          [x * cos(twist) + z * sin(twist), 0, 0],
          mul(front, z * cos(twist) - x * sin(twist)),
        ),
      ),
    );
  const skin = 0xd99269,
    navy = 0x192137,
    shorts = 0x39518a,
    shirt = 0xacdf44,
    white = 0xf3f5ee,
    black = 0x101525;
  const ball = (pos, r, c, depth = r, height = r, angle = 0) =>
    draw(pos, pos, [r, height, depth], c, angle);
  const bone = (p, q, r, c, type = "oval", flat = 1) =>
    draw(p, q, [r, 0, r * flat], c, type);
  function weight(p, axis = [1, 0, 0]) {
    const end = (n) => add(p, mul(axis, n));
    bone(end(-0.15), end(0.15), 0.019, 0xabbacd, "bar");
    for (const s of [-1, 1]) {
      bone(end(s * 0.085), end(s * 0.162), 0.082, navy, "plate");
      bone(end(s * 0.162), end(s * 0.168), 0.043, 0xb2ed4a, "plate");
      bone(end(s * 0.168), end(s * 0.171), 0.022, black, "plate");
    }
  }
  if (row) {
    bone(
      [-0.17, 0.44, -0.61],
      [-0.17, 0.44, 0.85],
      0.15,
      navy,
      "pad",
      0.052 / 0.15,
    );
    for (const z of [-0.46, 0.68]) {
      bone([-0.17, 0.02, z], [-0.17, 0.41, z], 0.033, navy, "bar");
      bone([-0.4, 0.03, z], [0.06, 0.03, z], 0.03, navy, "bar");
    }
  }
  ball(hip, 0.18, shorts, 0.126, 0.14, bend);
  bone(at(0, -0.008, 0), at(0, 0.62, 0), 0.227, shirt, "torso", 0.61);
  bone(at(0, 0.52, 0), at(0, 0.718, 0.026), 0.074, skin, "bar");
  // Collar and small chest insignia
  bone(at(0, 0.596, 0), at(0, 0.618, 0), 0.1, navy, "bar", 0.83);
  for (let i = 0; i < 3; i++)
    bone(
      at(0.072 + 0.019 * i, 0.432, 0.126),
      at(0.086 + 0.019 * i, 0.456 + 0.007 * i, 0.126),
      0.006,
      navy,
      "bar",
    );
  const face = at(0, 0.76, 0.045),
    hair = at(0, 0.828, 0.032);
  ball(face, 0.095, skin, 0.112, 0.128, bend);
  ball(at(0, 0.704, 0.076), 0.073, skin, 0.085, 0.075, bend);
  ball(hair, 0.106, navy, 0.122, 0.08, bend);
  ball(at(0, 0.785, -0.018), 0.098, navy, 0.064, 0.103, bend);
  ball(at(0, 0.865, 0.074), 0.086, navy, 0.082, 0.056, bend);
  ball(at(0, 0.747, 0.154), 0.016, skin, 0.018, 0.026, bend);
  for (const s of [-1, 1]) {
    ball(at(0.094 * s, 0.749, 0.031), 0.016, skin, 0.022, 0.029, bend);
    ball(at(0.041 * s, 0.772, 0.145), 0.015, navy, 0.005, 0.005, bend);
    ball(at(0.04 * s, 0.759, 0.148), 0.005, black);
  }
  if (squat) weight(at(0, 0.431, 0.251), up);
  if (bridge) weight(add(hip, [0, 0.158, 0]));
  for (const s of [-1, 1]) {
    let h = add(hip, [s * 0.106, 0, 0]),
      ankle = [s * 0.129, 0.089, 0],
      pole = [0, 0, 1],
      knee,
      shoe = 0;
    if (squat) {
      ankle = [s * 0.231, 0.089, 0];
      pole = [s * 0.208, 0, 1];
    }
    if (lunge) {
      const forward = s === side;
      ankle = [
        s * 0.137,
        0.089 + (forward ? 0 : 0.143 * step),
        (forward ? 0.445 : -0.565) * step,
      ];
      shoe = forward ? 0 : 1.1 * step;
    }
    if (prone) {
      ankle = [s * 0.106, 0.095, -0.91];
      shoe = 1.4;
      pole = [0, -1, 0];
    }
    if (bridge) {
      ankle = [s * 0.13, 0.089, 0.48];
      pole = [0, 1, 0];
      shoe = 0;
    }
    if (row && s < 0) {
      h[0] = -0.17;
      knee = [-0.17, 0.55, 0.177];
      ankle = [-0.17, 0.55, -0.283];
      shoe = 1.57;
    }
    if (bike) {
      const b = (1 + s * sin(T)) / 2,
        ang = 0.08 + 1.84 * b;
      knee = add(h, [0, 0.46 * sin(ang), 0.46 * cos(ang)]);
      ankle = add(knee, [0, -0.46 * sin(0.25 * b), 0.46 * cos(0.25 * b)]);
      shoe = -1.25;
    }
    if (run) {
      const lift = max(0, s * sin(T));
      ankle = [s * 0.129, 0.089 + 0.425 * lift, 0.32 * lift];
    }
    knee = knee || joint(h, ankle, pole, 0.46, 0.46);
    bone(h, knee, 0.104, skin, "thigh");
    bone(mix(h, knee, -0.05), mix(h, knee, 0.61), 0.118, shorts, "shorts");
    bone(mix(h, knee, 0.551), mix(h, knee, 0.58), 0.108, 0x829ce1, "bar");
    ball(knee, 0.066, skin);
    bone(knee, ankle, 0.075, skin, "calf");
    bone(mix(knee, ankle, 0.72), ankle, 0.049, white, "bar");
    const foot = (y, z) =>
      add(ankle, [
        0,
        y * cos(shoe) - z * sin(shoe),
        z * cos(shoe) + y * sin(shoe),
      ]);
    ball(foot(-0.024, 0.052), 0.066, white, 0.139, 0.06, shoe);
    ball(foot(-0.067, 0.054), 0.07, navy, 0.15, 0.022, shoe);
    ball(foot(-0.005, -0.023), 0.067, shorts, 0.068, 0.049, shoe);
    for (let j = 0; j < 3; j++)
      bone(
        foot(0.033 - 0.006 * j, 0.052 + j * 0.02).map((n, i) =>
          i ? n : n - 0.04,
        ),
        add(foot(0.033 - 0.006 * j, 0.052 + j * 0.02), [0.04, 0, 0]),
        0.006,
        navy,
        "bar",
      );
    const shoulder = at(s * 0.215, 0.521, 0);
    let wrist = add(shoulder, [s * 0.081, -0.637, 0.055]),
      elbow,
      dir = [s * 0.14, -0.3, -1],
      axis = [1, 0, 0];
    if (squat) {
      wrist = at(s * 0.087, 0.472, 0.255);
      dir = [s * 0.15, -1, 0];
    }
    if (lunge) axis = [0, 0, 1];
    if (prone) {
      wrist = [s * (plank ? 0.215 : 0.326), 0.055, plank ? 0.846 : 0.531];
      if (plank) elbow = [s * 0.215, 0.06, 0.526];
      dir = [s * 0.6, 0, -1];
    }
    if (bridge) {
      wrist = add(hip, [s * 0.14, 0.157, 0]);
      dir = [s * 0.4, -1, 0];
    }
    if (bike) {
      wrist = at(s * 0.112, 0.746, 0.005);
      dir = [s, 1, 0.1];
    }
    if (id === "press") {
      wrist = add(shoulder, [
        s * (0.274 - 0.242 * rep),
        0.312 + 0.325 * rep,
        0.056,
      ]);
      dir = [s, 0, -0.18];
    }
    if (id === "tri") {
      elbow = add(shoulder, [s * -0.05, 0.317, -0.035]);
      const ang = 2.25 - 2.18 * rep;
      wrist = add(elbow, [-s * 0.094, 0.305 * cos(ang), -0.305 * sin(ang)]);
      if (s === 1) weight([0, wrist[1], wrist[2]], [0, cos(ang), -sin(ang)]);
    }
    if (id === "curl") {
      elbow = add(shoulder, [s * 0.044, -0.317, 0.02]);
      wrist = add(elbow, [
        0,
        -0.32 * cos(0.1 + 2.46 * rep),
        0.32 * sin(0.1 + 2.46 * rep),
      ]);
    }
    if (hinge) {
      wrist =
        row && s < 0
          ? [-0.17, 0.537, 0.66]
          : add(shoulder, [
              s * 0.052,
              -0.634 + 0.395 * rep,
              -0.02 - 0.31 * rep,
            ]);
      axis = [0, 0, 1];
    }
    if (run) {
      const a = 0.73 * s * sin(T);
      elbow = add(shoulder, [s * 0.048, -0.315 * cos(a), -0.315 * sin(a)]);
      wrist = add(elbow, [0, -0.32 * sin(a), 0.32 * cos(a)]);
    }
    elbow = elbow || joint(shoulder, wrist, dir, 0.326, 0.321);
    ball(shoulder, 0.093, skin);
    bone(shoulder, elbow, 0.077, skin, "thigh");
    bone(shoulder, mix(shoulder, elbow, 0.37), 0.098, shirt, "shorts");
    ball(elbow, 0.052, skin);
    bone(elbow, wrist, 0.061, skin, "calf");
    bone(mix(elbow, wrist, 0.789), mix(elbow, wrist, 0.92), 0.044, navy, "bar");
    ball(wrist, 0.054, skin, 0.056, 0.062);
    if (lunge || id === "curl" || id === "press" || (hinge && !(row && s < 0)))
      weight(wrist, axis);
  }
}
