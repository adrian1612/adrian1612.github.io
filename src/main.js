import "./styles.css";

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("#header");
  const toggle = document.querySelector(".header-toggle");
  const navLinks = [...document.querySelectorAll("#navmenu a[href^='#']")];
  const scrollTop = document.querySelector("#scroll-top");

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

  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const slides = [...gallery.querySelectorAll(".gallery-slide")];
    const previous = gallery.querySelector("[data-gallery-prev]");
    const next = gallery.querySelector("[data-gallery-next]");
    const currentLabel = gallery.querySelector("[data-gallery-current]");
    const totalLabel = gallery.querySelector("[data-gallery-total]");
    let activeIndex = 0;

    if (totalLabel) totalLabel.textContent = String(slides.length).padStart(2, "0");

    function showSlide(index) {
      if (!slides.length) return;
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => {
        const active = slideIndex === activeIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      if (currentLabel) currentLabel.textContent = String(activeIndex + 1).padStart(2, "0");
      if (previous) previous.disabled = slides.length < 2;
      if (next) next.disabled = slides.length < 2;
    }

    previous?.addEventListener("click", () => showSlide(activeIndex - 1));
    next?.addEventListener("click", () => showSlide(activeIndex + 1));
    showSlide(0);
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
