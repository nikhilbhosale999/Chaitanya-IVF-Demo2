const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const progress = document.querySelector("[data-scroll-progress]");
const cursorLight = document.querySelector("[data-cursor-light]");
const carousel = document.querySelector("[data-carousel]");
const form = document.querySelector("[data-lead-form]");
const statusEl = document.querySelector("[data-form-status]");
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

if (window.lucide) {
  window.lucide.createIcons();
}

const setHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
};

const setScrollProgress = () => {
  if (!progress) return;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress.style.transform = `scaleX(${Math.min(Math.max(amount, 0), 1)})`;
};

const syncScrollState = () => {
  setHeaderState();
  setScrollProgress();
};

syncScrollState();
window.addEventListener("scroll", syncScrollState, { passive: true });

if (cursorLight && !reduceMotionQuery.matches) {
  window.addEventListener(
    "pointermove",
    (event) => {
      cursorLight.style.left = `${event.clientX}px`;
      cursorLight.style.top = `${event.clientY}px`;
    },
    { passive: true }
  );
}

const closeNav = () => {
  nav?.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Open menu");
};

const scrollToTarget = (hash, behavior = "smooth") => {
  const target = hash ? document.querySelector(hash) : null;

  if (!target) return;

  target.scrollIntoView({
    behavior: reduceMotionQuery.matches ? "auto" : behavior,
    block: "start",
  });
};

const settleHashScroll = (behavior = "auto") => {
  if (!window.location.hash) return;

  [40, 220, 700, 1400].forEach((delay) => {
    window.setTimeout(() => scrollToTarget(window.location.hash, behavior), delay);
  });
};

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    document.body.classList.toggle("nav-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeNav();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNav();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1120) {
      closeNav();
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");

    if (!hash || hash === "#") return;

    const target = document.querySelector(hash);

    if (!target) return;

    event.preventDefault();
    closeNav();
    history.pushState(null, "", hash);
    scrollToTarget(hash);
  });
});

window.addEventListener("hashchange", () => settleHashScroll("auto"));

window.addEventListener("load", () => settleHashScroll("auto"));

document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("load", () => settleHashScroll("auto"), { once: true });
});

const revealElements = document.querySelectorAll(".reveal");

revealElements.forEach((element, index) => {
  element.style.setProperty("--reveal-delay", `${Math.min(index * 45, 300)}ms`);
});

if ("IntersectionObserver" in window && !reduceMotionQuery.matches) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.12,
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const formatCount = (value, suffix) => {
  if (value >= 10000) {
    return `${Math.round(value / 1000)}k${suffix}`;
  }

  return `${Math.round(value)}${suffix}`;
};

const animateCount = (element) => {
  const target = Number(element.dataset.count);
  const suffix = element.dataset.countSuffix || "";

  if (!Number.isFinite(target)) return;

  if (reduceMotionQuery.matches) {
    element.textContent = formatCount(target, suffix);
    return;
  }

  const duration = 1250;
  const start = performance.now();

  const tick = (now) => {
    const progressAmount = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progressAmount, 3);
    element.textContent = formatCount(target * eased, suffix);

    if (progressAmount < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = formatCount(target, suffix);
    }
  };

  requestAnimationFrame(tick);
};

const countElements = document.querySelectorAll("[data-count]");

if ("IntersectionObserver" in window) {
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 }
  );

  countElements.forEach((element) => countObserver.observe(element));
} else {
  countElements.forEach(animateCount);
}

const tiltCards = document.querySelectorAll("[data-tilt-card]");
const canTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (canTilt && !reduceMotionQuery.matches) {
  tiltCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${y * -4.5}deg) rotateY(${
        x * 5.5
      }deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

if (carousel) {
  const scrollCarousel = (direction) => {
    const firstCard = carousel.querySelector(".doctor-card");
    const style = window.getComputedStyle(carousel);
    const gap = Number.parseFloat(style.columnGap || style.gap) || 20;
    const distance = firstCard ? firstCard.offsetWidth + gap : carousel.offsetWidth;

    carousel.scrollBy({
      left: direction * distance,
      behavior: reduceMotionQuery.matches ? "auto" : "smooth",
    });
  };

  document
    .querySelector("[data-carousel-prev]")
    ?.addEventListener("click", () => scrollCarousel(-1));
  document
    .querySelector("[data-carousel-next]")
    ?.addEventListener("click", () => scrollCarousel(1));
}

const validators = {
  fullName: (value) => value.trim().length >= 2 || "Please enter your full name.",
  contactNumber: (value) =>
    /^[6-9]\d{9}$/.test(value.replace(/\s+/g, "")) ||
    "Enter a valid 10-digit mobile number.",
  city: (value) => value.trim().length >= 2 || "Please enter your city.",
};

function setFieldError(field, message = "") {
  const wrapper = field.closest(".form-field");
  const error = wrapper?.querySelector("small");

  if (error) {
    error.textContent = message;
  }

  field.setAttribute("aria-invalid", message ? "true" : "false");
}

const syncFloatingLabels = () => {
  document.querySelectorAll(".form-field input").forEach((input) => {
    input.parentElement.classList.toggle("has-value", Boolean(input.value.trim()));
  });
};

document.querySelectorAll(".form-field input").forEach((input) => {
  input.addEventListener("input", () => {
    syncFloatingLabels();
    setFieldError(input);
  });
  input.addEventListener("blur", syncFloatingLabels);
});

syncFloatingLabels();

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  let isValid = true;

  if (statusEl) {
    statusEl.textContent = "";
  }

  Object.entries(validators).forEach(([name, validate]) => {
    const field = form.elements[name];
    const result = validate(field.value);
    const message = result === true ? "" : result;

    setFieldError(field, message);
    isValid = isValid && result === true;
  });

  if (!isValid) return;

  if (statusEl) {
    statusEl.textContent = "Thank you. Our care team will call you shortly.";
  }

  form.reset();
  syncFloatingLabels();
});
