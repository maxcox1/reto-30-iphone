const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = readFileSync(path.join(__dirname, "../motion.js"), "utf8");
const athlete = vm.runInNewContext(source + ";athlete");
for (const id of "sent zanc flex plan puente bici remo remoi press curl tri card".split(
  " ",
)) {
  test(id + " · proporciones durante un ciclo", () => {
    assert.ok(existsSync(path.join(__dirname, "../poses", id + ".webp")));
    const initial = [];
    for (let i = 0; i < 60; i++) {
      let count = 0;
      athlete(id, i / 60, (a, b, r, color, type) => {
        assert.ok([...a, ...b, ...r].every(Number.isFinite));
        if (type !== "thigh" && type !== "calf") return;
        const length = Math.hypot(...a.map((x, j) => x - b[j]));
        if (i === 0) initial.push(length);
        assert.ok(Math.abs(length - initial[count++]) < 0.001);
      });
      assert.equal(count, 8);
    }
  });
}
