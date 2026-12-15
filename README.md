# Sparrow Robotics — Website (VS Code Ready)

Flagship multi-page static website for **Sparrow Robotics**, featuring a live 12-stage horizontal 3D WebGL robotic actuator hero, interactive CAD subsystem explorer, reference hardware catalogue, and a 7-step engineering configurator with live brief generation.

## Folder Structure

```text
sparrow-robotics/
├── index.html                    # Homepage with 12-stage horizontal 3D WebGL hero
├── mission.html                  # Sparrow Robotics mission, engineering principles & focus
├── products.html                 # Reference hardware catalogue + comparison matrix
├── configurator.html             # 7-step engineering configurator + sticky live brief
├── contact.html                  # Direct contact page (FormSubmit AJAX)
├── css/
│   └── styles.css                # Single unified warm architectural design system
├── js/
│   ├── actuator-hero.js          # Three.js r170 ESM 12-stage horizontal 3D actuator
│   ├── main.js                   # Shared nav drawer, scroll reveals, CAD tabs, filters
│   └── configurator.js           # Live brief builder, URL pre-fill, FormSubmit AJAX
├── products/                     # Sparrow SR-Series product datasheets (5 models)
│   ├── sparrow-sr-101.html
│   ├── sparrow-sr-102.html
│   ├── sparrow-sr-103.html
│   ├── sparrow-sr-201.html
│   └── sparrow-sr-202.html
├── assets/                       # Application photography & exploded render assets
└── .vscode/
    └── settings.json             # Recommended Live Server & formatting settings
```

## Quick Start in VS Code

Because `js/actuator-hero.js` uses native ES Modules (`type="module"`) to load Three.js, run the site through a local dev server rather than double-clicking `index.html` over `file://`:

1. **Option A — VS Code Live Server (Recommended):**
   - Open the `sparrow-robotics/` folder in VS Code.
   - Install the **Live Server** extension (`ritwickdey.LiveServer`) if not already installed.
   - Right-click `index.html` → **Open with Live Server** (runs at `http://127.0.0.1:5500`).

2. **Option B — Python Built-in Server (Terminal in VS Code):**
   ```bash
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

## Notes
- **Forms:** Both `configurator.html` and `contact.html` submit via FormSubmit AJAX to `hello@sparrowbotics.com`. Make sure to confirm the one-time FormSubmit activation email sent to that inbox when deploying to your live domain.
- **3D Performance:** The Three.js render loop caps pixel ratio at `2x`, respects `prefers-reduced-motion`, and automatically pauses when scrolled out of the viewport via `IntersectionObserver`.
