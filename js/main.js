(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WHATSAPP_NUMBER = "919894624664"; // confirm with client
  const STUDIO_EMAIL = "formsandspaces2007@gmail.com";
  const MAX_WA_URL_LEN = 1950;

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

  // Toast helper
  const toastEl = document.getElementById("copy-toast");
  let toastTimer = null;
  const showToast = (msg = "Copied") => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  };

  // Reliable clipboard copy helper with textarea fallback
  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast("Copied");
        return true;
      }
    } catch (_) { /* fall through */ }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    showToast(ok ? "Copied" : text);
    return ok;
  };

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

  // Desktop Call Fallback (wide screen, fine pointer, hover)
  const callModal = document.getElementById("call-modal");
  const callModalNum = document.getElementById("call-modal-title");
  const callCopyBtn = document.getElementById("call-copy-btn");
  const callDialLink = document.getElementById("call-dial-link");
  const isDesktopPointer = () =>
    window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)").matches;
  let activePhoneDisplay = "+91 98946 24664";
  let lastCallTrigger = null;

  const openCallModal = (displayNum, href, trigger) => {
    if (!callModal) return;
    activePhoneDisplay = displayNum;
    lastCallTrigger = trigger || document.activeElement;
    if (callModalNum) callModalNum.textContent = displayNum;
    if (callDialLink) callDialLink.href = href;
    callModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (callCopyBtn) callCopyBtn.focus();
  };
  const closeCallModal = () => {
    if (!callModal || callModal.hidden) return;
    callModal.hidden = true;
    document.body.style.overflow = "";
    if (lastCallTrigger && typeof lastCallTrigger.focus === "function") lastCallTrigger.focus();
  };

  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    if (link.id === "call-dial-link") return; // direct tel inside modal
    link.addEventListener("click", (e) => {
      if (isDesktopPointer()) {
        e.preventDefault();
        const displayNum = link.dataset.callDisplay || link.textContent.trim();
        openCallModal(displayNum, link.getAttribute("href"), link);
      }
    });
  });
  if (callCopyBtn) {
    callCopyBtn.addEventListener("click", () => copyText(activePhoneDisplay));
  }
  if (callModal) {
    callModal.querySelectorAll("[data-call-close]").forEach((el) => el.addEventListener("click", closeCallModal));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !callModal.hidden) closeCallModal();
    });
  }

  // Direct Copy Email button
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => copyText(STUDIO_EMAIL));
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
    const duration = 1200;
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
      preview.style.transform = `translate3d(${(curX + 26).toFixed(1)}px, ${(curY - 105).toFixed(1)}px, 0) scale(${active ? 1 : 0.92})`;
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
      targetX = Math.min(e.clientX, window.innerWidth - 390);
      targetY = Math.max(125, Math.min(e.clientY, window.innerHeight - 125));
      if (!active) { curX = targetX; curY = targetY; }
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
    window.addEventListener("scroll", () => {
      if (active) { active = false; preview.classList.remove("is-active"); }
    }, { passive: true });
  }

  // Click-to-play 16:9 Showreel (zero black bars, no autoplay)
  const playBtn = document.getElementById("play-showreel");
  const player = document.getElementById("showreel-player");
  if (playBtn && player) {
    playBtn.addEventListener("click", () => {
      const vid = player.dataset.youtubeId;
      if (!vid) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0&playsinline=1`;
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

  // Enquiry Form: validation + safe URL builders (exposed on window for automated check)
  const form = document.getElementById("enquiry-form");
  const statusEl = document.getElementById("form-status");
  const emailBtn = document.getElementById("send-email-btn");
  const gmailBtn = document.getElementById("form-gmail-btn");

  const fName = document.getElementById("f-name");
  const fPhone = document.getElementById("f-phone");
  const fEmail = document.getElementById("f-email");
  const fType = document.getElementById("f-type");
  const fMsg = document.getElementById("f-msg");

  const setErr = (input, errId, msg) => {
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  };

  const normalizeIndianPhone = (raw) => String(raw || "").replace(/[\s\-().]/g, "");
  const isValidIndianMobile = (raw) => {
    const clean = normalizeIndianPhone(raw);
    return /^(?:\+?91|0)?[6-9]\d{9}$/.test(clean);
  };
  const isValidEmail = (raw) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(raw || "").trim());

  const safeTruncateForWa = (prefix, bodyText) => {
    const base = `https://wa.me/${WHATSAPP_NUMBER}?text=`;
    let full = `${prefix}${bodyText}`;
    if ((base + encodeURIComponent(full)).length <= MAX_WA_URL_LEN) {
      return base + encodeURIComponent(full);
    }
    // Trim cleanly by Unicode code points so emojis/Tamil glyphs never split mid-surrogate
    const chars = Array.from(bodyText);
    let lo = 0, hi = chars.length, best = "";
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const cand = `${prefix}${chars.slice(0, mid).join("")}...`;
      if ((base + encodeURIComponent(cand)).length <= MAX_WA_URL_LEN) {
        best = cand;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return base + encodeURIComponent(best || prefix.trim());
  };

  const buildMessageFields = (b) => {
    const name = String(b?.name ?? "").trim();
    const phone = String(b?.phone ?? "").trim();
    const email = String(b?.email ?? "").trim();
    const type = String(b?.type ?? "Residential").trim() || "Residential";
    const message = String(b?.message ?? "").trim().replace(/\r\n/g, "\n");
    return { name, phone, email, type, message };
  };

  const buildWhatsAppUrl = (raw) => {
    const b = buildMessageFields(raw);
    const headerLines = [
      "Hello Forms & Spaces,",
      `Name: ${b.name}`,
      b.phone ? `Phone: ${b.phone}` : null,
      b.email ? `Email: ${b.email}` : null,
      `Category: ${b.type}`,
      "Project brief: ",
    ].filter(Boolean);
    const prefix = headerLines.join("\n");
    return safeTruncateForWa(prefix, b.message);
  };

  const buildEmailParts = (raw) => {
    const b = buildMessageFields(raw);
    const subject = `Project Enquiry — ${b.type} (${b.name})`;
    const bodyLines = [
      `Name: ${b.name}`,
      b.phone ? `Phone: ${b.phone}` : null,
      b.email ? `Email: ${b.email}` : null,
      `Category: ${b.type}`,
      "",
      "Project brief:",
      b.message.replace(/\n/g, "\r\n"),
    ].filter((v) => v !== null);
    const body = bodyLines.join("\r\n");
    const mailto = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const gmail = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(STUDIO_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { subject, body, mailto, gmail };
  };

  // Exposed strictly for automated read-only URL validation testing
  window.__FS_CONTACT__ = { buildWhatsAppUrl, buildEmailParts, isValidIndianMobile, isValidEmail };

  const getBrief = () => ({
    name: (fName?.value || "").trim(),
    phone: (fPhone?.value || "").trim(),
    email: (fEmail?.value || "").trim(),
    type: fType?.value || "Residential",
    message: (fMsg?.value || "").trim(),
  });

  const validateBrief = (b) => {
    let ok = true;
    setErr(fName, "err-name", "");
    setErr(fPhone, "err-phone", "");
    setErr(fEmail, "err-email", "");
    setErr(fMsg, "err-msg", "");

    if (!b.name) {
      setErr(fName, "err-name", "Please enter your name.");
      ok = false;
    }

    const hasPhone = b.phone.length > 0;
    const hasEmail = b.email.length > 0;
    if (!hasPhone && !hasEmail) {
      setErr(fPhone, "err-phone", "Enter a 10-digit mobile number or an email address.");
      setErr(fEmail, "err-email", "Or enter your email address.");
      ok = false;
    } else {
      if (hasPhone && !isValidIndianMobile(b.phone)) {
        setErr(fPhone, "err-phone", "Enter a valid 10-digit Indian mobile number (optional +91).");
        ok = false;
      }
      if (hasEmail && !isValidEmail(b.email)) {
        setErr(fEmail, "err-email", "Enter a valid email address.");
        ok = false;
      }
    }

    if (!b.message) {
      setErr(fMsg, "err-msg", "Please share a short project brief.");
      ok = false;
    }

    if (!ok) {
      if (statusEl) statusEl.textContent = "Please correct the highlighted fields above.";
      const firstBad = form?.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
    } else if (statusEl) {
      statusEl.textContent = "";
    }
    return ok;
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const b = getBrief();
      if (!validateBrief(b)) return;
      const url = buildWhatsAppUrl(b);
      window.open(url, "_blank", "noopener,noreferrer");
      if (statusEl) statusEl.textContent = "Opening WhatsApp with your project brief.";
    });
  }

  if (emailBtn) {
    emailBtn.addEventListener("click", () => {
      const b = getBrief();
      if (!validateBrief(b)) return;
      const { mailto } = buildEmailParts(b);
      window.location.href = mailto;
      if (statusEl) statusEl.textContent = "Opening your email client with your project brief.";
    });
  }

  if (gmailBtn) {
    gmailBtn.addEventListener("click", () => {
      const b = getBrief();
      if (!validateBrief(b)) return;
      const { gmail } = buildEmailParts(b);
      window.open(gmail, "_blank", "noopener,noreferrer");
      if (statusEl) statusEl.textContent = "Opening Gmail compose with your project brief.";
    });
  }
})();
