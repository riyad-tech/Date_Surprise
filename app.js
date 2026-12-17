/**
 * ============================================================
 * PREMIUM CINEMATIC DATE INVITATION — INTERACTIVE CONTROLLER
 * ============================================================
 * Preserves 100% of the original charming flow:
 * - Escalating NO reasons + growing YES button + uncatchable runaway NO
 * - Date & time vibe selection (quick dates + native picker)
 * - Multi-select food menu + custom craving input
 * - Official Date Pass + Copy / Celebrate / Change Plan
 *
 * Upgraded with:
 * - Cinematic wax-sealed envelope introduction
 * - GSAP transitions & staggered reveals (graceful reduced-motion fallback)
 * - Rose-petal & champagne-gold canvas celebration + ambient particles
 * - Subtle 3D card tilt & parallax lighting
 * - Live countdown preview & ticking ticket countdown
 * - Editable secret love letter modal (saved in localStorage)
 * - Fullscreen keepsake illustration lightbox with keyboard & swipe support
 * ============================================================
 */

(() => {
  /* ----------------------------------------------------------
   * 1. CONFIGURABLE CONTENT (EDIT FREELY!)
   * ---------------------------------------------------------- */
  const CONFIG = {
    letterGreeting: "My Dearest,",
    letterBody:
      "Thank you for saying yes and making my whole week brighter.\n\n" +
      "Every moment with you feels like my favorite scene in a movie — warm, effortless, and worth remembering forever. " +
      "All you have to do is show up and smile. I'll take care of the rest.",
    letterSignoff: "Counting every moment, yours ♥",
    letterStorageKey: "date_surprise_custom_letter_v1",
  };

  const NO_REASONS = [
    {
      mood: "plead",
      caption: "wait_what.gif",
      badge: "🥺 WAIT A SECOND...",
      text: "Wait really?! Think about it — I'll even buy your favorite dessert! 🍰",
      noLabel: "Still no",
    },
    {
      mood: "flower",
      caption: "brought_flowers.gif",
      badge: "🌸 PRETTY PLEASE",
      text: "What if I bring you cute flowers and let you pick all the songs in the car? 🎶",
      noLabel: "Hmm no",
    },
    {
      mood: "snack",
      caption: "free_food.gif",
      badge: "🍕 FREE FOOD ALERT",
      text: "You get to choose the date, the time, AND whatever you want to eat! 100% my treat! ✨",
      noLabel: "Nope!",
    },
    {
      mood: "cry",
      caption: "mochi_crying.gif",
      badge: "😭 OH NO",
      text: "Look at Mochi! Mochi is literally about to cry right now... please say yes! 🥹",
      noLabel: "Nooo",
    },
    {
      mood: "cry",
      caption: "i_will_take_pics.gif",
      badge: "📸 BONUS PERK",
      text: "I promise to take 100 aesthetic photos of you until you love every single one! 💗",
      noLabel: "No chance",
    },
    {
      mood: "plead",
      caption: "last_warning.gif",
      badge: "🥺 LAST CHANCE",
      text: "Okay... you're really breaking my heart here! One tiny YES? Pretty please? 🎀",
      noLabel: "No...",
    },
    {
      mood: "smug",
      caption: "catch_me_now.gif",
      badge: "😜 NICE TRY!",
      text: "Okay, NO button privileges revoked! Try catching it now — or just click YES! 💗",
      noLabel: "Catch me! 😜",
      runaway: true,
    },
  ];

  const RUNAWAY_LABELS = [
    "Too slow! 😜",
    "Nope! 💨",
    "Try again! 😆",
    "Can't catch me!",
    "Just say YES! 💗",
    "Missed me! ✨",
    "Click YES! 🥺",
    "Hehe nope! 🏃",
  ];

  const FOOD_OPTIONS = [
    { id: "pizza", emoji: "🍕", name: "Pizza", sub: "Cheesy & warm" },
    { id: "burger", emoji: "🍔", name: "Burgers", sub: "With crispy fries" },
    { id: "pasta", emoji: "🍝", name: "Pasta", sub: "Creamy & cozy" },
    { id: "ramen", emoji: "🍜", name: "Ramen / Sushi", sub: "Slurp & smile" },
    { id: "biryani", emoji: "🍛", name: "Biryani / Kebab", sub: "Royal feast" },
    { id: "fuchka", emoji: "🥟", name: "Fuchka / Momos", sub: "Street food fun" },
    { id: "dessert", emoji: "🍰", name: "Coffee & Cake", sub: "Sweet café vibe" },
    { id: "boba", emoji: "🧋", name: "Boba & Ice Cream", sub: "Cool treats" },
  ];

  const audio = window.DateAudio;
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = () =>
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = () => typeof window.gsap !== "undefined" && !prefersReducedMotion();

  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* ----------------------------------------------------------
   * 2. PALETTE-HARMONIZED BESPOKE SVG ILLUSTRATIONS
   * ---------------------------------------------------------- */
  const INK = "#5C2E42";
  const ROSE = "#D98FA5";
  const ROSE_DEEP = "#B5627B";
  const BLUSH = "#F8DCE5";
  const CHAMPAGNE = "#E8D2A8";

  function bunnySvg(mood = "cute") {
    const isCry = mood === "cry";
    const isPlead = mood === "plead";
    const isHappy = mood === "happy";
    const isSmug = mood === "smug";
    const isFlower = mood === "flower";
    const isSnack = mood === "snack";

    let eyes = `
      <circle cx="79" cy="108" r="5.2" fill="${INK}"/>
      <circle cx="77" cy="106" r="1.9" fill="#FFF9F4"/>
      <circle cx="121" cy="108" r="5.2" fill="${INK}"/>
      <circle cx="119" cy="106" r="1.9" fill="#FFF9F4"/>
    `;
    let mouth = `<path d="M93 116 Q100 122 107 116" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    let extras = `
      <path class="svg-heart" d="M100 42 C100 35 90 32 90 39 C90 45 100 51 100 51 C100 51 110 45 110 39 C110 32 100 35 100 42 Z" fill="${ROSE_DEEP}"/>
    `;
    let earsL = "";
    let earsR = "";
    let animClass = "svg-bob";

    if (isPlead || isCry) {
      eyes = `
        <circle cx="79" cy="108" r="9.2" fill="${INK}"/>
        <circle cx="75.5" cy="104.5" r="3.4" fill="#FFF9F4"/>
        <circle cx="82" cy="111.5" r="1.6" fill="#FFF9F4"/>
        <circle cx="121" cy="108" r="9.2" fill="${INK}"/>
        <circle cx="117.5" cy="104.5" r="3.4" fill="#FFF9F4"/>
        <circle cx="124" cy="111.5" r="1.6" fill="#FFF9F4"/>
      `;
      mouth = `<path d="M92 121 Q96 116 100 119 Q104 116 108 121" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
      earsL = `transform="rotate(-22 72 72)"`;
      earsR = `transform="rotate(22 128 72)"`;
      extras = isCry
        ? `
          <path class="svg-tear" d="M72 120 C72 120 77 127 77 130 C77 133 74.8 135 72 135 C69.2 135 67 133 67 130 C67 127 72 120 72 120 Z" fill="#C9E4F2" stroke="${INK}" stroke-width="1.6"/>
          <path class="svg-tear-2" d="M128 120 C128 120 133 127 133 130 C133 133 130.8 135 128 135 C125.2 135 123 133 123 130 C123 127 128 120 128 120 Z" fill="#C9E4F2" stroke="${INK}" stroke-width="1.6"/>
        `
        : `<text x="148" y="80" font-size="16" fill="#B8D4E6">✦</text>`;
    } else if (isHappy) {
      eyes = `
        <path d="M72 110 Q79 100 86 110" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M114 110 Q121 100 128 110" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      `;
      mouth = `<path d="M91 115 Q100 127 109 115 Z" fill="${ROSE}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
      extras = `
        <path class="svg-heart" d="M40 76 C40 70 32 68 32 74 C32 79 40 84 40 84 C40 84 48 79 48 74 C48 68 40 70 40 76 Z" fill="${ROSE_DEEP}"/>
        <path class="svg-heart-2" d="M160 72 C160 66 152 64 152 70 C152 75 160 80 160 80 C160 80 168 75 168 70 C168 64 160 66 160 72 Z" fill="${ROSE}"/>
        <text x="150" y="46" font-size="16" fill="#C8A460">✦</text>
      `;
      animClass = "svg-hop";
    } else if (isSmug) {
      eyes = `
        <path d="M73 108 L85 108" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M115 108 Q121 101 127 108" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      `;
      mouth = `<path d="M94 117 Q103 123 111 114" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
      extras = `<text x="148" y="64" font-size="18" fill="#C8A460">✨</text>`;
    }

    const prop = isFlower
      ? `
        <g transform="translate(128, 122)">
          <line x1="12" y1="36" x2="12" y2="12" stroke="#6E9A7A" stroke-width="3" stroke-linecap="round"/>
          <circle cx="12" cy="8" r="6" fill="${ROSE}" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="6" cy="14" r="6" fill="${BLUSH}" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="18" cy="14" r="6" fill="${BLUSH}" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="12" cy="12" r="4" fill="${CHAMPAGNE}" stroke="${INK}" stroke-width="1.6"/>
        </g>
      `
      : isSnack
      ? `<text x="130" y="154" font-size="30">🍰</text>`
      : `
        <path d="M100 138 C100 131 89 128 89 135 C89 141 100 148 100 148 C100 148 111 141 111 135 C111 128 100 131 100 138 Z" fill="${ROSE_DEEP}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>
      `;

    return `
      <svg viewBox="0 0 200 185" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="100" cy="170" rx="48" ry="8" fill="${BLUSH}" opacity="0.85"/>
        ${extras}
        <g class="${animClass}">
          <g ${earsL}>
            <ellipse cx="72" cy="48" rx="14" ry="34" fill="#FFFDFB" stroke="${INK}" stroke-width="2.8" transform="rotate(-12 72 48)"/>
            <ellipse cx="72" cy="50" rx="7" ry="22" fill="${BLUSH}" transform="rotate(-12 72 50)"/>
          </g>
          <g ${earsR}>
            <ellipse cx="128" cy="48" rx="14" ry="34" fill="#FFFDFB" stroke="${INK}" stroke-width="2.8" transform="rotate(12 128 48)"/>
            <ellipse cx="128" cy="50" rx="7" ry="22" fill="${BLUSH}" transform="rotate(12 128 50)"/>
          </g>
          <ellipse cx="100" cy="140" rx="38" ry="28" fill="#FFFDFB" stroke="${INK}" stroke-width="2.8"/>
          <ellipse cx="100" cy="105" rx="48" ry="38" fill="#FFFDFB" stroke="${INK}" stroke-width="2.8"/>
          <ellipse cx="68" cy="117" rx="8.5" ry="5" fill="${ROSE}" opacity="0.5"/>
          <ellipse cx="132" cy="117" rx="8.5" ry="5" fill="${ROSE}" opacity="0.5"/>
          <ellipse cx="100" cy="111" rx="3" ry="2" fill="${ROSE_DEEP}"/>
          ${eyes}
          ${mouth}
          ${prop}
        </g>
      </svg>
    `;
  }

  function coupleSvg() {
    return `
      <svg viewBox="0 0 180 140" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <path class="svg-heart" d="M90 30 C90 23 80 20 80 27 C80 33 90 39 90 39 C90 39 100 33 100 27 C100 20 90 23 90 30 Z" fill="${ROSE_DEEP}"/>
        <g class="svg-bob">
          <g transform="translate(22, 42)">
            <ellipse cx="22" cy="12" rx="8" ry="18" fill="#FFFDFB" stroke="${INK}" stroke-width="2.4" transform="rotate(-12 22 12)"/>
            <ellipse cx="48" cy="12" rx="8" ry="18" fill="#FFFDFB" stroke="${INK}" stroke-width="2.4" transform="rotate(12 48 12)"/>
            <ellipse cx="35" cy="48" rx="30" ry="26" fill="#FFFDFB" stroke="${INK}" stroke-width="2.4"/>
            <path d="M22 46 Q27 40 32 46" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M38 46 Q43 40 48 46" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="16" cy="54" rx="5.5" ry="3.5" fill="${ROSE}" opacity="0.65"/>
            <ellipse cx="54" cy="54" rx="5.5" ry="3.5" fill="${ROSE}" opacity="0.65"/>
          </g>
          <g transform="translate(86, 42)">
            <circle cx="16" cy="20" r="10" fill="#EAD0BC" stroke="${INK}" stroke-width="2.4"/>
            <circle cx="56" cy="20" r="10" fill="#EAD0BC" stroke="${INK}" stroke-width="2.4"/>
            <ellipse cx="36" cy="48" rx="30" ry="26" fill="#EAD0BC" stroke="${INK}" stroke-width="2.4"/>
            <path d="M23 46 Q28 40 33 46" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M39 46 Q44 40 49 46" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse cx="17" cy="54" rx="5.5" ry="3.5" fill="${ROSE}" opacity="0.65"/>
            <ellipse cx="55" cy="54" rx="5.5" ry="3.5" fill="${ROSE}" opacity="0.65"/>
          </g>
        </g>
      </svg>
    `;
  }

  const KEEPSAKE_GALLERY = [
    { key: "cute", render: () => bunnySvg("cute"), title: "The Hopeful Ask", sub: "I promise good food, cute pics, and unlimited smiles." },
    { key: "flower", render: () => bunnySvg("flower"), title: "Flowers & Playlists", sub: "Fresh blooms and full control of every song on the way." },
    { key: "snack", render: () => bunnySvg("snack"), title: "Sweet Treats Included", sub: "Whatever dessert you're craving — always my treat." },
    { key: "plead", render: () => bunnySvg("plead"), title: "Pretty Please", sub: "Mochi's softest, most convincing puppy-bunny eyes." },
    { key: "cry", render: () => bunnySvg("cry"), title: "Tiny Dramatic Tears", sub: "Just in case you even thought about clicking No." },
    { key: "smug", render: () => bunnySvg("smug"), title: "Nice Try!", sub: "When the No button decided to sprint away." },
    { key: "happy", render: () => bunnySvg("happy"), title: "She Said Yes!", sub: "Pure joy, hopping straight into the best day ever." },
    { key: "couple", render: () => coupleSvg(), title: "Us, Together", sub: "Official Date Pass holders — counting every moment." },
  ];

  /* ----------------------------------------------------------
   * 3. ROSE PETAL & CHAMPAGNE CONFETTI CANVAS
   * ---------------------------------------------------------- */
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 52) {
    if (prefersReducedMotion()) return;
    const palette = ["#F8DCE5", "#D98FA5", "#B5627B", "#E8D2A8", "#713C53", "#FFF9F4"];
    const shapes = ["petal", "petal", "confetti", "heart", "spark"];

    for (let i = 0; i < count; i++) {
      const angle = ((Math.random() - 0.5) * 145 * Math.PI) / 90 - Math.PI / 2;
      const speed = 4.5 + Math.random() * 9.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 3.5,
        vy: Math.sin(angle) * speed - Math.random() * 2.5,
        size: 5 + Math.random() * 7,
        color: palette[i % palette.length],
        shape: shapes[i % shapes.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        wobble: Math.random() * Math.PI * 2,
        alpha: 1,
      });
    }
    if (!rafId) tickParticles();
  }

  function celebrate() {
    burst(window.innerWidth * 0.22, window.innerHeight * 0.62, 42);
    burst(window.innerWidth * 0.78, window.innerHeight * 0.62, 42);
    setTimeout(() => burst(window.innerWidth * 0.5, window.innerHeight * 0.4, 56), 160);
  }

  function drawHeart(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.35);
    c.bezierCurveTo(0, 0, -s * 0.6, 0, -s * 0.6, s * 0.35);
    c.bezierCurveTo(-s * 0.6, s * 0.68, 0, s * 0.9, 0, s);
    c.bezierCurveTo(0, s * 0.9, s * 0.6, s * 0.68, s * 0.6, s * 0.35);
    c.bezierCurveTo(s * 0.6, 0, 0, 0, 0, s * 0.35);
    c.fill();
  }

  function drawPetal(c, s) {
    c.beginPath();
    c.ellipse(0, 0, s * 0.72, s * 0.42, 0.35, 0, Math.PI * 2);
    c.fill();
  }

  function tickParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + (p.shape === "petal" ? 0.16 : 0.25);
      p.wobble += 0.08;
      p.x += p.vx + (p.shape === "petal" ? Math.sin(p.wobble) * 0.7 : 0);
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.y > window.innerHeight + 30) {
        particles.splice(i, 1);
        continue;
      }
      if (p.vy > 0) p.alpha = Math.max(0, p.alpha - 0.0075);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === "heart") {
        drawHeart(ctx, p.size * 1.1);
      } else if (p.shape === "petal") {
        drawPetal(ctx, p.size * 1.15);
      } else if (p.shape === "spark") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.32, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }
    rafId = particles.length ? requestAnimationFrame(tickParticles) : null;
  }

  /* ----------------------------------------------------------
   * 4. AMBIENT PETALS, GLOWING SPARKS, TILT & PARALLAX
   * ---------------------------------------------------------- */
  function populateAmbient(petalCount = 14, sparkCount = 16) {
    const layer = document.getElementById("ambient-layer");
    if (!layer || prefersReducedMotion()) return;
    layer.innerHTML = "";

    const petalGradients = [
      "linear-gradient(135deg, #F8DCE5 0%, #D98FA5 100%)",
      "linear-gradient(135deg, #FFF0F5 0%, #E8B4C4 100%)",
      "linear-gradient(135deg, #F7E9CF 0%, #E8D2A8 100%)",
    ];

    const frag = document.createDocumentFragment();
    for (let i = 0; i < petalCount; i++) {
      const el = document.createElement("span");
      el.className = "ambient-petal";
      el.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
      el.style.setProperty("--size", `${11 + Math.floor(Math.random() * 11)}px`);
      el.style.setProperty("--petal-bg", petalGradients[i % petalGradients.length]);
      el.style.setProperty("--alpha", (0.28 + Math.random() * 0.32).toFixed(2));
      el.style.setProperty("--dur", `${12 + Math.random() * 10}s`);
      el.style.setProperty("--delay", `${-(Math.random() * 16).toFixed(1)}s`);
      el.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 90)}px`);
      frag.appendChild(el);
    }

    for (let i = 0; i < sparkCount; i++) {
      const el = document.createElement("span");
      el.className = "ambient-spark";
      el.style.left = `${(Math.random() * 96 + 2).toFixed(1)}%`;
      el.style.setProperty("--size", `${3 + Math.floor(Math.random() * 4)}px`);
      el.style.setProperty("--alpha", (0.35 + Math.random() * 0.45).toFixed(2));
      el.style.setProperty("--dur", `${10 + Math.random() * 10}s`);
      el.style.setProperty("--delay", `${-(Math.random() * 14).toFixed(1)}s`);
      el.style.setProperty("--drift", `${Math.round((Math.random() - 0.5) * 44)}px`);
      frag.appendChild(el);
    }

    layer.appendChild(frag);
  }

  function bindTilt(el) {
    if (!canHover() || prefersReducedMotion() || el.dataset.tiltBound) return;
    el.dataset.tiltBound = "1";
    const maxDeg = Number(el.dataset.tilt) || 6;

    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const rx = (-py * maxDeg * 2).toFixed(2);
      const ry = (px * maxDeg * 2).toFixed(2);
      el.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    });

    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  }

  function initParallax() {
    if (!canHover() || prefersReducedMotion()) return;
    const nodes = document.querySelectorAll("[data-parallax]");
    if (!nodes.length) return;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener(
      "mousemove",
      (e) => {
        targetX = e.clientX / window.innerWidth - 0.5;
        targetY = e.clientY / window.innerHeight - 0.5;
      },
      { passive: true }
    );

    function loop() {
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      nodes.forEach((n) => {
        const depth = Number(n.dataset.parallax) || 12;
        n.style.marginLeft = `${(curX * depth).toFixed(2)}px`;
        n.style.marginTop = `${(curY * depth).toFixed(2)}px`;
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ----------------------------------------------------------
   * 5. TOAST NOTIFICATION & AUDIO DOCK
   * ---------------------------------------------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), duration);
  }

  const audioDock = document.getElementById("audio-dock");
  const musicBtn = document.getElementById("music-toggle");
  const muteBtn = document.getElementById("mute-toggle");
  const volumeSlider = document.getElementById("volume-slider");

  if (audio) {
    audio.onChange(({ isMusicPlaying, isMuted, volume }) => {
      musicBtn.classList.toggle("is-playing", isMusicPlaying && !isMuted);
      musicBtn.setAttribute("aria-pressed", String(isMusicPlaying));
      musicBtn.setAttribute("aria-label", isMusicPlaying ? "Pause romantic music" : "Play romantic music");

      muteBtn.classList.toggle("is-muted", isMuted);
      muteBtn.setAttribute("aria-pressed", String(isMuted));
      muteBtn.setAttribute("aria-label", isMuted ? "Unmute all sounds" : "Mute all sounds");

      volumeSlider.value = isMuted ? "0" : String(volume);
    });

    musicBtn.addEventListener("click", () => {
      audio.toggleMusic();
      if (audio.isMusicPlaying) {
        audioDock.classList.add("is-expanded");
      }
    });

    muteBtn.addEventListener("click", () => {
      audio.toggleMute();
    });

    volumeSlider.addEventListener("input", (e) => {
      audio.setVolume(e.target.value);
    });
  }

  /* ----------------------------------------------------------
   * 6. SCREEN NAVIGATION & STORY PROGRESS
   * ---------------------------------------------------------- */
  const storyNav = document.getElementById("story-nav");
  const STEP_ORDER = ["screen-ask", "screen-date", "screen-food", "screen-ticket"];
  const MOOD_MAP = {
    "screen-intro": "mood-intro",
    "screen-ask": "mood-ask",
    "screen-date": "mood-date",
    "screen-food": "mood-food",
    "screen-ticket": "mood-ticket",
  };

  let currentScreenId = "screen-intro";
  let activeTransitionTl = null;

  function setBodyMood(moodClass) {
    document.body.classList.remove(
      "mood-intro",
      "mood-ask",
      "mood-plead",
      "mood-runaway",
      "mood-date",
      "mood-food",
      "mood-ticket"
    );
    document.body.classList.add(moodClass);
  }

  function updateStoryNav(screenId) {
    const idx = STEP_ORDER.indexOf(screenId);
    if (idx === -1) {
      storyNav.hidden = true;
      return;
    }
    storyNav.hidden = false;
    storyNav.querySelectorAll(".story-step").forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
      el.classList.toggle("is-done", i < idx);
    });
  }

  function showScreen(id, { silent = false } = {}) {
    if (id === currentScreenId) return;
    const prev = document.getElementById(currentScreenId);
    const next = document.getElementById(id);
    if (!next) return;

    if (!silent && audio) audio.transition();
    if (activeTransitionTl) {
      activeTransitionTl.kill();
      activeTransitionTl = null;
    }

    currentScreenId = id;
    setBodyMood(MOOD_MAP[id] || "mood-ask");
    updateStoryNav(id);

    // Extra romantic ambient density on the finale
    if (id === "screen-ticket") {
      populateAmbient(20, 22);
    }

    const revealNext = () => {
      if (prev) prev.classList.remove("is-active");
      next.scrollTop = 0;
      next.classList.add("is-active");

      const card = next.querySelector(".stationery-card");
      if (hasGsap() && card) {
        window.gsap.fromTo(
          card,
          { opacity: 0, y: 26, scale: 0.965 },
          { opacity: 1, y: 0, scale: 1, duration: 0.62, ease: "power3.out", clearProps: "transform" }
        );

        // Stagger food cards on Screen 3
        if (id === "screen-food") {
          window.gsap.fromTo(
            "#food-grid .food-card",
            { opacity: 0, y: 16, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.04, delay: 0.14, ease: "power2.out", clearProps: "transform" }
          );
        }

        // Stagger ticket & surprise cards on Finale
        if (id === "screen-ticket") {
          window.gsap.fromTo(
            "#date-ticket, .surprise-card",
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.1, delay: 0.18, ease: "power3.out", clearProps: "transform" }
          );
        }
      }
    };

    if (hasGsap() && prev) {
      const prevContent = prev.querySelector(".stationery-card, .intro-stage") || prev;
      activeTransitionTl = window.gsap.timeline({
        onComplete: () => {
          window.gsap.set(prevContent, { clearProps: "opacity,transform" });
          revealNext();
        },
      });
      activeTransitionTl.to(prevContent, {
        opacity: 0,
        y: -18,
        scale: 0.97,
        duration: 0.3,
        ease: "power2.in",
      });
    } else {
      revealNext();
    }
  }

  /* ----------------------------------------------------------
   * 7. SCREEN 0: CINEMATIC INTRODUCTION
   * ---------------------------------------------------------- */
  const introEnvelope = document.getElementById("intro-envelope");
  const btnEnter = document.getElementById("btn-enter");
  const btnEnterQuiet = document.getElementById("btn-enter-quiet");
  let introEntered = false;

  function playIntroReveal() {
    if (!hasGsap()) return;
    window.gsap.fromTo(
      ".intro-reveal",
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: "power3.out", delay: 0.1 }
    );
  }

  function enterExperience(withMusic = true) {
    if (introEntered) return;
    introEntered = true;

    if (audio) {
      if (withMusic) {
        if (audio.isMuted) audio.setMuted(false);
        audio.sparkle();
        audio.startMusic(1.8);
      } else {
        audio.click();
      }
    }

    introEnvelope.classList.add("is-opening");
    const rect = introEnvelope.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height * 0.4, 28);

    const delay = prefersReducedMotion() ? 40 : 680;
    setTimeout(() => {
      showScreen("screen-ask", { silent: true });
    }, delay);
  }

  btnEnter.addEventListener("click", () => enterExperience(true));
  btnEnterQuiet.addEventListener("click", () => enterExperience(false));
  introEnvelope.addEventListener("click", () => enterExperience(true));
  introEnvelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      enterExperience(true);
    }
  });

  /* ----------------------------------------------------------
   * 8. SCREEN 1: THE QUESTION + RUNAWAY NO BUTTON
   * ---------------------------------------------------------- */
  const askScreen = document.getElementById("screen-ask");
  const askCard = document.getElementById("ask-card");
  const askArt = document.getElementById("ask-art-slot");
  const askMediaFrame = document.getElementById("ask-media-frame");
  const askCaption = document.getElementById("ask-caption");
  const askBadge = document.getElementById("ask-badge");
  const askReason = document.getElementById("ask-reason");
  const askProgress = document.getElementById("ask-progress");
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const btnNoText = document.getElementById("btn-no-text");

  let noClicks = 0;
  let currentMood = "cute";
  let isRunaway = false;
  let dodgeCount = 0;
  let lastDodgeAt = 0;

  askArt.innerHTML = bunnySvg("cute");
  NO_REASONS.forEach(() => {
    const dot = document.createElement("span");
    dot.className = "ask-dot";
    askProgress.appendChild(dot);
  });

  function updateProgressDots() {
    Array.from(askProgress.children).forEach((dot, i) => {
      dot.classList.toggle("is-used", i < noClicks);
    });
  }

  function animatePortraitSwap(mood) {
    currentMood = mood;
    if (hasGsap()) {
      window.gsap.to(askArt, {
        opacity: 0,
        scale: 0.9,
        duration: 0.14,
        ease: "power2.in",
        onComplete: () => {
          askArt.innerHTML = bunnySvg(mood);
          window.gsap.to(askArt, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.6)" });
        },
      });
    } else {
      askArt.innerHTML = bunnySvg(mood);
    }
  }

  function clampRunawayButton() {
    if (!isRunaway || btnNo.hidden) return;
    const pad = 16;
    const bw = btnNo.offsetWidth || 120;
    const bh = btnNo.offsetHeight || 48;
    const curL = parseFloat(btnNo.style.left) || pad;
    const curT = parseFloat(btnNo.style.top) || pad;
    btnNo.style.left = `${Math.max(pad, Math.min(curL, window.innerWidth - bw - pad))}px`;
    btnNo.style.top = `${Math.max(pad, Math.min(curT, window.innerHeight - bh - 82))}px`;
  }
  window.addEventListener("resize", clampRunawayButton);

  function enableRunaway() {
    if (isRunaway) return;
    isRunaway = true;
    setBodyMood("mood-runaway");

    const rect = btnNo.getBoundingClientRect();
    btnNo.style.left = `${rect.left}px`;
    btnNo.style.top = `${rect.top}px`;
    btnNo.classList.add("btn-no--runaway");
    document.body.appendChild(btnNo);
  }

  function dodgeNoButton(pointerX, pointerY) {
    if (!isRunaway || currentScreenId !== "screen-ask") return;
    const now = Date.now();
    if (now - lastDodgeAt < 110) return;
    lastDodgeAt = now;

    if (audio) audio.dodge();
    dodgeCount += 1;
    btnNoText.textContent = RUNAWAY_LABELS[dodgeCount % RUNAWAY_LABELS.length];

    const pad = 18;
    const bottomSafe = 86; // Keep clear of floating audio dock
    const topSafe = 68;    // Keep clear of story stepper
    const bw = btnNo.offsetWidth || 120;
    const bh = btnNo.offsetHeight || 48;
    const maxX = Math.max(pad, window.innerWidth - bw - pad);
    const maxY = Math.max(topSafe, window.innerHeight - bh - bottomSafe);

    const yesRect = btnYes.getBoundingClientRect();
    let bestX = pad;
    let bestY = topSafe;
    let bestScore = -1;

    for (let i = 0; i < 20; i++) {
      const cx = pad + Math.random() * Math.max(1, maxX - pad);
      const cy = topSafe + Math.random() * Math.max(1, maxY - topSafe);
      const distPointer = Math.hypot(cx + bw / 2 - pointerX, cy + bh / 2 - pointerY);
      const distYes = Math.hypot(
        cx + bw / 2 - (yesRect.left + yesRect.width / 2),
        cy + bh / 2 - (yesRect.top + yesRect.height / 2)
      );
      const score = Math.min(distPointer, 340) + Math.min(distYes, 230) * 0.75;
      if (score > bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
      }
    }

    const tilt = Math.round((Math.random() - 0.5) * 22);
    btnNo.style.left = `${Math.round(bestX)}px`;
    btnNo.style.top = `${Math.round(bestY)}px`;
    btnNo.style.transform = `rotate(${tilt}deg)`;
  }

  document.addEventListener("mousemove", (e) => {
    if (!isRunaway || currentScreenId !== "screen-ask") return;
    const r = btnNo.getBoundingClientRect();
    const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    if (dist < 110) {
      dodgeNoButton(e.clientX, e.clientY);
    }
  });

  btnNo.addEventListener("mouseenter", (e) => {
    if (isRunaway) dodgeNoButton(e.clientX, e.clientY);
  });

  btnNo.addEventListener(
    "touchstart",
    (e) => {
      if (!isRunaway) return;
      e.preventDefault();
      const t = e.touches[0];
      dodgeNoButton(t ? t.clientX : 0, t ? t.clientY : 0);
    },
    { passive: false }
  );

  btnNo.addEventListener("click", (e) => {
    if (isRunaway) {
      e.preventDefault();
      dodgeNoButton(e.clientX || 0, e.clientY || 0);
      return;
    }

    const step = NO_REASONS[Math.min(noClicks, NO_REASONS.length - 1)];
    noClicks += 1;
    if (audio) audio.no();

    setBodyMood("mood-plead");
    animatePortraitSwap(step.mood);
    askCaption.textContent = step.caption;
    askBadge.textContent = step.badge;
    askReason.textContent = step.text;
    btnNoText.textContent = step.noLabel;
    updateProgressDots();

    if (hasGsap()) {
      window.gsap.fromTo(askReason, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
    }

    askCard.classList.remove("is-shaking");
    void askCard.offsetWidth;
    askCard.classList.add("is-shaking");

    const scale = Math.min(1 + noClicks * 0.085, 1.48);
    btnYes.style.transform = `scale(${scale.toFixed(2)})`;

    if (step.runaway) {
      enableRunaway();
      setTimeout(
        () => dodgeNoButton(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2),
        60
      );
    }
  });

  btnYes.addEventListener("click", () => {
    if (audio) audio.celebration();
    celebrate();
    if (isRunaway) {
      btnNo.hidden = true;
    }
    setTimeout(() => {
      showScreen("screen-date", { silent: true });
    }, 360);
  });

  askMediaFrame.addEventListener("click", () => {
    const idx = KEEPSAKE_GALLERY.findIndex((item) => item.key === currentMood);
    openLightbox(idx >= 0 ? idx : 0);
  });

  /* ----------------------------------------------------------
   * 9. SCREEN 2: DATE & TIME PICKER + COUNTDOWN PREVIEW
   * ---------------------------------------------------------- */
  document.getElementById("date-bunny-slot").innerHTML = bunnySvg("happy");

  const dateInput = document.getElementById("date-input");
  const quickDatesEl = document.getElementById("quick-dates");
  const dateError = document.getElementById("date-error");
  const dateCountdownText = document.getElementById("date-countdown-text");

  let selectedTime = "Golden Sunset (5:00 PM) 🌅";
  let selectedHour = 17;
  let selectedMin = 0;

  function toIso(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDays(base, n) {
    const d = new Date(base);
    d.setDate(d.getDate() + n);
    return d;
  }

  function nextWeekday(base, targetDay) {
    const d = new Date(base);
    let diff = (targetDay - d.getDay() + 7) % 7;
    if (diff === 0) diff = 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function getTargetDateTime() {
    if (!dateInput.value) return null;
    const [y, m, d] = dateInput.value.split("-").map(Number);
    return new Date(y, m - 1, d, selectedHour, selectedMin, 0);
  }

  function updateCountdownDisplays() {
    const target = getTargetDateTime();
    if (!target) return;
    const diff = target.getTime() - Date.now();

    if (diff <= 0) {
      dateCountdownText.textContent = "It's time for our special date! ✨";
      ["cd-days", "cd-hours", "cd-mins", "cd-secs"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = "00";
      });
      return;
    }

    const totalSecs = Math.floor(diff / 1000);
    const days = Math.floor(totalSecs / 86400);
    const hours = Math.floor((totalSecs % 86400) / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;

    if (days > 0) {
      dateCountdownText.textContent = `Only ${days} ${days === 1 ? "day" : "days"} and ${hours} ${hours === 1 ? "hour" : "hours"} until our date ✨`;
    } else if (hours > 0) {
      dateCountdownText.textContent = `Just ${hours} ${hours === 1 ? "hour" : "hours"} and ${mins} mins away ✨`;
    } else {
      dateCountdownText.textContent = `Less than an hour away — getting ready! ✨`;
    }

    const pad2 = (n) => String(n).padStart(2, "0");
    document.getElementById("cd-days").textContent = pad2(days);
    document.getElementById("cd-hours").textContent = pad2(hours);
    document.getElementById("cd-mins").textContent = pad2(mins);
    document.getElementById("cd-secs").textContent = pad2(secs);
  }

  const today = new Date();
  dateInput.min = toIso(today);

  const quickOptions = [
    { label: "Tomorrow ✨", date: addDays(today, 1) },
    { label: "This Friday 🌙", date: nextWeekday(today, 5) },
    { label: "This Saturday 🎀", date: nextWeekday(today, 6) },
    { label: "This Sunday ☕", date: nextWeekday(today, 0) },
  ];

  dateInput.value = toIso(quickOptions[0].date);

  function syncQuickChips() {
    Array.from(quickDatesEl.children).forEach((chip) => {
      chip.classList.toggle("is-selected", chip.dataset.iso === dateInput.value);
    });
    updateCountdownDisplays();
  }

  quickOptions.forEach((opt) => {
    const iso = toIso(opt.date);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "quick-chip";
    chip.dataset.iso = iso;
    chip.textContent = opt.label;
    chip.addEventListener("click", () => {
      if (audio) audio.click();
      dateInput.value = iso;
      dateError.textContent = "";
      syncQuickChips();
    });
    quickDatesEl.appendChild(chip);
  });
  syncQuickChips();

  dateInput.addEventListener("change", () => {
    dateError.textContent = "";
    syncQuickChips();
  });

  document.querySelectorAll(".time-chip").forEach((chip) => {
    bindTilt(chip);
    chip.addEventListener("click", () => {
      if (audio) audio.click();
      selectedTime = chip.dataset.time;
      selectedHour = Number(chip.dataset.hour) || 17;
      selectedMin = Number(chip.dataset.min) || 0;
      document.querySelectorAll(".time-chip").forEach((c) => c.classList.toggle("is-selected", c === chip));
      updateCountdownDisplays();
    });
  });

  document.getElementById("btn-to-food").addEventListener("click", () => {
    if (!dateInput.value) {
      if (audio) audio.no();
      dateError.textContent = "Please pick a date first cutie! 📅";
      return;
    }
    if (audio) audio.click();
    showScreen("screen-food");
  });

  // Update ticking countdown once per second
  setInterval(updateCountdownDisplays, 1000);

  /* ----------------------------------------------------------
   * 10. SCREEN 3: FOOD SELECTION
   * ---------------------------------------------------------- */
  const foodGrid = document.getElementById("food-grid");
  const customFoodInput = document.getElementById("custom-food-input");
  const foodError = document.getElementById("food-error");
  const foodCounter = document.getElementById("food-counter");
  const selectedFoods = new Set();

  function updateFoodCounter() {
    const count = selectedFoods.size + (customFoodInput.value.trim() ? 1 : 0);
    foodCounter.textContent = count > 0 ? `${count} ${count === 1 ? "craving" : "cravings"} picked` : "";
  }

  FOOD_OPTIONS.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "food-card";
    card.dataset.foodId = item.id;
    card.dataset.tilt = "5";
    card.setAttribute("aria-pressed", "false");
    card.innerHTML = `
      <span class="food-card__check" aria-hidden="true">✓</span>
      <span class="food-card__emoji" aria-hidden="true">${item.emoji}</span>
      <span class="food-card__name">${item.name}</span>
      <span class="food-card__sub">${item.sub}</span>
    `;
    bindTilt(card);
    card.addEventListener("click", () => {
      if (audio) audio.click();
      if (selectedFoods.has(item.id)) {
        selectedFoods.delete(item.id);
        card.classList.remove("is-selected");
        card.setAttribute("aria-pressed", "false");
      } else {
        selectedFoods.add(item.id);
        card.classList.add("is-selected");
        card.setAttribute("aria-pressed", "true");
      }
      foodError.textContent = "";
      updateFoodCounter();
    });
    foodGrid.appendChild(card);
  });

  customFoodInput.addEventListener("input", () => {
    foodError.textContent = "";
    updateFoodCounter();
  });

  document.getElementById("btn-back-date").addEventListener("click", () => {
    if (audio) audio.click();
    showScreen("screen-date");
  });

  /* ----------------------------------------------------------
   * 11. SCREEN 4: OFFICIAL DATE PASS & FINALE
   * ---------------------------------------------------------- */
  const ticketArtSlot = document.getElementById("ticket-art-slot");
  ticketArtSlot.innerHTML = coupleSvg();
  ticketArtSlot.addEventListener("click", () => openLightbox(KEEPSAKE_GALLERY.length - 1));

  function formatPrettyDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function getChosenFoodLabels() {
    const labels = FOOD_OPTIONS.filter((f) => selectedFoods.has(f.id)).map((f) => `${f.emoji} ${f.name}`);
    const custom = customFoodInput.value.trim();
    if (custom) labels.push(`✨ ${custom}`);
    return labels;
  }

  document.getElementById("btn-confirm-date").addEventListener("click", () => {
    const foods = getChosenFoodLabels();
    if (foods.length === 0) {
      if (audio) audio.no();
      foodError.textContent = "Pick at least one yummy food (or type your craving)! 🍕";
      return;
    }

    document.getElementById("summary-date").textContent = formatPrettyDate(dateInput.value);
    document.getElementById("summary-time").textContent = selectedTime;

    const foodsWrap = document.getElementById("summary-foods");
    foodsWrap.innerHTML = "";
    foods.forEach((label) => {
      const tag = document.createElement("span");
      tag.className = "summary-food-tag";
      tag.textContent = label;
      foodsWrap.appendChild(tag);
    });

    updateCountdownDisplays();
    if (audio) audio.celebration();
    celebrate();
    showScreen("screen-ticket", { silent: true });
  });

  const btnCopy = document.getElementById("btn-copy");
  const btnCopyLabel = document.getElementById("btn-copy-label");
  btnCopy.addEventListener("click", async () => {
    const foods = getChosenFoodLabels().join(", ");
    const msg = `💗 It's a Date! 🎀\n📅 Date: ${formatPrettyDate(dateInput.value)}\n⏰ Time: ${selectedTime}\n🍽️ Food: ${foods}\n\nCan't wait! 🥺✨`;
    try {
      await navigator.clipboard.writeText(msg);
      btnCopyLabel.textContent = "✓ Copied! Send it now 💌";
      if (audio) audio.sparkle();
      showToast("Date details copied — send it over! 💌");
      setTimeout(() => {
        btnCopyLabel.textContent = "📋 Copy Date Details";
      }, 2500);
    } catch {
      window.prompt("Copy your date details:", msg);
    }
  });

  document.getElementById("btn-confetti").addEventListener("click", () => {
    if (audio) audio.celebration();
    celebrate();
  });

  document.getElementById("btn-edit-plan").addEventListener("click", () => {
    if (audio) audio.click();
    showScreen("screen-date");
  });

  /* ----------------------------------------------------------
   * 12. ACCESSIBLE MODAL MANAGER (LETTER & LIGHTBOX)
   * ---------------------------------------------------------- */
  let activeModal = null;
  let lastFocusedEl = null;

  function openModal(modalId, sound = "popup") {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    lastFocusedEl = document.activeElement;
    activeModal = modal;
    modal.hidden = false;

    if (audio && typeof audio[sound] === "function") audio[sound]();

    const backdrop = modal.querySelector(".modal-backdrop");
    const sheet = modal.querySelector(".modal-sheet, .lightbox");
    if (hasGsap()) {
      window.gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.28 });
      window.gsap.fromTo(
        sheet,
        { opacity: 0, y: 24, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power3.out", clearProps: "transform" }
      );
    }

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modalId) {
    const modal = modalId ? document.getElementById(modalId) : activeModal;
    if (!modal || modal.hidden) return;
    if (audio) audio.click();

    const finish = () => {
      modal.hidden = true;
      if (activeModal === modal) activeModal = null;
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    const backdrop = modal.querySelector(".modal-backdrop");
    const sheet = modal.querySelector(".modal-sheet, .lightbox");
    if (hasGsap()) {
      window.gsap.to(backdrop, { opacity: 0, duration: 0.2 });
      window.gsap.to(sheet, { opacity: 0, y: 14, scale: 0.96, duration: 0.22, ease: "power2.in", onComplete: finish });
    } else {
      finish();
    }
  }

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.closeModal));
  });

  document.addEventListener("keydown", (e) => {
    if (!activeModal) return;
    if (e.key === "Escape") {
      closeModal(activeModal.id);
    } else if (activeModal.id === "lightbox-modal") {
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
  });

  /* ----------------------------------------------------------
   * 13. INTERACTIVE EDITABLE LOVE LETTER
   * ---------------------------------------------------------- */
  const letterDisplay = document.getElementById("letter-display");
  const letterEditorWrap = document.getElementById("letter-editor-wrap");
  const letterTextarea = document.getElementById("letter-textarea");
  const btnEditLetter = document.getElementById("btn-edit-letter");
  const btnResetLetter = document.getElementById("btn-reset-letter");
  const btnSaveLetter = document.getElementById("btn-save-letter");
  const btnCancelLetter = document.getElementById("btn-cancel-letter");

  document.getElementById("letter-title").textContent = CONFIG.letterGreeting;
  document.getElementById("letter-signoff").textContent = CONFIG.letterSignoff;

  function loadLetterText() {
    try {
      const saved = localStorage.getItem(CONFIG.letterStorageKey);
      return saved && saved.trim() ? saved : CONFIG.letterBody;
    } catch {
      return CONFIG.letterBody;
    }
  }

  function renderLetterText() {
    const text = loadLetterText();
    letterDisplay.textContent = text;
    btnResetLetter.hidden = text === CONFIG.letterBody;
  }
  renderLetterText();

  document.getElementById("btn-open-letter").addEventListener("click", () => {
    letterEditorWrap.hidden = true;
    letterDisplay.hidden = false;
    btnEditLetter.hidden = false;
    renderLetterText();
    openModal("letter-modal", "surprise");
    burst(window.innerWidth / 2, window.innerHeight * 0.42, 24);
  });

  btnEditLetter.addEventListener("click", () => {
    if (audio) audio.click();
    letterTextarea.value = loadLetterText();
    letterDisplay.hidden = true;
    letterEditorWrap.hidden = false;
    btnEditLetter.hidden = true;
    letterTextarea.focus();
  });

  btnCancelLetter.addEventListener("click", () => {
    if (audio) audio.click();
    letterEditorWrap.hidden = true;
    letterDisplay.hidden = false;
    btnEditLetter.hidden = false;
  });

  btnSaveLetter.addEventListener("click", () => {
    const next = letterTextarea.value.trim();
    if (!next) {
      showToast("Write a sweet line before saving!");
      return;
    }
    try {
      localStorage.setItem(CONFIG.letterStorageKey, next);
    } catch {
      // Ignore storage quota errors
    }
    renderLetterText();
    letterEditorWrap.hidden = true;
    letterDisplay.hidden = false;
    btnEditLetter.hidden = false;
    if (audio) audio.sparkle();
    showToast("Your secret note is saved ♥");
  });

  btnResetLetter.addEventListener("click", () => {
    try {
      localStorage.removeItem(CONFIG.letterStorageKey);
    } catch {
      // Ignore
    }
    renderLetterText();
    if (audio) audio.click();
    showToast("Restored the original love note");
  });

  /* ----------------------------------------------------------
   * 14. FULLSCREEN KEEPSAKE LIGHTBOX
   * ---------------------------------------------------------- */
  const lightboxArt = document.getElementById("lightbox-art");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxSub = document.getElementById("lightbox-sub");
  const lightboxCounter = document.getElementById("lightbox-counter");
  let lightboxIdx = 0;

  function renderLightboxSlide(animate = false) {
    const item = KEEPSAKE_GALLERY[lightboxIdx];
    const apply = () => {
      lightboxArt.innerHTML = item.render();
      lightboxCaption.textContent = item.title;
      lightboxSub.textContent = item.sub;
      lightboxCounter.textContent = `${lightboxIdx + 1} / ${KEEPSAKE_GALLERY.length}`;
    };

    if (animate && hasGsap()) {
      window.gsap.to([lightboxArt, lightboxCaption, lightboxSub], {
        opacity: 0,
        y: 8,
        duration: 0.14,
        onComplete: () => {
          apply();
          window.gsap.to([lightboxArt, lightboxCaption, lightboxSub], {
            opacity: 1,
            y: 0,
            duration: 0.26,
            ease: "power2.out",
          });
        },
      });
    } else {
      apply();
    }
  }

  function openLightbox(index = 0) {
    lightboxIdx = (index + KEEPSAKE_GALLERY.length) % KEEPSAKE_GALLERY.length;
    renderLightboxSlide(false);
    openModal("lightbox-modal", "photo");
  }

  function stepLightbox(delta) {
    lightboxIdx = (lightboxIdx + delta + KEEPSAKE_GALLERY.length) % KEEPSAKE_GALLERY.length;
    if (audio) audio.photo();
    renderLightboxSlide(true);
  }

  document.getElementById("btn-open-gallery").addEventListener("click", () => openLightbox(0));
  document.getElementById("lightbox-prev").addEventListener("click", () => stepLightbox(-1));
  document.getElementById("lightbox-next").addEventListener("click", () => stepLightbox(1));

  // Basic touch swipe for mobile lightbox
  let swipeStartX = 0;
  const lbModal = document.getElementById("lightbox-modal");
  lbModal.addEventListener("touchstart", (e) => {
    swipeStartX = e.touches[0].clientX;
  }, { passive: true });
  lbModal.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - swipeStartX;
    if (Math.abs(dx) > 48) stepLightbox(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* ----------------------------------------------------------
   * 15. INITIALIZE
   * ---------------------------------------------------------- */
  document.querySelectorAll("[data-tilt]").forEach(bindTilt);
  populateAmbient(14, 16);
  initParallax();
  updateCountdownDisplays();
  playIntroReveal();
})();
