/* ==========================================================================
   THE FRONTIER — 3D World Map Engine (Google Maps 3D + Real Voxel Zones)
   - Loads Three.js lazily on first 3D activation (0 KB cost in 2D)
   - Supports optional real heightmaps in tiles3d/h/{xd}/{yd}/h.{x}.{z}.png
   - Supports optional real greedy-meshed voxel zones in tiles3d/zones/
   ========================================================================== */
(function () {
  "use strict";

  const THREE_CDNS = [
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
    "https://unpkg.com/three@0.160.0/build/three.min.js",
  ];

  const DETAIL_GRID_SEGMENTS = 48; // 48x48 vertices per zoom.0 tile (256x256 blocks)
  const FAR_GRID_SEGMENTS = 24;    // 24x24 vertices per zoom.-2 tile (1024x1024 blocks)
  const MAX_CACHED_TILES = 96;
  const VOXEL_ZONE_LOAD_DIST = 900;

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

  // Normales et sommets pour construire un quad greedy-meshed selon l'axe (0:+Y, 1:-Y, 2:+X, 3:-X, 4:+Z, 5:-Z)
  const FACE_NORMALS = [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const FACE_SHADE = [1.0, 0.52, 0.84, 0.78, 0.9, 0.72];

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
   * Estimation de relief fallback depuis les pixels uNmINeD lorsqu'aucune heightmap reelle
   * (tiles3d/h/...) n'est encore exportee pour cette tuile.
   */
  function estimateHeightFromPixel(r, g, b, a) {
    if (a < 32) return 0;
    if (b > r + 16 && b >= g - 4 && b > 75 && r < 145) return 0;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (lum > 0.78 && sat < 0.18) return 44 + (lum - 0.78) * 140;
    if (r > 175 && g > 155 && b < 145 && sat > 0.16 && sat < 0.45) return 4 + lum * 10;
    if (sat < 0.14 && lum > 0.25 && lum <= 0.78) return 22 + lum * 42;
    if (g >= r && g >= b) {
      const lush = (g - Math.max(r, b)) / 255;
      return lum < 0.34 ? 14 + lum * 36 + lush * 14 : 7 + lum * 28 + lush * 8;
    }
    return 10 + lum * 26;
  }

  class FrontierMap3D {
    constructor(unmined) {
      this.unmined = unmined;
      this.mode = "2d"; // "2d" | "3d"
      this.threeReady = false;
      this.running = false;

      this.targetX = Number(window.UnminedMapProperties?.centerX) || 0;
      this.targetZ = Number(window.UnminedMapProperties?.centerZ) || 0;
      this.orbitYaw = 0.55;
      this.orbitPitch = 0.78;
      this.orbitDist = 360;

      this.reliefScale = 1.0;
      this.themeKey = "day";
      this.showClaims = true;
      this.showLabels = true;
      this.showVoxels = true;

      this.claimsData = null;
      this.tiles3dMeta = { hasHeightmaps: false, seaLevel: 63, zones: [] };
      this.tileCache = new Map();
      this.tilePending = new Set();
      this.voxelZonesLoaded = new Map();
      this.voxelZonesPending = new Set();
      this.lastStreamKey = "";

      this.keys = new Set();
      this.pointer = { active: false, button: 0, ctrl: false, lastX: 0, lastY: 0 };
      this.clockPrev = 0;

      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.terrainGroup = null;
      this.farTerrainGroup = null;
      this.voxelGroup = null;
      this.claimsGroup = null;
      this.labelsGroup = null;
      this.cloudsGroup = null;
      this.ambientLight = null;
      this.sunLight = null;
      this.skyMesh = null;

      this.buildUI();
      this.loadExternalData();
    }

    buildUI() {
      const bar = document.createElement("div");
      bar.className = "f3d-mode-bar";
      bar.innerHTML = `
        <button type="button" class="f3d-mode-btn active" data-mode="2d" title="Carte 2D classique">2D Map</button>
        <button type="button" class="f3d-mode-btn" data-mode="3d" title="Vue 3D interactive (style Google Maps)">3D View</button>
      `;
      document.body.appendChild(bar);
      this.modeBar = bar;

      bar.addEventListener("click", (e) => {
        const btn = e.target.closest(".f3d-mode-btn");
        if (!btn) return;
        const nextMode = btn.getAttribute("data-mode");
        if (nextMode === "2d") this.exitTo2D();
        else if (nextMode === "3d") this.enter3DMode();
      });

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
            <div class="f3d-data-line" id="f3dDataInfo">Relief: Apercu tuiles 2D</div>

            <div class="f3d-row">
              <select class="f3d-select" id="f3dNationSelect">
                <option value="">Aller a une Nation...</option>
              </select>
              <button type="button" class="f3d-mini-btn" id="f3dSpawnBtn">Spawn</button>
            </div>

            <div class="f3d-slider-row">
              <span>Relief 3D</span>
              <input type="range" id="f3dReliefSlider" min="0" max="2.5" step="0.1" value="1.0">
              <span id="f3dReliefVal">1.0x</span>
            </div>

            <div class="f3d-row">
              <button type="button" class="f3d-mini-btn" id="f3dThemeBtn">Ciel: Jour</button>
              <button type="button" class="f3d-mini-btn active" id="f3dClaimsBtn">Claims</button>
              <button type="button" class="f3d-mini-btn active" id="f3dLabelsBtn">Noms</button>
              <button type="button" class="f3d-mini-btn active" id="f3dVoxelsBtn" style="display:none;">Blocs 3D</button>
            </div>
          </div>
        </div>

        <div class="f3d-hud-bottom">
          <div class="f3d-hint-pill">
            Clic gauche: Deplacer | Clic droit / Ctrl+Glisser: Orbite 360&deg; &amp; Inclinaison | Molette: Zoom | ZQSD/WASD: Voler | Echap: Retour 2D
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      this.overlay = overlay;
      this.canvasHost = overlay.querySelector("#f3dCanvasHost");
      this.loadingEl = overlay.querySelector("#f3dLoading");
      this.loadingText = overlay.querySelector("#f3dLoadingText");
      this.coordsEl = overlay.querySelector("#f3dCoords");
      this.nationInfoEl = overlay.querySelector("#f3dNationInfo");
      this.dataInfoEl = overlay.querySelector("#f3dDataInfo");
      this.modeBadgeEl = overlay.querySelector("#f3dModeBadge");
      this.compassArrowEl = overlay.querySelector("#f3dCompassArrow");
      this.compassTextEl = overlay.querySelector("#f3dCompassText");
      this.nationSelectEl = overlay.querySelector("#f3dNationSelect");
      this.voxelsBtnEl = overlay.querySelector("#f3dVoxelsBtn");

      overlay.querySelector("#f3dCompass").addEventListener("click", () => {
        this.orbitYaw = 0;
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
        if (this.voxelGroup) this.voxelGroup.scale.y = this.reliefScale;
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

      this.voxelsBtnEl.addEventListener("click", () => {
        this.showVoxels = !this.showVoxels;
        this.voxelsBtnEl.classList.toggle("active", this.showVoxels);
        if (this.voxelGroup) this.voxelGroup.visible = this.showVoxels;
      });
    }

    async loadExternalData() {
      // 1. Charger claims.json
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

      // 2. Charger tiles3d/meta.json (genere par l'outil PC frontier-3d-exporter)
      try {
        const res = await fetch("tiles3d/meta.json?t=" + Math.floor(Date.now() / 60000));
        if (res.ok) {
          const meta = await res.json();
          if (meta && typeof meta === "object") {
            this.tiles3dMeta = {
              hasHeightmaps: Boolean(meta.hasHeightmaps),
              seaLevel: Number.isFinite(meta.seaLevel) ? meta.seaLevel : 63,
              zones: Array.isArray(meta.zones) ? meta.zones : [],
            };
            this.refreshDataStatusBadge();
            if (this.tiles3dMeta.zones.length > 0 && this.voxelsBtnEl) {
              this.voxelsBtnEl.style.display = "inline-block";
            }
          }
        }
      } catch {}
    }

    refreshDataStatusBadge() {
      const zCount = this.tiles3dMeta.zones.length;
      if (this.tiles3dMeta.hasHeightmaps || zCount > 0) {
        this.modeBadgeEl.textContent = "3D REEL";
        this.modeBadgeEl.classList.add("real");
        const parts = [];
        if (this.tiles3dMeta.hasHeightmaps) parts.push("Heightmap bloc");
        if (zCount > 0) parts.push(`${zCount} zone(s) Voxels 3D`);
        this.dataInfoEl.textContent = parts.join(" + ");
      } else {
        this.modeBadgeEl.textContent = "VUE 3D";
        this.modeBadgeEl.classList.remove("real");
        this.dataInfoEl.textContent = "Relief: Apercu tuiles 2D";
      }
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
        b.classList.toggle("active", b.getAttribute("data-mode") === this.mode);
      });
    }

    async ensureThreeInitialized() {
      if (this.threeReady) return true;
      this.overlay.classList.add("visible");
      this.loadingEl.classList.remove("hidden");
      this.loadingText.textContent = "Chargement du moteur 3D WebGL...";
      try {
        await loadScriptOnce(THREE_CDNS);
      } catch {
        this.loadingText.textContent = "Erreur de chargement Three.js (verifiez votre connexion).";
        return false;
      }

      const THREE = window.THREE;
      this.scene = new THREE.Scene();

      const w = this.canvasHost.clientWidth || window.innerWidth;
      const h = this.canvasHost.clientHeight || window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(55, w / h, 1, 8000);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.canvasHost.innerHTML = "";
      this.canvasHost.appendChild(this.renderer.domElement);

      this.ambientLight = new THREE.AmbientLight(0xcfe2ff, 0.72);
      this.scene.add(this.ambientLight);

      this.sunLight = new THREE.DirectionalLight(0xfff6e0, 0.95);
      this.sunLight.position.set(500, 720, 350);
      this.scene.add(this.sunLight);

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

      const seaGeo = new THREE.PlaneGeometry(18000, 18000);
      seaGeo.rotateX(-Math.PI / 2);
      const seaMat = new THREE.MeshLambertMaterial({ color: 0x1b3a63 });
      this.seaMesh = new THREE.Mesh(seaGeo, seaMat);
      this.seaMesh.position.y = -2.5;
      this.scene.add(this.seaMesh);

      this.farTerrainGroup = new THREE.Group();
      this.farTerrainGroup.scale.y = this.reliefScale;
      this.farTerrainGroup.position.y = -1.2;
      this.scene.add(this.farTerrainGroup);

      this.terrainGroup = new THREE.Group();
      this.terrainGroup.scale.y = this.reliefScale;
      this.scene.add(this.terrainGroup);

      // Groupe pour les vrais batiments Voxels 3D (format .f3dv.gz)
      this.voxelGroup = new THREE.Group();
      this.voxelGroup.visible = this.showVoxels;
      this.voxelGroup.scale.y = this.reliefScale;
      this.voxelGroup.position.y = 0.25;
      this.scene.add(this.voxelGroup);

      this.claimsGroup = new THREE.Group();
      this.claimsGroup.visible = this.showClaims;
      this.scene.add(this.claimsGroup);

      this.labelsGroup = new THREE.Group();
      this.labelsGroup.visible = this.showLabels;
      this.scene.add(this.labelsGroup);

      this.cloudsGroup = new THREE.Group();
      this.buildMinecraftClouds();
      this.scene.add(this.cloudsGroup);

      this.applyTheme(this.themeKey);
      this.refreshDataStatusBadge();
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
      }
      const ok = await this.ensureThreeInitialized();
      if (!ok) return;

      this.mode = "3d";
      this.overlay.classList.add("visible");
      this.updateModeButtons();
      this.onResize();
      this.streamTilesAround(this.targetX, this.targetZ, true);
      this.streamVoxelZonesAround(this.targetX, this.targetZ);
      this.startLoop();
    }

    exitTo2D() {
      this.mode = "2d";
      this.running = false;
      this.overlay.classList.remove("visible");
      this.sync2DToCoords(this.targetX, this.targetZ);
      this.updateModeButtons();
    }

    teleportTo(x, z) {
      this.targetX = x;
      this.targetZ = z;
      this.streamTilesAround(x, z, true);
      this.streamVoxelZonesAround(x, z);
    }

    // ------------------------------------------------------------------------
    // Streaming des tuiles uNmINeD (+ vraie heightmap tiles3d/h si disponible)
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

    getHeightmapUrl(tileX, tileZ) {
      const xd = Math.floor(tileX / 10);
      const yd = Math.floor(tileZ / 10);
      return `tiles3d/h/${xd}/${yd}/h.${tileX}.${tileZ}.png`;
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
        if (zoom === 0 && this.tiles3dMeta.hasHeightmaps) {
          const hImg = new Image();
          hImg.crossOrigin = "anonymous";
          hImg.onload = () => {
            this.tilePending.delete(key);
            if (!this.threeReady) return;
            this.mountTileMesh(key, img, hImg, tx, tz, worldSize, segments, zoom, parentGroup);
          };
          hImg.onerror = () => {
            this.tilePending.delete(key);
            if (!this.threeReady) return;
            this.mountTileMesh(key, img, null, tx, tz, worldSize, segments, zoom, parentGroup);
          };
          hImg.src = this.getHeightmapUrl(tx, tz);
        } else {
          this.tilePending.delete(key);
          if (!this.threeReady) return;
          this.mountTileMesh(key, img, null, tx, tz, worldSize, segments, zoom, parentGroup);
        }
      };
      img.onerror = () => {
        this.tilePending.delete(key);
      };
      img.src = url;
    }

    mountTileMesh(key, colorImg, heightImg, tx, tz, worldSize, segments, zoom, parentGroup) {
      const mesh = this.createTerrainTileMesh(colorImg, heightImg, tx, tz, worldSize, segments, zoom);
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
    }

    createTerrainTileMesh(img, heightImg, tx, tz, worldSize, segments, zoom) {
      const THREE = window.THREE;
      const cols = segments + 1;
      const smoothH = new Float32Array(cols * cols);

      if (heightImg) {
        // Vraie heightmap exportee depuis la sauvegarde Bedrock (pixel R = Y + 64)
        const hc = document.createElement("canvas");
        hc.width = cols;
        hc.height = cols;
        const hctx = hc.getContext("2d", { willReadFrequently: true });
        hctx.drawImage(heightImg, 0, 0, cols, cols);
        const hp = hctx.getImageData(0, 0, cols, cols).data;
        const sea = this.tiles3dMeta.seaLevel || 63;
        for (let i = 0; i < cols * cols; i++) {
          const worldY = hp[i * 4] - 64;
          smoothH[i] = Math.max(0, worldY - sea);
        }
      } else {
        // Fallback estime depuis les couleurs uNmINeD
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
      }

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

    // ------------------------------------------------------------------------
    // Streaming des vraies zones Voxels 3D (Greedy-Meshed .f3dv.json)
    // Format ultra-leger genere par tools/frontier-3d-exporter
    // ------------------------------------------------------------------------
    streamVoxelZonesAround(cx, cz) {
      if (!this.threeReady || !this.tiles3dMeta.zones.length) return;
      for (const z of this.tiles3dMeta.zones) {
        const dist = Math.hypot((z.centerX || 0) - cx, (z.centerZ || 0) - cz);
        if (dist <= VOXEL_ZONE_LOAD_DIST) {
          this.ensureVoxelZoneLoaded(z);
        }
      }
    }

    async ensureVoxelZoneLoaded(zoneMeta) {
      const id = zoneMeta.id;
      if (!id || this.voxelZonesLoaded.has(id) || this.voxelZonesPending.has(id)) return;
      this.voxelZonesPending.add(id);
      try {
        const fileName = zoneMeta.file || `${id}.f3dv.gz`;
        const res = await fetch(`tiles3d/zones/${encodeURIComponent(fileName)}`);
        if (!res.ok) return;
        let data;
        if (fileName.endsWith(".gz")) {
          const ds = new DecompressionStream("gzip");
          const buf = await new Response(res.body.pipeThrough(ds)).arrayBuffer();
          data = this.parseBinaryF3dv(buf);
        } else {
          data = await res.json();
        }
        const mesh = this.buildVoxelZoneMesh(data);
        if (mesh) {
          this.voxelGroup.add(mesh);
          this.voxelZonesLoaded.set(id, mesh);
        }
      } catch {} finally {
        this.voxelZonesPending.delete(id);
      }
    }

    parseBinaryF3dv(arrayBuf) {
      const view = new DataView(arrayBuf);
      const headerLen = view.getUint32(0, true);
      const headerBytes = new Uint8Array(arrayBuf, 4, headerLen);
      const header = JSON.parse(new TextDecoder().decode(headerBytes));
      const body = new Uint8Array(arrayBuf, 4 + headerLen);
      const qCount = header.quadCount || Math.floor(body.length / 7);
      const quads = new Int32Array(qCount * 7);
      for (let i = 0; i < qCount; i++) {
        const b = i * 7;
        quads[b] = body[b];         // dir
        quads[b + 1] = body[b + 2]; // x
        quads[b + 2] = body[b + 3]; // y
        quads[b + 3] = body[b + 4]; // z
        quads[b + 4] = body[b + 5]; // w
        quads[b + 5] = body[b + 6]; // h
        quads[b + 6] = body[b + 1]; // colorIdx
      }
      return { ...header, quads };
    }

    /**
     * Reconstruit un BufferGeometry Three.js a partir d'un tableau compact de quads greedy-meshed :
     * data = { origin: [ox, oy, oz], seaLevel: 63, palette: ["#rrggbb", ...], quads: [dir, x, y, z, w, h, colorIdx, ...] }
     */
    buildVoxelZoneMesh(data) {
      if (!data || !data.quads || !data.quads.length || !Array.isArray(data.palette)) return null;
      const THREE = window.THREE;
      const q = data.quads;
      const count = Math.floor(q.length / 7);
      if (count === 0) return null;

      const ox = data.origin?.[0] || 0;
      const oy = (data.origin?.[1] || 0) - (data.seaLevel ?? this.tiles3dMeta.seaLevel ?? 63);
      const oz = data.origin?.[2] || 0;

      const positions = new Float32Array(count * 4 * 3);
      const normals = new Float32Array(count * 4 * 3);
      const colors = new Float32Array(count * 4 * 3);
      const indices = new Uint32Array(count * 6);

      const paletteColors = data.palette.map((hex) => new THREE.Color(hex));

      for (let i = 0; i < count; i++) {
        const base = i * 7;
        const dir = q[base];
        const x = q[base + 1] + ox;
        const y = q[base + 2] + oy;
        const z = q[base + 3] + oz;
        const w = q[base + 4];
        const h = q[base + 5];
        const col = paletteColors[q[base + 6]] || paletteColors[0];
        const shade = FACE_SHADE[dir] ?? 1.0;
        const cr = col.r * shade;
        const cg = col.g * shade;
        const cb = col.b * shade;
        const n = FACE_NORMALS[dir] || FACE_NORMALS[0];

        let v;
        if (dir === 0) {
          // +Y (top) : w along X, h along Z
          v = [
            [x, y + 1, z],
            [x, y + 1, z + h],
            [x + w, y + 1, z + h],
            [x + w, y + 1, z],
          ];
        } else if (dir === 1) {
          // -Y (bottom)
          v = [
            [x, y, z],
            [x + w, y, z],
            [x + w, y, z + h],
            [x, y, z + h],
          ];
        } else if (dir === 2) {
          // +X (east) : w along Z, h along Y
          v = [
            [x + 1, y, z],
            [x + 1, y + h, z],
            [x + 1, y + h, z + w],
            [x + 1, y, z + w],
          ];
        } else if (dir === 3) {
          // -X (west)
          v = [
            [x, y, z + w],
            [x, y + h, z + w],
            [x, y + h, z],
            [x, y, z],
          ];
        } else if (dir === 4) {
          // +Z (south) : w along X, h along Y
          v = [
            [x, y, z + 1],
            [x + w, y, z + 1],
            [x + w, y + h, z + 1],
            [x, y + h, z + 1],
          ];
        } else {
          // -Z (north)
          v = [
            [x + w, y, z],
            [x, y, z],
            [x, y + h, z],
            [x + w, y + h, z],
          ];
        }

        const vBase = i * 4;
        for (let k = 0; k < 4; k++) {
          const pIdx = (vBase + k) * 3;
          positions[pIdx] = v[k][0];
          positions[pIdx + 1] = v[k][1];
          positions[pIdx + 2] = v[k][2];
          normals[pIdx] = n[0];
          normals[pIdx + 1] = n[1];
          normals[pIdx + 2] = n[2];
          colors[pIdx] = cr;
          colors[pIdx + 1] = cg;
          colors[pIdx + 2] = cb;
        }
        const iBase = i * 6;
        indices[iBase] = vBase;
        indices[iBase + 1] = vBase + 1;
        indices[iBase + 2] = vBase + 2;
        indices[iBase + 3] = vBase;
        indices[iBase + 4] = vBase + 2;
        indices[iBase + 5] = vBase + 3;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.setIndex(new THREE.BufferAttribute(indices, 1));
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
      return new THREE.Mesh(geo, mat);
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

        if (this.pointer.button === 2 || this.pointer.ctrl) {
          this.orbitYaw -= dx * 0.006;
          this.orbitPitch = clamp(this.orbitPitch + dy * 0.0055, 0.2, 1.48);
        } else {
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
          const factor = e.deltaY > 0 ? 1.14 : 0.88;
          this.orbitDist = clamp(this.orbitDist * factor, 35, 2200);
        },
        { passive: false },
      );

      window.addEventListener("keydown", (e) => {
        if (this.mode !== "3d") return;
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
      let fwd = 0;
      let strafe = 0;
      if (this.keys.has("w") || this.keys.has("z") || this.keys.has("arrowup")) fwd += 1;
      if (this.keys.has("s") || this.keys.has("arrowdown")) fwd -= 1;
      if (this.keys.has("d") || this.keys.has("arrowright")) strafe += 1;
      if (this.keys.has("a") || this.keys.has("q") || this.keys.has("arrowleft")) strafe -= 1;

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
      this.streamVoxelZonesAround(this.targetX, this.targetZ);
      this.updateHudInfo(this.targetX, this.targetZ, camY, this.orbitYaw);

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
