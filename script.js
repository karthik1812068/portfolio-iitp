(function () {
  "use strict";

  const phrases = [
    "Microwave signal classification · 232 features",
    "Full-stack campus dashboards · JWT + MongoDB",
    "Groq-powered AI mentor on Hugging Face",
    "10 ML models · LOOCV · ~90% accuracy",
  ];

  // ——— Typed hero text ———
  const typedEl = document.getElementById("typedText");
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    const current = phrases[phraseIndex];
    const displayed = deleting
      ? current.substring(0, charIndex - 1)
      : current.substring(0, charIndex + 1);

    typedEl.textContent = displayed;

    if (!deleting && charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 2200);
      return;
    }

    if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }

    charIndex = deleting ? charIndex - 1 : charIndex + 1;
    const speed = deleting ? 28 : 42;
    setTimeout(typeLoop, speed);
  }

  if (typedEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTimeout(typeLoop, 800);
  } else if (typedEl) {
    typedEl.textContent = phrases[0];
  }

  // ——— Nav scroll + mobile menu ———
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");

  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // ——— Cursor glow ———
  const glow = document.querySelector(".cursor-glow");
  let glowX = 0;
  let glowY = 0;
  let targetX = 0;
  let targetY = 0;

  document.addEventListener("mousemove", (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function animateGlow() {
    glowX += (targetX - glowX) * 0.08;
    glowY += (targetY - glowY) * 0.08;
    glow.style.left = glowX + "px";
    glow.style.top = glowY + "px";
    requestAnimationFrame(animateGlow);
  }

  if (glow && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    animateGlow();
  } else if (glow) {
    glow.style.display = "none";
  }

  // ——— Scroll reveal ———
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  // ——— Skill bars ———
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const fill = entry.target.querySelector(".skill-fill");
        if (fill) {
          const w = fill.getAttribute("data-width") || "80";
          fill.style.width = w + "%";
        }
        skillObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll(".skill-card").forEach((card) => skillObserver.observe(card));

  // ——— Counter animation ———
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10);
        if (Number.isNaN(target)) return;

        let current = 0;
        const step = Math.max(1, Math.floor(target / 40));
        const tick = () => {
          current += step;
          if (current >= target) {
            el.textContent = target;
            return;
          }
          el.textContent = current;
          requestAnimationFrame(tick);
        };
        tick();
        statObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll(".stat-value[data-count]").forEach((el) => statObserver.observe(el));

  // ——— Subtle card tilt ———
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // ——— Card energy field (follows cursor on cards) ———
  document.querySelectorAll(
    ".skill-card, .project-card, .cert-card, .contact-card, .about-card"
  ).forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--card-mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      card.style.setProperty("--card-my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });

  // ——— Contact form → mailto ———
  const form = document.getElementById("contactForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(
      `${message}\n\n---\nFrom: ${name}\nReply-to: ${email}`
    );
    window.location.href = `mailto:112301039@smail.iitpkd.ac.in?subject=${subject}&body=${body}`;
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  // ——— Profile photo: hide fallback when image loads ———
  const profilePhoto = document.querySelector(".profile-photo");
  if (profilePhoto) {
    const fallback = profilePhoto.nextElementSibling;
    const showFallback = () => {
      profilePhoto.style.display = "none";
      if (fallback?.classList.contains("profile-fallback")) {
        fallback.style.display = "flex";
        fallback.setAttribute("aria-hidden", "false");
      }
    };
    const hideFallback = () => {
      profilePhoto.style.display = "";
      if (fallback?.classList.contains("profile-fallback")) {
        fallback.style.display = "none";
        fallback.setAttribute("aria-hidden", "true");
      }
    };
    profilePhoto.addEventListener("load", hideFallback);
    profilePhoto.addEventListener("error", showFallback);
    if (profilePhoto.complete && profilePhoto.naturalWidth > 0) {
      hideFallback();
    } else if (profilePhoto.complete) {
      showFallback();
    }
  }
})();
