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
  let queued = false;
  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onScroll(); });
  }, { passive: true });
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
  pills.forEach((p) => (p.dataset.name = p.textContent.trim()));
  const cards = [...document.querySelectorAll(".service-card")];
  cards.forEach((c) => (c.dataset.name = c.querySelector("h3").textContent.trim()));
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const word = pill.dataset.name.replace("Implants", "Full Mouth Implants");
      const card = cards.find((c) => c.dataset.name.includes(word));
      if (!card) return;
      pills.forEach((p) => p.classList.toggle("active", p === pill));
      cards.forEach((c) => c.classList.toggle("picked", c === card));
      card.classList.add("visible");
      card.scrollIntoView({ block: "center" });
    });
  });
})();

// Treatment details popup
(() => {
  const info = {
    "Root Canal Treatment": ["Removes infected tissue from inside a tooth so the natural tooth can be saved.", "Toothache, lasting sensitivity to hot or cold, swelling or a deep cavity.", "Usually 1 to 3 visits. The area is numbed first. A crown is often advised afterwards."],
    "Teeth Whitening": ["Lightens stains to give a brighter shade.", "Stains from tea, coffee, tobacco or age.", "Often one visit of about an hour. Short-term sensitivity can happen. Fillings and crowns do not change colour."],
    "Full Mouth Implants": ["Fixed or removable teeth supported by implants in the jaw.", "People missing most or all of their teeth.", "Done in stages, often over several months. Scans check bone and health first."],
    "Extractions & Wisdom Teeth": ["Removal of a damaged, crowded or impacted tooth.", "Pain, infection, or wisdom teeth that cannot come out properly.", "Usually one visit with numbing, plus aftercare advice for healing."],
    "Single Tooth Implants": ["An implant and crown that replace one missing tooth.", "A gap from a lost tooth, with enough healthy bone and gum.", "Often 3 to 6 months from implant to final crown."],
    "Dental Fillings": ["Repairs a cavity or chip with tooth-coloured material.", "Small holes, broken edges or worn old fillings.", "Usually one short visit."],
    "Smile Designing": ["A plan to improve the shape, colour and alignment of your smile.", "Gaps, chips, uneven or stained front teeth.", "A consultation first, then one or more visits depending on the plan."],
    "Gum Surgery": ["Treats gum disease or reshapes the gums.", "Bleeding or receding gums, loose teeth or deep gum pockets.", "Done with numbing. Follow-up visits check healing."],
    "Paediatric Dentistry": ["Gentle dental care for children.", "First check-ups, cavities, milk tooth problems and prevention.", "Short, friendly visits. A parent or guardian should come along."],
    "Crowns & Bridges": ["A crown covers a weak tooth. A bridge fills a gap using nearby teeth.", "Broken teeth, after root canal, or one or more missing teeth.", "Usually 2 visits."]
  };
  const box = document.createElement("dialog");
  box.className = "sheet";
  document.body.appendChild(box);
  if (!box.showModal) return;

  const open = (card) => {
    const name = card.dataset.name;
    const d = info[name];
    if (!d) return;
    const msg = encodeURIComponent(`Hi, I want to know about ${name}`);
    box.innerHTML = `<button type="button" class="sheet-close" aria-label="Close">&times;</button>
      <img src="${card.querySelector("img").getAttribute("src")}" alt="">
      <div><h3>${name}</h3>
      <h4>What it is</h4><p>${d[0]}</p>
      <h4>Who may need it</h4><p>${d[1]}</p>
      <h4>Visits and time</h4><p>${d[2]}</p>
      <h4>Coming from abroad?</h4><p>Message us before you travel to check how many visits you may need.</p>
      <p class="sheet-note">General information only. Your dentist will advise after an examination.</p>
      <a class="button primary" target="_blank" rel="noopener" href="https://wa.me/919400316051?text=${msg}">Ask on WhatsApp</a></div>`;
    box.showModal();
    box.scrollTop = 0;
    document.body.classList.add("menu-open");
  };

  box.addEventListener("close", () => document.body.classList.remove("menu-open"));
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".sheet-close")) box.close();
  });

  document.querySelectorAll(".service-card").forEach((card) => {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "more";
    more.textContent = "Know more →";
    card.querySelector("div").appendChild(more);
    card.addEventListener("click", () => open(card));
  });
})();

// Pause looping animations while they are off screen
if ("IntersectionObserver" in window) {
  const pause = new IntersectionObserver((list) => {
    list.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting));
  });
  document.querySelectorAll(".hero, .section h2, .treatment-marquee, .button.primary").forEach((el) => pause.observe(el));
}

// Sun / moon switch
(() => {
  const root = document.documentElement;
  const tools = document.createElement("div");
  tools.className = "tools";
  document.querySelector(".nav-shell").appendChild(tools);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme";
  tools.appendChild(btn);
  const paint = () => {
    const dark = root.classList.contains("dark");
    btn.textContent = dark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    document.querySelector('meta[name="theme-color"]').content = dark ? "#0f1c1a" : "#f7f2e8";
  };
  btn.addEventListener("click", () => {
    const dark = root.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    paint();
  });
  paint();
})();
