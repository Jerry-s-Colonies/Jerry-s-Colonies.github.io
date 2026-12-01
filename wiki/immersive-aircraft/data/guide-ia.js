/* ============================================================================
 * IMMERSIVE AIRCRAFT WIKI — Complete Bilingual Modules (EN / FR)
 * Strictly code-verified against ImmersiveAircraftBP v1.5.1 & JobsSkillsBP
 * Zero emojis.
 * ========================================================================== */

window.IA_GUIDE_MODULES = [
  {
    id: "ia-overview",
    groupId: "guides",
    kicker: { en: "ADDON ARCHITECTURE • VERSION 1.5.1 • ENGINEER EXCLUSIVE", fr: "ARCHITECTURE ADDON • VERSION 1.5.1 • EXCLUSIVITE INGENIEUR" },
    title: { en: "How Immersive Aircraft Works on The Frontier", fr: "Fonctionnement d'Immersive Aircraft sur The Frontier" },
    subtitle: {
      en: "7 flyable aircraft, 26 modular upgrades, 26 weapons and countermeasures, autopilot and 18 aerobatic maneuvers — gated behind the Engineer profession.",
      fr: "7 aeronefs pilotables, 26 ameliorations modulaires, 26 armes et contre-mesures, pilote automatique et 18 figures de voltige — integrees au metier Ingenieur.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Core Architecture & Addon Credits", fr: "Architecture Generale & Credits" },
        lead: {
          en: "Immersive Aircraft (Java mod by Conczin, Bedrock Port v1.5.1 by Draco12191712) simulates real 3D aerodynamic physics in Bedrock via script-driven custom entities, virtual 9 to 87-slot container UIs, and cross-pack integration with Jobs & Skill Trees.",
          fr: "Immersive Aircraft (mod Java original par Conczin, portage Bedrock v1.5.1 par Draco12191712) simule une vraie physique aerodynamique 3D dans Bedrock via entites scriptees, inventaires virtuels de 9 a 87 emplacements et integration au metier Ingenieur.",
        },
        callouts: [
          {
            kind: "info",
            title: { en: "Credits & Server Customization Notice", fr: "Credits & Integration Serveur The Frontier" },
            items: {
              en: [
                "<strong>Original Mod:</strong> Conczin (GPL v3) — <strong>Bedrock Port v1.5.1:</strong> Draco12191712.",
                "<strong>Frontier Integration:</strong> All 7 direct crafting-table vehicle recipes were removed. Only players with the active <strong>Engineer</strong> profession (<code>JobsSkillsBP</code>) can craft aircraft on the 3D Smithing Table Assembly Bench or repair them.",
                "<strong>Multiplayer Optimizations:</strong> Background scans and inventory polls are rate-limited with dirty tracking (<code>_invDirty</code>) and differential dynamic property saves for smooth multiplayer TPS.",
              ],
              fr: [
                "<strong>Mod Original :</strong> Conczin (GPL v3) — <strong>Portage Bedrock v1.5.1 :</strong> Draco12191712.",
                "<strong>Integration The Frontier :</strong> Les 7 recettes directes en table de craft ont ete retirees. Seuls les joueurs exerçant le metier <strong>Ingenieur</strong> peuvent assembler les aeronefs sur Table de Forgeron 3D ou les reparer.",
                "<strong>Optimisations Multijoueur :</strong> Les boucles de detection et lectures d'inventaire sont cadencees avec drapeau <code>_invDirty</code> et ecritures differentielles pour preserver les TPS.",
              ],
            },
          },
        ],
      },
      {
        num: "02",
        title: { en: "Aircraft Lifecycle: Place, Fly, Inventory, Pick Up", fr: "Cycle de Vie d'un Aeronef : Pose, Vol, Inventaire, Recuperation" },
        table: {
          headers: {
            en: ["Action", "Input / Condition", "Behavior"],
            fr: ["Action", "Touche / Condition", "Fonctionnement Exact"],
          },
          rows: [
            [{ en: "Deploy Aircraft", fr: "Poser l'aeronef" }, { en: "Use aircraft item on solid ground", fr: "Clic droit / utiliser sur un bloc" }, { en: "Spawns the entity and copies its Engineer Quality <code>[1/5]-[5/5]</code> & Tuning bonuses.", fr: "Fait apparaitre l'entite et transfere sa Qualite Ingenieur <code>[1/5]-[5/5]</code> ainsi que ses reglages." }],
            [{ en: "Board / Pilot", fr: "Monter / Piloter" }, { en: "Right-click / Tap / Use", fr: "Clic droit / Appui / Utiliser" }, { en: "First seat is the pilot seat; larger aircraft support 1 to 2 passengers.", fr: "Le premier siege controle l'appareil ; certains modeles embarquent 1 a 2 passagers." }],
            [{ en: "Open Aircraft GUI", fr: "Ouvrir l'interface interne" }, { en: "Open inventory while seated, OR <code>Sneak + Right-click</code> (empty hand / non-repair item)", fr: "Ouvrir son inventaire assis, OU <code>Sneak + Clic droit</code> sans outil de reparation" }, { en: "Opens custom slots: Boiler fuel, Booster, Upgrades, Weapons, Banner, Dye, Cargo Chest.", fr: "Ouvre les slots dedies : Chaudiere, Booster, Ameliorations, Armes, Banniere, Teinture, Coffre." }],
            [{ en: "Emergency Ejection", fr: "Ejection en vol" }, { en: "Sneak / Dismount while airborne", fr: "S'accroupir / Descendre en plein vol" }, { en: "If <code>parachute_system</code> or safe altitude rules apply (<code>EJECT READY</code>), deploys an aerial parachute.", fr: "Si <code>parachute_system</code> ou le seuil d'altitude s'applique (<code>EJECT READY</code>), deploie un parachute dirigeable." }],
            [{ en: "Pick Up Aircraft", fr: "Recuperer en item" }, { en: "Break / attack the empty aircraft repeatedly or sneak-harvest", fr: "Frapper / detruire l'appareil vide" }, { en: "Drops the aircraft item + contents, preserving Engineer quality and all tuning stats inside Lore.", fr: "Restitue l'item d'aeronef et sa cargaison tout en conservant Qualite et optimisations." }],
          ],
        },
      },
    ],
  },
  {
    id: "ia-controls",
    groupId: "guides",
    kicker: { en: "FLIGHT SCHOOL • DESKTOP, TOUCH & CONTROLLER", fr: "ECOLE DE PILOTAGE • PC, MOBILE & MANETTE" },
    title: { en: "Flight Controls, Gyrodyne, Aerobatics & Autopilot", fr: "Pilotage, Gyrodyne, Voltige & Pilote Automatique" },
    subtitle: {
      en: "Every aircraft class handles differently: fixed-wing airplanes build lift from forward speed, while rotorcraft and airships hover vertically.",
      fr: "Chaque classe d'appareil reagit differemment : les avions utilisent la portance de leur vitesse tandis que rotorcraft et dirigeables gerent le vol stationnaire.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Controls by Aircraft Class", fr: "Commandes selon le Type d'Aeronef" },
        table: {
          headers: {
            en: ["Aircraft Class", "PC (Keyboard + Mouse)", "Mobile (Touch)", "Controller"],
            fr: ["Classe d'Aeronef", "PC (Clavier + Souris)", "Mobile (Tactile)", "Manette"],
          },
          rows: [
            ["<strong>Fixed-Wing</strong><br><code>Biplane</code>, <code>Bamboo Hopper</code>", { en: "<code>W / S</code> throttle/brake, <code>Mouse</code> pitch & bank toward cursor", fr: "<code>Z / S</code> gaz/frein, <code>Souris</code> tangage & roulis vers la visee" }, { en: "Joystick up/down throttle, drag screen to steer/pitch", fr: "Joystick haut/bas pour les gaz, glisser l'ecran pour orienter" }, { en: "Left stick throttle, Right stick pitch & turn", fr: "Stick gauche gaz, Stick droit tangage & virage" }],
            ["<strong>Rotor & Dirigibles</strong><br><code>Quadrocopter</code>, <code>Airship</code>, <code>Cargo</code>, <code>Warship</code>", { en: "<code>W A S D</code> horizontal, <code>Look Up / Down</code> climb/descend", fr: "<code>Z Q S D</code> deplacement, <code>Regarder Haut / Bas</code> altitude" }, { en: "Joystick movement + look up/down to climb/descend", fr: "Joystick direction + regarder haut/bas pour monter/descendre" }, { en: "Left stick movement + Right stick up/down climb", fr: "Stick gauche direction + vue haut/bas pour altitude" }],
            ["<strong>Human-Powered</strong><br><code>Gyrodyne</code>", { en: "No coal needed! Hold <code>W</code> to spin the rotor up before takeoff (uses slight hunger)", fr: "Aucun carburant requis ! Maintenir <code>Z</code> pour lancer le rotor avant decollage (legere faim)" }, { en: "Hold joystick forward to spin up rotor, look up to lift", fr: "Maintenir joystick avant pour lancer le rotor" }, { en: "Hold Left stick forward to spin rotor, pitch up", fr: "Maintenir stick gauche avant pour lancer le rotor" }],
            [{ en: "Fire Mounted Weapons", fr: "Tirer avec les Armes" }, { en: "Hold <code>Space</code> (or Left-Click short burst)", fr: "Maintenir <code>Espace</code> (ou Clic gauche rafale)" }, { en: "Tap screen with any item to toggle firing", fr: "Toucher l'ecran pour activer/couper le tir" }, { en: "Hold <code>Jump</code> button", fr: "Maintenir le bouton <code>Saut</code>" }],
          ],
        },
      },
      {
        num: "02",
        title: { en: "Autopilot, Aerobatics & Utilities", fr: "Pilote Automatique, Voltige & Outils" },
        table: {
          headers: {
            en: ["Feature / Tool", "How to Activate", "Details"],
            fr: ["Fonction / Outil", "Activation", "Details Exact"],
          },
          rows: [
            ["<code>ia:aircraft_settings</code>", { en: "Use Aircraft Settings item while aboard", fr: "Utiliser l'item Reglages d'Aeronef a bord" }, { en: "Configure HUD gauges, camera mode, <strong>18 Aerobatics maneuvers</strong> (Loop, Immelmann, Barrel Roll, Cuban Eight, Hammerhead, Inverted Flight...) on airplanes.", fr: "Regle l'affichage, la camera et lance les <strong>18 figures de voltige</strong> (Looping, Immelmann, Tonneau, Cuban Eight, Vol inverse...) sur avion." }],
            ["<code>ia:autopilot</code>", { en: "Install module in Upgrade slot, open Settings", fr: "Installer le module en slot Amelioration" }, { en: "Fly automatically toward a <strong>Player</strong>, a <strong>Biome</strong> (Plains, Cherry Grove, Deep Ocean, Nether Wastes...) or a <strong>Structure</strong> (Village, Bastion, End City...), with optional auto-landing.", fr: "Navigation autonome vers un <strong>Joueur</strong>, un <strong>Biome</strong> ou une <strong>Structure</strong> (Village, Bastion, Cite de l'End...) avec atterrissage automatique." }],
            ["<code>ia:aircraft_finder</code>", { en: "Right-click item anywhere", fr: "Clic droit avec l'item" }, { en: "Scans and points toward your lost or parked aircraft coordinates.", fr: "Localise la position de votre appareil gare ou egare." }],
          ],
        },
      },
    ],
  },
  {
    id: "ia-engineer",
    groupId: "guides",
    kicker: { en: "FRONTIER EXCLUSIVE • JOBS & SKILL TREES", fr: "EXCLUSIVITE FRONTIER • METIER INGENIEUR" },
    title: { en: "Engineer Exclusivity: 3D Craft, Repairs & Overhaul Tuning", fr: "Exclusivite Ingenieur : Banc 3D, Reparations & Optimisations" },
    subtitle: {
      en: "To balance server aviation and air combat, every complete vehicle requires a trained Engineer from Jobs & Skill Trees.",
      fr: "Pour equilibrer l'aviation sur le serveur, tout aeronef complet depend des talents d'un Ingenieur.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Exclusive 3D Smithing Table Assembly Bench", fr: "Banc d'Assemblage Exclusif sur Table de Forgeron 3D" },
        lead: {
          en: "Craft parts (Sail, Hull, Propeller, Engine, Boiler) freely on any Crafting Table, then bring them to an Engineer holding an Engineer Wrench.",
          fr: "Les pieces de base se fabriquent en etabli classique, mais l'assemblage final d'un aeronef exige un Ingenieur muni de sa Cle d'Ingenieur.",
        },
        recipeId: "jobskills:engineer_wrench",
        pipeline: [
          {
            step: "1",
            title: { en: "Forge the Engineer Wrench", fr: "Forger la Cle d'Ingenieur" },
            icons: ["../assets/vanilla/iron_ingot.png", "../assets/vanilla/copper_ingot.png", "assets/items/engineer_wrench.png"],
            badge: { en: "4 Iron + 2 Copper", fr: "4 Fer + 2 Cuivre" },
            desc: {
              en: "Craft <code>jobskills:engineer_wrench</code>. Required in hand for both the 3D Smithing Table minigame and aircraft Tuning.",
              fr: "Fabriquez <code>jobskills:engineer_wrench</code>. Obligatoire en main pour le mini-jeu 3D et le reglage des aeronefs.",
            },
          },
          {
            step: "2",
            title: { en: "Sneak + Click Smithing Table", fr: "Sneak + Clic Table de Forgeron" },
            icons: ["../assets/vanilla/smithing_table.png", "assets/items/engineer_wrench.png"],
            badge: { en: "Skill Tiers I -> IV", fr: "Paliers I a IV" },
            desc: {
              en: "Unlocks vehicles progressively: Tier I (<code>Gyrodyne</code>, <code>Biplane</code>), Tier II (<code>Quadrocopter</code>, <code>Bamboo Hopper</code>), Tier III (<code>Airship</code>, <code>Cargo Airship</code>), Tier IV (<code>Warship</code>).",
              fr: "Debloque les appareils par palier : Palier I (<code>Gyrodyne</code>, <code>Biplan</code>), II (<code>Quadrocoptere</code>, <code>Bamboo Hopper</code>), III (<code>Dirigeable</code>, <code>Cargo</code>), IV (<code>Vaisseau de Guerre</code>).",
            },
          },
          {
            step: "3",
            title: { en: "3D Precision Quality [1/5]–[5/5]", fr: "Qualite d'Assemblage [1/5] a [5/5]" },
            icons: ["assets/items/biplane.png", "assets/items/warship_icon.png"],
            badge: { en: "+5% Speed & +5% Hull at [5/5]", fr: "+5% Vitesse & +5% Coque au [5/5]" },
            desc: {
              en: "Strike the green zone of the 3D gauge: <code>[4/5]</code> adds <strong>+3% Speed & Durability</strong>; <code>[5/5] Master</code> (requires Craft T4 or Master Overclock) grants <strong>+5% Speed & Durability</strong>!",
              fr: "Frappez dans la zone verte : le rang <code>[4/5]</code> offre <strong>+3% Vitesse & Coque</strong> et <code>[5/5] Maitre</code> accorde <strong>+5% Vitesse & Coque</strong> permanents.",
            },
          },
        ],
      },
      {
        num: "02",
        title: { en: "Exclusive Repairs & Overhaul Tuning Menu", fr: "Reparations Exclusives & Menu Overhaul / Tuning" },
        table: {
          headers: {
            en: ["Operation", "Condition / Materials", "Exact Effect"],
            fr: ["Operation", "Condition / Materiaux", "Effet Exact"],
          },
          rows: [
            ["<strong>Standard Repair</strong><br>(Hold Engineer Wrench + Right-Click)", { en: "Active <code>Engineer</code> job + <strong>Engineer Wrench in hand</strong> — costs <code>2x Iron Ingot + 1x Copper Ingot</code> per strike (<code>50%</code> chance free with <code>eng_spare_parts</code>)", fr: "Metier <code>Ingenieur</code> actif + <strong>Cle d'Ingenieur en main obligatoire</strong> — coute <code>2x Lingot de fer + 1x Lingot de cuivre</code> par coup (<code>50%</code> d'economie avec <code>Pieces de Rechange</code>)" }, { en: "Base <code>+8%</code> HP -> <code>+12%</code> (Wrench Mastery) -> <code>+16%</code> (Armor Weld I) -> <code>+24%</code> (Armor Weld II), plus <code>+4%</code> Wrench bonus.", fr: "Base <code>+8%</code> PV -> <code>+12%</code> -> <code>+16%</code> -> <code>+24%</code> selon talents, plus <code>+4%</code> bonus de la Cle." }],
            ["<strong>Full Precision Repair</strong><br>(Overhaul Menu)", { en: "<code>Sneak + Right-Click</code> aircraft with Wrench + <code>3–24x Iron Ingot</code> &amp; <code>2–12x Copper Ingot</code> (scales by damage &amp; chassis tier; <code>-50%</code> with <code>eng_spare_parts</code>)", fr: "<code>Sneak + Clic droit</code> sur aeronef avec Cle + <code>3–24x Lingot de fer</code> &amp; <code>2–12x Lingot de cuivre</code> (selon degats et gabarit ; <code>-50%</code> avec <code>Pieces de Rechange</code>)" }, { en: "Restores integrity straight to <strong>100%</strong> in one operation.", fr: "Restaure instantanement l'integrite complete a <strong>100%</strong>." }],
            ["<strong>Aerodynamic Tuning</strong>", { en: "4x Copper + 2x Redstone", fr: "4x Cuivre + 2x Redstone" }, { en: "Tier I: <strong>+8% Speed</strong> | Tier II: <strong>+15% Speed</strong> (<code>engineSpeed</code> & <code>verticalSpeed</code>).", fr: "Palier I : <strong>+8% Vitesse</strong> | Palier II : <strong>+15% Vitesse</strong>." }],
            ["<strong>Hull Reinforcement</strong>", { en: "4x Iron Ingots", fr: "4x Lingots de fer" }, { en: "Tier I: <strong>+15% Durability</strong> | Tier II: <strong>+30% Durability</strong>.", fr: "Palier I : <strong>+15% Durabilite</strong> | Palier II : <strong>+30% Durabilite</strong>." }],
            ["<strong>Fuel Injection</strong>", { en: "3x Copper + 4x Redstone", fr: "3x Cuivre + 4x Redstone" }, { en: "Tier I: <strong>-15% Fuel Use</strong> | Tier II: <strong>-30% Fuel Use</strong>.", fr: "Palier I : <strong>-15% Carburant</strong> | Palier II : <strong>-30% Carburant</strong>." }],
            ["<strong>Master Overclock</strong>", { en: "1x Diamond + 4x Redstone", fr: "1x Diamant + 4x Redstone" }, { en: "Adds <strong>+5% Speed</strong>, <strong>+10% Hull</strong>, and <strong>-10% Fuel Use</strong> on top of all tuning tiers!", fr: "Cumule <strong>+5% Vitesse</strong>, <strong>+10% Coque</strong> et <strong>-10% Carburant</strong> en plus des reglages !" }],
            ["<strong>Emergency Overhaul</strong><br>(Menu Active)", { en: "1 XP Lvl • 6 min Cooldown", fr: "1 Niv. XP • Recharge 6 min" }, { en: "Instantly restores <strong>+50% integrity</strong> to nearby aircraft around the Engineer.", fr: "Repare instantanement <strong>+50% d'integrite</strong> des aeronefs autour de l'Ingenieur." }],
          ],
        },
      },
    ],
  },
  {
    id: "ia-fuel-slots",
    groupId: "guides",
    kicker: { en: "LOGISTICS • BOILERS, FUELS & CARGO", fr: "LOGISTIQUE • CHAUDIERES, CARBURANTS & CARGAISON" },
    title: { en: "Fuel Burn Values, Inventory Slots & Customization", fr: "Carburants, Emplacements Internes & Personnalisation" },
    subtitle: {
      en: "Every engine-powered aircraft burns solid furnace fuels inside its Boiler slot(s) and supports specialized upgrade, banner, and dye slots.",
      fr: "Tout appareil motorise brule des combustibles de four dans ses chaudieres et propose des emplacements dedies.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Accepted Boiler Fuels (From Code Table FZ)", fr: "Combustibles Acceptes en Chaudiere (Code Verifie)" },
        lead: {
          en: "Burn duration scales with the aircraft's Fuel Consumption factor, Eco Engine (-75% fuel), Industrial Gears (-20%), and Engineer Tuning.",
          fr: "La duree reelle depend du multiplicateur du vehicule, des modules (Moteur Eco -75%, Engrenages -20%) et des reglages Ingenieur.",
        },
        table: {
          headers: {
            en: ["Fuel Item", "Raw Burn Units", "Vanilla Seconds (Base)"],
            fr: ["Combustible", "Unites de Combustion", "Duree Base (Secondes)"],
          },
          rows: [
            ["<code>minecraft:lava_bucket</code>", "20,000", "1,000s"],
            ["<code>minecraft:coal_block</code>", "16,000", "800s"],
            ["<code>minecraft:dried_kelp_block</code>", "4,001", "200.1s"],
            ["<code>minecraft:blaze_rod</code>", "2,400", "120s"],
            ["<code>minecraft:coal</code> / <code>charcoal</code>", "1,600", "80s"],
            ["<code>minecraft:boat</code> / <code>chest_boat</code>", "1,200", "60s"],
            ["<code>minecraft:planks</code> / <code>logs</code> / <code>workstations</code>", "300", "15s"],
            ["<code>minecraft:bamboo</code> / <code>scaffolding</code>", "50", "2.5s"],
          ],
        },
      },
      {
        num: "02",
        title: { en: "Slot Types Inside Aircraft GUIs", fr: "Roles des Emplacements dans l'Interface" },
        table: {
          headers: {
            en: ["Slot", "Purpose"],
            fr: ["Emplacement", "Fonction"],
          },
          rows: [
            ["<strong>Boiler</strong>", { en: "Holds fuel items (Warship has 3 boilers for triple burn capacity).", fr: "Reçoit le carburant (le Vaisseau de Guerre possede 3 chaudieres)." }],
            ["<strong>Booster</strong>", { en: "Load Firework Rockets for high-speed thrust bursts.", fr: "Charge des Fusees d'Artifice pour des accelerations turbo." }],
            ["<strong>Upgrade</strong>", { en: "Install up to 1–6 modules (Engines, Armor, Gyroscope, Autopilot, Ammo modifiers).", fr: "Accueille 1 a 6 modules selon l'appareil." }],
            ["<strong>Weapon</strong>", { en: "Mount machine guns, cannons, rocket pods, bomb bays, missiles, or telescope.", fr: "Monte mitrailleuses, canons, roquettes, soutes, missiles ou telescope." }],
            ["<strong>Banner / Dye</strong>", { en: "Customize sail/hull appearance on Airships, Biplane, and Warship.", fr: "Personnalise bannieres et couleurs de coque/voiles." }],
          ],
        },
      },
    ],
  },
  {
    id: "ia-weapons-guide",
    groupId: "guides",
    kicker: { en: "AIRBORNE COMBAT • WEAPONS & COUNTERMEASURES", fr: "COMBAT AERIEN • ARMEMENT & CONTRE-MESURES" },
    title: { en: "Weapons, Mount Points, Ammo & Target Lock", fr: "Armes Embarquees, Points d'Emport, Munitions & Verrouillage" },
    subtitle: {
      en: "Each weapon consumes specific ammunition from the aircraft cargo inventory and attaches to ROTATING, FRONT, or DROP mounts.",
      fr: "Chaque arme puise ses munitions dans la soute de l'aeronef et se monte en tourelle (ROTATING), nez (FRONT) ou largage (DROP).",
    },
    sections: [
      {
        num: "01",
        title: { en: "Weapon Categories & Ammunition Consumption", fr: "Categories d'Armes & Munitions Requises" },
        table: {
          headers: {
            en: ["Family", "Weapons", "Ammo Item (Batch)", "Damage Range"],
            fr: ["Famille", "Armes", "Munition (Lot)", "Degats"],
          },
          rows: [
            ["<strong>Machine Guns</strong>", { en: "Light / Medium / Heavy MG + Rotary Cannon", fr: "Mitrailleuses Legere / Moyenne / Lourde + Canon Rotatif" }, "<code>gunpowder</code> (12–24 shots/item)", "2.5 – 6.5"],
            ["<strong>Autocannons</strong>", { en: "Light / Medium / Heavy Autocannon", fr: "Autocanons Leger / Moyen / Lourd" }, "<code>iron_nugget</code> (1–3 shots/item)", "9 – 18"],
            ["<strong>Heavy Cannons</strong>", { en: "Light / Medium / Heavy Cannon", fr: "Canons Leger / Moyen / Lourd" }, "<code>iron_ingot</code> (1–3 shots/item)", "14 – 34"],
            ["<strong>Rockets & Missiles</strong>", { en: "Rocket Pods (L/M/H), Heat-Seeking & Radar Missiles", fr: "Lance-Roquettes (L/M/L), Missiles Thermique & Radar" }, "<code>firework_rocket</code> (1–4 shots)", "6 – 24"],
            ["<strong>Bombs & Naval</strong>", { en: "Bomb Bay, Heavy / Cluster / Guided Bombs, Torpedo, Depth Charge", fr: "Soute, Bombes Lourde/Sous-Munitions/Guidee, Torpille, Grenade" }, "<code>tnt</code> (1 per drop)", "8x7 – 36"],
            ["<strong>Countermeasures</strong>", { en: "Flare Dispenser & Smoke Dispenser", fr: "Lance-Leurres & Fumigene" }, "<code>fire_charge</code> / <code>coal</code> (4 per item)", "Defense"],
          ],
        },
      },
    ],
  },
];
