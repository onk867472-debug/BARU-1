/* Logika katrol murni (tanpa DOM) agar mudah diuji. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Curve = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  const sd = (a) => {
    const m = mean(a);
    return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length || 1));
  };
  const median = (a) => {
    const s = [...a].sort((x, y) => x - y), n = s.length;
    return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
  };

  const METHODS = {
    linear: { label: "Rentang linear", desc: "Nilai terendah dan tertinggi dipetakan ke target baru.",
      params: [["tMin", "Terendah baru", 60], ["tMax", "Tertinggi baru", 95]],
      fn: (x, p, d) => d.max === d.min ? p.tMax : p.tMin + ((x - d.min) * (p.tMax - p.tMin)) / (d.max - d.min) },
    add: { label: "Tambah poin", desc: "Semua nilai ditambah poin yang sama.",
      params: [["n", "Tambah poin", 10]], fn: (x, p) => x + p.n },
    multiply: { label: "Kali faktor", desc: "Semua nilai dikalikan faktor yang sama.",
      params: [["f", "Faktor", 1.1]], fn: (x, p) => x * p.f },
    sqrt: { label: "Akar kuadrat", desc: "Rumus 10 × √nilai; menaikkan nilai rendah lebih banyak.",
      params: [], fn: (x) => 10 * Math.sqrt(Math.max(0, x)) },
    kkm: { label: "Katrol ke KKM", desc: "Hanya nilai di bawah KKM yang dinaikkan; nilai lain tetap.",
      params: [["kkm", "KKM", 75], ["tMin", "Terendah baru", 65]],
      fn: (x, p, d) => x >= p.kkm ? x : d.min >= p.kkm ? x : p.tMin + ((x - d.min) * (p.kkm - p.tMin)) / (p.kkm - d.min) },
    zscore: { label: "Rata-rata & sebaran", desc: "Menyesuaikan ke rata-rata dan simpangan baku target.",
      params: [["mean", "Rata-rata target", 78], ["sd", "Simpangan baku target", 8]],
      fn: (x, p, d) => d.sd === 0 ? p.mean : p.mean + ((x - d.mean) / d.sd) * p.sd },
  };

  function predikat(n) { return n >= 90 ? "A" : n >= 80 ? "B" : n >= 70 ? "C" : "D"; }

  function parse(text) {
    const rows = [], errors = [];
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const m = line.match(/^(.*?)[\t;,|]\s*(-?\d+(?:[.,]\d+)?)\s*$/) || line.match(/^(.*\S)\s+(-?\d+(?:[.,]\d+)?)\s*$/);
      if (!m) { if (i > 0 || /\d/.test(line)) errors.push(i + 1); return; }
      const v = parseFloat(m[2].replace(",", "."));
      if (v < 0 || v > 100) errors.push(i + 1); else rows.push({ nama: m[1].trim(), awal: v });
    });
    return { rows, errors };
  }

  function stats(a) {
    if (!a.length) return { n: 0, min: 0, max: 0, mean: 0, median: 0, sd: 0 };
    return { n: a.length, min: Math.min(...a), max: Math.max(...a), mean: mean(a), median: median(a), sd: sd(a) };
  }

  function apply(rows, key, params, opt = {}) {
    const dec = opt.decimals ?? 0, kkm = opt.kkm ?? 75, m = METHODS[key];
    const d = stats(rows.map((r) => r.awal));
    const f = 10 ** dec;
    return rows.map((r) => {
      const baru = Math.round(clamp(m.fn(r.awal, params, d)) * f) / f;
      return { ...r, baru, selisih: Math.round((baru - r.awal) * f) / f, pred: predikat(baru), lulus: baru >= kkm };
    });
  }

  function histogram(a, bins = [0, 50, 60, 70, 80, 90, 101]) {
    return bins.slice(0, -1).map((lo, i) => ({
      label: bins[i + 1] === 101 ? lo + "–100" : lo + "–" + (bins[i + 1] - 1),
      count: a.filter((v) => v >= lo && v < bins[i + 1]).length,
    }));
  }

  return { METHODS, predikat, parse, stats, apply, histogram, clamp };
});
