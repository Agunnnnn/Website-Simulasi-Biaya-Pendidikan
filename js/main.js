(() => {
  const header = document.getElementById("siteHeader");
  const menu = document.getElementById("mobileMenu");
  const desktopQuery = window.matchMedia("(min-width: 821px)");
  const SCROLL_THRESHOLD = 110;

  if (header) {
    const headerBar = header.querySelector(".header-bar");
    const compactTrigger = document.getElementById("compactTrigger");
    const collapseBtn = document.getElementById("collapseBtn");
    const menuBtn = document.getElementById("menuBtn");
    const menuClose = document.getElementById("menuClose");

    const setExpanded = (open) => {
      header.classList.toggle("is-open", open);
      if (compactTrigger) compactTrigger.setAttribute("aria-expanded", String(open));
    };

    const setMenu = (open) => {
      if (!menu) return;
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("no-scroll", open);
      if (open) {
        if (menuClose) menuClose.focus();
      } else {
        const trigger = header.classList.contains("is-compact") && compactTrigger ? compactTrigger : menuBtn;
        if (trigger) trigger.focus();
      }
    };

    const collapseHeader = (returnFocus = false) => {
      if (!header.classList.contains("is-open")) return;
      setExpanded(false);
      if (window.scrollY <= SCROLL_THRESHOLD) {
        header.classList.remove("is-compact", "is-scrolled");
      }
      if (returnFocus && compactTrigger) compactTrigger.focus();
    };

    const updateHeader = () => {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      collapseHeader(scrolled && header.contains(document.activeElement));
      header.classList.toggle("is-scrolled", scrolled);
      header.classList.toggle("is-compact", scrolled);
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
