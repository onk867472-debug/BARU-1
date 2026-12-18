const assert = require("assert");
const C = require("../js/curve.js");
const rows = [{ nama: "A", awal: 40 }, { nama: "B", awal: 60 }, { nama: "C", awal: 80 }];

let r = C.apply(rows, "linear", { tMin: 60, tMax: 100 });
assert.deepStrictEqual(r.map((x) => x.baru), [60, 80, 100]);

r = C.apply(rows, "add", { n: 25 });
assert.strictEqual(r[2].baru, 100); // dibatasi 100

r = C.apply(rows, "kkm", { kkm: 70, tMin: 65 }, { kkm: 70 });
assert.strictEqual(r[0].baru, 65);
assert.strictEqual(r[2].baru, 80); // di atas KKM tidak berubah

r = C.apply(rows, "zscore", { mean: 70, sd: 10 });
assert.ok(Math.abs(C.stats(r.map((x) => x.baru)).mean - 70) < 1);

const p = C.parse("Budi;80\nSiti, 90,5\nRina 70\nAni;150");
assert.strictEqual(p.rows.length, 3);
assert.deepStrictEqual(p.errors, [4]);
assert.strictEqual(p.rows[1].awal, 90.5);
console.log("Semua tes lulus");

assert.deepStrictEqual([95, 85, 75, 50].map(C.predikat), ["A", "B", "C", "D"]);
assert.strictEqual(C.apply(rows, "add", { n: 20 })[2].pred, "A");
console.log("Tes predikat lulus");
