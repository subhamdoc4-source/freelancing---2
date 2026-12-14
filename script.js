document.addEventListener("DOMContentLoaded", () => {
  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile navigation drawer
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // Horizontal slider helper (Rooms & Bike Rentals)
  const bindSlider = (trackId, prevId, nextId, itemSelector, gap) => {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);

    if (!track || !prevBtn || !nextBtn) return;

    const getStep = () => {
      const card = track.querySelector(itemSelector);
      return card ? card.getBoundingClientRect().width + gap : 340;
    };

    prevBtn.addEventListener("click", () => {
      track.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      track.scrollBy({ left: getStep(), behavior: "smooth" });
    });
  };

  bindSlider("roomsTrack", "roomPrev", "roomNext", ".room-card", 24);

  // Curved Center-Focus Bike Rentals Carousel
  const stage = document.getElementById("bikesStage");
  const bikePrev = document.getElementById("bikePrev");
  const bikeNext = document.getElementById("bikeNext");

  if (stage && bikePrev && bikeNext) {
    const slides = Array.from(stage.querySelectorAll(".bike-slide"));
    const total = slides.length;
    let activeIdx = 0;

    const nameEl = document.getElementById("bikeDetailName");
    const mileageEl = document.getElementById("bikeDetailMileage");
    const helmetEl = document.getElementById("bikeDetailHelmet");
    const ccEl = document.getElementById("bikeDetailCc");
    const extraEl = document.getElementById("bikeDetailExtra");
    const ctaEl = document.getElementById("bikeDetailCta");
    const learnEl = document.getElementById("bikeLearnCta");

    const renderCarousel = () => {
      const w = window.innerWidth;
      const spreadX = w <= 768 ? 170 : w <= 1024 ? 260 : 350;
      const outerX = w <= 768 ? 310 : w <= 1024 ? 460 : 630;

      slides.forEach((slide, i) => {
        let diff = (i - activeIdx + total) % total;
        if (diff > total / 2) diff -= total;

        const abs = Math.abs(diff);
        const sign = diff < 0 ? -1 : 1;

        if (diff === 0) {
          slide.style.transform = "translate(-50%, -50%) translateX(0px) translateY(0px) scale(1.16)";
          slide.style.opacity = "1";
          slide.style.filter = "none";
          slide.style.zIndex = "5";
        } else if (abs === 1) {
          slide.style.transform = `translate(-50%, -50%) translateX(${sign * spreadX}px) translateY(28px) scale(0.74)`;
          slide.style.opacity = "0.52";
          slide.style.filter = "blur(2.4px)";
          slide.style.zIndex = "3";
        } else {
          slide.style.transform = `translate(-50%, -50%) translateX(${sign * outerX}px) translateY(58px) scale(0.54)`;
          slide.style.opacity = "0.14";
          slide.style.filter = "blur(4.5px)";
          slide.style.zIndex = "1";
        }
      });

      const active = slides[activeIdx];
      if (active) {
        if (nameEl) nameEl.textContent = active.dataset.name || "";
        if (mileageEl) mileageEl.textContent = active.dataset.mileage || "";
        if (helmetEl) helmetEl.textContent = active.dataset.helmet || "";
        if (ccEl) ccEl.textContent = active.dataset.cc || "";
        if (extraEl) extraEl.textContent = active.dataset.extra || "";
        if (ctaEl && active.dataset.wa) ctaEl.href = active.dataset.wa;
        if (learnEl && active.dataset.name) {
          const msg = `Hi The Goodmen! I'd like to learn more about renting the ${active.dataset.name} (routes, deposit, & multi-day rates).`;
          learnEl.href = `https://wa.me/917018900509?text=${encodeURIComponent(msg)}`;
        }
      }
    };

    bikePrev.addEventListener("click", () => {
      activeIdx = (activeIdx - 1 + total) % total;
      renderCarousel();
    });

    bikeNext.addEventListener("click", () => {
      activeIdx = (activeIdx + 1) % total;
      renderCarousel();
    });

    slides.forEach((slide, i) => {
      slide.addEventListener("click", () => {
        if (i !== activeIdx) {
          activeIdx = i;
          renderCarousel();
        }
      });
    });

    window.addEventListener("resize", renderCarousel);
    renderCarousel();
  }

  // Continuous Automatic Google Reviews Slider (never stops)
  const reviewsMarquee = document.getElementById("reviewsMarquee");
  const reviewsTrack = document.getElementById("reviewsTrack");

  if (reviewsMarquee && reviewsTrack) {
    const originalCards = Array.from(reviewsTrack.children);
    originalCards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      reviewsTrack.appendChild(clone);
    });

    let offset = 0;
    const speed = 0.72;

    const tick = () => {
      offset += speed;
      const halfWidth = reviewsTrack.scrollWidth / 2;
      if (halfWidth > 0 && offset >= halfWidth) {
        offset -= halfWidth;
      }
      reviewsTrack.style.transform = `translate3d(${-offset}px, 0, 0)`;
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  // Per-room multi-photo sliders (rooms.html)
  document.querySelectorAll(".room-slider").forEach((slider) => {
    const track = slider.querySelector(".room-slides-track");
    const imgs = track ? Array.from(track.querySelectorAll("img")) : [];
    const prev = slider.querySelector(".room-slide-prev");
    const next = slider.querySelector(".room-slide-next");
    const dotsWrap = slider.querySelector(".room-dots");
    if (!track || imgs.length === 0) return;

    let idx = 0;
    const dots = [];
    if (dotsWrap) {
      imgs.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "room-dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Photo ${i + 1}`);
        dot.addEventListener("click", () => goTo(i));
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    const goTo = (n) => {
      idx = (n + imgs.length) % imgs.length;
      track.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    };

    if (prev) prev.addEventListener("click", () => goTo(idx - 1));
    if (next) next.addEventListener("click", () => goTo(idx + 1));
  });

  // Contact page WhatsApp prefill form
  const contactForm = document.getElementById("contactWaForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("cName")?.value || "").trim();
      const phone = (document.getElementById("cPhone")?.value || "").trim();
      const topic = (document.getElementById("cTopic")?.value || "General Inquiry").trim();
      const msg = (document.getElementById("cMsg")?.value || "").trim();
      const lines = [
        "Hi The Goodmen Café & Lodge!",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Looking For: ${topic}`,
      ];
      if (msg) lines.push(`Message: ${msg}`);
      const text = encodeURIComponent(lines.join("\n"));
      window.open(`https://wa.me/917018900509?text=${text}`, "_blank", "noopener,noreferrer");
    });
  }
});
