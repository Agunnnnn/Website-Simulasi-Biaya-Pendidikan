(() => {
  const header = document.getElementById("siteHeader");
  const desktopQuery = window.matchMedia("(min-width: 821px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SCROLL_THRESHOLD = 110;

  // Skeleton layar penuh saat halaman pertama dimuat.
  const pageLoader = document.getElementById("pageLoader");
  if (pageLoader) {
    if (reduceMotion.matches) {
      pageLoader.remove();
    } else {
      const hideLoader = () => {
        pageLoader.classList.add("is-hidden");
        window.setTimeout(() => pageLoader.remove(), 450);
      };
      const scheduleHide = () => window.setTimeout(hideLoader, 300);
      if (document.readyState === "complete") scheduleHide();
      else window.addEventListener("load", scheduleHide, { once: true });
    }
  }

  if (header) {
    const headerBar = header.querySelector(".header-bar");
    const headerFull = header.querySelector(".header-full");
    const compactTrigger = document.getElementById("compactTrigger");
    const compactTheme = document.getElementById("themeToggleCompact");
    const collapseBtn = document.getElementById("collapseBtn");

    const syncCompactA11y = () => {
      if (!compactTrigger) return;
      if (desktopQuery.matches) {
        compactTrigger.setAttribute("aria-controls", "primaryNav");
        compactTrigger.setAttribute("aria-label", "Buka navigasi");
        compactTrigger.setAttribute("aria-expanded", String(header.classList.contains("is-open")));
      } else {
        compactTrigger.removeAttribute("aria-controls");
        compactTrigger.setAttribute("aria-label", "Kembali ke atas");
        compactTrigger.removeAttribute("aria-expanded");
      }
    };

    // Kontrol yang sedang tak terlihat tidak boleh ikut urutan Tab.
    const syncFocusable = () => {
      const compact = header.classList.contains("is-compact");
      const open = header.classList.contains("is-open");
      if (headerFull) headerFull.inert = compact && !open;
      if (compactTrigger) compactTrigger.inert = !compact || open;
      if (compactTheme) compactTheme.inert = !compact || open;
      syncCompactA11y();
    };

    const focusFirstVisible = (candidates) => {
      const target = candidates.find((el) => el && !el.inert && el.getClientRects().length > 0);
      if (target) target.focus();
    };

    const setExpanded = (open) => {
      header.classList.toggle("is-open", open);
      syncFocusable();
    };

    const collapseHeader = (returnFocus = false) => {
      if (!header.classList.contains("is-open")) return;
      setExpanded(false);
      if (window.scrollY <= SCROLL_THRESHOLD) {
        header.classList.remove("is-compact", "is-scrolled");
      }
      syncFocusable();
      if (returnFocus) {
        focusFirstVisible([compactTrigger, headerFull && headerFull.querySelector(".brand")]);
      }
    };

    const updateHeader = () => {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      const hadFocusInFull = !!headerFull && headerFull.contains(document.activeElement);
      collapseHeader(scrolled && header.contains(document.activeElement));
      header.classList.toggle("is-scrolled", scrolled);
      header.classList.toggle("is-compact", scrolled);
      syncFocusable();
      if (scrolled && hadFocusInFull && !header.classList.contains("is-open") && compactTrigger) {
        compactTrigger.focus({ preventScroll: true });
      }
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    if (compactTrigger) {
      compactTrigger.addEventListener("click", () => {
        if (!desktopQuery.matches) {
          window.scrollTo({ top: 0, behavior: "instant" });
          updateHeader();
          const brand = headerFull && headerFull.querySelector(".brand");
          if (brand && !brand.inert) brand.focus({ preventScroll: true });
          return;
        }
        header.classList.add("is-scrolled", "is-compact");
        setExpanded(true);
        const firstLink = header.querySelector(".nav-pill a");
        if (firstLink) firstLink.focus({ preventScroll: true });
      });
    }

    if (collapseBtn) {
      collapseBtn.addEventListener("click", () => collapseHeader(true));
    }

    document.addEventListener("click", (event) => {
      if (!header.classList.contains("is-open")) return;
      if (headerBar && headerBar.contains(event.target)) return;
      collapseHeader();
    });

    header.querySelectorAll(".nav-pill a, .header-cta").forEach((link) => {
      link.addEventListener("click", () => collapseHeader());
    });

    desktopQuery.addEventListener("change", () => {
      collapseHeader();
      syncCompactA11y();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (header.classList.contains("is-open")) collapseHeader(true);
    });
  }

  // Tema terang / gelap
  const THEME_KEY = "edubiaya:tema";
  const root = document.documentElement;
  const themeToggles = document.querySelectorAll("[data-theme-toggle]");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let themeChosen = false;
  let themeTransitionTimer;

  const readSavedTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (error) {
      return null;
    }
  };

  const applyTheme = (theme) => {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    themeToggles.forEach((toggle) => {
      toggle.setAttribute("aria-checked", String(dark));
      toggle.title = dark ? "Ganti ke mode terang" : "Ganti ke mode gelap";
    });
  };

  const animateThemeChange = () => {
    if (reduceMotion.matches) return;
    root.classList.add("theme-switching");
    // Paksa style lama terhitung dulu agar transisi warna berjalan.
    void root.offsetWidth;
    window.clearTimeout(themeTransitionTimer);
    themeTransitionTimer = window.setTimeout(() => {
      root.classList.remove("theme-switching");
    }, 420);
  };

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      themeChosen = true;
      animateThemeChange();
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        // Tetap ganti tema untuk sesi ini meski penyimpanan diblokir.
      }
      applyTheme(next);
    });
  });

  darkQuery.addEventListener("change", (event) => {
    if (themeChosen || readSavedTheme()) return;
    animateThemeChange();
    applyTheme(event.matches ? "dark" : "light");
  });

  // Accordion FAQ
  document.querySelectorAll(".faq-item").forEach((item) => {
    const toggle = item.querySelector(".faq-toggle");
    const panel = item.querySelector(".faq-panel");
    if (!toggle || !panel) return;

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen;
      item.classList.toggle("is-open", !isOpen);
    });
  });
})();
