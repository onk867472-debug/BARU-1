(function () {
  const $ = (id) => document.getElementById(id);
  const KEY = "katrol-nilai-v1";
  const el = { data: $("data"), method: $("method"), params: $("params"), desc: $("desc"), kkm: $("kkm"), dec: $("dec"), err: $("err") };
  const SAMPLE = "Andi;45\nBudi;62\nCitra;55\nDewi;78\nEko;90\nFajar;68\nGita;72\nHadi;50\nIndah;85\nJoko;60";
  let result = [];

  Object.entries(Curve.METHODS).forEach(([k, m]) => el.method.add(new Option(m.label, k)));

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch (e) {} };
  const state = () => ({ data: el.data.value, method: el.method.value, kkm: el.kkm.value, dec: el.dec.value, params: readParams(), theme: document.documentElement.dataset.theme || "", ident: ident() });
  const IDS = ["sekolah", "mapel", "kelas", "guru"];
  const ident = () => Object.fromEntries(IDS.map((k) => [k, $(k).value]));
  function printHead() {
    const i = ident(), m = Curve.METHODS[el.method.value].label;
    $("printhead").innerHTML = `<h3>${esc(i.sekolah || "Daftar nilai")}</h3><p>${esc([i.mapel, i.kelas && "Kelas " + i.kelas].filter(Boolean).join(" · "))}</p><p>Metode: ${esc(m)} · KKM ${esc(el.kkm.value)}${i.guru ? " · Guru: " + esc(i.guru) : ""}</p>`;
  }
  function readParams() {
    const p = {};
    el.params.querySelectorAll("input").forEach((i) => (p[i.name] = parseFloat(i.value) || 0));
    return p;
  }
  function drawParams(vals = {}) {
    const m = Curve.METHODS[el.method.value];
    el.desc.textContent = m.desc;
    el.params.innerHTML = "";
    m.params.forEach(([k, label, def]) => {
      const l = document.createElement("label");
      l.textContent = label;
      const i = Object.assign(document.createElement("input"), { type: "number", name: k, step: "any", value: vals[k] ?? def });
      l.append(i);
      el.params.append(l);
    });
  }

  const fmt = (n, d) => Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });

  function render() {
    printHead();
    const { rows, errors } = Curve.parse(el.data.value);
    el.err.textContent = errors.length ? "Baris " + errors.join(", ") + " tidak terbaca atau di luar 0–100." : "";
    const d = +el.dec.value, kkm = parseFloat(el.kkm.value) || 0;
    result = rows.length ? Curve.apply(rows, el.method.value, readParams(), { decimals: d, kkm }) : [];
    const tb = $("rows");
    if (!result.length) {
      tb.innerHTML = '<tr><td colspan="6" class="empty">Belum ada data. Tempel nilai di kiri atau klik “Isi contoh”.</td></tr>';
      $("stats").innerHTML = ""; $("hist").innerHTML = ""; return;
    }
    tb.innerHTML = result.map((r) => {
      const c = r.selisih > 0 ? "up" : r.selisih < 0 ? "down" : "";
      return `<tr><td>${esc(r.nama)}</td><td class="n">${fmt(r.awal, d)}</td><td class="n"><b>${fmt(r.baru, d)}</b></td><td class="n ${c}">${r.selisih > 0 ? "+" : ""}${fmt(r.selisih, d)}</td><td>${r.pred}</td><td class="${r.lulus ? "pass" : "fail"}">${r.lulus ? "Tuntas" : "Belum tuntas"}</td></tr>`;
    }).join("");
    const a = Curve.stats(result.map((r) => r.awal)), b = Curve.stats(result.map((r) => r.baru));
    const lulusA = result.filter((r) => r.awal >= kkm).length, lulusB = result.filter((r) => r.lulus).length;
    const st = (t, x, y) => `<div class="stat"><b>${t}</b><span>${fmt(y, 1)}</span><small>dari ${fmt(x, 1)}</small></div>`;
    $("stats").innerHTML = st("Rata-rata", a.mean, b.mean) + st("Median", a.median, b.median) + st("Terendah", a.min, b.min) + st("Tertinggi", a.max, b.max) +
      `<div class="stat"><b>Tuntas</b><span>${lulusB}/${result.length}</span><small>dari ${lulusA}</small></div>`;
    const ha = Curve.histogram(result.map((r) => r.awal)), hb = Curve.histogram(result.map((r) => r.baru));
    const mx = Math.max(1, ...ha.map((x) => x.count), ...hb.map((x) => x.count));
    $("hist").innerHTML = ha.map((x, i) => `<div class="hb"><span>${x.label}</span><div>
      <div class="bar a" style="width:${(x.count / mx) * 85}%" title="Awal: ${x.count}"><i>${x.count}</i></div>
      <div class="bar b" style="width:${(hb[i].count / mx) * 85}%" title="Baru: ${hb[i].count}"><i>${hb[i].count}</i></div></div></div>`).join("") +
      '<p class="hint">Abu-abu: nilai awal. Kuning: nilai baru.</p>';
    save();
  }
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const csvText = () => "Nama;Awal;Baru;Selisih;Predikat;Status\n" + result.map((r) => [r.nama.replace(/;/g, ","), r.awal, r.baru, r.selisih, r.pred, r.lulus ? "Tuntas" : "Belum tuntas"].join(";")).join("\n");

  el.method.onchange = () => { drawParams(); render(); };
  el.params.oninput = el.data.oninput = el.kkm.oninput = el.dec.onchange = render;
  $("sample").onclick = () => { el.data.value = SAMPLE; render(); };
  $("clear").onclick = () => { el.data.value = ""; render(); };
  $("file").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { el.data.value = String(rd.result).replace(/^\uFEFF/, ""); render(); };
    rd.readAsText(f); e.target.value = "";
  };
  $("csv").onclick = () => {
    if (!result.length) return;
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\uFEFF" + csvText()], { type: "text/csv" })), download: "nilai-katrol.csv" });
    a.click(); URL.revokeObjectURL(a.href);
  };
  $("copy").onclick = async (e) => {
    if (!result.length) return;
    try { await navigator.clipboard.writeText(csvText().replace(/;/g, "\t")); e.target.textContent = "Tersalin"; setTimeout(() => (e.target.textContent = "Salin tabel"), 1500); } catch (x) {}
  };
  IDS.forEach((k) => ($(k).oninput = render));
  $("saveproj").onclick = () => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify(state(), null, 2)], { type: "application/json" })), download: "proyek-katrol.json" });
    a.click(); URL.revokeObjectURL(a.href);
  };
  $("loadproj").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { restore(JSON.parse(rd.result)); render(); } catch (x) { el.err.textContent = "File proyek tidak valid."; } };
    rd.readAsText(f); e.target.value = "";
  };
  $("print").onclick = () => window.print();
  $("theme").onclick = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "dark" ? "" : "dark"; save();
  };

  function restore(s) {
    el.data.value = s.data || ""; el.method.value = s.method in Curve.METHODS ? s.method : "linear";
    el.kkm.value = s.kkm || 75; el.dec.value = s.dec || "0";
    IDS.forEach((k) => ($(k).value = (s.ident && s.ident[k]) || ""));
    if (s.theme) document.documentElement.dataset.theme = s.theme;
    drawParams(s.params);
  }
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (s) restore(s); else drawParams();
  render();
})();
