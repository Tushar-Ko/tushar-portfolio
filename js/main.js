(function () {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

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

  /* Lists: markup comes from render.js, content from data.js */
  for (const id in RENDER) $(id).innerHTML = RENDER[id]();

  /* Wins: tap to flip */
  document.querySelectorAll(".flip").forEach((f) => f.addEventListener("click", () => f.classList.toggle("on")));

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
