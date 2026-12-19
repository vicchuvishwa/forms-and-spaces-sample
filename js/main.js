(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WHATSAPP_NUMBER = "919894624664"; // confirm with client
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

  // Header scroll state
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", (window.scrollY || 0) > 48);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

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
      setDrawer(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        menuToggle.focus();
      }
    });
  }

  // Scroll-triggered fades & image mask reveals
  const revealEls = document.querySelectorAll(".reveal, .reveal-mask");
  if (!reducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Hide compact WhatsApp button when Hero, Contact, or Footer is in view
  // (keeps Hero buttons & Contact form 100% unobstructed)
  const waBtn = document.getElementById("wa-float");
  const heroSec = document.getElementById("top");
  const contactSec = document.getElementById("contact");
  const footerSec = document.querySelector(".site-footer");
  if (waBtn && "IntersectionObserver" in window) {
    const visibleSections = new Set();
    const waObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSections.add(entry.target);
          else visibleSections.delete(entry.target);
        });
        waBtn.classList.toggle("is-hidden", visibleSections.size > 0);
      },
      { threshold: 0.08 }
    );
    if (heroSec) waObs.observe(heroSec);
    if (contactSec) waObs.observe(contactSec);
    if (footerSec) waObs.observe(footerSec);
  }

  // Animated counters (20+, 700+)
  const counters = document.querySelectorAll(".counter");
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target || "0", 10);
    const suffix = el.dataset.suffix || "";
    if (reducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1250;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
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
      { threshold: 0.35 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  // Cursor-following preview on Project Index (desktop hover only)
  const indexEl = document.getElementById("project-index");
  const preview = document.getElementById("cursor-preview");
  const previewImg = document.getElementById("cursor-preview-img");
  const canHover = window.matchMedia("(min-width: 900px) and (hover: hover)").matches;

  if (indexEl && preview && previewImg && canHover) {
    let targetX = 0, targetY = 0, curX = 0, curY = 0, active = false, rafId = null;

    const lerp = () => {
      curX += (targetX - curX) * 0.16;
      curY += (targetY - curY) * 0.16;
      preview.style.transform = `translate3d(${(curX + 26).toFixed(1)}px, ${(curY - 110).toFixed(1)}px, 0) scale(${active ? 1 : 0.92})`;
      if (active || Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
        rafId = requestAnimationFrame(lerp);
      } else {
        rafId = null;
      }
    };

    const showAt = (e, src, alt) => {
      if (src && previewImg.getAttribute("src") !== src) {
        previewImg.src = src;
        previewImg.alt = alt || "";
      }
      targetX = Math.min(e.clientX, window.innerWidth - 420);
      targetY = Math.max(130, Math.min(e.clientY, window.innerHeight - 130));
      if (!active) {
        curX = targetX;
        curY = targetY;
      }
      active = true;
      preview.classList.add("is-active");
      if (!rafId) rafId = requestAnimationFrame(lerp);
    };

    indexEl.querySelectorAll(".index-item").forEach((item) => {
      const src = item.dataset.preview;
      const alt = item.dataset.previewAlt || "";
      item.addEventListener("mouseenter", (e) => showAt(e, src, alt));
      item.addEventListener("mousemove", (e) => showAt(e, src, alt));
    });

    indexEl.addEventListener("mouseleave", () => {
      active = false;
      preview.classList.remove("is-active");
    });

    // Hide floating preview whenever scrolling away or opening lightbox
    window.addEventListener("scroll", () => {
      if (active) {
        active = false;
        preview.classList.remove("is-active");
      }
    }, { passive: true });
  }

  // Click-to-play Showreel (no autoplay)
  const playBtn = document.getElementById("play-showreel");
  const player = document.getElementById("showreel-player");
  if (playBtn && player) {
    playBtn.addEventListener("click", () => {
      const vid = player.dataset.youtubeId;
      if (!vid) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
      iframe.title = "Forms & Spaces Showreel";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      player.innerHTML = "";
      player.appendChild(iframe);
    });
  }

  // Fullscreen Keyboard & Swipe Accessible Lightbox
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
      const nextIt = items[(activeIdx + 1) % items.length];
      if (nextIt) { const pre = new Image(); pre.src = nextIt.src; }
    };
    if (!reducedMotion && lbImg.getAttribute("src")) {
      lbImg.classList.add("is-switching");
      setTimeout(apply, 140);
    } else {
      apply();
    }
    if (lbThumbs) {
      Array.from(lbThumbs.children).forEach((el, i) => el.classList.toggle("is-active", i === activeIdx));
      const activeThumb = lbThumbs.children[activeIdx];
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
      }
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
    if (preview) preview.classList.remove("is-active");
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

  document.querySelectorAll("button[data-gallery]").forEach((btn) => {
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

  const getBrief = () => ({
    name: (document.getElementById("f-name")?.value || "").trim(),
    phone: (document.getElementById("f-phone")?.value || "").trim(),
    email: (document.getElementById("f-email")?.value || "").trim(),
    type: document.getElementById("f-type")?.value || "Residential",
    message: (document.getElementById("f-msg")?.value || "").trim(),
  });

  const validateBrief = (b) => {
    if (!b.name || !b.phone || !b.message) {
      if (statusEl) statusEl.textContent = "Please enter your name, phone number, and project brief.";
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
        "Hello Forms & Spaces,",
        `Name: ${b.name}`,
        `Phone: ${b.phone}`,
        b.email ? `Email: ${b.email}` : null,
        `Category: ${b.type}`,
        `Project brief: ${b.message}`,
      ].filter(Boolean).join("\n");
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      if (statusEl) statusEl.textContent = "Opening WhatsApp with your brief...";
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
        "",
        b.message,
      ].filter((v) => v !== null).join("\n");
      window.location.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (statusEl) statusEl.textContent = "Opening your email client...";
    });
  }
})();
