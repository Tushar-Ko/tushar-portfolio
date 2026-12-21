(function () {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Toast */
  let tt;
  const toast = (m) => { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1800); };

  /* Dark mode: follows the device until the visitor picks, then remembers */
  const saved = (() => { try { return localStorage.getItem("mode"); } catch (e) { return null; } })();
  root.dataset.mode = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const icon = () => { $("mode").textContent = root.dataset.mode === "dark" ? "☀️" : "🌙"; };
  $("mode").addEventListener("click", () => {
    root.dataset.mode = root.dataset.mode === "dark" ? "light" : "dark";
    try { localStorage.setItem("mode", root.dataset.mode); } catch (e) {}
    icon();
  });
  icon();

  /* Wins */
  $("wins").innerHTML = WINS.map((w) => `<button class="flip" type="button" aria-label="${esc(w.label)}, ${esc(w.to)}. Tap for the story"><div class="inner">
    <div class="face front"><span class="em">${w.em}</span><span class="hint">tap ↻</span>${w.from ? `<span class="from">${esc(w.from)} →</span>` : ""}<span class="big">${esc(w.to)}</span><p>${esc(w.label)}</p></div>
    <div class="face back"><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p><span class="tag">${esc(w.tag)}</span></div></div></button>`).join("");
  document.querySelectorAll(".flip").forEach((f) => f.addEventListener("click", () => f.classList.toggle("on")));

  /* Career timeline */
  const first = Math.min(...CAREER.map((c) => c.start));
  const last = new Date().getFullYear() + 1;
  const pct = (y) => ((y - first) / (last - first)) * 100;
  const years = [];
  for (let y = first; y < last; y += 2) years.push(y);
  $("tl").innerHTML = CAREER.map((c) => {
    const end = c.end || last;
    return `<div class="row"><div class="who"><b>${esc(c.company)}</b><span>${esc(c.role)}</span><em>${c.start} – ${c.end || "now"}</em></div>
      <div class="lane" aria-hidden="true"><div class="bar${c.end ? "" : " cur"}" style="left:${pct(c.start)}%;width:${pct(end) - pct(c.start)}%"></div></div></div>`;
  }).join("") + `<div class="yrs" aria-hidden="true">${years.map((y) => `<span>${y}</span>`).join("")}<span>Now</span></div>`;

  /* Lab */
  const art = (p) => p.art === "passport"
    ? `<div class="pass"><i></i><i></i><i></i><i></i></div>${p.stamp ? `<div class="stamp">${p.stamp}</div>` : ""}`
    : `<span class="emoji">${p.emoji || "🧪"}</span>`;
  $("labgrid").innerHTML = LAB.map((p) => `<a class="proj" href="${esc(p.url)}" target="_blank" rel="noopener">
      <div class="txt"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>
        <div class="chips">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <span class="open">${esc(p.linkText || "Check it")} <span>→</span></span></div>
      <div class="art" aria-hidden="true">${art(p)}</div></a>`).join("")
    + (SHOW_NEXT_EXPERIMENT ? `<div class="soon"><span class="em">🧪</span><b>Next experiment</b><span>Cooking something up. Check back soon.</span></div>` : "");

  /* Passport stamps */
  const tilt = [-4, 3, -2, 5, -3, 4, -5, 2];
  $("stamps").innerHTML = PLACES.map((p, i) => `<div class="pc" tabindex="0" style="--rt:${tilt[i % tilt.length]}deg;--tl:${esc(p.light)};--td:${esc(p.dark)}">
      <div class="pm">BEEN<br>THERE</div><div class="pic"><span>${p.emoji}</span></div><b>${esc(p.country)}</b><p>${esc(p.line)}</p></div>`).join("")
    + `<div class="pc next" style="--rt:2deg"><div class="pic"><span>🧳</span></div><b>Next stop?</b><p>Suggestions welcome.</p></div>`;

  /* Off the clock stickers: tap shows the caption */
  document.querySelectorAll(".stk").forEach((b) => b.addEventListener("click", () => {
    const was = b.classList.contains("on");
    document.querySelectorAll(".stk").forEach((x) => x.classList.remove("on"));
    if (!was) b.classList.add("on");
    $("cap").textContent = was ? "" : b.dataset.tip;
  }));

  /* Footer year */
  $("year").textContent = new Date().getFullYear();

  /* Easter egg: click the logo five times */
  let n = 0;
  document.querySelector(".logo").addEventListener("click", () => { if (++n === 5) { toast("🔴⚪ Mia san mia!"); n = 0; } });
})();
