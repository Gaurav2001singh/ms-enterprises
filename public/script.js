const DATA_URL = './data/machines.json';

const carousel = document.getElementById("carousel");
const detailsPanel = document.getElementById("detailsPanel");

let allMachines = [];
let filteredMachines = [];
let currentIndex = 0;

async function loadMachines() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    allMachines = data.filter((m) => m.IsActive);
    filteredMachines = [...allMachines];

    renderCarousel();
    initHeroAutoSlide(allMachines);
  } catch (err) {
    console.error("Error loading machines:", err);
    document.getElementById("machineName").textContent = "Unable to load machines.";
  }
}

function applyCategoryFilter(cat) {
  document.querySelectorAll(".filter-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.category === cat);
  });

  filteredMachines = cat === "All"
    ? [...allMachines]
    : allMachines.filter((m) => m.Category === cat);

  renderCarousel();
}

function renderCarousel() {
  if (!carousel) return;
  carousel.innerHTML = "";
  currentIndex = 0;

  if (filteredMachines.length === 0) {
    document.getElementById("machineName").textContent = "No machines in this category";
    document.getElementById("machinePrice").textContent = "";
    document.getElementById("machineSpecs").textContent = "";
    return;
  }

  filteredMachines.forEach((machine, index) => {
    const card = document.createElement("div");
    card.className = "slide-card";
    card.innerHTML = `<img src="${machine.ImagePath}" alt="${machine.MachineName}" />`;

    card.addEventListener("click", () => {
      if (index !== currentIndex) {
        currentIndex = index;
        updateSlides();
      }
    });

    // 3D Tilt on Mouse Move over Active Card
    card.addEventListener("mousemove", (e) => {
      if (!card.classList.contains("active")) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateZ(120px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      if (card.classList.contains("active")) card.style.transform = "";
    });

    carousel.appendChild(card);
  });

  updateSlides();
}

function updateSlides() {
  const cards = document.querySelectorAll(".slide-card");
  const total = filteredMachines.length;

  cards.forEach((card, i) => {
    card.className = "slide-card";
    card.style.transform = "";

    if (i === currentIndex) {
      card.classList.add("active");
    } else if (total > 1 && i === (currentIndex - 1 + total) % total) {
      card.classList.add("prev");
    } else if (total > 2 && i === (currentIndex + 1) % total) {
      card.classList.add("next");
    } else {
      card.classList.add("hidden");
    }
  });

  // Update Details & Price Card + Both WhatsApp Links
  detailsPanel.classList.add("updating");
  setTimeout(() => {
    const m = filteredMachines[currentIndex];
    document.getElementById("machineCategory").textContent = m.Category;
    document.getElementById("machineName").textContent = m.MachineName;
    document.getElementById("machinePrice").textContent = `${m.Price} / Piece`;
    document.getElementById("machineSpecs").textContent = m.Specs;

    const msg = encodeURIComponent(
      `Hello M S Enterprises, I want details and a quote for: ${m.MachineName} (${m.Price}).`
    );
    const ownerBtn = document.getElementById("whatsappOwnerBtn");
    const ceoBtn = document.getElementById("whatsappCeoBtn");

    if (ownerBtn) ownerBtn.href = `https://wa.me/919322791797?text=${msg}`;
    if (ceoBtn) ceoBtn.href = `https://wa.me/918108209032?text=${msg}`;

    detailsPanel.classList.remove("updating");
  }, 150);
}

function changeSlide(step) {
  if (filteredMachines.length === 0) return;
  currentIndex = (currentIndex + step + filteredMachines.length) % filteredMachines.length;
  updateSlides();
}

// Button & Touch Controls
document.getElementById("prevBtn")?.addEventListener("click", () => changeSlide(-1));
document.getElementById("nextBtn")?.addEventListener("click", () => changeSlide(1));

let touchStartX = 0;
const stage = document.getElementById("stage");
if (stage) {
  stage.addEventListener("touchstart", (e) => (touchStartX = e.changedTouches[0].screenX), { passive: true });
  stage.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 40) changeSlide(diff < 0 ? 1 : -1);
  }, { passive: true });
}

// Category Filter Buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyCategoryFilter(btn.dataset.category));
});

// Hero Applications Strip & Footer Quick-Filter Links
document.querySelectorAll("[data-filter], [data-footer-cat]").forEach((el) => {
  el.addEventListener("click", () => {
    const cat = el.dataset.filter || el.dataset.footerCat;
    applyCategoryFilter(cat);
    document.getElementById("machines")?.scrollIntoView({ behavior: "smooth" });
  });
});

// Mobile Navigation Toggle
function initMobileMenu() {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navLinks.classList.remove("open"));
  });
}

// Hero Machine Showcase Auto-Slide
let heroIndex = 0;
let heroInterval = null;

function initHeroAutoSlide(machines) {
  const heroImg = document.getElementById("heroShowcaseImg");
  const heroBadge = document.querySelector(".hero-image-badge span");
  const heroCard = document.querySelector(".hero-image-card");
  if (!heroImg || !heroBadge || !heroCard || !machines || machines.length === 0) return;

  heroImg.style.transition = "opacity 0.35s ease, transform 0.35s ease";

  const showHeroSlide = (index) => {
    const item = machines[index];
    const num = String(index + 1).padStart(2, "0");

    heroImg.style.opacity = "0";
    heroImg.style.transform = "scale(0.96)";

    setTimeout(() => {
      heroImg.src = item.ImagePath;
      heroImg.alt = item.MachineName;
      heroBadge.textContent = `${num} / ${item.MachineName.toUpperCase()}`;

      heroImg.style.opacity = "1";
      heroImg.style.transform = "scale(1)";
    }, 250);
  };

  const startTimer = () => {
    if (heroInterval) clearInterval(heroInterval);
    heroInterval = setInterval(() => {
      heroIndex = (heroIndex + 1) % machines.length;
      showHeroSlide(heroIndex);
    }, 3000);
  };

  showHeroSlide(heroIndex);
  startTimer();

  heroCard.style.cursor = "pointer";
  heroCard.addEventListener("mouseenter", () => clearInterval(heroInterval));
  heroCard.addEventListener("mouseleave", startTimer);
  heroCard.addEventListener("click", () => {
    const targetMachine = machines[heroIndex];
    applyCategoryFilter("All");
    const matchIdx = filteredMachines.findIndex((m) => m.MachineName === targetMachine.MachineName);
    if (matchIdx !== -1) {
      currentIndex = matchIdx;
      updateSlides();
    }
    document.getElementById("machines")?.scrollIntoView({ behavior: "smooth" });
  });
}

// Welcome Screen + Auto-Sliding Office & Workshop Backgrounds
function initWelcomeScreen() {
  const overlay = document.getElementById("welcomeOverlay");
  const enterBtn = document.getElementById("enterSiteBtn");
  const slides = document.querySelectorAll(".welcome-bg-slide");
  const eyebrow = document.getElementById("welcomeEyebrow");

  if (!overlay || !enterBtn) return;

  const slideLabels = [
    "01 / WELCOME TO OUR OFFICE  /  MUMBAI, INDIA",
    "02 / INSIDE OUR WORKSHOP  /  MUMBAI, INDIA",
    "03 / PRECISION ASSEMBLY FLOOR  /  MUMBAI, INDIA"
  ];

  let bgIndex = 0;
  let bgInterval = null;

  if (slides.length > 1) {
    bgInterval = setInterval(() => {
      slides[bgIndex].classList.remove("active");
      bgIndex = (bgIndex + 1) % slides.length;
      slides[bgIndex].classList.add("active");
      if (eyebrow && slideLabels[bgIndex]) {
        eyebrow.textContent = slideLabels[bgIndex];
      }
    }, 3000);
  }

  // Skip if already entered in this browser tab session
  if (sessionStorage.getItem("msEntered") === "true") {
    if (bgInterval) clearInterval(bgInterval);
    overlay.remove();
    document.body.classList.remove("welcome-locked");
    document.body.classList.add("site-revealed");
    return;
  }

  document.body.classList.add("welcome-locked");
  let isOpening = false;

  const openWebsite = () => {
    if (isOpening) return;
    isOpening = true;
    if (bgInterval) clearInterval(bgInterval);

    requestAnimationFrame(() => {
      overlay.classList.add("hide");
      document.body.classList.add("site-revealed");
    });

    sessionStorage.setItem("msEntered", "true");

    const finishTransition = (e) => {
      if (e && e.target !== overlay) return;
      document.body.classList.remove("welcome-locked");
      if (overlay.parentNode) overlay.remove();
    };

    overlay.addEventListener("transitionend", finishTransition, { once: true });
    setTimeout(finishTransition, 950);
  };

  enterBtn.addEventListener("click", openWebsite);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !isOpening) {
      openWebsite();
    }
  });
}

function initBuyingGuideSlideshow() {
  const container = document.getElementById("guideSlideshow");
  const slides = document.querySelectorAll(".guide-slide");
  const label = document.getElementById("guideSlideLabel");
  if (!container || slides.length < 2) return;

  const captions = [
    "01 / PRODUCTION WORKSHOP",
    "02 / PRECISION ASSEMBLY FLOOR"
  ];

  let idx = 0;
  let timer = null;

  const nextSlide = () => {
    slides[idx].classList.remove("active");
    idx = (idx + 1) % slides.length;
    slides[idx].classList.add("active");
    if (label && captions[idx]) {
      label.textContent = captions[idx];
    }
  };

  const start = () => {
    if (timer) clearInterval(timer);
    timer = setInterval(nextSlide, 3000);
  };

  start();

  container.addEventListener("mouseenter", () => clearInterval(timer));
  container.addEventListener("mouseleave", start);
}

// 2. CALL initBuyingGuideSlideshow() INSIDE BOTH BRANCHES BELOW
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initWelcomeScreen();
    initMobileMenu();
    initBuyingGuideSlideshow();
    loadMachines();
  });
} else {
  initWelcomeScreen();
  initMobileMenu();
  initBuyingGuideSlideshow();
  loadMachines();
}