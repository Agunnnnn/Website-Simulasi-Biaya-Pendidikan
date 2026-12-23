(() => {
  const header = document.getElementById("siteHeader");
  const desktopQuery = window.matchMedia("(min-width: 821px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SCROLL_THRESHOLD = 110;

  // Skeleton layar penuh saat halaman pertama dimuat.
  const pageLoader = document.getElementById("pageLoader");
  const loaderMarkup = pageLoader ? pageLoader.outerHTML : "";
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
      // Mobile memakai header ramping yang ikut tergulir; kapsul compact khusus desktop.
      if (!desktopQuery.matches) {
        header.classList.remove("is-compact", "is-open");
        header.classList.toggle("is-scrolled", scrolled);
        syncFocusable();
        return;
      }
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
      // Tutup header jika klik di luar: bukan di dalam headerBar dan bukan di collapseBtn
      const isClickInsideHeader = header.contains(event.target);
      const isClickOnToggle = collapseBtn && collapseBtn.contains(event.target);
      if (isClickInsideHeader && !isClickOnToggle) return;
      collapseHeader();
    });

    header.querySelectorAll(".nav-pill a, .header-cta").forEach((link) => {
      link.addEventListener("click", () => collapseHeader());
    });

    desktopQuery.addEventListener("change", () => {
      collapseHeader();
      updateHeader();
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

  let activeViewTransition = null;
  let requestedTheme = null;

  const switchTheme = (next, toggle) => {
    const fallback = () => {
      animateThemeChange();
      applyTheme(next);
    };
    if (reduceMotion.matches || typeof document.startViewTransition !== "function") {
      fallback();
      return;
    }
    // Transisi tumpang tindih bisa menahan renderer; ganti cepat pakai crossfade.
    if (activeViewTransition) {
      activeViewTransition.skipTransition();
      activeViewTransition = null;
      fallback();
      return;
    }
    try {
      const rect = toggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const transition = document.startViewTransition(() => applyTheme(next));
      activeViewTransition = transition;
      const clear = () => {
        if (activeViewTransition === transition) activeViewTransition = null;
      };
      transition.finished.then(clear, clear);
      transition.ready.then(() => {
        if (activeViewTransition !== transition) return;
        try {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 560, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        } catch (error) {
          // Transisi sudah selesai/dilewati; DOM tetap memakai tema baru.
        }
      }).catch(() => {});
    } catch (error) {
      fallback();
    }
  };

  themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const current = activeViewTransition && requestedTheme ? requestedTheme : root.dataset.theme;
      const next = current === "dark" ? "light" : "dark";
      themeChosen = true;
      requestedTheme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        // Tetap ganti tema untuk sesi ini meski penyimpanan diblokir.
      }
      switchTheme(next, toggle);
    });
  });

  darkQuery.addEventListener("change", (event) => {
    if (themeChosen || readSavedTheme()) return;
    animateThemeChange();
    applyTheme(event.matches ? "dark" : "light");
  });

  // Navigasi tab mobile: konten jadi skeleton, header & tab bar tetap terpasang.
  const tabbar = document.querySelector(".mobile-tabbar");
  const syncActiveTab = (targetPath) => {
    const links = tabbar?.querySelectorAll("a");
    if (!links) return;
    links.forEach((link) => {
      const linkPath = new URL(link.href, window.location.href).pathname;
      if (linkPath === targetPath) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };

  if (tabbar) {
    let navTimer;
    const showRouteSkeleton = () => {
      if (!loaderMarkup) return;
      const existing = document.getElementById("pageLoader");
      if (existing) {
        if (!existing.classList.contains("is-hidden")) return;
        existing.remove();
      }
      document.body.insertAdjacentHTML("afterbegin", loaderMarkup);
    };
    tabbar.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a");
      if (!link) return;
      const target = new URL(link.href, window.location.href);
      const current = new URL(window.location.href);
      if (target.pathname === current.pathname && target.search === current.search) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
        return;
      }
      if (reduceMotion.matches) return;
      event.preventDefault();
      syncActiveTab(target.pathname);
      showRouteSkeleton();
      window.clearTimeout(navTimer);
      navTimer = window.setTimeout(() => {
        window.location.href = link.href;
      }, 70);
    });
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      const staleLoader = document.getElementById("pageLoader");
      if (staleLoader) staleLoader.remove();
      syncActiveTab(window.location.pathname);
    });
  }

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
    syncActiveTab(window.location.pathname);
  });
})();
