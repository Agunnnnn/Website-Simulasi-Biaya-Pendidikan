(() => {
  const header = document.getElementById("siteHeader");
  const menu = document.getElementById("mobileMenu");
  const desktopQuery = window.matchMedia("(min-width: 821px)");
  const SCROLL_THRESHOLD = 110;

  if (header) {
    const headerBar = header.querySelector(".header-bar");
    const headerFull = header.querySelector(".header-full");
    const compactTrigger = document.getElementById("compactTrigger");
    const compactTheme = document.getElementById("themeToggleCompact");
    const collapseBtn = document.getElementById("collapseBtn");
    const menuBtn = document.getElementById("menuBtn");
    const menuClose = document.getElementById("menuClose");
    const pageRegions = Array.from(document.body.children).filter((el) => el !== menu);
    if (menu) menu.inert = true;

    const syncCompactA11y = () => {
      if (!compactTrigger) return;
      const mobile = !desktopQuery.matches;
      const menuOpen = !!(menu && menu.classList.contains("is-open"));
      compactTrigger.setAttribute("aria-controls", mobile ? "mobileMenu" : "primaryNav");
      compactTrigger.setAttribute("aria-label", mobile ? "Buka menu" : "Buka navigasi");
      compactTrigger.setAttribute("aria-expanded", String(mobile ? menuOpen : header.classList.contains("is-open")));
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

    const setMenu = (open) => {
      if (!menu) return;
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      pageRegions.forEach((el) => { el.inert = open; });
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      syncCompactA11y();
      document.body.classList.toggle("no-scroll", open);
      if (open) {
        if (menuClose) menuClose.focus();
      } else {
        const compact = header.classList.contains("is-compact");
        focusFirstVisible([compact && compactTrigger, menuBtn, compactTrigger, headerFull && headerFull.querySelector(".brand")]);
      }
    };

    const collapseHeader = (returnFocus = false) => {
      if (!header.classList.contains("is-open")) return;
      setExpanded(false);
      if (window.scrollY <= SCROLL_THRESHOLD) {
        header.classList.remove("is-compact", "is-scrolled");
      }
      syncFocusable();
      if (returnFocus) {
        focusFirstVisible([compactTrigger, menuBtn, headerFull && headerFull.querySelector(".brand")]);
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
          setMenu(true);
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

    if (menuBtn) menuBtn.addEventListener("click", () => setMenu(true));
    if (menuClose) menuClose.addEventListener("click", () => setMenu(false));

    if (menu) {
      menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
      });

      menu.addEventListener("keydown", (event) => {
        if (event.key !== "Tab" || !menu.classList.contains("is-open")) return;
        const focusable = Array.from(menu.querySelectorAll("a, button")).filter((el) => !el.hidden);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    }

    desktopQuery.addEventListener("change", () => {
      collapseHeader();
      if (desktopQuery.matches && menu && menu.classList.contains("is-open")) setMenu(false);
      syncCompactA11y();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (menu && menu.classList.contains("is-open")) {
        setMenu(false);
      } else if (header.classList.contains("is-open")) {
        collapseHeader(true);
      }
    });
  }

  // Tema terang / gelap
  const THEME_KEY = "edubiaya:tema";
  const root = document.documentElement;
  const themeToggles = document.querySelectorAll("[data-theme-toggle]");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let themeChosen = false;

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

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      themeChosen = true;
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
