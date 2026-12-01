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
  const ICON = {
    hot: '<svg class="ico-hot" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 7h8.5v3.2A3.3 3.3 0 0 1 7.7 13.5H5.8a3.3 3.3 0 0 1-3.3-3.3ZM11 8h.8a1.6 1.6 0 0 1 0 3.2H11M5.2 2.5c-.6.8.6 1.5 0 2.5M8.2 2.5c-.6.8.6 1.5 0 2.5"/></svg>',
    iced: '<svg class="ico-iced" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2.8 5l10.4 6M2.8 11l10.4-6"/></svg>'
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const items = CONFIG.items;
  const byId = new Map(items.map((it) => [it.id, it]));
  const catLabel = (id) => (CONFIG.categories.find((c) => c.id === id) || {}).label || id;

  /* ---------- Hot / iced ---------- */
  const serveOf = (it) => (Array.isArray(it.serve) ? it.serve.filter((s) => s === "hot" || s === "iced") : []);
  const isDrink = (it) => serveOf(it).length > 0;
  function serveText(it) {
    const s = serveOf(it);
    if (s.length === 2) return "Hot or iced";
    return s[0] === "hot" ? "Hot" : s[0] === "iced" ? "Iced" : "";
  }
  function serveTagHtml(it) {
    const s = serveOf(it);
    if (!s.length) return "";
    const cls = s.length === 2 ? "serve-both" : "serve-" + s[0];
    return '<span class="serve-tag ' + cls + '">' + s.map((k) => ICON[k]).join("") + "<span>" + serveText(it) + "</span></span>";
  }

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
    const cat = CONFIG.categories.find((c) => c.id === item.category) || {};
    const jp = item.jp || cat.jp || "";
    return '<div class="placeholder" role="img" aria-label="' + escapeHtml(item.name) + ' — photo coming soon">' +
      (jp ? '<span class="placeholder-jp" lang="ja" aria-hidden="true">' + escapeHtml(jp) + "</span>" : "") +
      '<svg class="placeholder-cup" viewBox="0 0 64 40" aria-hidden="true"><path d="M10 14h38v6a19 19 0 0 1-38 0z"/><path d="M48 17h4a6 6 0 0 1 0 12h-6"/><path d="M4 38h52"/><path d="M22 4c-2 3 2 5 0 8M30 2c-2 3 2 5 0 8M38 4c-2 3 2 5 0 8"/></svg>' +
      '<span class="placeholder-name">' + escapeHtml(item.name) + "</span>" +
      '<span class="placeholder-note">Photograph coming soon</span></div>';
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
  const state = { category: "all", query: "", favouritesOnly: false, serve: "any" };
  const grid = $("#menu-grid");
  const statusEl = $("#menu-status");
  const emptyEl = $("#empty-state");
  const searchInput = $("#menu-search");
  const clearBtn = $(".search-clear");
  const catList = $("#category-list");
  const catBar = $("#category-bar");
  const serveFilter = $("#serve-filter");

  // The Hot / Iced filter only makes sense where the current category has drinks.
  const categoryHasDrinks = () => items.some((it) => (state.category === "all" || it.category === state.category) && isDrink(it));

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

  /* ---------- Hero contents: numbered categories that open the filtered menu ---------- */
  function renderHeroIndex() {
    const list = $("#hero-index");
    if (!list) return;
    list.innerHTML = CONFIG.categories.map((c, i) =>
      '<li><a href="#menu" data-jump="' + escapeHtml(c.id) + '">' +
        '<span class="hi-no" aria-hidden="true">' + String(i + 1).padStart(2, "0") + "</span>" +
        '<span class="hi-name">' + escapeHtml(c.label) + "</span></a></li>").join("");
    list.addEventListener("click", (e) => {
      const a = e.target.closest("[data-jump]");
      if (!a) return;
      e.preventDefault();
      state.category = a.dataset.jump; state.favouritesOnly = false; state.query = ""; state.serve = "any";
      searchInput.value = ""; clearBtn.hidden = true;
      renderMenu();
      $(".menu-controls").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      const chip = $('.chip[data-cat="' + a.dataset.jump + '"]', catList);
      if (chip) chip.focus({ preventScroll: true });
    });
  }

  function normalise(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  // Search covers name, description, notes, category and hot/iced, so "oat", "nuts" or "iced" all work.
  const searchIndex = new Map(items.map((it) => [it.id, normalise([
    it.name, it.description, (it.notes || []).join(" "), catLabel(it.category),
    serveOf(it).join(" "), serveOf(it).includes("iced") ? "cold" : ""
  ].join(" "))]));

  function filtered() {
    const words = normalise(state.query.trim()).split(/\s+/).filter(Boolean);
    const serve = categoryHasDrinks() ? state.serve : "any";
    return items.filter((it) => {
      if (state.category !== "all" && it.category !== state.category) return false;
      if (state.favouritesOnly && !favStore.has(it.id)) return false;
      if (serve !== "any" && !serveOf(it).includes(serve)) return false;
      if (words.length) {
        const hay = searchIndex.get(it.id);
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }

  function cardHtml(it, i, layout) {
    const L = layout || {};
    const frame = L.frame || [["(min-width: 1440px)", 23], ["(min-width: 1024px)", 30], ["", 48]];
    const media = it.image
      ? imgTag(it, { lazy: i > 3, sizes: sizesFor(it.image, frame) })
      : placeholder(it);
    const badge = it.badge ? '<span class="badge' + (it.badge === "NEW" ? " badge-new" : "") + '">' + escapeHtml(it.badge) + "</span>" : "";
    const fav = favStore.has(it.id);
    // Price sits on a fixed meta line above the name, so prices line up across a row
    // even when one name wraps to two lines.
    return '<li class="card' + (L.feature ? " card-feature" : "") + '" style="--i:' + i + '">' +
      '<button type="button" class="card-open" data-open="' + it.id + '" aria-haspopup="dialog">' +
        '<span class="card-media">' + badge + media + serveTagHtml(it) + "</span>" +
        '<span class="card-body">' +
          '<span class="card-meta"><span class="card-cat">' + escapeHtml(catLabel(it.category)) + '</span><span class="card-price">' + formatPrice(it.price) + "</span></span>" +
          '<span class="card-name">' + escapeHtml(it.name) + "</span>" +
          '<span class="card-desc">' + escapeHtml(it.description) + "</span>" +
        "</span>" +
      "</button>" +
      '<button type="button" class="fav-btn" data-fav="' + it.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? "Remove " : "Save ") + escapeHtml(it.name) + (fav ? " from favourites" : " to favourites") + '"><span>' + HEART + "</span></button>" +
      "</li>";
  }

  // the whole menu reads like a magazine: one chapter per category, each filling clean rows
  const editorial = () => state.category === "all" && !state.favouritesOnly && !state.query.trim() && (state.serve === "any" || !categoryHasDrinks());
  function chapterHtml(cat, n, list) {
    const cols = list.length;           // 3 or 4 on desktop: every chapter fills one row
    const odd = cols % 2 === 1;         // on two columns, an odd chapter opens with a wide feature
    const cards = list.map((it, i) => {
      const feature = odd && i === 0;
      const frame = feature
        ? [["(min-width: 1024px)", cols === 3 ? 30 : 23], ["", 96]]
        : [["(min-width: 1440px)", cols === 3 ? 30 : 23], ["(min-width: 1024px)", cols === 3 ? 30 : 23], ["", 48]];
      return cardHtml(it, n * 4 + i, { feature, frame });
    }).join("");
    return '<li class="chapter reveal-up" style="--cols:' + cols + '">' +
      '<div class="chapter-head">' +
        '<span class="chapter-no">' + String(n + 1).padStart(2, "0") + "</span>" +
        '<h3 class="chapter-title">' + escapeHtml(cat.label) + "</h3>" +
        (cat.jp ? '<span class="chapter-jp" lang="ja">' + escapeHtml(cat.jp) + "</span>" : "") +
        (cat.intro ? '<p class="chapter-intro">' + escapeHtml(cat.intro) + "</p>" : "") +
        '<span class="chapter-count">' + list.length + (list.length === 1 ? " item" : " items") + "</span>" +
      "</div>" +
      '<ul class="chapter-grid" aria-label="' + escapeHtml(cat.label) + '">' + cards + "</ul></li>";
  }
  let chapterIO = null;
  function watchChapters() {
    const els = $$(".reveal-up", grid);
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-visible")); return; }
    if (!chapterIO) chapterIO = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); chapterIO.unobserve(en.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.02 });
    els.forEach((e) => chapterIO.observe(e));
  }

  function renderMenu() {
    const list = filtered();
    const ed = editorial();
    grid.classList.toggle("is-editorial", ed);
    grid.innerHTML = ed
      ? CONFIG.categories.map((cat, n) => chapterHtml(cat, n, list.filter((it) => it.category === cat.id))).join("")
      : list.map((it, i) => cardHtml(it, i)).join("");
    watchChapters();
    // fade images in once decoded (avoids a flash of half-loaded photos)
    $$(".card-media img", grid).forEach((img) => {
      if (!img.complete) {
        img.classList.add("is-loading");
        img.addEventListener("load", () => img.classList.remove("is-loading"), { once: true });
        img.addEventListener("error", () => img.classList.remove("is-loading"), { once: true });
      }
    });

    const drinksHere = categoryHasDrinks();
    const serve = drinksHere ? state.serve : "any";
    const catName = state.category === "all" ? "all categories" : catLabel(state.category);
    let msg = list.length + (serve !== "any" ? " " + serve + " drink" : " item") + (list.length === 1 ? "" : "s");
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

    serveFilter.hidden = !drinksHere;
    $$(".seg", serveFilter).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.serve === serve)));
  }

  // When a filter is changed from the sticky bar deep in the list, bring the top of the results back into view.
  function revealResults() {
    const header = $(".site-header");
    const offset = header.offsetHeight + catBar.offsetHeight;
    const top = statusEl.getBoundingClientRect().top;
    if (top < offset) window.scrollTo({ top: window.scrollY + top - offset - 4, behavior: reduceMotion ? "auto" : "smooth" });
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
      revealResults();
    });

    serveFilter.addEventListener("click", (e) => {
      const seg = e.target.closest(".seg");
      if (!seg) return;
      state.serve = seg.dataset.serve;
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
      state.category = "all"; state.favouritesOnly = false; state.query = ""; state.serve = "any";
      searchInput.value = ""; clearBtn.hidden = true;
      renderMenu();
      searchInput.focus();
    });

    $('[data-action="show-favourites"]').addEventListener("click", () => {
      closeMobileNav(false);
      state.favouritesOnly = true; state.category = "all"; state.query = ""; state.serve = "any";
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
    const sv = $("#modal-serve");
    sv.hidden = !isDrink(it);
    sv.className = "modal-serve serve-tag " + (serveOf(it).length === 2 ? "serve-both" : "serve-" + (serveOf(it)[0] || ""));
    sv.innerHTML = isDrink(it) ? serveOf(it).map((k) => ICON[k]).join("") + "<span>Served " + serveText(it).toLowerCase() + "</span>" : "";
    $(".modal-tags").hidden = av.hidden && sv.hidden;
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
    $(".featured-price").innerHTML = escapeHtml(formatPrice(it.price)) + serveTagHtml(it);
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

    // A short, quiet list of bestsellers under the featured item.
    const favs = items.filter((x) => x.badge === "BESTSELLER" && x.id !== it.id).slice(0, 4);
    $("#favs-block").hidden = favs.length === 0;
    $("#favs-list").innerHTML = favs.map((x) =>
      '<li><button type="button" class="favs-item" data-open="' + x.id + '" aria-haspopup="dialog">' +
        (x.image
          ? '<img src="' + IMG + x.image + '-800.webp" alt="" width="56" height="56" loading="lazy" decoding="async">'
          : '<span class="favs-ph" aria-hidden="true"></span>') +
        '<span class="favs-name">' + escapeHtml(x.name) + (isDrink(x) ? ' <span class="favs-serve">' + serveText(x) + "</span>" : "") + "</span>" +
        '<span class="favs-price">' + formatPrice(x.price) + "</span>" +
      "</button></li>").join("");
    $("#favs-list").addEventListener("click", (e) => {
      const b = e.target.closest("[data-open]");
      if (b) openModal(b.dataset.open, b);
    });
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
    const pourMedia = ((CONFIG.pour && CONFIG.pour.scenes) || []).flatMap((sc) => [sc.image, sc.staticImage]).filter(Boolean);
    const used = new Set(["hero-matcha-latte", "story-interior", "story-whisk"].concat(items.map((i) => i.image).filter(Boolean), pourMedia));
    const ref = "?utm_source=komore_demo&utm_medium=referral";
    $("#credit-list").innerHTML = [...used].filter((k) => CREDITS[k] && CREDITS[k].id).map((k) => {
      const c = CREDITS[k];
      const label = c.label || k.replace(/-/g, " ");
      const href = c.src === "pexels" ? "https://www.pexels.com/" + (c.kind === "video" ? "video" : "photo") + "/" + c.id + "/" : "https://unsplash.com/photos/" + c.id + ref;
      return "<li>" + escapeHtml(label) + ' — <a href="' + href + '" target="_blank" rel="noopener">' +
        escapeHtml(c.by) + (c.src === "pexels" ? " (Pexels)" : "") + "</a></li>";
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
  const darkRooms = ["#ritual", ".interlude", ".lineup", ".site-footer"].map((q) => $(q)).filter(Boolean);
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    // over the dark hero the header turns to ink too, so the cover reads as one picture
    // and over every other dark room of the page (the ritual, the interlude, the footer)
    const line = header.offsetHeight + 4;
    header.classList.toggle("on-ink", darkRooms.some((el) => { if (el.classList.contains("is-static")) return false; const r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line; }));
    // soft divider under the category bar only while it is stuck below the header
    const r = catBar.getBoundingClientRect();
    catBar.classList.toggle("is-stuck", r.top <= header.offsetHeight + 1 && grid.getBoundingClientRect().bottom > r.bottom);
  };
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

  /* ---------- The Komore Pour (scroll-driven ritual) ---------- */
  // The section is tall and its stage is sticky. Scroll position → progress 0..1 →
  // which scene is shown. Work per frame is tiny: a few opacity/transform writes, rAF-throttled,
  // and only while the section is near the screen. No scroll is ever captured or blocked.
  function setupPour() {
    const P = CONFIG.pour, section = $("#ritual");
    if (!P || !section) return;
    const scenes = P.scenes, N = scenes.length;
    $("#pour-jp").textContent = P.jp || "";
    $("#pour-title").textContent = P.title;
    // NAME-800 + NAME-1600 (w2 = real width of the large file when it is not 1600, e.g. a video frame)
    const srcset = (n, w2) => IMG + n + "-800.webp 800w, " + IMG + n + "-1600.webp " + (w2 && w2 < 1600 ? w2 : 1600) + "w" + (w2 === 2400 ? ", " + IMG + n + "-2400.webp 2400w" : "");
    $("#pour-media").innerHTML = scenes.map((sc, i) =>
      '<figure class="pour-shot" data-i="' + i + '" style="--focus:' + sc.focus + '">' +
        '<img src="' + IMG + sc.image + '-1600.webp" srcset="' + srcset(sc.image, sc.w2) + '" sizes="(min-width: 900px) 60vw, 100vw" alt="' + escapeHtml(sc.alt) + '"' +
        (i === 0 ? ' fetchpriority="low"' : "") + ' loading="lazy" decoding="async">' +
        (sc.video ? '<video muted loop playsinline preload="none" poster="' + IMG + sc.image + '-1600.webp" aria-hidden="true" data-src="' + escapeHtml(sc.video) + '"></video>' : "") +
      "</figure>").join("");
    $("#pour-texts").innerHTML = scenes.map((sc, i) =>
      '<div class="pour-text' + (i === 0 ? " is-active" : "") + '" data-i="' + i + '" id="pour-scene-' + sc.id + '">' +
        '<span class="pt-photo"><img src="' + IMG + (sc.staticImage || sc.image) + '-800.webp" srcset="' + srcset(sc.staticImage || sc.image, sc.staticImage ? 1600 : sc.w2) + '" sizes="(min-width: 900px) 50vw, 100vw" alt="' + escapeHtml(sc.alt) + '" loading="lazy" decoding="async"></span>' +
        '<span class="pt-no">' + sc.no + "</span>" +
        "<h3>" + escapeHtml(sc.title) + "</h3>" +
        '<span class="pt-jp" lang="ja">' + escapeHtml(sc.jp) + "</span>" +
        "<p>" + escapeHtml(sc.text) + "</p>" +
        (sc.cta ? '<a class="btn btn-primary" href="#menu" tabindex="-1">' + escapeHtml(sc.cta) + ' <span class="btn-arrow" aria-hidden="true">→</span></a>' : "") +
      "</div>").join("");
    $("#pour-steps").innerHTML = scenes.map((sc, i) =>
      '<li><button type="button" class="pour-step" data-i="' + i + '"' + (i === 0 ? ' aria-current="step"' : "") + ">" + sc.no + " · " + escapeHtml(sc.title) + "</button></li>").join("");

    const track = $("#pour-track");
    const shots = $$(".pour-shot", section), texts = $$(".pour-text", section), steps = $$(".pour-step", section);
    // on phones, use the phone crop
    const phoneMQ = window.matchMedia("(max-width: 899px)");
    const crop = () => shots.forEach((f, i) => f.style.setProperty("--focus", phoneMQ.matches ? scenes[i].focusMobile || scenes[i].focus : scenes[i].focus));
    crop(); phoneMQ.addEventListener("change", crop);

    if (reduceMotion) { section.classList.add("is-static"); texts.forEach((t) => { const a = $("a", t); if (a) a.removeAttribute("tabindex"); }); return; }

    // the stage's images can load as soon as the section approaches
    const warm = new IntersectionObserver((en) => { if (en[0].isIntersecting) { $$("img", section).forEach((im) => { im.loading = "eager"; }); warm.disconnect(); } }, { rootMargin: "120% 0px" });
    warm.observe(section);

    let active = -1, raf = 0, near = false;
    const smooth = (x) => x * x * (3 - 2 * x);
    function progress() {
      const r = track.getBoundingClientRect(), stage = track.firstElementChild.getBoundingClientRect().height;
      const run = r.height - stage;
      return run > 0 ? Math.min(1, Math.max(0, -(r.top - (window.innerHeight - stage)) / run)) : 0;
    }
    function frame() {
      raf = 0;
      const p = progress(), f = p * (N - 1);       // 0 .. N-1 across the section
      shots.forEach((shot, i) => {
        // each photo fades in over the half-scene before its turn and holds; later ones cover earlier ones
        const o = i === 0 ? 1 : smooth(Math.min(1, Math.max(0, (f - (i - 1)) / 0.55 - 0.45)));
        const local = Math.min(1, Math.max(0, f - i + 0.5));
        shot.style.opacity = o.toFixed(3);
        shot.style.transform = "scale(" + (1.1 - 0.1 * local).toFixed(4) + ") translateY(" + ((0.5 - local) * 2).toFixed(2) + "%)";
      });
      const idx = Math.min(N - 1, Math.round(f));
      if (idx !== active) {
        active = idx;
        texts.forEach((t, i) => { const on = i === idx; t.classList.toggle("is-active", on); t.setAttribute("aria-hidden", String(!on)); const a = $("a", t); if (a) a.tabIndex = on ? 0 : -1; });
        steps.forEach((b, i) => { if (i === idx) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
        shots.forEach((sh, i) => { const v = $("video", sh); if (!v) return; if (i === idx) { if (!v.src) { v.src = v.dataset.src; v.addEventListener("canplay", () => v.classList.add("is-ready"), { once: true }); } v.play().catch(() => {}); } else v.pause(); });
      }
      section.classList.toggle("is-moving", p > 0.02);
      const bar = $(".pour-bar i", section); if (bar) bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
    }
    const queue = () => { if (near && !raf) raf = requestAnimationFrame(frame); };
    new IntersectionObserver((en) => { near = en[0].isIntersecting; if (near) queue(); }, { rootMargin: "50% 0px" }).observe(section);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    frame();

    // the scene buttons scroll to that point of the ritual (keyboard and touch friendly)
    steps.forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i, r = track.getBoundingClientRect(), stage = track.firstElementChild.getBoundingClientRect().height;
      const top = window.scrollY + r.top - (window.innerHeight - stage) + (r.height - stage) * (i / (N - 1));
      window.scrollTo({ top: Math.ceil(top) + 2, behavior: "smooth" });
    }));
  }

  /* ---------- Hero photograph drifts a little slower than the page ---------- */
  function setupHeroDrift() {
    if (reduceMotion) return;
    const img = $(".hero-image"), hero = $("#home");
    if (!img || !hero) return;
    let raf = 0;
    // the photograph drifts slower than the page; the big KOMORE parts around the arch
    const f = () => { raf = 0; const y = window.scrollY; if (y > hero.offsetHeight * 1.2) return; img.style.setProperty("--hero-shift", (y * 0.12).toFixed(1) + "px"); hero.style.setProperty("--split", (y * 0.35).toFixed(1) + "px"); };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(f); }, { passive: true });
  }

  /* ---------- Campaign pieces: line-up cards, ticker and the hero price sticker ---------- */
  function renderCampaign() {
    // line-up: four drinks on coloured sets; each opens the same product modal as the menu
    const list = $("#lineup-list");
    const picks = (CONFIG.lineup || []).map((p) => ({ p, it: byId.get(p.id) })).filter((x) => x.it);
    if (list) {
      $("#lineup").hidden = picks.length === 0;
      list.innerHTML = picks.map(({ p, it }, i) =>
        '<li class="set-card" style="--set:' + escapeHtml(p.color || "#FBF8F1") + '">' +
          '<button type="button" class="set-btn" data-open="' + it.id + '" aria-haspopup="dialog" aria-label="' + escapeHtml(it.name + ", " + formatPrice(it.price) + ". View details") + '">' +
            '<span class="set-price" aria-hidden="true">' + formatPrice(it.price) + "</span>" +
            '<span class="set-photo">' + (it.image ? imgTag(it, { lazy: true, sizes: sizesFor(it.image, [["(min-width: 960px)", 24], ["", 48]]) }) : placeholder(it)) + "</span>" +
            '<span class="set-no" aria-hidden="true">' + String(i + 1).padStart(2, "0") + "</span>" +
            '<span class="set-name">' + escapeHtml(it.name) + "</span>" +
            '<span class="set-desc">' + escapeHtml((it.notes || []).slice(0, 2).join(" · ")) + "</span>" +
          "</button></li>").join("");
      list.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) openModal(b.dataset.open, b); });
    }
    // ticker: bestsellers and new things, repeated so the loop is seamless
    const tick = $("#ticker");
    if (tick) {
      const names = items.filter((x) => x.badge).map((x) => escapeHtml(x.name));
      const run = names.map((n, i) => n + (i % 3 === 2 ? ' <span class="tk-jp" lang="ja">一服</span>' : ' <span class="tk-dot">✺</span>')).join(" ");
      tick.innerHTML = "<span>" + run + ' <span class="tk-jp" lang="ja">抹茶</span></span><span>' + run + ' <span class="tk-jp" lang="ja">抹茶</span></span>';
      const tb = $("#ticker-b");
      if (tb) { const words = "Whisked to order ✦ Served without hurry ✦ <span class=\"tk-jp\" lang=\"ja\">木漏れ日</span> ✦ A little pause ✦ A lot of matcha ✦ "; tb.innerHTML = "<span>" + words + words + "</span><span>" + words + words + "</span>"; }
    }
    // the price sticker next to the hero drink
    const st = $("#hero-sticker"), sig = picks[0] && picks[0].it;
    if (st && sig) {
      st.innerHTML = '<span class="ps-price">' + formatPrice(sig.price) + '</span><span class="ps-label">signature</span>';
      st.setAttribute("aria-label", sig.name + ", " + formatPrice(sig.price) + ". View details");
      st.hidden = false;
      st.addEventListener("click", () => openModal(sig.id, st));
    }
  }

  /* ---------- Init ---------- */
  applyBrand();
  renderCategories();
  renderHeroIndex();
  bindMenu();
  renderMenu();
  updateFavCount(false);
  renderFeatured();
  renderCampaign();
  renderVisit();
  renderCredits();
  setupPour();
  setupHeroDrift();
  if (!favStore.available) showStorageNote();

  // expose a tiny hook for automated tests
  window.KOMORE = { state, openModal, closeModal };
})();
