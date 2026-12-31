// Fitur tambahan. Dimuat setelah script.js (memakai en, T, calm).
(() => {
const all = s => [...document.querySelectorAll(s)];
const make = (tag, props) => Object.assign(document.createElement(tag), props);

// BOTTOM NAVIGATION + BOTTOM SHEET
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const dock = make("nav", { id: "dock" });
dock.innerHTML = [
  ["#home", "Home", "M3 11l9-8 9 8M5 10v10h14V10"],
  ["#projects", en ? "Projects" : "Proyek", "M3 7h18v12H3zM8 7V4h8v3"],
  ["#education", en ? "Awards" : "Sertifikat", "M12 3a6 6 0 100 12 6 6 0 000-12zM9 14l-2 7 5-3 5 3-2-7"],
  ["#contact", en ? "Contact" : "Kontak", "M3 5h18v14H3zM3 6l9 7 9-7"]
].map(([h, l, d]) => `<a href="${h}">${icon(d)}${l}</a>`).join("") +
  `<button type="button" aria-haspopup="dialog">${icon("M4 6h16M4 12h16M4 18h16")}${en ? "More" : "Lainnya"}</button>`;
const sheet = make("dialog", { id: "sheet" });
sheet.innerHTML = `<h3>${en ? "All sections" : "Semua bagian"}</h3><div class="links btns">${all("#nav a").map(a => `<a href="${a.hash}">${a.textContent}</a>`).join("")}</div>`;
document.body.append(dock, sheet);
dock.querySelector("button").onclick = () => sheet.showModal();
sheet.addEventListener("click", e => e.target.closest("a") && sheet.close());

// geser ke bawah untuk menutup sheet
[sheet, document.querySelector("#modal")].forEach(d => {
  let y0 = null, dy = 0;
  d.addEventListener("touchstart", e => { y0 = d.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  d.addEventListener("touchmove", e => {
    if (y0 === null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    d.style.translate = `0 ${dy}px`;
  }, { passive: true });
  d.addEventListener("touchend", () => { if (dy > 90) d.close(); d.style.translate = ""; dy = 0; });
});

// PULL TO REFRESH
const ptr = make("div", { id: "ptr", innerHTML: "<span>↻</span>" });
ptr.setAttribute("aria-hidden", "true");
document.body.append(ptr);
let start = null, pull = 0;
addEventListener("touchstart", e => {
  start = scrollY <= 0 && !document.querySelector("dialog[open], #gate") ? e.touches[0].clientY : null;
  pull = 0;
}, { passive: true });
addEventListener("touchmove", e => {
  if (start === null) return;
  pull = Math.max(0, Math.min(110, (e.touches[0].clientY - start) * .5));
  ptr.style.setProperty("--p", pull + "px");
  ptr.firstChild.style.display = "block";
  ptr.firstChild.style.rotate = pull * 3 + "deg";
}, { passive: true });
const release = () => {
  if (pull > 75) {
    ptr.classList.add("spin");
    try { sessionStorage.setItem("skipGate", "1"); } catch {}
    setTimeout(() => location.reload(), 600);
  } else ptr.style.removeProperty("--p");
  start = null; pull = 0;
};
addEventListener("touchend", release);
addEventListener("touchcancel", release);

// MAGNETIC BUTTON (mouse)
if (!calm) all(".btn.gold, button.gold").forEach(b => {
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const r = b.getBoundingClientRect();
    const [tx, ty] = (b.style.translate || "0 0").split(" ").map(parseFloat);
    const x = e.clientX - (r.left - tx + r.width / 2), y = e.clientY - (r.top - (ty || 0) + r.height / 2);
    const near = Math.abs(x) < r.width / 2 + 50 && Math.abs(y) < r.height / 2 + 50;
    b.style.translate = near ? `${x * .3}px ${y * .4}px` : "";
  });
});

// SPOTLIGHT CARD (kartu skill dibuat ulang saat difilter, jadi pakai delegasi)
const CARDS = "#chips article, .project, .line>li, #education ul, .term, .certs figure";
const light = e => {
  const c = e.target.closest(CARDS);
  if (!c) return;
  c.classList.add("spot");
  const r = c.getBoundingClientRect();
  c.style.setProperty("--x", e.clientX - r.left + "px");
  c.style.setProperty("--y", e.clientY - r.top + "px");
};
document.addEventListener("pointermove", light);
document.addEventListener("pointerdown", light);

// MARQUEE baris kedua
const first = document.querySelector(".marquee"), second = first.cloneNode(true);
second.classList.add("alt");
second.firstElementChild.id = "marquee2";
first.after(second);

// STICKY STACKING CARDS (proyek)
const projects = all("#cards .project");
const stack = () => projects.forEach((card, i) => {
  // kartu yang tinggi naik sedikit supaya tombolnya tidak tertutup menu bawah
  card.style.top = Math.min(72 + i * 12, innerHeight - card.offsetHeight - 92) + "px";
  const next = projects[i + 1];
  const gap = next ? next.getBoundingClientRect().top - card.getBoundingClientRect().top : 1e4;
  card.style.scale = calm ? "" : 1 - Math.max(0, Math.min(1, 1 - gap / card.offsetHeight)) * .06;
});
addEventListener("scroll", stack, { passive: true });
addEventListener("resize", stack);
addEventListener("load", stack);
stack();

// DOKUMENTASI model marquee. Tambah foto: taruh .webp di assets/images, lalu tulis namanya di sini.
const FOLDERS = [
  ["Fotografi", "Photography", ["foto-masjid", "foto-kedai-kopi", "foto-patung", "foto-jam-stasiun", "foto-jendela-kereta", "foto-diorama", "foto-relief", "foto-stasiun-bojong", "foto-rumah-sinyal", "foto-bioskop-1", "foto-peron-malam", "foto-tiket-novel", "foto-peron-senja", "foto-lrt", "foto-krl-stasiun", "foto-krl-peron", "foto-bioskop-2"]],
  ["Desain", "Design", ["desain-infografis-ptn", "desain-infografis-hiv", "desain-poster-hidup-sehat", "desain-poster-haikyu", "desain-porsche-cayman"]],
  ["Jaringan & Server", "Networking & Servers", ["net-lab-server", "net-mikrotik", "net-ssh", "net-firewall", "teknis"]],
  ["Anotasi LiDAR", "LiDAR Annotation", ["lidar-1", "lidar-2", "lidar-3"]],
  ["Kegiatan", "Activities", ["cawang", "carrier"]]
];
const files = document.querySelector("#files");
files.innerHTML = FOLDERS.map(([id, eng, list], row) => {
  const name = en ? eng : id;
  // baris pendek diulang supaya layar lebar tetap terisi, lalu digandakan agar putarannya mulus
  const half = Array.from({ length: Math.ceil(8 / list.length) }, () => list).flat();
  const cards = [...half, ...half].map((f, n) => {
    const copy = n >= list.length;
    return `<figure${copy ? ' class="copy" aria-hidden="true"' : ""}><img class="zoom" tabindex="${copy ? -1 : 0}" src="assets/images/${f}.webp" alt="${name} ${n % list.length + 1}"></figure>`;
  }).join("");
  return `<h3>${name}</h3><div class="reel${list[0].startsWith("desain-") ? " design" : ""}"><div style="animation-duration:${half.length * 4}s${row % 2 ? ";animation-direction:reverse" : ""}">${cards}</div></div>`;
}).join("");
files.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches(".zoom")) e.target.click(); });

// SCROLL REVEAL
const io = new IntersectionObserver(list => list.forEach(x => {
  if (!x.isIntersecting) return;
  x.target.classList.add("in");
  io.unobserve(x.target);
}), { rootMargin: "0px 0px -8% 0px" });
all("section h2, section h3, section p:not(.type), #find, #tabs, #chips, .term, .split figure, .line>li, #education ul, .cert-bar, #files").forEach(el => {
  if (el.closest(".term p, .line>li") && !el.matches(".line>li")) return;
  const i = [...el.parentElement.children].indexOf(el);
  el.style.setProperty("--d", Math.min(i, 4) * .08 + "s");
  el.classList.add("rv");
  io.observe(el);
});
})();
