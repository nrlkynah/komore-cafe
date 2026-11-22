/* =========================================================
   KOMORE — interactive menu
   Reads everything from window.KOMORE_CONFIG (menu-data.js).
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = window.KOMORE_CONFIG;
  const CREDITS = window.KOMORE_CREDITS || {};
  if (!CONFIG) return;

  document.documentElement.classList.add("js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const IMG = "assets/images/";
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.5c0 5.6-7.5 10.2-7.5 10.2Z"/></svg>';
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const items = CONFIG.items;
  const byId = new Map(items.map((it) => [it.id, it]));
  const catLabel = (id) => (CONFIG.categories.find((c) => c.id === id) || {}).label || id;

  const formatPrice = (n) => {
    const c = CONFIG.currency || { prefix: "RM", decimals: 0 };
    return c.prefix + Number(n).toFixed(c.decimals || 0);
  };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  /* ---------- Brand + theme from config ---------- */
  function applyBrand() {
    const b = CONFIG.brand;
    $$("[data-brand]").forEach((el) => {
      const key = el.getAttribute("data-brand");
      if (b[key]) el.textContent = b[key];
    });
    if (b.logo) {
      const mark = $(".wordmark");
      mark.innerHTML = '<img src="' + escapeHtml(b.logo) + '" alt="' + escapeHtml(b.name) + '" height="40">';
    }
    document.title = b.name + " — " + b.subtitle;
    const t = CONFIG.theme || {};
    Object.keys(t).forEach((k) => document.documentElement.style.setProperty("--" + k, t[k]));
  }

  /* ---------- Responsive image helpers ---------- */
  // Card/featured frames are 4:5. For wider photos the crop shows only part of the width,
  // so we tell the browser the image is rendered wider than the frame to keep it sharp.
  function sizesFor(name, frameVw) {
    const c = CREDITS[name];
    const ratio = c ? c.w / c.h : 0.8;
    const scale = Math.max(1, ratio / 0.8);
    return frameVw.map(([mq, vw]) => (mq ? mq + " " : "") + Math.round(vw * scale) + "vw").join(", ");
  }
  function imgTag(item, opts) {
    const name = item.image;
    const srcset = IMG + name + "-800.webp 800w, " + IMG + name + "-1600.webp 1600w";
    const c = CREDITS[name] || { w: 1600, h: 2000 };
    return '<img src="' + IMG + name + '-800.webp" srcset="' + srcset + '" sizes="' + opts.sizes + '"' +
      ' width="' + c.w + '" height="' + c.h + '" alt="' + escapeHtml(item.alt) + '"' +
      (opts.lazy ? ' loading="lazy"' : "") + ' decoding="async">';
  }
  function placeholder(item) {
    return '<div class="placeholder" role="img" aria-label="' + escapeHtml(item.name) + ' — photo coming soon">' +
      '<span class="placeholder-name">' + escapeHtml(item.name) + "</span>" +
      '<span class="placeholder-note">Photo coming soon</span></div>';
  }

  /* ---------- Favourites (localStorage with graceful fallback) ---------- */
  const FAV_KEY = "komore:favourites";
  const favStore = (function () {
    let available = false;
    try {
      const probe = "__komore_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      available = true;
    } catch (e) { available = false; }

    let set = new Set();
    if (available) {
      try {
        const raw = JSON.parse(window.localStorage.getItem(FAV_KEY) || "[]");
        if (Array.isArray(raw)) set = new Set(raw.filter((id) => byId.has(id)));
      } catch (e) { set = new Set(); }
    }
    function persist() {
      if (!available) return;
      try { window.localStorage.setItem(FAV_KEY, JSON.stringify([...set])); }
      catch (e) { available = false; showStorageNote(); }
    }
    return {
      get available() { return available; },
      has: (id) => set.has(id),
      toggle(id) { set.has(id) ? set.delete(id) : set.add(id); persist(); return set.has(id); },
      get size() { return set.size; }
    };
  })();
  function showStorageNote() { const n = $(".storage-note"); if (n) n.hidden = false; }

  /* ---------- Menu state ---------- */
  const state = { category: "all", query: "", favouritesOnly: false };
  const grid = $("#menu-grid");
  const statusEl = $("#menu-status");
  const emptyEl = $("#empty-state");
  const searchInput = $("#menu-search");
  const clearBtn = $(".search-clear");
  const catList = $("#category-list");

  function renderCategories() {
    const cats = [{ id: "all", label: "All" }].concat(CONFIG.categories);
    const html = cats.map((c) => {
      const count = c.id === "all" ? items.length : items.filter((i) => i.category === c.id).length;
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === state.category) + '">' +
        escapeHtml(c.label) + ' <span class="chip-count" aria-hidden="true">' + count + "</span></button>";
    }).join("");
    catList.innerHTML = html +
      '<span class="chip-divider" aria-hidden="true"></span>' +
      '<button type="button" class="chip chip-fav" data-fav-filter aria-pressed="false">' + HEART + "Saved</button>";
  }

  function normalise(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function filtered() {
    const q = normalise(state.query.trim());
    return items.filter((it) => {
      if (state.category !== "all" && it.category !== state.category) return false;
      if (state.favouritesOnly && !favStore.has(it.id)) return false;
      if (q && !(normalise(it.name).includes(q) || normalise(it.description).includes(q))) return false;
      return true;
    });
  }

  function cardHtml(it, i) {
    const media = it.image
      ? imgTag(it, { lazy: i > 3, sizes: sizesFor(it.image, [["(min-width: 1440px)", 23], ["(min-width: 1024px)", 30], ["", 48]]) })
      : placeholder(it);
    const badge = it.badge ? '<span class="badge' + (it.badge === "NEW" ? " badge-new" : "") + '">' + escapeHtml(it.badge) + "</span>" : "";
    const fav = favStore.has(it.id);
    return '<li class="card" style="--i:' + i + '">' +
      '<button type="button" class="card-open" data-open="' + it.id + '" aria-haspopup="dialog">' +
        '<span class="card-media">' + badge + media + "</span>" +
        '<span class="card-body">' +
          '<span class="card-cat">' + escapeHtml(catLabel(it.category)) + "</span>" +
          '<span class="card-row"><span class="card-name">' + escapeHtml(it.name) + '</span><span class="card-price">' + formatPrice(it.price) + "</span></span>" +
          '<span class="card-desc">' + escapeHtml(it.description) + "</span>" +
        "</span>" +
      "</button>" +
      '<button type="button" class="fav-btn" data-fav="' + it.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? "Remove " : "Save ") + escapeHtml(it.name) + (fav ? " from favourites" : " to favourites") + '"><span>' + HEART + "</span></button>" +
      "</li>";
  }

  function renderMenu() {
    const list = filtered();
    grid.innerHTML = list.map(cardHtml).join("");
    // fade images in once decoded (avoids a flash of half-loaded photos)
    $$(".card-media img", grid).forEach((img) => {
      if (!img.complete) {
        img.classList.add("is-loading");
        img.addEventListener("load", () => img.classList.remove("is-loading"), { once: true });
        img.addEventListener("error", () => img.classList.remove("is-loading"), { once: true });
      }
    });

    const catName = state.category === "all" ? "all categories" : catLabel(state.category);
    let msg = list.length + (list.length === 1 ? " item" : " items");
    if (state.favouritesOnly) msg += " saved";
    msg += " in " + catName;
    if (state.query.trim()) msg += " matching “" + state.query.trim() + "”";
    statusEl.textContent = msg;

    emptyEl.hidden = list.length > 0;
    if (!list.length) {
      const t = $(".empty-text", emptyEl);
      if (state.favouritesOnly && favStore.size === 0) t.textContent = "You haven’t saved any favourites. Tap the heart on any item to keep it here.";
      else if (state.query.trim()) t.textContent = "We couldn’t find anything matching “" + state.query.trim() + "”. Try another word, like “latte” or “croissant”.";
      else t.textContent = "No items match these filters.";
    }

    $$(".chip[data-cat]", catList).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === state.category)));
    const favChip = $("[data-fav-filter]", catList);
    favChip.setAttribute("aria-pressed", String(state.favouritesOnly));
  }

  function updateFavCount(bump) {
    const btn = $(".fav-toggle");
    const n = favStore.size;
    $(".fav-count", btn).textContent = n;
    btn.classList.toggle("has-items", n > 0);
    btn.setAttribute("aria-label", "View saved favourites (" + n + ")");
    if (bump && !reduceMotion) { btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump"); }
  }

  function toggleFavourite(id) {
    const on = favStore.toggle(id);
    const it = byId.get(id);
    $$('[data-fav="' + id + '"]').forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", (on ? "Remove " : "Save ") + it.name + (on ? " from favourites" : " to favourites"));
      if (on && !reduceMotion) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
    });
    if (modalItem && modalItem.id === id) syncModalFav();
    updateFavCount(on);
    statusEl.textContent = it.name + (on ? " saved to favourites." : " removed from favourites.");
    if (state.favouritesOnly && !on) {
      // keep focus somewhere sensible when the card disappears
      renderMenu();
      const first = $(".card-open", grid);
      (first || $("[data-fav-filter]")).focus();
    }
  }

  function bindMenu() {
    catList.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      if (chip.hasAttribute("data-fav-filter")) state.favouritesOnly = !state.favouritesOnly;
      else state.category = chip.dataset.cat;
      renderMenu();
    });

    let t;
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value;
      clearBtn.hidden = !searchInput.value;
      clearTimeout(t);
      t = setTimeout(renderMenu, 90);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && searchInput.value) { e.preventDefault(); clearSearch(); }
    });
    clearBtn.addEventListener("click", clearSearch);

    grid.addEventListener("click", (e) => {
      const fav = e.target.closest("[data-fav]");
      if (fav) { toggleFavourite(fav.dataset.fav); return; }
      const open = e.target.closest("[data-open]");
      if (open) openModal(open.dataset.open, open);
    });

    $('[data-action="reset-filters"]').addEventListener("click", () => {
      state.category = "all"; state.favouritesOnly = false; state.query = "";
      searchInput.value = ""; clearBtn.hidden = true;
      renderMenu();
      searchInput.focus();
    });

    $('[data-action="show-favourites"]').addEventListener("click", () => {
      closeMobileNav(false);
      state.favouritesOnly = true; state.category = "all"; state.query = "";
      searchInput.value = ""; clearBtn.hidden = true;
      renderMenu();
      $("#menu").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      $("[data-fav-filter]").focus({ preventScroll: true });
    });
  }

  function clearSearch() {
    searchInput.value = ""; state.query = ""; clearBtn.hidden = true;
    renderMenu();
    searchInput.focus();
  }

  /* ---------- Scroll lock (shared by modal + mobile nav) ---------- */
  let lockCount = 0, savedY = 0;
  function lockScroll() {
    if (lockCount++ > 0) return;
    savedY = window.scrollY;
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw > 0 ? sbw + "px" : "";
    document.body.classList.add("is-locked");
  }
  function unlockScroll() {
    if (--lockCount > 0) return;
    lockCount = 0;
    document.body.classList.remove("is-locked");
    document.body.style.paddingRight = "";
    window.scrollTo(0, savedY);
  }

  /* ---------- Product modal ---------- */
  const modal = $("#product-modal");
  const panel = $(".modal-panel", modal);
  let modalItem = null, lastFocus = null, closeTimer = null;

  function syncModalFav() {
    const btn = $("#modal-fav");
    const on = favStore.has(modalItem.id);
    btn.setAttribute("aria-pressed", String(on));
    $("span", btn).textContent = on ? "Saved to favourites" : "Save to favourites";
  }

  function openModal(id, trigger) {
    const it = byId.get(id);
    if (!it) return;
    clearTimeout(closeTimer);
    modalItem = it;
    lastFocus = trigger || document.activeElement;

    $("#modal-media").innerHTML = it.image
      ? imgTag(it, { lazy: false, sizes: sizesFor(it.image, [["(min-width: 768px)", 52], ["", 100]]).replace(/(\d+)vw$/, (m, n) => Math.min(+n, 160) + "vw") })
      : placeholder(it);
    $("#modal-cat").textContent = catLabel(it.category) + (it.badge ? " · " + it.badge : "");
    $("#modal-title").textContent = it.name;
    $("#modal-price").textContent = formatPrice(it.price);
    $("#modal-desc").textContent = it.description;
    const av = $("#modal-availability");
    av.hidden = !it.availability;
    av.textContent = it.availability || "";
    $("#modal-notes").innerHTML = (it.notes || []).map((n) => "<li>" + escapeHtml(n) + "</li>").join("");
    syncModalFav();

    if (modal.hidden) {
      modal.hidden = false;
      lockScroll();
      requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("is-open")));
      document.addEventListener("keydown", onModalKey);
    }
    panel.scrollTop = 0;
    $(".modal-close", modal).focus({ preventScroll: true });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    document.removeEventListener("keydown", onModalKey);
    const done = () => {
      modal.hidden = true;
      unlockScroll();
      if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
      modalItem = null;
    };
    closeTimer = setTimeout(done, reduceMotion ? 0 : 320);
  }

  function focusables(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function onModalKey(e) {
    if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
    if (e.key !== "Tab") return;
    const f = focusables(panel);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }

  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  $("#modal-fav").addEventListener("click", () => toggleFavourite(modalItem.id));

  /* ---------- Featured special ---------- */
  function renderFeatured() {
    const it = byId.get(CONFIG.featuredItemId);
    const section = $("#featured");
    if (!it) { section.hidden = true; return; }
    $("#featured-title").textContent = it.name;
    $(".featured-desc").textContent = it.description;
    $(".featured-price").textContent = formatPrice(it.price);
    const img = $("#featured-image");
    if (it.image) {
      const c = CREDITS[it.image] || { w: 1600, h: 2000 };
      img.srcset = IMG + it.image + "-800.webp 800w, " + IMG + it.image + "-1600.webp 1600w";
      img.sizes = sizesFor(it.image, [["(min-width: 1024px)", 60], ["(min-width: 768px)", 70], ["", 100]]);
      img.src = IMG + it.image + "-1600.webp";
      img.width = c.w; img.height = c.h;
      img.alt = it.alt;
    } else {
      $(".featured-media").innerHTML = placeholder(it);
    }
    const cta = $("#featured-cta");
    cta.setAttribute("aria-haspopup", "dialog");
    cta.setAttribute("aria-label", "View details for " + it.name);
    cta.addEventListener("click", () => openModal(it.id, cta));
  }

  /* ---------- Visit us ---------- */
  function renderVisit() {
    const loc = CONFIG.location;
    $("#visit-location").textContent = loc.name + " — " + loc.area;
    const addr = $("#visit-address");
    addr.textContent = loc.address || "Fictional demo venue. No real address is listed.";
    const map = $("#visit-map");
    const validMap = /^https:\/\//.test(loc.mapUrl || "") && loc.address;
    map.hidden = !validMap;
    $("#visit-map-pending").hidden = !!validMap;
    if (validMap) map.href = loc.mapUrl;

    $("#hours-label").textContent = CONFIG.hours.label;
    $("#hours-list").innerHTML = CONFIG.hours.rows
      .map((r) => "<dt>" + escapeHtml(r.days) + "</dt><dd>" + escapeHtml(r.time) + "</dd>").join("");

    const socials = (CONFIG.social || []).filter((s) => /^https:\/\//.test(s.url || ""));
    $("#social-block").hidden = socials.length === 0;
    $("#social-list").innerHTML = socials
      .map((s) => '<li><a class="btn btn-ghost btn-small" href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener">' + escapeHtml(s.label) + "</a></li>").join("");
  }

  /* ---------- Credits ---------- */
  function renderCredits() {
    const used = new Set(["hero-iced-matcha", "story-interior", "story-whisk"].concat(items.map((i) => i.image).filter(Boolean)));
    const ref = "?utm_source=komore_demo&utm_medium=referral";
    $("#credit-list").innerHTML = [...used].filter((k) => CREDITS[k] && CREDITS[k].id).map((k) => {
      const c = CREDITS[k];
      const label = k.replace(/-/g, " ");
      return "<li>" + escapeHtml(label) + ' — <a href="https://unsplash.com/photos/' + c.id + ref + '" target="_blank" rel="noopener">' +
        escapeHtml(c.by) + "</a></li>";
    }).join("");
  }

  /* ---------- Mobile navigation ---------- */
  const navBtn = $(".menu-button");
  const mobileNav = $("#mobile-nav");
  let navTimer = null;

  function openMobileNav() {
    clearTimeout(navTimer);
    mobileNav.hidden = false;
    navBtn.setAttribute("aria-expanded", "true");
    navBtn.setAttribute("aria-label", "Close navigation");
    lockScroll();
    requestAnimationFrame(() => mobileNav.classList.add("is-open"));
    document.addEventListener("keydown", onNavKey);
    const first = $("a", mobileNav);
    if (first) first.focus({ preventScroll: true });
  }
  function closeMobileNav(returnFocus) {
    if (navBtn.getAttribute("aria-expanded") !== "true") return;
    navBtn.setAttribute("aria-expanded", "false");
    navBtn.setAttribute("aria-label", "Open navigation");
    mobileNav.classList.remove("is-open");
    document.removeEventListener("keydown", onNavKey);
    unlockScroll();
    navTimer = setTimeout(() => { mobileNav.hidden = true; }, reduceMotion ? 0 : 350);
    if (returnFocus !== false) navBtn.focus({ preventScroll: true });
  }
  function onNavKey(e) {
    if (e.key === "Escape") { e.preventDefault(); closeMobileNav(); return; }
    if (e.key !== "Tab") return;
    // keep focus within the open menu + its toggle button
    const f = [navBtn].concat($$("a", mobileNav));
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  navBtn.addEventListener("click", () => navBtn.getAttribute("aria-expanded") === "true" ? closeMobileNav() : openMobileNav());
  mobileNav.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    e.preventDefault();
    closeMobileNav(false);
    const target = $(a.getAttribute("href"));
    // wait one frame so the scroll position restored by unlockScroll() is applied first
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", a.getAttribute("href"));
    });
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches) closeMobileNav(false); });

  /* ---------- Header state + active nav link ---------- */
  const header = $(".site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const links = $$(".primary-nav a");
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.setAttribute("aria-current", String(l.getAttribute("href") === "#" + en.target.id)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["home", "menu", "story", "visit"].forEach((id) => { const s = document.getElementById(id); if (s) navObserver.observe(s); });

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Init ---------- */
  applyBrand();
  renderCategories();
  bindMenu();
  renderMenu();
  updateFavCount(false);
  renderFeatured();
  renderVisit();
  renderCredits();
  if (!favStore.available) showStorageNote();

  // expose a tiny hook for automated tests
  window.KOMORE = { state, openModal, closeModal };
})();
