const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const revealItems = document.querySelectorAll(".reveal");
const brokenImages = document.querySelectorAll("img");
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const staggeredGroups = document.querySelectorAll(
  ".service-grid, .doctor-track, .location-grid"
);

if (!motionQuery.matches) {
  staggeredGroups.forEach((group) => {
    group.querySelectorAll(".reveal").forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${Math.min(index * 65, 260)}ms`);
    });
  });
}

const closeMenu = () => {
  if (!menuToggle || !navLinks) {
    return;
  }

  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
};

const setHeaderState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle("scrolled", window.scrollY > 18);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("open")) {
      return;
    }

    if (event.target.closest(".nav-shell")) {
      return;
    }

    closeMenu();
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -70px 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const hideBrokenImage = (img) => {
  img.classList.add("is-broken");
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
};

brokenImages.forEach((img) => {
  img.addEventListener(
    "error",
    () => {
      hideBrokenImage(img);
    },
    { once: true }
  );

  if (img.complete && img.naturalWidth === 0) {
    hideBrokenImage(img);
  }
});

// Mouse-only light follows the pointer without doing work on touch devices.
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !motionQuery.matches) {
  let framePending = false;
  let pointerX = 50;
  let pointerY = 20;

  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = (event.clientX / window.innerWidth) * 100;
      pointerY = (event.clientY / window.innerHeight) * 100;

      if (framePending) {
        return;
      }

      framePending = true;
      window.requestAnimationFrame(() => {
        document.body.style.setProperty("--cursor-x", `${pointerX}%`);
        document.body.style.setProperty("--cursor-y", `${pointerY}%`);
        framePending = false;
      });
    },
    { passive: true }
  );
}

// ===== Liquid touch and motion =====
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const add = (parent, tag, cls) => {
    const el = document.createElement(tag);
    el.className = cls;
    parent.appendChild(el);
    return el;
  };

  const hero = document.querySelector(".hero");
  if (hero) {
    add(hero, "div", "blob one");
    add(hero, "div", "blob two");
    hero.insertAdjacentHTML("beforeend", '<svg class="wave" viewBox="0 0 1200 46" preserveAspectRatio="none" aria-hidden="true"><path fill="#f7f2e8" d="M0 24Q150 0 300 24T600 24T900 24T1200 24V46H0Z"/></svg>');
  }

  const bar = add(document.body, "div", "scroll-bar");
  const call = add(document.body, "a", "call-float");
  call.href = "tel:+919400316051";
  call.textContent = "Call now";
  const contact = document.querySelector("#contact");

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    const atEnd = contact && contact.getBoundingClientRect().top < window.innerHeight;
    call.classList.toggle("hide", window.scrollY < 300 || atEnd);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (calm) return;

  window.addEventListener("pointerdown", (e) => {
    const r = add(document.body, "span", "ripple");
    r.style.left = `${e.clientX}px`;
    r.style.top = `${e.clientY}px`;
    r.addEventListener("animationend", () => r.remove());
  }, { passive: true });

  // 3D tilt on laptop
  if (fine) {
    document.querySelectorAll(".service-card, .doctor-card, .location-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        card.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 10}deg`;
        card.style.translate = "0 -6px";
      });
      card.addEventListener("pointerleave", () => {
        card.style.rotate = "";
        card.style.translate = "";
      });
    });
  }
})();

// Treatment pills: tap to jump to the matching card
(() => {
  const pills = document.querySelectorAll(".treatment-marquee button");
  const cards = [...document.querySelectorAll(".service-card")];
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const word = pill.textContent.trim().replace("Implants", "Full Mouth Implants");
      const card = cards.find((c) => c.querySelector("h3").textContent.includes(word));
      if (!card) return;
      pills.forEach((p) => p.classList.toggle("active", p === pill));
      cards.forEach((c) => c.classList.toggle("picked", c === card));
      card.classList.add("visible");
      card.scrollIntoView({ block: "center" });
    });
  });
})();
