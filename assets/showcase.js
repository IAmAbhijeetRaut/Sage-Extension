/* ============================================================
   Satori Tab — Horizontal Cover Flow Feature Showcase
   5 Tab View Showcase Images with Dynamic Category/Title Transitions,
   Desaturated Side Slides, Glowing Center Card & Touch Controls
   ============================================================ */

(function () {
  const SLIDES = [
    { id: 1, file: "dashboard", category: "OVERVIEW", title: "A calm new tab", desc: "This is what you see each time you open a new tab." },
    { id: 2, file: "day", category: "DASHBOARD", title: "Your day at a glance", desc: "Your notes, habits, favourite websites and the time. Put each one where you like it." },
    { id: 3, file: "wallpapers", category: "WALLPAPER", title: "Wallpapers that move", desc: "The light in the background moves slowly. Pick one of the two that come with it, or add your own video." },
    { id: 4, file: "focus", category: "FOCUS", title: "One task at a time", desc: "Set a timer and put on some rain. If you need a break, there is a breathing exercise too." },
    { id: 5, file: "minimal", category: "MINIMAL", title: "Only what you need", desc: "Just a quote and a search bar." },
    { id: 6, file: "news", category: "NEWS", title: "News without the noise", desc: "Pick the websites you like to read. Their latest stories show up on one page, without ads." }
  ];

  let currentIndex = 0;
  let isTransitioning = false;
  let autoPlayTimer = null;
  const AUTO_PLAY_DELAY = 4500;

  // DOM Elements
  const stage = document.getElementById("coverflow-stage");
  const catEl = document.getElementById("showcase-category");
  const titleEl = document.getElementById("showcase-title");
  const descEl = document.getElementById("showcase-desc");
  const counterEl = document.getElementById("showcase-counter");
  const progressEl = document.getElementById("showcase-progress");
  const prevBtn = document.getElementById("showcase-prev");
  const nextBtn = document.getElementById("showcase-next");
  const filterPills = document.querySelectorAll(".showcase-pill");

  if (!stage) return;

  // Each screen loads the size that fits it, so the browser hardly has to shrink the picture.
  function setPicture(img, slide, sizes) {
    img.sizes = sizes;
    img.srcset = [960, 1280, 1920, 2560].map((w) => `assets/slides/${slide.file}-${w}.webp ${w}w`).join(", ");
    img.src = `assets/slides/${slide.file}-1280.webp`;
    img.alt = `Satori Tab: ${slide.title}`;
  }

  // Update Dynamic Header Text
  function updateText(slide, idx) {
    const textWrapper = document.getElementById("showcase-text-wrap");
    const counterText = `${String(idx + 1).padStart(2, "0")} / ${String(SLIDES.length).padStart(2, "0")}`;

    if (textWrapper) {
      textWrapper.classList.add("fade-out");
      setTimeout(() => {
        if (catEl) catEl.textContent = slide.category;
        if (titleEl) titleEl.textContent = slide.title;
        if (descEl) descEl.textContent = slide.desc;
        if (counterEl) counterEl.textContent = counterText;
        textWrapper.classList.remove("fade-out");
      }, 160);
    } else {
      if (catEl) catEl.textContent = slide.category;
      if (titleEl) titleEl.textContent = slide.title;
      if (descEl) descEl.textContent = slide.desc;
      if (counterEl) counterEl.textContent = counterText;
    }
  }

  // Initialize cards in DOM
  function initCards() {
    stage.innerHTML = "";
    SLIDES.forEach((slide, idx) => {
      const card = document.createElement("div");
      card.className = "coverflow-card hidden";
      card.dataset.index = idx;

      const img = document.createElement("img");
      setPicture(img, slide, "(max-width: 640px) 86vw, (max-width: 900px) 80vw, (min-width: 1549px) 960px, 62vw");

      const open = document.createElement("button");
      open.type = "button";
      open.className = "card-open";
      open.setAttribute("aria-label", `See "${slide.title}" large`);
      open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';

      card.append(img, open);

      card.addEventListener("click", () => {
        if (idx !== currentIndex) {
          resetAutoPlay();
          goToSlide(idx);
        } else {
          openLarge();
        }
      });

      stage.appendChild(card);
    });
  }

  // Update card positions, classes, and styles
  function updatePositions(instant = false) {
    const total = SLIDES.length;
    const cards = stage.querySelectorAll(".coverflow-card");

    if (instant) {
      stage.classList.add("no-transition");
    }

    cards.forEach((card) => {
      const idx = parseInt(card.dataset.index, 10);
      let offset = idx - currentIndex;

      // Wrap around 5 slides circular distance
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      card.dataset.offset = offset;
      card.className = "coverflow-card";

      if (offset === 0) {
        card.classList.add("active");
      } else if (Math.abs(offset) <= 2) {
        if (offset < 0) {
          card.classList.add("side", "left", `pos-${Math.abs(offset)}`);
        } else {
          card.classList.add("side", "right", `pos-${offset}`);
        }
      } else {
        card.classList.add("hidden");
      }
    });

    if (instant) {
      void stage.offsetHeight;
      stage.classList.remove("no-transition");
    }

    if (progressEl) {
      const pct = ((currentIndex + 1) / total) * 100;
      progressEl.style.width = `${pct}%`;
    }

    updateText(SLIDES[currentIndex], currentIndex);
    showLarge();
    highlightActivePill();
  }

  function goToSlide(index) {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex = (index + SLIDES.length) % SLIDES.length;
    updatePositions(false);
    setTimeout(() => {
      isTransitioning = false;
    }, 400);
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  // The large view: a panel with the same margin on every side
  const large = document.createElement("dialog");
  large.className = "large-view";
  large.setAttribute("aria-label", "Pictures of Satori Tab");
  large.innerHTML = `
    <p class="large-title"><strong></strong><span></span></p>
    <button type="button" class="large-button large-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <button type="button" class="large-button large-prev" aria-label="Previous picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="large-picture"><img></div>
    <button type="button" class="large-button large-next" aria-label="Next picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  document.body.appendChild(large);
  const largePicture = large.querySelector(".large-picture");

  function showLarge() {
    if (!large.open) return;
    const slide = SLIDES[currentIndex];
    setPicture(large.querySelector("img"), slide, "(max-width: 640px) and (orientation: portrait) 230vw, min(100vw, 170vh)");
    largePicture.scrollLeft = 0;
    large.querySelector("strong").textContent = slide.title;
    large.querySelector("span").textContent = `${currentIndex + 1} of ${SLIDES.length}`;
  }

  function openLarge() {
    stopAutoPlay();
    // The scrollbar goes away; this keeps the page behind from jumping.
    document.documentElement.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
    large.showModal();
    showLarge();
  }

  large.querySelector(".large-close").addEventListener("click", () => large.close());
  large.querySelector(".large-prev").addEventListener("click", prevSlide);
  large.querySelector(".large-next").addEventListener("click", nextSlide);
  large.addEventListener("click", (e) => { if (e.target === large && !isInside(e)) large.close(); });
  large.addEventListener("close", () => {
    document.documentElement.style.paddingRight = "";
    startAutoPlay();
  });

  function isInside(e) {
    const box = large.getBoundingClientRect();
    return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  }

  // Category filter buttons
  function highlightActivePill() {
    const currentCat = SLIDES[currentIndex].category;
    filterPills.forEach((pill) => {
      const cat = pill.dataset.category;
      if (cat === "ALL") {
        pill.classList.toggle("active", currentIndex === 0);
      } else {
        pill.classList.toggle("active", currentCat === cat);
      }
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const targetCat = pill.dataset.category;
      resetAutoPlay();
      if (targetCat === "ALL") {
        goToSlide(0);
        return;
      }
      const firstMatch = SLIDES.findIndex((s) => s.category === targetCat);
      if (firstMatch !== -1) {
        goToSlide(firstMatch);
      }
    });
  });

  // Controls
  if (prevBtn) prevBtn.addEventListener("click", () => { resetAutoPlay(); prevSlide(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { resetAutoPlay(); nextSlide(); });

  // Auto-play
  function startAutoPlay() {
    stopAutoPlay();
    if (large.open) return;
    autoPlayTimer = setInterval(nextSlide, AUTO_PLAY_DELAY);
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  // Pause on hover
  const container = document.querySelector(".coverflow-container");
  if (container) {
    container.addEventListener("mouseenter", stopAutoPlay);
    container.addEventListener("mouseleave", startAutoPlay);
  }

  // Keyboard navigation
  window.addEventListener("keydown", (e) => {
    const rect = stage.getBoundingClientRect();
    const inView = large.open || (rect.top < window.innerHeight && rect.bottom > 0);
    if (inView) {
      if (e.key === "ArrowLeft") {
        resetAutoPlay();
        prevSlide();
      } else if (e.key === "ArrowRight") {
        resetAutoPlay();
        nextSlide();
      }
    }
  });

  // Touch & Swipe for Mobile
  let touchStartX = 0;
  let touchEndX = 0;

  [stage, large].forEach((area) => {
  area.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  area.addEventListener("touchend", (e) => {
    // On a phone the large picture is wider than the screen: there a swipe moves the picture.
    if (area === large && largePicture.scrollWidth > largePicture.clientWidth + 1) return;
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 35) {
      resetAutoPlay();
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  }, { passive: true });
  });

  // Initialize
  initCards();
  updatePositions(true);
  startAutoPlay();
})();
