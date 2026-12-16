document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("#header");
  const toggle = document.querySelector(".header-toggle");
  const navLinks = [...document.querySelectorAll("#navmenu a[href^='#']")];
  const scrollTop = document.querySelector("#scroll-top");

  // Theme preference: dark, light, or the visitor's operating-system setting.
  const themeTrigger = document.querySelector(".appearance-trigger");
  const themeMenu = document.querySelector("#appearance-menu");
  const themeOptions = [...document.querySelectorAll("[data-theme-choice]")];
  const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeStorageKey = "portfolio-theme";
  const allowedThemes = new Set(["dark", "light", "system"]);

  function getThemePreference() {
    try {
      const saved = localStorage.getItem(themeStorageKey);
      return allowedThemes.has(saved) ? saved : "dark";
    } catch {
      return "dark";
    }
  }

  let themePreference = getThemePreference();

  function applyTheme(preference) {
    const resolvedTheme = preference === "system"
      ? (themeMedia.matches ? "dark" : "light")
      : preference;
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.themePreference = preference;
    if (themeMeta) {
      themeMeta.setAttribute("content", resolvedTheme === "dark" ? "#0b1420" : "#f3f6f9");
    }

    themeOptions.forEach((option) => {
      option.setAttribute("aria-pressed", String(option.dataset.themeChoice === preference));
    });

    if (themeTrigger) {
      const icon = themeTrigger.querySelector("i:first-child");
      if (icon) {
        icon.className = resolvedTheme === "dark"
          ? "fa-solid fa-moon"
          : "fa-solid fa-sun";
      }
      themeTrigger.setAttribute(
        "aria-label",
        `Color theme: ${preference === "system" ? "System" : preference === "light" ? "Light Slate" : "Midnight Slate"}. Change color theme.`
      );
    }
  }

  function closeThemeMenu(restoreFocus = false) {
    if (!themeMenu || !themeTrigger) return;
    themeMenu.hidden = true;
    themeTrigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) themeTrigger.focus();
  }

  themeTrigger?.addEventListener("click", () => {
    const isOpen = themeTrigger.getAttribute("aria-expanded") === "true";
    themeTrigger.setAttribute("aria-expanded", String(!isOpen));
    if (themeMenu) themeMenu.hidden = isOpen;
  });

  themeOptions.forEach((option) => {
    option.addEventListener("click", () => {
      const preference = option.dataset.themeChoice;
      if (!allowedThemes.has(preference)) return;
      themePreference = preference;
      applyTheme(themePreference);
      try {
        localStorage.setItem(themeStorageKey, themePreference);
      } catch {
        // Theme selection still works for this page when storage is unavailable.
      }
      closeThemeMenu(true);
    });
  });

  document.addEventListener("click", (event) => {
    if (
      themeMenu &&
      themeTrigger &&
      !themeMenu.hidden &&
      !event.target.closest(".appearance-item")
    ) {
      closeThemeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && themeMenu && !themeMenu.hidden) {
      closeThemeMenu(true);
    }
  });

  themeMedia.addEventListener?.("change", () => {
    if (themePreference === "system") applyTheme("system");
  });
  applyTheme(themePreference);


  // Accessible photo gallery with a native modal dialog and keyboard navigation.
  const galleryDialog = document.querySelector("#gallery-lightbox");
  const galleryItems = [...document.querySelectorAll("[data-gallery-index]")];
  const galleryImage = galleryDialog?.querySelector(".gallery-viewer-image");
  const galleryCaption = galleryDialog?.querySelector("#gallery-caption");
  const galleryClose = galleryDialog?.querySelector(".gallery-close");
  const galleryPrevious = galleryDialog?.querySelector(".gallery-previous");
  const galleryNext = galleryDialog?.querySelector(".gallery-next");
  const galleryPhotos = [{"number":11,"src":"/assets/img/Image%20%2811%29.jpg"},{"number":12,"src":"/assets/img/Image%20%2812%29.jpg"},{"number":13,"src":"/assets/img/Image%20%2813%29.jpg"},{"number":14,"src":"/assets/img/Image%20%2814%29.jpg"},{"number":15,"src":"/assets/img/Image%20%2815%29.jpg"},{"number":16,"src":"/assets/img/Image%20%2816%29.jpg"},{"number":17,"src":"/assets/img/Image%20%2817%29.jpg"},{"number":18,"src":"/assets/img/Image%20%2818%29.jpg"},{"number":19,"src":"/assets/img/Image%20%2819%29.jpg"},{"number":20,"src":"/assets/img/Image%20%2820%29.jpg"}];
  let activeGalleryIndex = 0;

  function showGalleryPhoto(index) {
    if (!galleryImage || !galleryCaption || !galleryPhotos.length) return;
    activeGalleryIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    const photo = galleryPhotos[activeGalleryIndex];
    galleryImage.src = photo.src;
    galleryImage.alt = `Gallery photo ${photo.number}`;
    galleryCaption.textContent = `Photo ${photo.number} of 20`;
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      showGalleryPhoto(Number(item.dataset.galleryIndex));
      if (!galleryDialog?.open) galleryDialog?.showModal();
      galleryClose?.focus();
    });
  });

  galleryClose?.addEventListener("click", () => galleryDialog?.close());
  galleryPrevious?.addEventListener("click", () => showGalleryPhoto(activeGalleryIndex - 1));
  galleryNext?.addEventListener("click", () => showGalleryPhoto(activeGalleryIndex + 1));
  galleryDialog?.addEventListener("click", (event) => {
    if (event.target === galleryDialog) galleryDialog.close();
  });
  galleryDialog?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showGalleryPhoto(activeGalleryIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showGalleryPhoto(activeGalleryIndex + 1);
    }
  });

  function closeNavigation(restoreFocus = false) {
    if (!header || !toggle) return;
    header.classList.remove("header-show");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    if (restoreFocus) toggle.focus();
  }

  toggle?.addEventListener("click", () => {
    const isOpen = header.classList.toggle("header-show");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => closeNavigation());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header?.classList.contains("header-show")) {
      closeNavigation(true);
    }
  });

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${visible.target.id}`;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.15, 0.35] });

    sections.forEach((section) => observer.observe(section));
  }

  function updateScrollTop() {
    scrollTop?.classList.toggle("is-visible", window.scrollY > 500);
  }

  window.addEventListener("scroll", updateScrollTop, { passive: true });
  scrollTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  updateScrollTop();

  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());
});
