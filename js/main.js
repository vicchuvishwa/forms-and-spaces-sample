(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WHATSAPP_NUMBER = "919894624664"; // [confirm with client]
  const STUDIO_EMAIL = "formsandspaces2007@gmail.com";

  const CATEGORY_META = [
    { key: "residential", label: "Residential" },
    { key: "commercial", label: "Commercial" },
    { key: "farmhouses", label: "Farm Houses" },
    { key: "institutions", label: "Institutions" },
    { key: "interiors", label: "Interiors" },
  ];

  // Auto-updating copyright year
  const yrEl = document.getElementById("copyright-year");
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());

  // Sticky header scroll state + subtle hero parallax
  const header = document.getElementById("site-header");
  const parallaxEl = document.querySelector("[data-parallax]");
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      if (header) header.classList.toggle("is-scrolled", y > 40);
      if (parallaxEl && !reducedMotion) {
        const factor = parseFloat(parallaxEl.getAttribute("data-parallax")) || 0.2;
        if (y < window.innerHeight * 1.35) {
          parallaxEl.style.transform = `translate3d(0, ${(y * factor).toFixed(1)}px, 0)`;
        }
      }
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const setDrawer = (open) => {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  if (menuToggle && drawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawer(!isOpen);
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        menuToggle.focus();
      }
    });
  }

  // Scroll-triggered reveal animations
  const reveals = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Animated counters (Quick Facts: 20+, 700+)
  const counters = document.querySelectorAll(".counter");
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target || "0", 10);
    const suffix = el.dataset.suffix || "";
    if (reducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(eased * target);
      el.textContent = `${val}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !reducedMotion) {
    const cObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  // Click-to-play Showreel (no autoplay on initial load)
  const playBtn = document.getElementById("play-showreel");
  const player = document.getElementById("showreel-player");
  if (playBtn && player) {
    playBtn.addEventListener("click", () => {
      const vid = player.dataset.youtubeId;
      if (!vid) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
      iframe.title = "Forms & Spaces — Showreel of the Month";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      player.innerHTML = "";
      player.appendChild(iframe);
    });
  }

  // Keyboard-accessible Gallery Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-caption");
  const lbCounter = document.getElementById("lb-counter");
  const lbTitle = document.getElementById("lb-cat-title");
  const lbTabs = document.getElementById("lb-tabs");
  const lbThumbs = document.getElementById("lb-thumbs");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  let activeCat = "residential";
  let activeIdx = 0;
  let lastTrigger = null;
  let touchStartX = null;

  const getItems = (cat) => (window.GALLERY_DATA && window.GALLERY_DATA[cat]) || [];
  const pad2 = (n) => String(n).padStart(2, "0");

  const renderTabs = () => {
    if (!lbTabs) return;
    lbTabs.innerHTML = "";
    CATEGORY_META.forEach(({ key, label }) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lb-tab" + (key === activeCat ? " is-active" : "");
      b.role = "tab";
      b.setAttribute("aria-selected", String(key === activeCat));
      b.textContent = label;
      b.addEventListener("click", () => switchCategory(key));
      lbTabs.appendChild(b);
    });
  };

  const renderThumbs = () => {
    if (!lbThumbs) return;
    const items = getItems(activeCat);
    lbThumbs.innerHTML = "";
    items.forEach((it, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lb-thumb" + (idx === activeIdx ? " is-active" : "");
      b.setAttribute("aria-label", `View ${it.caption || `image ${idx + 1}`}`);
      const im = document.createElement("img");
      im.src = it.thumb;
      im.alt = "";
      im.width = it.tw || 80;
      im.height = it.th || 60;
      im.loading = "lazy";
      b.appendChild(im);
      b.addEventListener("click", () => showSlide(idx));
      lbThumbs.appendChild(b);
    });
  };

  const showSlide = (idx) => {
    const items = getItems(activeCat);
    if (!items.length) return;
    activeIdx = (idx + items.length) % items.length;
    const it = items[activeIdx];
    const apply = () => {
      lbImg.src = it.src;
      lbImg.alt = it.alt || it.caption || "Project photograph";
      lbImg.width = it.w || 1600;
      lbImg.height = it.h || 900;
      lbCap.textContent = it.caption || "";
      lbCounter.textContent = `${pad2(activeIdx + 1)} / ${pad2(items.length)}`;
      lbImg.classList.remove("is-switching");
      // Preload neighbor
      const nextIt = items[(activeIdx + 1) % items.length];
      if (nextIt) { const p = new Image(); p.src = nextIt.src; }
    };
    if (!reducedMotion && lbImg.getAttribute("src")) {
      lbImg.classList.add("is-switching");
      setTimeout(apply, 140);
    } else {
      apply();
    }
    if (lbThumbs) {
      Array.from(lbThumbs.children).forEach((el, i) => {
        el.classList.toggle("is-active", i === activeIdx);
      });
      const activeThumb = lbThumbs.children[activeIdx];
      if (activeThumb) activeThumb.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
    }
  };

  const switchCategory = (cat) => {
    activeCat = cat;
    activeIdx = 0;
    const meta = CATEGORY_META.find((m) => m.key === cat);
    if (lbTitle) lbTitle.textContent = meta ? meta.label : cat;
    renderTabs();
    renderThumbs();
    showSlide(0);
  };

  const openGallery = (cat, triggerEl) => {
    if (!lb) return;
    lastTrigger = triggerEl || document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    switchCategory(cat);
    const closeBtn = lb.querySelector(".lb-close");
    if (closeBtn) closeBtn.focus();
  };

  const closeGallery = () => {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  };

  document.querySelectorAll("[data-gallery]").forEach((btn) => {
    btn.addEventListener("click", () => openGallery(btn.dataset.gallery, btn));
  });

  if (lb) {
    lb.querySelectorAll("[data-lb-close]").forEach((el) => el.addEventListener("click", closeGallery));
    if (lbPrev) lbPrev.addEventListener("click", () => showSlide(activeIdx - 1));
    if (lbNext) lbNext.addEventListener("click", () => showSlide(activeIdx + 1));

    const stage = document.getElementById("lb-stage");
    if (stage) {
      stage.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 45) showSlide(activeIdx + (dx < 0 ? 1 : -1));
      }, { passive: true });
    }

    window.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeGallery();
      else if (e.key === "ArrowLeft") showSlide(activeIdx - 1);
      else if (e.key === "ArrowRight") showSlide(activeIdx + 1);
    });
  }

  // Enquiry Form (WhatsApp & Email handoff)
  const form = document.getElementById("enquiry-form");
  const statusEl = document.getElementById("form-status");
  const emailBtn = document.getElementById("send-email-btn");

  const getBrief = () => {
    const name = (document.getElementById("f-name")?.value || "").trim();
    const phone = (document.getElementById("f-phone")?.value || "").trim();
    const email = (document.getElementById("f-email")?.value || "").trim();
    const type = document.getElementById("f-type")?.value || "Residential";
    const message = (document.getElementById("f-msg")?.value || "").trim();
    return { name, phone, email, type, message };
  };

  const validateBrief = (b) => {
    if (!b.name || !b.phone || !b.message) {
      if (statusEl) statusEl.textContent = "Please fill in your name, phone number, and project brief.";
      return false;
    }
    if (statusEl) statusEl.textContent = "";
    return true;
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const b = getBrief();
      if (!validateBrief(b)) return;
      const text = [
        `Hello Forms & Spaces,`,
        `Name: ${b.name}`,
        `Phone: ${b.phone}`,
        b.email ? `Email: ${b.email}` : null,
        `Category: ${b.type}`,
        `Brief: ${b.message}`,
      ].filter(Boolean).join("\n");
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      if (statusEl) statusEl.textContent = "Opening WhatsApp with your enquiry brief...";
    });
  }

  if (emailBtn) {
    emailBtn.addEventListener("click", () => {
      const b = getBrief();
      if (!validateBrief(b)) return;
      const subject = `Project Enquiry — ${b.type} (${b.name})`;
      const body = [
        `Name: ${b.name}`,
        `Phone: ${b.phone}`,
        b.email ? `Email: ${b.email}` : null,
        `Category: ${b.type}`,
        ``,
        b.message,
      ].filter((v) => v !== null).join("\n");
      window.location.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (statusEl) statusEl.textContent = "Opening your email client with your brief...";
    });
  }
})();
