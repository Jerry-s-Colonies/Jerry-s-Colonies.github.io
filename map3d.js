/* ==========================================================================
   THE FRONTIER — 3D World Map (Google Maps 3D style) & Street View Engine
   Loads Three.js lazily on first 3D/Street View activation (0 KB cost in 2D).
   ========================================================================== */
(function () {
  "use strict";

  const THREE_CDNS = [
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
    "https://unpkg.com/three@0.160.0/build/three.min.js",
  ];

  const TILE_SIZE_PX = 256;
  const DETAIL_GRID_SEGMENTS = 48; // 48x48 vertices per zoom.0 tile
  const FAR_GRID_SEGMENTS = 24;    // 24x24 vertices per zoom.-2 tile
  const MAX_CACHED_TILES = 96;

  const THEMES = {
    day: {
      label: "Jour",
      skyTop: 0x4a8fe7,
      skyBottom: 0xb7dcff,
      fog: 0xaad0f5,
      fogNear: 520,
      fogFar: 2600,
      ambient: 0xcfe2ff,
      ambientInt: 0.72,
      sun: 0xfff6e0,
      sunInt: 0.95,
      sunPos: [500, 720, 350],
      cloudColor: 0xffffff,
      cloudOpacity: 0.85,
    },
    sunset: {
      label: "Couchant",
      skyTop: 0x3b2c68,
      skyBottom: 0xf48c52,
      fog: 0xd98462,
      fogNear: 420,
      fogFar: 2200,
      ambient: 0xffbfa0,
      ambientInt: 0.58,
      sun: 0xff8c42,
      sunInt: 1.15,
      sunPos: [-780, 220, 420],
      cloudColor: 0xffcfb3,
      cloudOpacity: 0.8,
    },
    night: {
      label: "Nuit",
      skyTop: 0x060b18,
      skyBottom: 0x162442,
      fog: 0x0e182e,
      fogNear: 380,
      fogFar: 2000,
      ambient: 0x4b6aa8,
      ambientInt: 0.52,
      sun: 0x9ec5ff,
      sunInt: 0.65,
      sunPos: [-420, 620, -300],
      cloudColor: 0x3b4d70,
      cloudOpacity: 0.45,
    },
  };

  function loadScriptOnce(urls) {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((resolve, reject) => {
      let idx = 0;
      const tryNext = () => {
        if (window.THREE) return resolve(window.THREE);
        if (idx >= urls.length) return reject(new Error("Impossible de charger Three.js"));
        const s = document.createElement("script");
        s.src = urls[idx++];
        s.async = true;
        s.onload = () => (window.THREE ? resolve(window.THREE) : tryNext());
        s.onerror = () => tryNext();
        document.head.appendChild(s);
      };
      tryNext();
    });
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function degToCardinal(deg) {
    const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
    const norm = ((deg % 360) + 360) % 360;
    return dirs[Math.round(norm / 45) % 8];
  }

  /**
   * Estime une altitude 3D realiste (0..75 blocs) a partir des pixels uNmINeD.
   * - Ocean/eau -> 0 (plat)
   * - Plage / sable -> 3..8
   * - Plaine / herbe -> 8..22
   * - Foret -> 14..28
   * - Roche / montagne -> 24..58
   * - Neige / sommets -> 48..75
   * + variation locale par luminance/ombrage NW-SE d'uNmINeD.
   */
  function estimateHeightFromPixel(r, g, b, a) {
    if (a < 32) return 0;
    // Eau / riviere / ocean
    if (b > r + 16 && b >= g - 4 && b > 75 && r < 145) {
      return 0;
    }
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Neige / glaciers (tres clair, faible saturation)
    if (lum > 0.78 && sat < 0.18) {
      return 44 + (lum - 0.78) * 140;
    }
    // Sable / desert / plage (jaune clair chaud)
    if (r > 175 && g > 155 && b < 145 && sat > 0.16 && sat < 0.45) {
      return 4 + lum * 10;
    }
    // Pierre / montagnes / badlands (gris ou terre cuite)
    if (sat < 0.14 && lum > 0.25 && lum <= 0.78) {
      return 22 + lum * 42;
    }
    // Forets / jungles (vert fonce) vs plaines (vert moyen/clair)
    if (g >= r && g >= b) {
      const lush = (g - Math.max(r, b)) / 255;
      if (lum < 0.34) {
        return 14 + lum * 36 + lush * 14;
      }
      return 7 + lum * 28 + lush * 8;
    }
    // Structures / toits / terres cuites / bois
    return 10 + lum * 26;
  }

  class FrontierMap3D {
    constructor(unmined) {
      this.unmined = unmined;
      this.mode = "2d"; // "2d" | "3d" | "streetview"
      this.pickingStreetView = false;
      this.threeReady = false;
      this.running = false;

      // Etat monde & camera
      this.targetX = Number(window.UnminedMapProperties?.centerX) || 0;
      this.targetZ = Number(window.UnminedMapProperties?.centerZ) || 0;
      this.orbitYaw = 0.55;      // radians (0 = regarde vers -Z / Nord)
      this.orbitPitch = 0.78;    // radians (~45 deg)
      this.orbitDist = 360;      // distance en blocs

      // Etat Street View
      this.svX = this.targetX;
      this.svZ = this.targetZ;
      this.svHeightAboveGround = 16;
      this.svYaw = 0;
      this.svPitch = -0.08;
      this.activePano = null;

      // Options visuelles
      this.reliefScale = 1.25;
      this.themeKey = "day";
      this.showClaims = true;
      this.showLabels = true;

      // Donnees externes
      this.claimsData = null;
      this.streetViewPoints = [];
      this.tileCache = new Map();
      this.tilePending = new Set();
      this.lastStreamKey = "";

      // Inputs
      this.keys = new Set();
      this.padMove = { fwd: 0, strafe: 0 };
      this.pointer = { active: false, button: 0, lastX: 0, lastY: 0, pinchDist: 0 };
      this.clockPrev = 0;

      // References Three.js
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.terrainGroup = null;
      this.farTerrainGroup = null;
      this.claimsGroup = null;
      this.labelsGroup = null;
      this.cloudsGroup = null;
      this.panoMesh = null;
      this.ambientLight = null;
      this.sunLight = null;
      this.skyMesh = null;

      this.buildUI();
      this.bind2DMapEvents();
      this.loadExternalData();
    }

    buildUI() {
      // 1. Barre de selection de mode (toujours visible en haut a droite)
      const bar = document.createElement("div");
      bar.className = "f3d-mode-bar";
      bar.innerHTML = `
        <button type="button" class="f3d-mode-btn active" data-mode="2d" title="Carte 2D classique">2D Map</button>
        <button type="button" class="f3d-mode-btn" data-mode="3d" title="Vue 3D interactive (style Google Maps)">3D View</button>
        <button type="button" class="f3d-mode-btn" data-mode="streetview" title="Mode Street View au sol / 360">Street View</button>
      `;
      document.body.appendChild(bar);
      this.modeBar = bar;

      bar.addEventListener("click", (e) => {
        const btn = e.target.closest(".f3d-mode-btn");
        if (!btn) return;
        const nextMode = btn.getAttribute("data-mode");
        if (nextMode === "2d") {
          this.exitTo2D();
        } else if (nextMode === "3d") {
          this.cancelStreetViewPick();
          this.enter3DMode();
        } else if (nextMode === "streetview") {
          if (this.mode === "2d") {
            this.startStreetViewPick();
          } else if (this.mode === "3d") {
            this.enterStreetViewAt(this.targetX, this.targetZ);
          } else {
            this.enter3DMode();
          }
        }
      });

      // 2. Banniere Pegman quand on choisit un point Street View sur la carte 2D
      const pickBanner = document.createElement("div");
      pickBanner.className = "f3d-pick-banner hidden";
      pickBanner.innerHTML = `
        <span>Cliquez n'importe ou sur la carte pour plonger en Street View</span>
        <button type="button" class="f3d-pick-cancel" id="f3dDropHereBtn" style="background:#f59e0b;color:#111827;">Ici</button>
        <button type="button" class="f3d-pick-cancel" id="f3dPickCancelBtn">Annuler</button>
      `;
      document.body.appendChild(pickBanner);
      this.pickBanner = pickBanner;

      pickBanner.querySelector("#f3dPickCancelBtn").addEventListener("click", () => {
        this.cancelStreetViewPick();
      });
      pickBanner.querySelector("#f3dDropHereBtn").addEventListener("click", () => {
        const c = this.get2DCenterCoords();
        this.cancelStreetViewPick();
        this.enterStreetViewAt(c[0], c[1]);
      });

      // 3. Overlay plein ecran WebGL 3D & HUD
      const overlay = document.createElement("div");
      overlay.id = "f3dOverlay";
      overlay.innerHTML = `
        <div id="f3dCanvasHost"></div>
        <div id="f3dLoading" class="f3d-loading hidden">
          <div class="f3d-spinner"></div>
          <div id="f3dLoadingText">Chargement du moteur 3D...</div>
        </div>

        <div class="f3d-compass" id="f3dCompass" title="Cliquer pour orienter plein Nord">
          <span class="f3d-compass-arrow" id="f3dCompassArrow">&#9650;</span>
          <span id="f3dCompassText">N 0&deg;</span>
        </div>

        <div class="f3d-hud-top-left">
          <div class="f3d-card">
            <div class="f3d-title-row">
              <span class="f3d-badge" id="f3dModeBadge">VUE 3D</span>
              <span class="f3d-coords" id="f3dCoords">X: 0 | Z: 0</span>
            </div>
            <div class="f3d-nation-line" id="f3dNationInfo">Terres sauvages</div>

            <div class="f3d-row">
              <select class="f3d-select" id="f3dNationSelect">
                <option value="">Aller a une Nation...</option>
              </select>
              <button type="button" class="f3d-mini-btn" id="f3dSpawnBtn">Spawn</button>
            </div>

            <div class="f3d-slider-row">
              <span>Relief 3D</span>
              <input type="range" id="f3dReliefSlider" min="0" max="2.5" step="0.1" value="1.25">
              <span id="f3dReliefVal">1.3x</span>
            </div>

            <div class="f3d-slider-row" id="f3dSvAltRow" style="display:none;">
              <span>Altitude</span>
              <input type="range" id="f3dSvAltSlider" min="6" max="85" step="1" value="16">
              <span id="f3dSvAltVal">16m</span>
            </div>

            <div class="f3d-row">
              <button type="button" class="f3d-mini-btn" id="f3dThemeBtn">Ciel: Jour</button>
              <button type="button" class="f3d-mini-btn active" id="f3dClaimsBtn">Claims</button>
              <button type="button" class="f3d-mini-btn active" id="f3dLabelsBtn">Noms</button>
            </div>
          </div>
        </div>

        <div class="f3d-hud-bottom">
          <div class="f3d-hint-pill" id="f3dHintText">
            Clic gauche: Deplacer | Clic droit / Ctrl+Glisser: Orbite 360&deg; &amp; Inclinaison | Molette: Zoom | ZQSD/WASD: Voler
          </div>
        </div>

        <div class="f3d-sv-pad" id="f3dSvPad">
          <div></div>
          <button type="button" class="f3d-pad-btn" data-dir="fwd" title="Avancer">&#9650;</button>
          <div></div>
          <button type="button" class="f3d-pad-btn" data-dir="left" title="Gauche">&#9664;</button>
          <button type="button" class="f3d-pad-btn" data-dir="back" title="Reculer">&#9660;</button>
          <button type="button" class="f3d-pad-btn" data-dir="right" title="Droite">&#9654;</button>
          <div></div>
          <div></div>
          <div></div>
        </div>
      `;
      document.body.appendChild(overlay);
      this.overlay = overlay;
      this.canvasHost = overlay.querySelector("#f3dCanvasHost");
      this.loadingEl = overlay.querySelector("#f3dLoading");
      this.loadingText = overlay.querySelector("#f3dLoadingText");
      this.coordsEl = overlay.querySelector("#f3dCoords");
      this.nationInfoEl = overlay.querySelector("#f3dNationInfo");
      this.modeBadgeEl = overlay.querySelector("#f3dModeBadge");
      this.compassArrowEl = overlay.querySelector("#f3dCompassArrow");
      this.compassTextEl = overlay.querySelector("#f3dCompassText");
      this.hintTextEl = overlay.querySelector("#f3dHintText");
      this.nationSelectEl = overlay.querySelector("#f3dNationSelect");
      this.svAltRowEl = overlay.querySelector("#f3dSvAltRow");
      this.svPadEl = overlay.querySelector("#f3dSvPad");

      // Controles HUD
      overlay.querySelector("#f3dCompass").addEventListener("click", () => {
        if (this.mode === "3d") this.orbitYaw = 0;
        else if (this.mode === "streetview") this.svYaw = 0;
      });

      overlay.querySelector("#f3dSpawnBtn").addEventListener("click", () => {
        this.teleportTo(0, 0);
      });

      this.nationSelectEl.addEventListener("change", () => {
        const val = this.nationSelectEl.value;
        if (!val) return;
        const [x, z] = val.split(",").map(Number);
        if (Number.isFinite(x) && Number.isFinite(z)) {
          this.teleportTo(x, z);
        }
      });

      const reliefSlider = overlay.querySelector("#f3dReliefSlider");
      const reliefVal = overlay.querySelector("#f3dReliefVal");
      reliefSlider.addEventListener("input", () => {
        this.reliefScale = Number(reliefSlider.value) || 0;
        reliefVal.textContent = `${this.reliefScale.toFixed(1)}x`;
        if (this.terrainGroup) this.terrainGroup.scale.y = this.reliefScale;
        if (this.farTerrainGroup) this.farTerrainGroup.scale.y = this.reliefScale;
      });

      const altSlider = overlay.querySelector("#f3dSvAltSlider");
      const altVal = overlay.querySelector("#f3dSvAltVal");
      altSlider.addEventListener("input", () => {
        this.svHeightAboveGround = Number(altSlider.value) || 16;
        altVal.textContent = `${Math.round(this.svHeightAboveGround)}m`;
      });

      const themeBtn = overlay.querySelector("#f3dThemeBtn");
      themeBtn.addEventListener("click", () => {
        const order = ["day", "sunset", "night"];
        const next = order[(order.indexOf(this.themeKey) + 1) % order.length];
        this.applyTheme(next);
        themeBtn.textContent = `Ciel: ${THEMES[next].label}`;
      });

      const claimsBtn = overlay.querySelector("#f3dClaimsBtn");
      claimsBtn.addEventListener("click", () => {
        this.showClaims = !this.showClaims;
        claimsBtn.classList.toggle("active", this.showClaims);
        if (this.claimsGroup) this.claimsGroup.visible = this.showClaims;
      });

      const labelsBtn = overlay.querySelector("#f3dLabelsBtn");
      labelsBtn.addEventListener("click", () => {
        this.showLabels = !this.showLabels;
        labelsBtn.classList.toggle("active", this.showLabels);
        if (this.labelsGroup) this.labelsGroup.visible = this.showLabels;
      });

      // Pad directionnel tactile / souris pour Street View
      const bindPad = (btn, key, val) => {
        const down = (ev) => {
          ev.preventDefault();
          this.padMove[key] = val;
        };
        const up = () => {
          this.padMove[key] = 0;
        };
        btn.addEventListener("pointerdown", down);
        btn.addEventListener("pointerup", up);
        btn.addEventListener("pointerleave", up);
        btn.addEventListener("pointercancel", up);
      };
      bindPad(overlay.querySelector('[data-dir="fwd"]'), "fwd", 1);
      bindPad(overlay.querySelector('[data-dir="back"]'), "fwd", -1);
      bindPad(overlay.querySelector('[data-dir="left"]'), "strafe", -1);
      bindPad(overlay.querySelector('[data-dir="right"]'), "strafe", 1);
    }

    bind2DMapEvents() {
      if (!this.unmined?.olMap) return;
      this.unmined.olMap.on("singleclick", (evt) => {
        if (!this.pickingStreetView) return;
        const coords = ol.proj.transform(
          evt.coordinate,
          this.unmined.viewProjection,
          this.unmined.dataProjection,
        );
        if (coords && Number.isFinite(coords[0]) && Number.isFinite(coords[1])) {
          this.cancelStreetViewPick();
          this.enterStreetViewAt(Math.round(coords[0]), Math.round(coords[1]));
        }
      });
    }

    async loadExternalData() {
      // Charger claims.json
      try {
        const res = await fetch("claims.json?t=" + Math.floor(Date.now() / 60000));
        if (res.ok) {
          const json = await res.json();
          if (json && Array.isArray(json.nations)) {
            this.claimsData = json;
            this.populateNationSelector();
            if (this.threeReady) this.rebuildClaimsAndLabels();
          }
        }
      } catch {}

      // Charger streetview/points.json (panoramas 360 optionnels)
      try {
        const res = await fetch("streetview/points.json?t=" + Math.floor(Date.now() / 60000));
        if (res.ok) {
          const json = await res.json();
          if (json && Array.isArray(json.points)) {
            this.streetViewPoints = json.points;
          }
        }
      } catch {}
    }

    populateNationSelector() {
      if (!this.claimsData?.nations) return;
      const sorted = this.claimsData.nations
        .filter((n) => n.capital && Number.isFinite(n.capital.x) && Number.isFinite(n.capital.z))
        .slice()
        .sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0) || a.name.localeCompare(b.name));
      this.nationSelectEl.innerHTML =
        `<option value="">Aller a une Nation (${sorted.length})...</option>` +
        sorted
          .map(
            (n) =>
              `<option value="${Math.round(n.capital.x)},${Math.round(n.capital.z)}">${n.name} (${n.memberCount || 1})</option>`,
          )
          .join("");
    }

    get2DCenterCoords() {
      try {
        const view = this.unmined.olMap.getView();
        const c = ol.proj.transform(
          view.getCenter(),
          this.unmined.viewProjection,
          this.unmined.dataProjection,
        );
        if (Number.isFinite(c[0]) && Number.isFinite(c[1])) {
          return [Math.round(c[0]), Math.round(c[1])];
        }
      } catch {}
      return [0, 0];
    }

    sync2DToCoords(x, z) {
      try {
        if (!this.unmined?.olMap) return;
        const view = this.unmined.olMap.getView();
        const v = ol.proj.transform([x, z], this.unmined.dataProjection, this.unmined.viewProjection);
        view.setCenter(v);
      } catch {}
    }

    updateModeButtons() {
      this.modeBar.querySelectorAll(".f3d-mode-btn").forEach((b) => {
        const m = b.getAttribute("data-mode");
        b.classList.remove("active", "sv-active");
        if (m === this.mode) {
          b.classList.add(m === "streetview" ? "sv-active" : "active");
        } else if (m === "streetview" && this.pickingStreetView) {
          b.classList.add("sv-active");
        }
      });
    }

    startStreetViewPick() {
      this.pickingStreetView = true;
      document.body.classList.add("f3d-picking-sv");
      this.pickBanner.classList.remove("hidden");
      this.updateModeButtons();
    }

    cancelStreetViewPick() {
      this.pickingStreetView = false;
      document.body.classList.remove("f3d-picking-sv");
      this.pickBanner.classList.add("hidden");
      this.updateModeButtons();
    }

    async ensureThreeInitialized() {
      if (this.threeReady) return true;
      this.overlay.classList.add("visible");
      this.loadingEl.classList.remove("hidden");
      this.loadingText.textContent = "Chargement du moteur 3D WebGL...";
      try {
        await loadScriptOnce(THREE_CDNS);
      } catch (err) {
        this.loadingText.textContent = "Erreur de chargement Three.js (verifiez votre connexion).";
        return false;
      }

      const THREE = window.THREE;
      this.scene = new THREE.Scene();

      const w = this.canvasHost.clientWidth || window.innerWidth;
      const h = this.canvasHost.clientHeight || window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(60, w / h, 1, 8000);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.canvasHost.innerHTML = "";
      this.canvasHost.appendChild(this.renderer.domElement);

      // Lumieres
      this.ambientLight = new THREE.AmbientLight(0xcfe2ff, 0.72);
      this.scene.add(this.ambientLight);

      this.sunLight = new THREE.DirectionalLight(0xfff6e0, 0.95);
      this.sunLight.position.set(500, 720, 350);
      this.scene.add(this.sunLight);

      // Ciel gradient (sphere inversee)
      const skyGeo = new THREE.SphereGeometry(5200, 24, 16);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color(THEMES.day.skyTop) },
          bottomColor: { value: new THREE.Color(THEMES.day.skyBottom) },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float t = clamp(pow(max(h, 0.0), 0.55), 0.0, 1.0);
            gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
          }
        `,
      });
      this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(this.skyMesh);

      // Plan d'ocean infini de secours sous les zones non explorees
      const seaGeo = new THREE.PlaneGeometry(18000, 18000);
      seaGeo.rotateX(-Math.PI / 2);
      const seaMat = new THREE.MeshLambertMaterial({ color: 0x1b3a63 });
      this.seaMesh = new THREE.Mesh(seaGeo, seaMat);
      this.seaMesh.position.y = -2.5;
      this.scene.add(this.seaMesh);

      // Groupes de scene
      this.farTerrainGroup = new THREE.Group();
      this.farTerrainGroup.scale.y = this.reliefScale;
      this.farTerrainGroup.position.y = -1.2;
      this.scene.add(this.farTerrainGroup);

      this.terrainGroup = new THREE.Group();
      this.terrainGroup.scale.y = this.reliefScale;
      this.scene.add(this.terrainGroup);

      this.claimsGroup = new THREE.Group();
      this.claimsGroup.visible = this.showClaims;
      this.scene.add(this.claimsGroup);

      this.labelsGroup = new THREE.Group();
      this.labelsGroup.visible = this.showLabels;
      this.scene.add(this.labelsGroup);

      // Nuages cubiques Minecraft
      this.cloudsGroup = new THREE.Group();
      this.buildMinecraftClouds();
      this.scene.add(this.cloudsGroup);

      this.applyTheme(this.themeKey);
      this.rebuildClaimsAndLabels();
      this.bind3DControls();

      window.addEventListener("resize", () => this.onResize());

      this.threeReady = true;
      this.loadingEl.classList.add("hidden");
      return true;
    }

    buildMinecraftClouds() {
      const THREE = window.THREE;
      const mat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
      });
      this.cloudMaterial = mat;
      for (let i = 0; i < 42; i++) {
        const w = 65 + Math.random() * 140;
        const d = 40 + Math.random() * 90;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 10, d), mat);
        mesh.position.set(
          (Math.random() - 0.5) * 3400,
          260 + Math.random() * 90,
          (Math.random() - 0.5) * 3400,
        );
        this.cloudsGroup.add(mesh);
      }
    }

    applyTheme(key) {
      const cfg = THEMES[key] || THEMES.day;
      this.themeKey = key;
      if (!this.scene) return;
      const THREE = window.THREE;
      this.scene.fog = new THREE.Fog(cfg.fog, cfg.fogNear, cfg.fogFar);
      this.ambientLight.color.setHex(cfg.ambient);
      this.ambientLight.intensity = cfg.ambientInt;
      this.sunLight.color.setHex(cfg.sun);
      this.sunLight.intensity = cfg.sunInt;
      this.sunLight.position.set(...cfg.sunPos);
      if (this.skyMesh?.material?.uniforms) {
        this.skyMesh.material.uniforms.topColor.value.setHex(cfg.skyTop);
        this.skyMesh.material.uniforms.bottomColor.value.setHex(cfg.skyBottom);
      }
      if (this.cloudMaterial) {
        this.cloudMaterial.color.setHex(cfg.cloudColor);
        this.cloudMaterial.opacity = cfg.cloudOpacity;
      }
    }

    async enter3DMode() {
      if (this.mode === "2d") {
        const [cx, cz] = this.get2DCenterCoords();
        this.targetX = cx;
        this.targetZ = cz;
      } else if (this.mode === "streetview") {
        this.targetX = this.svX;
        this.targetZ = this.svZ;
        this.clearPanoMesh();
      }

      const ok = await this.ensureThreeInitialized();
      if (!ok) return;

      this.mode = "3d";
      this.camera.fov = 55;
      this.camera.updateProjectionMatrix();
      this.overlay.classList.add("visible");
      this.modeBadgeEl.textContent = "VUE 3D";
      this.modeBadgeEl.classList.remove("sv");
      this.svAltRowEl.style.display = "none";
      this.svPadEl.classList.remove("visible");
      this.hintTextEl.innerHTML =
        "Clic gauche: Deplacer | Clic droit / Ctrl+Glisser: Orbite 360&deg; &amp; Inclinaison | Molette: Zoom | ZQSD/WASD: Voler";
      this.updateModeButtons();
      this.onResize();
      this.streamTilesAround(this.targetX, this.targetZ, true);
      this.startLoop();
    }

    async enterStreetViewAt(x, z) {
      const ok = await this.ensureThreeInitialized();
      if (!ok) return;

      this.svX = x;
      this.svZ = z;
      this.targetX = x;
      this.targetZ = z;
      this.svPitch = -0.06;
      this.mode = "streetview";
      this.camera.fov = 75;
      this.camera.updateProjectionMatrix();
      this.overlay.classList.add("visible");
      this.modeBadgeEl.textContent = "STREET VIEW";
      this.modeBadgeEl.classList.add("sv");
      this.svAltRowEl.style.display = "flex";
      this.svPadEl.classList.add("visible");
      this.hintTextEl.innerHTML =
        "Glisser: Regarder a 360&deg; | ZQSD / WASD / Fleches / Pad: Marcher &amp; Explorer | Molette: Altitude | Echap: Retour";
      this.updateModeButtons();
      this.onResize();

      // Verifier s'il existe un vrai panorama 360 proche (< 80 blocs)
      const nearPano = this.findNearestPano(x, z, 80);
      if (nearPano) {
        this.openPanorama360(nearPano);
      } else {
        this.clearPanoMesh();
        this.streamTilesAround(this.svX, this.svZ, true);
      }
      this.startLoop();
    }

    findNearestPano(x, z, maxDist) {
      let best = null;
      let bestD = maxDist;
      for (const p of this.streetViewPoints) {
        const d = Math.hypot((p.x || 0) - x, (p.z || 0) - z);
        if (d <= bestD) {
          bestD = d;
          best = p;
        }
      }
      return best;
    }

    clearPanoMesh() {
      if (this.panoMesh && this.scene) {
        this.scene.remove(this.panoMesh);
        this.panoMesh.geometry?.dispose();
        if (Array.isArray(this.panoMesh.material)) {
          this.panoMesh.material.forEach((m) => {
            m.map?.dispose();
            m.dispose();
          });
        } else {
          this.panoMesh.material?.map?.dispose();
          this.panoMesh.material?.dispose();
        }
        this.panoMesh = null;
      }
      this.activePano = null;
      if (this.terrainGroup) this.terrainGroup.visible = true;
      if (this.farTerrainGroup) this.farTerrainGroup.visible = true;
    }

    openPanorama360(point) {
      this.clearPanoMesh();
      const THREE = window.THREE;
      this.activePano = point;
      this.terrainGroup.visible = false;
      this.farTerrainGroup.visible = false;

      if (point.type === "cubemap" && point.faces) {
        const loader = new THREE.TextureLoader();
        const order = ["px", "nx", "py", "ny", "pz", "nz"];
        const mats = order.map((k) => {
          const tex = loader.load(point.faces[k]);
          tex.colorSpace = THREE.SRGBColorSpace;
          return new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide });
        });
        this.panoMesh = new THREE.Mesh(new THREE.BoxGeometry(1000, 1000, 1000), mats);
        this.scene.add(this.panoMesh);
      } else if (point.image) {
        const tex = new THREE.TextureLoader().load(point.image);
        tex.colorSpace = THREE.SRGBColorSpace;
        const geo = new THREE.SphereGeometry(500, 48, 32);
        geo.scale(-1, 1, 1);
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        this.panoMesh = new THREE.Mesh(geo, mat);
        this.scene.add(this.panoMesh);
      }
    }

    exitTo2D() {
      this.cancelStreetViewPick();
      const x = this.mode === "streetview" ? this.svX : this.targetX;
      const z = this.mode === "streetview" ? this.svZ : this.targetZ;
      this.mode = "2d";
      this.running = false;
      this.clearPanoMesh();
      this.overlay.classList.remove("visible");
      this.sync2DToCoords(x, z);
      this.updateModeButtons();
    }

    teleportTo(x, z) {
      this.targetX = x;
      this.targetZ = z;
      this.svX = x;
      this.svZ = z;
      this.clearPanoMesh();
      this.streamTilesAround(x, z, true);
    }

    // ------------------------------------------------------------------------
    // Streaming des tuiles uNmINeD -> Mesh 3D avec Heightmap temps reel
    // ------------------------------------------------------------------------
    getTileUrl(tileX, tileZ, worldZoom) {
      if (this.unmined?.regionMap && !this.unmined.regionMap.hasTile(tileX, tileZ, worldZoom)) {
        return null;
      }
      const fmt = window.UnminedMapProperties?.imageFormat || "webp";
      const xd = Math.floor(tileX / 10);
      const yd = Math.floor(tileZ / 10);
      return `tiles/zoom.${worldZoom}/${xd}/${yd}/tile.${tileX}.${tileZ}.${fmt}`;
    }

    streamTilesAround(cx, cz, force = false) {
      if (!this.threeReady) return;
      const detailTileX = Math.floor(cx / 256);
      const detailTileZ = Math.floor(cz / 256);
      const farTileX = Math.floor(cx / 1024);
      const farTileZ = Math.floor(cz / 1024);
      const streamKey = `${detailTileX},${detailTileZ}|${farTileX},${farTileZ}`;
      if (!force && streamKey === this.lastStreamKey) return;
      this.lastStreamKey = streamKey;

      const wanted = new Set();

      // Couche haute resolution (zoom.0 = 256 blocs/tuile, grille 5x5 = 1280x1280 blocs)
      const detailRadius = 2;
      for (let dx = -detailRadius; dx <= detailRadius; dx++) {
        for (let dz = -detailRadius; dz <= detailRadius; dz++) {
          const tx = detailTileX + dx;
          const tz = detailTileZ + dz;
          const key = `0:${tx}:${tz}`;
          wanted.add(key);
          this.ensureTileLoaded(0, tx, tz, 256, DETAIL_GRID_SEGMENTS, this.terrainGroup);
        }
      }

      // Couche horizon large (zoom.-2 = 1024 blocs/tuile, grille 5x5 = 5120x5120 blocs)
      const farRadius = 2;
      for (let dx = -farRadius; dx <= farRadius; dx++) {
        for (let dz = -farRadius; dz <= farRadius; dz++) {
          const tx = farTileX + dx;
          const tz = farTileZ + dz;
          const key = `-2:${tx}:${tz}`;
          wanted.add(key);
          this.ensureTileLoaded(-2, tx, tz, 1024, FAR_GRID_SEGMENTS, this.farTerrainGroup);
        }
      }

      // Masquer les tuiles hors zone et purger si cache > MAX_CACHED_TILES
      for (const [key, entry] of this.tileCache.entries()) {
        entry.mesh.visible = wanted.has(key);
        if (wanted.has(key)) entry.lastUsed = Date.now();
      }
      if (this.tileCache.size > MAX_CACHED_TILES) {
        const entries = [...this.tileCache.entries()]
          .filter(([k]) => !wanted.has(k))
          .sort((a, b) => a[1].lastUsed - b[1].lastUsed);
        for (const [k, entry] of entries) {
          if (this.tileCache.size <= MAX_CACHED_TILES * 0.75) break;
          entry.parent.remove(entry.mesh);
          entry.mesh.geometry.dispose();
          entry.mesh.material.map?.dispose();
          entry.mesh.material.dispose();
          this.tileCache.delete(k);
        }
      }
    }

    ensureTileLoaded(zoom, tx, tz, worldSize, segments, parentGroup) {
      const key = `${zoom}:${tx}:${tz}`;
      if (this.tileCache.has(key) || this.tilePending.has(key)) return;
      const url = this.getTileUrl(tx, tz, zoom);
      if (!url) return;

      this.tilePending.add(key);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        this.tilePending.delete(key);
        if (!this.threeReady) return;
        const mesh = this.createTerrainTileMesh(img, tx, tz, worldSize, segments, zoom);
        parentGroup.add(mesh);
        this.tileCache.set(key, {
          mesh,
          parent: parentGroup,
          heightGrid: mesh.userData.heightGrid,
          segments,
          worldMinX: tx * worldSize,
          worldMinZ: tz * worldSize,
          worldSize,
          zoom,
          lastUsed: Date.now(),
        });
      };
      img.onerror = () => {
        this.tilePending.delete(key);
      };
      img.src = url;
    }

    createTerrainTileMesh(img, tx, tz, worldSize, segments, zoom) {
      const THREE = window.THREE;
      const cols = segments + 1;

      // Extraire pixels sur un canvas miniature (cols x cols) pour calculer le relief rapidement
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = cols;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, cols, cols);
      const pixels = ctx.getImageData(0, 0, cols, cols).data;

      const rawH = new Float32Array(cols * cols);
      for (let i = 0; i < cols * cols; i++) {
        const p = i * 4;
        rawH[i] = estimateHeightFromPixel(pixels[p], pixels[p + 1], pixels[p + 2], pixels[p + 3]);
      }

      // Lissage 1 passe (preserve l'eau a 0 tout en adoucissant les cretes)
      const smoothH = new Float32Array(cols * cols);
      for (let row = 0; row < cols; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col;
          if (rawH[idx] <= 0.1) {
            smoothH[idx] = 0;
            continue;
          }
          let sum = rawH[idx] * 2;
          let w = 2;
          if (col > 0) { sum += rawH[idx - 1]; w++; }
          if (col < cols - 1) { sum += rawH[idx + 1]; w++; }
          if (row > 0) { sum += rawH[idx - cols]; w++; }
          if (row < cols - 1) { sum += rawH[idx + cols]; w++; }
          smoothH[idx] = sum / w;
        }
      }

      // Attenuer les bords d'1px sur la couche lointaine pour limiter les coutures
      const geo = new THREE.PlaneGeometry(worldSize, worldSize, segments, segments);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, smoothH[i]);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();

      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.magFilter = zoom === 0 ? THREE.NearestFilter : THREE.LinearFilter;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());

      const mat = new THREE.MeshLambertMaterial({
        map: tex,
        polygonOffset: zoom < 0,
        polygonOffsetFactor: zoom < 0 ? 2 : 0,
        polygonOffsetUnits: zoom < 0 ? 2 : 0,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(tx * worldSize + worldSize * 0.5, 0, tz * worldSize + worldSize * 0.5);
      mesh.userData.heightGrid = smoothH;
      return mesh;
    }

    sampleGroundHeight(x, z) {
      const tx = Math.floor(x / 256);
      const tz = Math.floor(z / 256);
      const entry = this.tileCache.get(`0:${tx}:${tz}`);
      if (!entry || !entry.heightGrid) return 10 * this.reliefScale;
      const cols = entry.segments + 1;
      const u = clamp((x - entry.worldMinX) / entry.worldSize, 0, 1);
      const v = clamp((z - entry.worldMinZ) / entry.worldSize, 0, 1);
      const col = Math.min(cols - 1, Math.round(u * entry.segments));
      const row = Math.min(cols - 1, Math.round(v * entry.segments));
      return (entry.heightGrid[row * cols + col] || 0) * this.reliefScale;
    }

    // ------------------------------------------------------------------------
    // Couche Nations, Claims & Beacons 3D
    // ------------------------------------------------------------------------
    rebuildClaimsAndLabels() {
      if (!this.threeReady || !this.claimsData?.nations) return;
      const THREE = window.THREE;

      while (this.claimsGroup.children.length) {
        const ch = this.claimsGroup.children.pop();
        ch.geometry?.dispose();
        ch.material?.dispose();
      }
      while (this.labelsGroup.children.length) {
        const ch = this.labelsGroup.children.pop();
        ch.material?.map?.dispose();
        ch.material?.dispose();
      }

      const cellSize = Number(this.claimsData.cellSize) || 100;
      const parcelGeo = new THREE.PlaneGeometry(cellSize - 1, cellSize - 1);
      parcelGeo.rotateX(-Math.PI / 2);

      for (const nation of this.claimsData.nations) {
        const colHex = typeof nation.color === "string" && /^#[0-9a-f]{6}$/i.test(nation.color)
          ? nation.color
          : "#3b82f6";
        const color = new THREE.Color(colHex);
        // Eclaircir le noir pur pour qu'il soit visible en 3D
        if (color.r + color.g + color.b < 0.15) color.setHex(0x6366f1);

        const fillMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          side: THREE.DoubleSide,
        });

        for (const pair of nation.claims || []) {
          if (!Array.isArray(pair) || pair.length < 2) continue;
          const cx = pair[0] * cellSize + cellSize * 0.5;
          const cz = pair[1] * cellSize + cellSize * 0.5;
          const quad = new THREE.Mesh(parcelGeo, fillMat);
          quad.position.set(cx, 56, cz);
          this.claimsGroup.add(quad);
        }

        // Faisceau + Etiquette flottante sur la Capitale
        if (nation.capital && Number.isFinite(nation.capital.x) && Number.isFinite(nation.capital.z)) {
          const capX = nation.capital.x;
          const capZ = nation.capital.z;

          const beamGeo = new THREE.CylinderGeometry(2.2, 4.2, 220, 8, 1, true);
          const beamMat = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const beam = new THREE.Mesh(beamGeo, beamMat);
          beam.position.set(capX, 110, capZ);
          this.claimsGroup.add(beam);

          const sprite = this.createNationLabelSprite(nation.name, `${nation.memberCount || 1} mbr`, colHex);
          sprite.position.set(capX, 155, capZ);
          sprite.scale.set(140, 38, 1);
          this.labelsGroup.add(sprite);
        }
      }
    }

    createNationLabelSprite(title, sub, accentHex) {
      const THREE = window.THREE;
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 140;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "rgba(12, 16, 24, 0.84)";
      ctx.strokeStyle = accentHex === "#000000" ? "#818cf8" : accentHex;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(8, 10, 496, 120, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(title).slice(0, 24), 256, 56);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(sub, 256, 102);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      return new THREE.Sprite(mat);
    }

    findNationAt(x, z) {
      if (!this.claimsData?.nations) return null;
      const cellSize = Number(this.claimsData.cellSize) || 100;
      const gx = Math.floor(x / cellSize);
      const gz = Math.floor(z / cellSize);
      for (const n of this.claimsData.nations) {
        for (const c of n.claims || []) {
          if (c[0] === gx && c[1] === gz) return n;
        }
      }
      return null;
    }

    findNearestCapital(x, z) {
      if (!this.claimsData?.nations) return null;
      let best = null;
      let bestDist = Infinity;
      for (const n of this.claimsData.nations) {
        if (!n.capital) continue;
        const d = Math.hypot(n.capital.x - x, n.capital.z - z);
        if (d < bestDist) {
          bestDist = d;
          best = { nation: n, dist: Math.round(d) };
        }
      }
      return best;
    }

    // ------------------------------------------------------------------------
    // Controles souris, tactile & clavier
    // ------------------------------------------------------------------------
    bind3DControls() {
      const el = this.canvasHost;
      el.addEventListener("contextmenu", (e) => e.preventDefault());

      el.addEventListener("pointerdown", (e) => {
        this.pointer.active = true;
        this.pointer.button = e.button;
        this.pointer.ctrl = e.ctrlKey || e.shiftKey;
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;
        el.setPointerCapture?.(e.pointerId);
      });

      el.addEventListener("pointermove", (e) => {
        if (!this.pointer.active) return;
        const dx = e.clientX - this.pointer.lastX;
        const dy = e.clientY - this.pointer.lastY;
        this.pointer.lastX = e.clientX;
        this.pointer.lastY = e.clientY;

        if (this.mode === "streetview") {
          this.svYaw -= dx * 0.0045;
          this.svPitch = clamp(this.svPitch - dy * 0.0038, -1.25, 1.15);
          return;
        }

        // Mode 3D : clic droit ou Ctrl+glisser = Orbite / Inclinaison
        if (this.pointer.button === 2 || this.pointer.ctrl) {
          this.orbitYaw -= dx * 0.006;
          this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.22, 1.48);
        } else {
          // Clic gauche = Pan sur le plan horizontal adapte a l'orientation camera
          const panSpeed = this.orbitDist * 0.0022;
          const sinY = Math.sin(this.orbitYaw);
          const cosY = Math.cos(this.orbitYaw);
          this.targetX += (-dx * cosY - dy * sinY) * panSpeed;
          this.targetZ += (dx * sinY - dy * cosY) * panSpeed;
        }
      });

      const stopPointer = () => {
        this.pointer.active = false;
      };
      el.addEventListener("pointerup", stopPointer);
      el.addEventListener("pointercancel", stopPointer);

      el.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          if (this.mode === "streetview") {
            this.svHeightAboveGround = clamp(
              this.svHeightAboveGround + Math.sign(e.deltaY) * 4,
              6,
              85,
            );
            const s = this.overlay.querySelector("#f3dSvAltSlider");
            const v = this.overlay.querySelector("#f3dSvAltVal");
            if (s) s.value = String(Math.round(this.svHeightAboveGround));
            if (v) v.textContent = `${Math.round(this.svHeightAboveGround)}m`;
          } else {
            const factor = e.deltaY > 0 ? 1.14 : 0.88;
            this.orbitDist = clamp(this.orbitDist * factor, 45, 2200);
          }
        },
        { passive: false },
      );

      window.addEventListener("keydown", (e) => {
        if (this.mode === "2d") return;
        if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
        if (e.key === "Escape") {
          this.exitTo2D();
          return;
        }
        this.keys.add(e.key.toLowerCase());
      });

      window.addEventListener("keyup", (e) => {
        this.keys.delete(e.key.toLowerCase());
      });
    }

    onResize() {
      if (!this.renderer || !this.camera) return;
      const w = this.canvasHost.clientWidth || window.innerWidth;
      const h = this.canvasHost.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    startLoop() {
      if (this.running) return;
      this.running = true;
      this.clockPrev = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        requestAnimationFrame(tick);
        const dt = Math.min(0.08, (now - this.clockPrev) / 1000);
        this.clockPrev = now;
        this.updateFrame(dt);
      };
      requestAnimationFrame(tick);
    }

    updateFrame(dt) {
      // Deplacement clavier / pad
      let fwd = this.padMove.fwd;
      let strafe = this.padMove.strafe;
      if (this.keys.has("w") || this.keys.has("z") || this.keys.has("arrowup")) fwd += 1;
      if (this.keys.has("s") || this.keys.has("arrowdown")) fwd -= 1;
      if (this.keys.has("d") || this.keys.has("arrowright")) strafe += 1;
      if (this.keys.has("a") || this.keys.has("q") || this.keys.has("arrowleft")) strafe -= 1;

      if (this.mode === "streetview") {
        if (!this.activePano && (fwd !== 0 || strafe !== 0)) {
          const speed = (this.keys.has("shift") ? 130 : 52) * dt;
          const forwardX = -Math.sin(this.svYaw);
          const forwardZ = -Math.cos(this.svYaw);
          const rightX = Math.cos(this.svYaw);
          const rightZ = -Math.sin(this.svYaw);
          this.svX += (forwardX * fwd + rightX * strafe) * speed;
          this.svZ += (forwardZ * fwd + rightZ * strafe) * speed;
        }

        const groundY = this.activePano ? 0 : this.sampleGroundHeight(this.svX, this.svZ);
        const camY = this.activePano ? 0 : groundY + this.svHeightAboveGround;
        const camX = this.activePano ? 0 : this.svX;
        const camZ = this.activePano ? 0 : this.svZ;

        this.camera.position.set(camX, camY, camZ);
        const lookX = camX - Math.sin(this.svYaw) * Math.cos(this.svPitch) * 100;
        const lookY = camY + Math.sin(this.svPitch) * 100;
        const lookZ = camZ - Math.cos(this.svYaw) * Math.cos(this.svPitch) * 100;
        this.camera.lookAt(lookX, lookY, lookZ);

        if (this.skyMesh) this.skyMesh.position.set(camX, camY, camZ);
        if (this.seaMesh) this.seaMesh.position.set(camX, -2.5, camZ);
        if (this.cloudsGroup) this.cloudsGroup.position.set(camX, 0, camZ);

        if (!this.activePano) this.streamTilesAround(this.svX, this.svZ, false);
        this.updateHudInfo(this.svX, this.svZ, camY, this.svYaw);
      } else {
        if (fwd !== 0 || strafe !== 0) {
          const speed = Math.max(80, this.orbitDist * 0.9) * dt;
          const forwardX = -Math.sin(this.orbitYaw);
          const forwardZ = -Math.cos(this.orbitYaw);
          const rightX = Math.cos(this.orbitYaw);
          const rightZ = -Math.sin(this.orbitYaw);
          this.targetX += (forwardX * fwd + rightX * strafe) * speed;
          this.targetZ += (forwardZ * fwd + rightZ * strafe) * speed;
        }

        const groundY = this.sampleGroundHeight(this.targetX, this.targetZ);
        const horiz = Math.cos(this.orbitPitch) * this.orbitDist;
        const camX = this.targetX + Math.sin(this.orbitYaw) * horiz;
        const camY = groundY + Math.sin(this.orbitPitch) * this.orbitDist + 12;
        const camZ = this.targetZ + Math.cos(this.orbitYaw) * horiz;

        this.camera.position.set(camX, camY, camZ);
        this.camera.lookAt(this.targetX, groundY + 12, this.targetZ);

        if (this.skyMesh) this.skyMesh.position.set(this.targetX, 0, this.targetZ);
        if (this.seaMesh) this.seaMesh.position.set(this.targetX, -2.5, this.targetZ);
        if (this.cloudsGroup) this.cloudsGroup.position.set(this.targetX, 0, this.targetZ);

        this.streamTilesAround(this.targetX, this.targetZ, false);
        this.updateHudInfo(this.targetX, this.targetZ, camY, this.orbitYaw);
      }

      // Derive douce des nuages
      if (this.cloudsGroup) {
        for (const cl of this.cloudsGroup.children) {
          cl.position.x += 5 * dt;
          if (cl.position.x > 1700) cl.position.x = -1700;
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    updateHudInfo(x, z, y, yawRad) {
      const rx = Math.round(x);
      const rz = Math.round(z);
      const ry = Math.round(y);
      this.coordsEl.textContent = `X: ${rx} | Y: ${ry} | Z: ${rz}`;

      const deg = Math.round((((-yawRad * 180) / Math.PI) % 360 + 360) % 360);
      this.compassTextEl.textContent = `${degToCardinal(deg)} ${deg}\u00B0`;
      this.compassArrowEl.style.transform = `rotate(${-deg}deg)`;

      // Mettre a jour le nom de nation seulement toutes les ~250ms
      const now = performance.now();
      if (!this._lastNationCheck || now - this._lastNationCheck > 250) {
        this._lastNationCheck = now;
        const inNation = this.findNationAt(rx, rz);
        if (inNation) {
          this.nationInfoEl.textContent = `Territoire: ${inNation.name} (${inNation.memberCount || 1} membres)`;
        } else {
          const near = this.findNearestCapital(rx, rz);
          this.nationInfoEl.textContent = near
            ? `Terres sauvages | Proche: ${near.nation.name} (${near.dist} blocs)`
            : "Terres sauvages";
        }
      }
    }
  }

  window.FrontierMap3D = FrontierMap3D;
})();
