/* =====================================================================
   Kinnari Vijaykumar Mishra — Academic Portfolio
   script.js | Vanilla JavaScript only. Sections are numbered below.
   ===================================================================== */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Loading screen ---------- */
  window.addEventListener("load", () => {
    const loader = $("#loader");
    if (loader) setTimeout(() => loader.classList.add("hide"), reduceMotion ? 0 : 350);
  });

  /* ---------- 2. Theme toggle (remembers choice) ---------- */
  const root = document.documentElement;
  const themeBtn = $("#theme-toggle");
  const storedTheme = (() => { try { return localStorage.getItem("theme"); } catch (e) { return null; } })();
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(storedTheme || (prefersLight ? "light" : "dark"));

  function applyTheme(mode) {
    root.setAttribute("data-theme", mode);
    const icon = themeBtn && themeBtn.querySelector("i");
    if (icon) icon.className = mode === "light" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    if (themeBtn) themeBtn.setAttribute("aria-label", mode === "light" ? "Switch to dark theme" : "Switch to light theme");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = mode === "light" ? "#f4f7fb" : "#0b1220";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", (e) => {
      addRipple(e, themeBtn);
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e2) { /* storage may be blocked */ }
    });
  }

  /* ---------- 3. Ripple effect on buttons ---------- */
  function addRipple(e, el) {
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = (e.clientX - r.left - size / 2) + "px";
    span.style.top = (e.clientY - r.top - size / 2) + "px";
    el.appendChild(span);
    span.addEventListener("animationend", () => span.remove());
  }
  $$(".btn, .icon-btn, .tab-btn").forEach((el) => {
    el.style.position = el.style.position || "relative";
    el.addEventListener("click", (e) => { if (!reduceMotion) addRipple(e, el); });
  });

  /* ---------- 4. Scroll progress, sticky nav state, back-to-top ---------- */
  const progress = $("#scroll-progress");
  const nav = $(".nav");
  const toTop = $("#back-to-top");
  let ticking = false;
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    if (progress) progress.style.width = pct + "%";
    if (nav) nav.classList.toggle("scrolled", h.scrollTop > 20);
    if (toTop) toTop.classList.toggle("show", h.scrollTop > 500);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- 5. Mobile menu ---------- */
  const menuBtn = $("#menu-toggle");
  const links = $("#nav-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });
    $$("a", links).forEach((a) => a.addEventListener("click", () => {
      links.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.querySelector("i").className = "fa-solid fa-bars";
    }));
  }

  /* ---------- 6. Active menu highlighting (IntersectionObserver) ---------- */
  const navLinks = $$(".nav-links a");
  const sectionMap = new Map();
  navLinks.forEach((a) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) sectionMap.set(target, a);
  });
  if ("IntersectionObserver" in window && sectionMap.size) {
    const activeObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove("active"));
          const link = sectionMap.get(entry.target);
          if (link) link.classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sectionMap.forEach((_, section) => activeObs.observe(section));
  }

  /* ---------- 7. Scroll-triggered reveal animations ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          runCounters(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- 8. Typing animation in the hero ---------- */
  const typingEl = $("#typing");
  if (typingEl) {
    let words = [];
    try { words = JSON.parse(typingEl.dataset.words || "[]"); } catch (e) { words = []; }
    if (reduceMotion || !words.length) {
      typingEl.textContent = words[0] || "";
    } else {
      let wi = 0, ci = 0, deleting = false;
      const tick = () => {
        const word = words[wi];
        typingEl.textContent = word.slice(0, ci);
        if (!deleting && ci < word.length) { ci++; return setTimeout(tick, 55); }
        if (!deleting && ci === word.length) { deleting = true; return setTimeout(tick, 1600); }
        if (deleting && ci > 0) { ci--; return setTimeout(tick, 28); }
        deleting = false; wi = (wi + 1) % words.length; setTimeout(tick, 350);
      };
      tick();
    }
  }

  /* ---------- 9. Animated counters ---------- */
  function runCounters(scope) {
    const counters = scope.matches && scope.matches("[data-count]") ? [scope] : $$("[data-count]", scope);
    counters.forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      const target = parseInt(el.dataset.count, 10) || 0;
      if (reduceMotion) { el.textContent = target; return; }
      const duration = 1400, start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step); else el.textContent = target;
      };
      requestAnimationFrame(step);
    });
  }
  // Counters inside already-visible content
  $$("[data-count]").forEach((el) => { if (!el.closest(".reveal")) runCounters(el); });

  /* ---------- 10. Skill progress bars ---------- */
  const barContainers = $$("[data-bars]");
  function fillBars(container) {
    $$(".bar > span", container).forEach((bar) => {
      bar.style.width = (bar.dataset.w || 0) + "%";
    });
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    const barObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { fillBars(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.3 });
    barContainers.forEach((c) => barObs.observe(c));
  } else {
    barContainers.forEach(fillBars);
  }

  /* ---------- 11. Tabs: skill categories ---------- */
  const skillTabs = $$('.tab-btn[data-tab]');
  skillTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      skillTabs.forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      $$(".tab-panel").forEach((p) => { p.hidden = p.id !== btn.dataset.tab; });
      const panel = document.getElementById(btn.dataset.tab);
      if (panel) fillBars(panel);
    });
  });

  /* ---------- 12. Tabs: publication filter ---------- */
  const pubTabs = $$('.tab-btn[data-filter]');
  pubTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      pubTabs.forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");
      const f = btn.dataset.filter;
      $$(".pub-card").forEach((card) => {
        card.style.display = (f === "all" || card.dataset.year === f) ? "" : "none";
      });
    });
  });

  /* ---------- 13. Lightbox for photos ---------- */
  const lb = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbClose = $("#lb-close");
  let lastFocus = null;
  function openLightbox(src, alt) {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || "";
    lb.hidden = false;
    lb.classList.add("open");
    lbClose.focus();
  }
  function closeLightbox() {
    lb.classList.remove("open");
    lb.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  $$("[data-lightbox]").forEach((img) => {
    img.addEventListener("click", () => openLightbox(img.currentSrc || img.src, img.alt));
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lb) lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lb && lb.classList.contains("open")) closeLightbox();
  });

  /* ---------- 14. Contact form validation (client side only) ---------- */
  const form = $("#contact-form");
  if (form) {
    const status = $("#form-status");
    const rules = {
      name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address."),
      message: (v) => (v.trim().length >= 10 ? "" : "Please write at least 10 characters.")
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      Object.keys(rules).forEach((key) => {
        const input = form.elements[key];
        const msg = rules[key](input.value);
        const err = document.getElementById("e-" + key);
        if (err) err.textContent = msg;
        if (msg) ok = false;
      });
      if (!ok) { status.textContent = "Please fix the highlighted fields."; return; }
      // PLACEHOLDER: connect this to Formspree, Google Forms, or your own endpoint.
      status.textContent = "Thanks! Your message is ready to send once a form endpoint is connected.";
      form.reset();
    });
  }

  /* ---------- 15. Smooth in-page anchors with offset ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.pushState(null, "", id);
    });
  });

  /* ---------- 16. Animated hero background (lightweight particle field) ---------- */
  const canvas = $("#hero-canvas");
  if (canvas && canvas.getContext && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.floor(canvas.offsetWidth / 22));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.8 + 0.6
      }));
    };
    const draw = () => {
      const w = canvas.offsetWidth, h = canvas.offsetHeight;
      const isLight = root.getAttribute("data-theme") === "light";
      const dot = isLight ? "15,118,110" : "94,234,212";
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + dot + ",0.8)";
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(" + dot + "," + (0.25 * (1 - d / 120)) + ")";
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  /* ---------- 17. Footer year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
