// ---------- Loader (never blocks, even if a CDN fails) ----------
(function () {
  const loader = document.getElementById("loader");
  const hide = () => loader.classList.add("done");
  window.addEventListener("load", () => setTimeout(hide, 700));
  setTimeout(hide, 4500);
})();

const hasGSAP = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
const hasTHREE = typeof THREE !== "undefined";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Custom cursor + particle trail (fine pointers only) ----------
if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
  document.body.classList.add("has-cursor");
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  let mx = 0, my = 0, rx = 0, ry = 0, lastP = 0;
  document.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + "px"; dot.style.top = my + "px";
    const now = performance.now();
    if (now - lastP > 45) {
      lastP = now;
      const p = document.createElement("div");
      const s = Math.random() * 6 + 3;
      const c = ["#ffaa00", "#ff2a6d", "#d300c5", "#05d9e8"][Math.floor(Math.random() * 4)];
      p.className = "particle";
      p.style.cssText = `left:${mx}px;top:${my}px;width:${s}px;height:${s}px;background:${c};box-shadow:0 0 ${s * 2}px ${c}`;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 800);
    }
  });
  (function follow() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    ring.style.left = rx + "px"; ring.style.top = ry + "px";
    requestAnimationFrame(follow);
  })();
  document.querySelectorAll("a, button, .gallery-item").forEach((el) => {
    el.addEventListener("mouseenter", () => { ring.style.width = ring.style.height = "54px"; ring.style.borderColor = "rgba(255,42,109,.8)"; dot.style.background = "#ff2a6d"; });
    el.addEventListener("mouseleave", () => { ring.style.width = ring.style.height = "36px"; ring.style.borderColor = "rgba(255,170,0,.6)"; dot.style.background = "#ffaa00"; });
  });
}

// ---------- Scroll progress ----------
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("scroll-progress").style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
}, { passive: true });

// ---------- BLACK HOLE (unchanged behaviour) ----------
const initBlackHole = () => {
  if (!hasTHREE) return;
  const container = document.getElementById("blackhole-container");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = window.innerWidth < 768 ? 4.0 : 2.5;
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.id = "blackhole-canvas";
  container.appendChild(renderer.domElement);

  const scrollGroup = new THREE.Group();
  scene.add(scrollGroup);
  const blackHoleGroup = new THREE.Group();
  scrollGroup.add(blackHoleGroup);

  // Event horizon
  blackHoleGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), new THREE.MeshBasicMaterial({ color: 0x000000 })));

  // Accretion disk
  const dc = document.createElement("canvas");
  dc.width = 512; dc.height = 512;
  const dctx = dc.getContext("2d");
  const g = dctx.createRadialGradient(256, 256, 100, 256, 256, 256);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.3, "rgba(255,200,50,1)");
  g.addColorStop(0.5, "rgba(255,100,0,0.8)");
  g.addColorStop(0.8, "rgba(100,0,0,0.4)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  dctx.fillStyle = g;
  dctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 100; i++) {
    dctx.beginPath();
    dctx.arc(256, 256, 120 + Math.random() * 120, 0, Math.PI * 2);
    dctx.strokeStyle = `rgba(255,${Math.floor(Math.random() * 150)},0,${Math.random() * 0.3})`;
    dctx.lineWidth = Math.random() * 5;
    dctx.stroke();
  }
  const accretionDisk = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 4.0, 64, 8),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc), side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  accretionDisk.rotation.x = Math.PI / 2;
  blackHoleGroup.add(accretionDisk);

  // Lensing halo
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 1.45, 64),
    new THREE.MeshBasicMaterial({ color: 0xffaa00, side: THREE.DoubleSide, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })
  );
  halo.lookAt(camera.position);
  blackHoleGroup.add(halo);

  // Particles
  const N = 3000, pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i += 3) {
    const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 20;
    pos[i] = Math.cos(a) * r; pos[i + 1] = (Math.random() - 0.5) * 1.5; pos[i + 2] = Math.sin(a) * r;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const particlesMesh = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.04, color: 0xffaa00, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending }));
  blackHoleGroup.add(particlesMesh);

  blackHoleGroup.rotation.x = 0.5;
  blackHoleGroup.rotation.z = 0.2;

  const edge = () => {
    const h = 2 * Math.tan(THREE.Math.degToRad(camera.fov) / 2) * camera.position.z;
    return (h * camera.aspect) / 2;
  };
  scrollGroup.position.x = -edge();

  if (hasGSAP) {
    const st = { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.5 };
    // Left edge -> right edge across the whole page
    gsap.fromTo(scrollGroup.position, { x: () => -edge() }, { x: () => edge(), ease: "none", scrollTrigger: { ...st, invalidateOnRefresh: true } });
    // Rolling rotation
    gsap.to(blackHoleGroup.rotation, { y: Math.PI * 4, z: -0.8, ease: "none", scrollTrigger: st });
    // Star parallax (opposite direction)
    gsap.to("#cosmic-canvas", { xPercent: -10, ease: "none", scrollTrigger: st });
  }

  (function animate() {
    requestAnimationFrame(animate);
    accretionDisk.rotation.z -= 0.005;
    particlesMesh.rotation.y -= 0.001;
    blackHoleGroup.rotation.x = 0.5 + Math.sin(Date.now() * 0.0005) * 0.05;
    halo.lookAt(camera.position);
    renderer.render(scene, camera);
  })();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = window.innerWidth < 768 ? 4.0 : 2.5;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (hasGSAP) ScrollTrigger.refresh();
  });
};
window.addEventListener("load", initBlackHole);

// ---------- Star field ----------
const cc = document.getElementById("cosmic-canvas");
const cx = cc.getContext("2d");
let cw, ch, stars = [];
const initStars = () => {
  cw = window.innerWidth; ch = window.innerHeight;
  cc.width = cw; cc.height = ch; stars = [];
  const n = Math.floor((cw * ch) / 4000);
  for (let i = 0; i < n; i++) stars.push({ x: Math.random() * cw, y: Math.random() * ch, s: Math.random() * 1.5, v: Math.random() * 0.2 + 0.05, o: Math.random() * 0.8 });
};
(function drawStars() {
  cx.clearRect(0, 0, cw, ch);
  for (const s of stars) {
    s.x += s.v;
    if (s.x > cw) { s.x = 0; s.y = Math.random() * ch; }
    cx.beginPath(); cx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
    cx.fillStyle = `rgba(255,255,255,${s.o})`; cx.fill();
  }
  requestAnimationFrame(drawStars);
})();
window.addEventListener("resize", initStars);
initStars();

// ---------- GSAP hero + smooth scroll plugin ----------
if (hasGSAP) {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  gsap.from(".gsap-hero", { duration: 1.2, y: 50, opacity: 0, stagger: 0.14, ease: "power3.out", delay: 0.9 });
}

// ---------- Scroll reveals (IntersectionObserver: content never stays hidden) ----------
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".rv:not(.in)").forEach((el) => revealObs.observe(el));

// ---------- Counters ----------
const countObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = parseFloat(el.dataset.target), dec = parseInt(el.dataset.dec || "0", 10);
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
    countObs.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll(".counter").forEach((c) => countObs.observe(c));

// ---------- Typewriter ----------
(function () {
  const el = document.getElementById("typed-text");
  const lines = [
    "Bridging theoretical physics and computational reality.",
    "Gaia DR3 · open clusters · isochrone fitting.",
    "Building Python pipelines for astronomical data.",
    "M.Sc. Physics @ IIT Roorkee.",
  ];
  if (reduceMotion) { el.textContent = lines[0]; return; }
  let li = 0, ci = 0, del = false;
  (function tick() {
    const cur = lines[li];
    el.textContent = cur.slice(0, ci);
    if (!del && ci === cur.length) { del = true; return setTimeout(tick, 2200); }
    if (del && ci === 0) { del = false; li = (li + 1) % lines.length; return setTimeout(tick, 400); }
    ci += del ? -1 : 1;
    setTimeout(tick, del ? 22 : 42);
  })();
})();

// ---------- Scroll spy ----------
const spySections = document.querySelectorAll("section[id]");
const spyLinks = document.querySelectorAll(".nav-link");
const spy = () => {
  let cur = "home";
  spySections.forEach((s) => { if (window.scrollY >= s.offsetTop - 220) cur = s.id; });
  spyLinks.forEach((l) => {
    const on = l.getAttribute("href") === "#" + cur;
    l.classList.toggle("text-white", on);
    l.classList.toggle("font-bold", on);
    const u = l.querySelector(".nav-ul");
    if (u) { u.classList.toggle("w-full", on); u.classList.toggle("w-0", !on); }
  });
};
window.addEventListener("scroll", spy, { passive: true });
spy();

// ---------- 3D tilt ----------
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const rx = ((e.clientY - r.top - r.height / 2) / r.height) * -15;
    const ry = ((e.clientX - r.left - r.width / 2) / r.width) * 15;
    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02,1.02,1.02)`;
  });
  card.addEventListener("mouseleave", () => { card.style.transform = "perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)"; });
});

// ---------- Mobile menu ----------
const menu = document.getElementById("mobile-menu");
document.getElementById("mobile-menu-btn").addEventListener("click", () => menu.classList.toggle("hidden"));
document.querySelectorAll(".mobile-link").forEach((l) => l.addEventListener("click", () => menu.classList.add("hidden")));
// ---------- Research gallery: find image extension + Observation Archive modal ----------
(function () {
  const exts = ["png", "jpg", "jpeg", "webp", "PNG", "JPG", "JPEG", "WEBP"];

  // Per-figure details shown in the modal. `fields` renders the reference's info grid
  // (e.g. { label: "Target", lines: ["UBC 07"] }); leave it empty to hide the grid.
  const FIGURE_DATA = {
    gmm_pic: {
      id: "FIG 01 · GMM",
      heading: "Figure 1 — Gaussian Mixture Model",
      fields: [],
      caption: "Gaussian Mixture Model fitted to the cluster's astrometric data to separate probable cluster members from the surrounding field-star population.",
    },
    imf_pic: {
      id: "FIG 02 · MASS FUNCTION",
      heading: "Figure 2 — Mass Function",
      fields: [],
      caption: "Mass function of the cluster, showing the distribution of stellar masses estimated from isochrone models.",
    },
    isochrone_pic: {
      id: "FIG 03 · ISOCHRONE",
      heading: "Figure 3 — Isochrone Fit",
      fields: [],
      caption: "Isochrone fit to the cluster colour–magnitude diagram, used to estimate fundamental parameters such as age, extinction and metallicity.",
    },
    kinematics_pic: {
      id: "FIG 04 · KINEMATICS",
      heading: "Figure 4 — Kinematics Plot",
      fields: [],
      caption: "Kinematic analysis of the cluster based on Gaia proper motions and parallaxes, used to identify and characterise its member stars.",
    },
  };

  const modal = document.getElementById("observationModal");
  const modalImage = document.getElementById("modalImage");
  const targetID = document.getElementById("targetID");
  const figureTitle = document.getElementById("modalFigureTitle");
  const archiveGrid = document.getElementById("archiveGrid");
  const archiveDescription = document.getElementById("archiveDescription");
  const closeBtn = document.getElementById("closeModal");
  let lastFocus = null;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const open = (item) => {
    const img = item.querySelector("img");
    const label = item.querySelector("figcaption span").textContent.trim();
    const data = FIGURE_DATA[item.dataset.base] || { id: label, heading: label, fields: [], caption: "" };
    modalImage.src = img.currentSrc || img.src;
    modalImage.alt = img.alt || label;
    targetID.textContent = data.id;
    figureTitle.textContent = data.heading;
    archiveDescription.textContent = data.caption;
    archiveGrid.innerHTML = data.fields
      .map((f) => `<div class="archive-item"><h4>${esc(f.label)}</h4><p>${f.lines.map(esc).join("<br>")}</p></div>`)
      .join("");
    lastFocus = document.activeElement;
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-window").scrollTop = 0;
    closeBtn.focus();
  };
  const close = () => {
    modal.style.display = "none";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.querySelectorAll(".gallery-item").forEach((item) => {
    const img = item.querySelector("img");
    const base = item.dataset.base;
    let i = 0;
    const next = () => {
      i++;
      if (i < exts.length) img.src = base + "." + exts[i];
      else item.classList.add("missing");
    };
    img.addEventListener("error", next);
    if (img.complete && img.naturalWidth === 0) next();
    const go = () => { if (!item.classList.contains("missing")) open(item); };
    item.addEventListener("click", go);
    item.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  closeBtn.addEventListener("click", close);
  modal.querySelector(".modal-background").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.style.display === "flex") close(); });
})();

// ---------- Hide profile photo if it fails to load ----------
(function () {
  const img = document.getElementById("profile-pic");
  const hide = () => { img.style.display = "none"; };
  img.addEventListener("error", hide);
  if (img.complete && img.naturalWidth === 0) hide();
})();
