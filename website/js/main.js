(function () {
  "use strict";

  var REPO = "rajdeepvaghela/BatteryTools";
  var RELEASE_API = "https://api.github.com/repos/" + REPO + "/releases/latest";
  var FALLBACK_VERSION = "1.1.0";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Sticky header ---------- */
  var header = $("#siteHeader");
  var onScroll = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  var navToggle = $("#navToggle");
  var navMenu = $("#navMenu");

  var closeNav = function () {
    navMenu.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  };

  navToggle.addEventListener("click", function () {
    var open = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  $$("a", navMenu).forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNav();
  });

  /* ---------- Scroll reveal ---------- */
  var revealItems = $$(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentElement.children).filter(function (node) {
          return node.classList && node.classList.contains("reveal");
        });
        var index = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(index * 70, 350) + "ms";
        el.classList.add("is-visible");
        observer.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- Screenshot tabs ---------- */
  var tabs = $$(".tab");
  var panels = $$(".panel");

  var selectTab = function (name) {
    tabs.forEach(function (tab) {
      var active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach(function (panel) {
      var active = panel.id === "panel-" + name;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
      if (active) {
        panel.style.animation = "none";
        void panel.offsetWidth;
        panel.style.animation = "";
      }
    });
  };

  tabs.forEach(function (tab, index) {
    tab.tabIndex = tab.classList.contains("is-active") ? 0 : -1;

    tab.addEventListener("click", function () { selectTab(tab.dataset.tab); });

    tab.addEventListener("keydown", function (event) {
      var dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      event.preventDefault();
      var next = (index + dir + tabs.length) % tabs.length;
      tabs[next].focus();
      selectTab(tabs[next].dataset.tab);
    });
  });

  /* ---------- Pointer glow on feature cards ---------- */
  $$(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width) * 100 + "%");
      card.style.setProperty("--my", ((event.clientY - rect.top) / rect.height) * 100 + "%");
    });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = $("#lightbox");
  var lightboxImage = $("#lightboxImage");
  var lightboxCaption = $("#lightboxCaption");
  var lightboxClose = $("#lightboxClose");
  var lastFocused = null;

  var openLightbox = function (src, caption, alt) {
    lastFocused = document.activeElement;
    lightboxImage.src = src;
    lightboxImage.alt = alt || caption || "Screenshot";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  var closeLightbox = function () {
    lightbox.hidden = true;
    lightboxImage.src = "";
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  $$("[data-lightbox]").forEach(function (node) {
    node.addEventListener("click", function () {
      var img = $("img", node);
      openLightbox(node.dataset.lightbox, node.dataset.caption, img ? img.alt : "");
    });
    node.setAttribute("tabindex", "0");
    node.setAttribute("role", "button");
    node.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        node.click();
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = String(new Date().getFullYear());

  /* ---------- Latest GitHub release ---------- */
  var formatSize = function (bytes) {
    if (!bytes || isNaN(bytes)) return "—";
    var mb = bytes / (1024 * 1024);
    return mb.toFixed(1) + " MB";
  };

  var setText = function (selector, text) {
    var node = $(selector);
    if (node) node.textContent = text;
  };

  var applyRelease = function (release) {
    var version = (release.tag_name || "").replace(/^v/i, "") || FALLBACK_VERSION;

    setText("#releasePill", "Latest release · v" + version);
    setText("#releaseVersion", version);

    var assets = release.assets || [];
    var wanted = {
      phone: /(^|-)app[-_]?release\.apk$/i,
      wear: /(wearable|wear)[-_]?release\.apk$/i
    };

    Object.keys(wanted).forEach(function (key) {
      var asset = assets.find(function (item) { return wanted[key].test(item.name); });
      if (!asset) return;

      var link = $('[data-download="' + key + '"]');
      if (link) link.href = asset.browser_download_url;

      var size = $('[data-size="' + key + '"]');
      if (size) size.textContent = formatSize(asset.size);
    });
  };

  var loadRelease = function () {
    if (!("fetch" in window)) return;

    fetch(RELEASE_API, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) throw new Error("GitHub API " + response.status);
        return response.json();
      })
      .then(applyRelease)
      .catch(function () {
        /* Static fallback links already point at /releases/latest/download/ */
        setText("#releasePill", "Latest release · v" + FALLBACK_VERSION);
      });
  };

  loadRelease();
})();
