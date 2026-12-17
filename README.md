# Date Surprise 💌✨

<p align="center">
  <strong>A romantic, cinematic interactive date invitation website</strong><br />
  Crafted with warm blush &amp; champagne stationery aesthetics, smooth GSAP animations, and an original Web Audio API sound engine.
</p>

<p align="center">
  <a href="https://riyad-tech.github.io/Date_Surprise/">
    <img src="https://img.shields.io/badge/Live%20Demo-Visit%20Site-713C53?style=for-the-badge&logo=githubpages&logoColor=FFF9F4" alt="Live Demo" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-E8D2A8?style=for-the-badge&labelColor=713C53" alt="MIT License" />
  </a>
  <img src="https://img.shields.io/badge/Built%20With-HTML%20%7C%20CSS%20%7C%20JS-D98FA5?style=for-the-badge&labelColor=713C53" alt="Built With HTML, CSS, JS" />
</p>

---

## ✨ Live Preview

👉 **[https://riyad-tech.github.io/Date_Surprise/](https://riyad-tech.github.io/Date_Surprise/)**

---

## 🌸 Highlights & Features

- **Cinematic Wax-Sealed Opening** — Full-screen luminous introduction featuring floating rose petals, glowing golden dust, an animated wax-sealed envelope, and a *"Ready for a Special Day?"* CTA (plus a quiet entry option).
- **Playful Interactive Question** — Features Mochi the bunny with 7 escalating sweet &amp; funny reasons when clicking **No**, a growing **Yes** button, mood-shifting pastel lighting, and an uncatchable runaway **No** button that dodges the cursor and taps safely inside the viewport.
- **Date &amp; Time Planner** — Quick-select chips (*Tomorrow*, *This Friday*, *This Saturday*, *This Sunday*), native date picker, 4 time vibes (*Morning*, *Afternoon*, *Sunset*, *Dinner*), and a live romantic countdown preview.
- **Tasting Menu Selector** — 8 multi-select food cards with subtle 3D tilt hover effects, staggered GSAP reveals, live craving counter, and a custom craving input.
- **Official Date Pass Finale** — Foil-stamped keepsake ticket displaying the chosen date, time, and menu tags, a live ticking countdown (`Days : Hours : Mins : Secs`), rose-petal &amp; champagne-gold confetti bursts, one-click **Copy Date Details**, and **Change Plan**.
- **Secret Editable Love Letter** — Wax-sealed surprise note modal that can be edited right in the browser (saved in `localStorage` with one-click reset).
- **Fullscreen Keepsake Viewer** — Tap any illustration or **Sweet Moments** to browse Mochi's moods &amp; couple art with keyboard arrows, Escape, and touch swipe.
- **Built-In Romantic Sound Engine** — Centralized Web Audio API audio manager with algorithmic stereo reverb, a gentle synthesized piano &amp; pad waltz, and 9 tactile sound effects (`click`, `sparkle`, `transition`, `popup`, `photo`, `surprise`, `celebration`, `no`, `dodge`). Includes play/pause, mute/unmute, and volume controls — never autoplays before user interaction.
- **Mobile-First &amp; Accessible** — Safe-area inset support for iPhone/Android, zero horizontal overflow, DPR-capped canvas particles, keyboard navigation, and full `prefers-reduced-motion` support.

---

## 🎨 Color Palette

| Color | Hex | Usage |
| :--- | :--- | :--- |
| Warm Cream | `#FFF9F4` | Primary canvas &amp; stationery background |
| Soft Blush | `#F8DCE5` | Romantic tints &amp; ambient petals |
| Dusty Rose | `#D98FA5` | Accents, borders &amp; hover highlights |
| Deep Wine | `#713C53` | Primary buttons, headings &amp; ink |
| Champagne | `#E8D2A8` | Foil frames, sparkles &amp; shimmer details |
| Warm White | `#FFFFFF` | Frosted silk cards &amp; ticket surfaces |

---

## 📁 Project Structure

```text
Date_Surprise/
├── index.html   # Semantic structure, 5 screens, audio dock & modals
├── style.css    # Romantic stationery design system & responsive rules
├── audio.js     # Centralized Web Audio API music & SFX engine
├── app.js       # GSAP transitions, particles, countdowns & interactions
├── README.md    # Project documentation
└── LICENSE      # MIT License
```

---

## 🛠️ Personalization

1. **Edit the default love letter** — Open `app.js` and update the `CONFIG` object at the top of the file (or edit live inside the site via **Open Your Secret Note → Edit message**).
2. **Edit the No reasons or food menu** — Update `NO_REASONS` and `FOOD_OPTIONS` inside `app.js`.
3. **Use your own background music (optional)** — Drop an `.mp3` file into the folder and set `AUDIO_CONFIG.customMusicUrl = "./your-song.mp3"` inside `audio.js`.

---

## 🚀 Run Locally

No build tools or dependencies required — just open `index.html` or run any static server:

```bash
git clone https://github.com/riyad-tech/Date_Surprise.git
cd Date_Surprise
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

<p align="center">
  Made with ♥ by <a href="https://github.com/riyad-tech">riyad-tech</a>
</p>
