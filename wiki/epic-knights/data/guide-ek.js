/* ============================================================================
 * EPIC KNIGHTS: THE FRONTIER EDITION — Complete Rebalance & Crafting Guides
 * Zero-emoji, strictly code-verified from FrontierEK_BP / FrontierEK_RP v1.2.2
 * ========================================================================== */

window.EK_GUIDE_MODULES = [
  {
    id: "ek-overview",
    groupId: "guide",
    kicker: { en: "SERVER EDITION v1.2.2 • COMBAT ENGINE & CRAFTING", fr: "EDITION SERVEUR v1.2.2 • MOTEUR DE COMBAT & CRAFTS" },
    title: { en: "Epic Knights Frontier — Disclaimer, Balance & Overview", fr: "Epic Knights Frontier — Attribution, Equilibrage & Presentation" },
    subtitle: {
      en: "Complete technical & crafting guide to the Frontier-rebalanced adaptation of Magistu's Epic Knights mod: 58 full armor sets, 1,332 armors, 302 weapons with 9 combat archetypes & kinetic lances, and 1,627 recipes.",
      fr: "Guide complet de l'adaptation reequilibree d'Epic Knights pour The Frontier (v1.2.2) : 58 sets complets, 1 332 armures, 302 armes avec 9 archetypes de combat & charges cinetiques, et 1 627 recettes.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Ownership & Server Modification Notice", fr: "Attribution Officielle & Modification Serveur" },
        customHtml: {
          en: `
            <div class="ek-attribution-banner">
              <h3>IMPORTANT ATTRIBUTION — NOT OWNED BY BEAN BLOW STUDIO</h3>
              <p style="margin:0 0 8px;">
                <strong>The Epic Knights Mod</strong> does <strong>NOT</strong> belong to <strong>Bean Blow Studio</strong>.
                All original 3D armor models, historical weapon silhouettes, and textures are the intellectual work of their original creators:
                <strong>Magistu</strong>, <strong>theblackchimera</strong>, <strong>iPuchinin</strong>, and <strong>SteveMc</strong>.
              </p>
              <p style="margin:0;">
                This <strong>Frontier Edition (<code>FrontierEK_BP</code> / <code>FrontierEK_RP</code>)</strong> was solely <strong>reworked, stripped of lag-heavy scripts, and carefully nerfed/rebalanced by our team</strong> so that all 1,662 medieval items integrate cleanly with Vanilla Netherite ceilings, our Nations economy, and the Blacksmith / Hunter / Knight skill trees of <code>JobsSkillsBP</code>.
              </p>
            </div>
          `,
          fr: `
            <div class="ek-attribution-banner">
              <h3>ATTRIBUTION IMPORTANTE — N'APPARTIENT PAS A BEAN BLOW STUDIO</h3>
              <p style="margin:0 0 8px;">
                L'addon <strong>The Epic Knights Mod</strong> n'appartient <strong>PAS</strong> a <strong>Bean Blow Studio</strong>.
                Tous les modeles 3D, silhouettes d'armes historiques et textures proviennent de ses createurs originaux :
                <strong>Magistu</strong>, <strong>theblackchimera</strong>, <strong>iPuchinin</strong> et <strong>SteveMc</strong>.
              </p>
              <p style="margin:0;">
                Cette <strong>Edition The Frontier (<code>FrontierEK_BP</code> / <code>FrontierEK_RP</code>)</strong> a simplement ete <strong>nettoyee (zero script, zero lag) et reequilibree / nerfee par nos soins</strong> afin que les 1 662 objets respectent la vision du serveur, les plafonds d'armure Vanilla, les recettes Netherite et l'artisanat du Forgeron de <code>JobsSkillsBP</code>.
              </p>
            </div>
          `,
        },
        widget: "ek-stats-grid",
      },
      {
        num: "02",
        title: { en: "What Our Rework Changed From Upstream Epic Knights", fr: "Ce que Notre Rework a Modifie par Rapport a l'Original" },
        table: {
          headers: {
            en: ["System Area", "Upstream Behavior", "The Frontier Server Edition"],
            fr: ["Domaine", "Version Originale", "Edition The Frontier (Serveur)"],
          },
          rows: [
            ["<strong>Armor Protection</strong>", { en: "Varying non-vanilla values breaking progression", fr: "Valeurs disparates depassant les paliers vanilla" }, { en: "Strict 4-Tier Vanilla Parity: <strong>T1 Leather (1/3/2/1)</strong>, <strong>T2 Iron (2/6/5/2)</strong>, <strong>T3 Diamond (3/8/6/3)</strong>, <strong>T4 Netherite (3/8/6/3 + Fire Res)</strong>.", fr: "Parite Vanilla stricte en 4 paliers : <strong>T1 Cuir (1/3/2/1)</strong>, <strong>T2 Fer (2/6/5/2)</strong>, <strong>T3 Diamant (3/8/6/3)</strong>, <strong>T4 Netherite (3/8/6/3 + Ignifuge)</strong>." }],
            ["<strong>Weapon Damage & Combat Engine (v1.2.2)</strong>", { en: "Unbalanced bursts & legacy offhand overrides", fr: "Degats desequilibres" }, { en: "302 weapons rebalanced across Wood/Gold (<code>4–5</code>), Stone (<code>5–6</code>), Iron (<code>6–7</code>), Steel (<code>2–8</code>), Diamond (<code>7–9</code>), Netherite (<code>8–10</code>) + dedicated Script Combat Engine (<code>450/510/525 ms</code> cadence, 9 archetype passives, extended reach <code>4.5–6.5</code> blocks, 12 kinetic charge lances/spears).", fr: "302 armes calibrees : Bois/Or (<code>4–5</code>), Pierre (<code>5–6</code>), Fer (<code>6–7</code>), Acier (<code>2–8</code>), Diamant (<code>7–9</code>), Netherite (<code>8–10</code>) + Moteur de Combat (cadence <code>450/510/525 ms</code>, 9 archetypes tactiques, portee <code>4,5–6,5</code> blocs, 12 lances/piques a charge cinetique)." }],
            ["<strong>Netherite Upgrades</strong>", { en: "Missing on most Epic Knights sets", fr: "Absentes sur la majorite des armures & armes" }, { en: "Added <strong>358 Smithing Table upgrade recipes</strong> (<strong>324 T3 Armors + 34 Diamond Weapons</strong> -> T4 Netherite with <code>fire_resistant: true</code> + Forge Toughness/KB synergy).", fr: "Ajout de <strong>358 recettes Table de Forgeron</strong> (<strong>324 Armures T3 + 34 Armes Diamant</strong> -> T4 Netherite ignifuge + synergie Toughness/KB dans <code>JobsSkillsBP</code>)." }],
            ["<strong>Steel Economy & Missing Crafts</strong>", { en: "Free furnace smelting + missing ek_plus crafts", fr: "Fonte directe gratuite + crafts manquants" }, { en: "Blacksmith 3-Zone Blast Furnace for Steel Ingots, Diamonds or Blacksmith Anvil for Steel Plates, plus <strong>9 newly added <code>ek_plus</code> Steel/Training weapon crafts</strong> (<code>1,627</code> total wiki crafts).", fr: "Haut-Fourneau 3 zones Forgeron pour l'Acier, Diamant ou Enclume Forgeron pour les Plaques, plus <strong>9 recettes ajoutees pour les armes <code>ek_plus</code></strong> (<code>1 627</code> recettes verifiees)." }],
            ["<strong>Performance & Inventory</strong>", { en: "Heavy legacy listeners & 1,600 flat creative icons", fr: "Ecoutes lourdes + inventaire creatif surcharge" }, { en: "Lean Combat Engine (<code>FrontierEK_BP/scripts/main.js</code>) for reach/cadence/archetypes, native Bedrock <code>kinetic_weapon</code> + 1st/3rd person lance charge animations, <strong>6 collapsible Creative folders</strong>.", fr: "Moteur Combat leger (<code>FrontierEK_BP/scripts/main.js</code>), composant natif <code>kinetic_weapon</code> + animations de charge 1re/3e personne sur 12 lances, <strong>6 dossiers Creatifs repliables</strong>." }],
          ],
        },
      },
    ],
  },

  {
    id: "ek-armor-system",
    groupId: "guide",
    kicker: { en: "1,332 ARMORS • 4 TIERS • MULTI-SLOT LAYERING", fr: "1 332 ARMURES • 4 PALIERS • SUPERPOSITION 4 SLOTS" },
    title: { en: "Armor Tiers, Slot Layering & Netherite Parity", fr: "Paliers d'Armures, Superposition & Ameliorations Netherite" },
    subtitle: {
      en: "Understand how Epic Knights distributes helmets, cuirasses, plumes, pauldrons, and surcoats across the 4 Vanilla equipment slots.",
      fr: "Comprenez comment les casques, cuirasses, plumes, epaulieres et surcots utilisent les 4 emplacements d'armure pour se superposer sans conflit.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Balanced 4-Tier Armor Statistics", fr: "Statistiques Officielles des 4 Paliers d'Armure" },
        table: {
          headers: {
            en: ["Tier / Material Class", "Item Count", "Prot (Head / Chest / Legs / Feet)", "Durability (H / C / L / F)", "Enchantability & Repair"],
            fr: ["Palier / Classe", "Nombre", "Protection (Tete / Torse / Jambes / Pieds)", "Durabilite (T / C / J / P)", "Enchantement & Reparation"],
          },
          rows: [
            ["<strong>Tier 1 — Leather & Cloth</strong><br/>(Gambesons, Surcoats, Cloaks, Plumes, Hats)", "579 items", "<code>1 / 3 / 2 / 1</code> (Total 7)", "<code>55 / 80 / 75 / 65</code>", { en: "Ench: <code>15</code> • Repairs with Woollen Cloth or Leather", fr: "Ench : <code>15</code> • Reparation : Tissu de Laine ou Cuir" }],
            ["<strong>Tier 2 — Iron, Chainmail & Brigandine</strong><br/>(Chainmail, Brigandine, Barbutes, Half-Armor)", "105 items", "<code>2 / 6 / 5 / 2</code> (Total 15)", "<code>165 / 240 / 225 / 195</code>", { en: "Ench: <code>9</code> • Repairs with Iron Ingot or Steel Ingot", fr: "Ench : <code>9</code> • Reparation : Lingot de Fer ou d'Acier" }],
            ["<strong>Tier 3 — Diamond / Master Steel Plate</strong><br/>(Gothic, Maximilian, Greenwich, Samurai, Crusader)", "324 items", "<code>3 / 8 / 6 / 3</code> (Total 20)", "<code>363 / 528 / 495 / 429</code>", { en: "Ench: <code>10</code> • Repairs with Steel Plate or Diamond", fr: "Ench : <code>10</code> • Reparation : Plaque d'Acier ou Diamant" }],
            ["<strong>Tier 4 — Netherite Upgrade (Fireproof)</strong><br/>(All 324 T3 pieces upgraded at Smithing Table)", "324 items", "<code>3 / 8 / 6 / 3</code> (Total 20)", "<code>407 / 592 / 555 / 481</code>", { en: "Ench: <code>15</code> • <strong>Fire Resistant</strong> + JobsSkillsBP Toughness (+2%/pc) & KB Resist (+10%/pc)", fr: "Ench : <code>15</code> • <strong>Ignifuge</strong> + JobsSkillsBP Toughness (+2%/pc) & Anti-Recul (+10%/pc)" }],
          ],
        },
      },
      {
        num: "02",
        title: { en: "Why Plumes Use Legs & Surcoats / Pauldrons Use Feet (Layering)", fr: "Pourquoi les Plumes Sont en Jambes et les Surcots / Epaulieres en Bottes" },
        lead: {
          en: "Bedrock only provides 4 wearable slots, yet knights need helmets + plumes + chestplates + pauldrons + surcoats simultaneously. Epic Knights maps cosmetic/overlay pieces to Legs and Feet so full outfits stack visually!",
          fr: "Bedrock n'a que 4 slots d'equipement. Pour permettre d'afficher simultanement Casque + Plume + Plastron + Epaulieres/Surcot, Epic Knights place les ornements sur Jambes et Bottes :",
        },
        table: {
          headers: {
            en: ["Bedrock Slot", "Main Items Equipped There", "Visual Layering Purpose"],
            fr: ["Slot Bedrock", "Pieces Placees Dans Ce Slot", "Interet pour Vos Sets"],
          },
          rows: [
            ["<strong>Head (<code>slot.armor.head</code>)</strong>", "407 pieces (Barbutes, Sallets, Armets, Greathelms, Kabuto, Hats, Hoods)", { en: "Covers the head; hides default player helmet layer cleanly.", fr: "Couvre la tete ; remplace la couche casque de base." }],
            ["<strong>Chest (<code>slot.armor.chest</code>)</strong>", "259 pieces (Plate Cuirasses, Chainmail Hauberks, Brigandines, Gambesons, O-Yoroi)", { en: "Core torso, shoulders, gauntlets & waist protection.", fr: "Protection centrale : torse, avant-bras et ceinture." }],
            ["<strong>Legs (<code>slot.armor.legs</code>)</strong>", "174 pieces (Plate Chausses/Leggings + <strong>Big Plumes, Feather Plumes, Antler/Dragon Crests</strong>)", { en: "Wear leg armor OR trade legs slot for dramatic helmet plumes, horns, crowns, and tournament crests rendered on your head!", fr: "Soit de vraies jambieres (Gothique, Maximilienne, Samourai), soit des <strong>Plumes / Cornes / Cimiers</strong> qui s'affichent sur le haut de votre casque !" }],
            ["<strong>Feet (<code>slot.armor.feet</code>)</strong>", "492 pieces (Boots + <strong>240 Surcoats, Pauldrons, Breastplate Overlays, Cloaks, Bevors, Hoods, Jinbaori</strong>)", { en: "Wear Leather Boots OR equip heraldic Surcoats, Knight Pauldrons, Besagews, Plaques & Mantles directly over any Chestplate!", fr: "Contient les bottes mais surtout <strong>240 Surcots heraldiques, Epaulieres, Capes, Bavieres et Plastrons externes</strong> qui se superposent sur votre Plastron !" }],
          ],
        },
      },
      {
        num: "03",
        title: { en: "Netherite Smithing Upgrades (358 Recipes: 324 Armors + 34 Weapons)", fr: "Ameliorations Netherite (358 Recettes : 324 Armures + 34 Armes)" },
        sampleSmithing: "knights:gothic_armour_netherite",
        callouts: [
          {
            kind: "success",
            title: { en: "Double Progression: Smithing Table + Blacksmith 3-Stage Forge", fr: "Double Progression : Table de Forgeron + Forge 3 Etapes" },
            items: {
              en: [
                "All <strong>324 T3 Diamond armors</strong> AND all <strong>34 Diamond weapons</strong> upgrade 1:1 on a <strong>Smithing Table</strong> using <code>1x Netherite Upgrade Smithing Template + Diamond Base + 1x Netherite Ingot</code>.",
                "Every resulting T4 piece gains native <code>fire_resistant: true</code> plus <strong>JobsSkillsBP Netherite Synergy</strong> (<code>+2%</code> Armor Toughness on heavy hits per piece, <code>+10%</code> Knockback Resistance per piece = max <code>+8% / +40%</code>).",
                "Every FrontierEK armor and melee weapon can ALSO be tempered through the <strong>Blacksmith 3-Stage Forge</strong> (Furnace -> Forge Hammer Anvil -> Cauldron) to roll <code>[1/5]–[5/5] Masterwork</code> bonuses!",
              ],
              fr: [
                "Les <strong>324 armures T3 Diamant</strong> ET les <strong>34 armes Diamant</strong> s'ameliorent 1:1 en <strong>Table de Forgeron</strong> (<code>Modele Amelioration Netherite + Base Diamant + Lingot Netherite</code>) — elles ne s'affichent donc pas dans le livre d'etabli classique.",
                "Chaque piece T4 recoit <code>fire_resistant: true</code> (ne brule pas dans la lave) et la <strong>Synergie Netherite de JobsSkillsBP</strong> (<code>+2%</code> Armor Toughness / piece des 4 degats, <code>+10%</code> anti-recul / piece = max <code>+8% / +40%</code>).",
                "Toutes les armures et armes FrontierEK passent aussi dans la <strong>Forge 3 Etapes du Forgeron</strong> pour obtenir jusqu'a 3 stats <code>[5/5] Chef-d'Oeuvre</code> !",
              ],
            },
          },
        ],
      },
    ],
  },

  {
    id: "ek-weapons-balance",
    groupId: "guide",
    kicker: { en: "302 MELEE WEAPONS • 9 ARCHETYPES • KINETIC CHARGE", fr: "302 ARMES MELEE • 9 ARCHETYPES • CHARGE CINETIQUE" },
    title: { en: "Weapons Balance (v1.2.2), Combat Archetypes, Bows & Barding", fr: "Armes (v1.2.2), Archetypes de Combat, Arcs & Barding" },
    subtitle: {
      en: "Exact damage values verified from FrontierEK_BP v1.2.2, plus attack cadences, extended reach, the 9 combat passives, and 12 native Bedrock kinetic charge lances & spears.",
      fr: "Valeurs exactes verifiees dans FrontierEK_BP v1.2.2, plus cadences d'attaque, portee etendue, 9 passifs d'archetype et 12 lances/piques a charge cinetique.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Complete Weapon Damage Tiers (v1.2.2 — 302 Melee Weapons)", fr: "Paliers de Degats Exacts (v1.2.2 — 302 Armes)" },
        table: {
          headers: {
            en: ["Material Tier", "Weapon Count", "Light / Daggers", "Standard 1-Hand", "Heavy 2-Handed*"],
            fr: ["Palier Materiau", "Quantite", "Legeres / Dagues", "Standard 1 Main", "Lourdes 2 Mains*"],
          },
          rows: [
            ["<strong>Training / Staff / Rusted</strong>", "5 weapons", "<code>2</code> (Training Sword) • <code>4</code> (Bo Staff)", "<code>5</code> (Rusted Bastard Sword / Mace)", "—"],
            ["<strong>Wood & Gold</strong>", "69 weapons", "—", "<code>4</code> (Arming Sword / Katana / Shortsword)", "<code>5</code> (Claymore / Halberd / Pike / Lance)"],
            ["<strong>Stone</strong>", "34 weapons", "—", "<code>5</code> (Shortsword / Dao / Stiletto)", "<code>6</code> (Claymore / Bardiche / Morningstar)"],
            ["<strong>Iron & Bronze-Tier</strong>", "37 weapons", "—", "<code>6</code> (Arming Sword / Noble Sword)", "<code>7</code> (Bastard Sword / Halberd / Estoc)"],
            ["<strong>Steel (FrontierEK Core)</strong>", "94 weapons", "<code>4</code> (Rondel / Parrying / Stylet / Dagger)", "<code>6–7</code> (Longsword / Rapier / Sabre / Spear / Messer)", "<code>8</code> (Claymore / Swiss Halberd / Poleaxe / Greatsword)"],
            ["<strong>Diamond</strong>", "34 weapons", "—", "<code>7–8</code> (Katana / Dao / Arming Sword)", "<code>9</code> (Claymore / Zweihander / Naginata / Heavy Warhammer)"],
            ["<strong>Netherite (Fireproof)</strong>", "34 weapons", "—", "<code>8–9</code> (Arming Sword / Katana / Scimitar)", "<code>10</code> (Claymore / Halberd / Odachi / Estoc)"],
          ],
        },
        callouts: [
          {
            kind: "info",
            title: { en: "v1.2.2 Combat Cadence & Reach Overview", fr: "Cadence d'Attaque & Portee Etendue (v1.2.2)" },
            items: {
              en: [
                "<strong>Attack Cadence Enforcement:</strong> Daggers (<code>450 ms</code>), 1-Handed weapons (<code>510 ms</code>), Two-Handed heavy weapons (<code>525 ms</code>).",
                "<strong>Extended Reach:</strong> Tagged weapons strike farther via server raycast & <code>piercing_weapon</code>: <code>Reach +1</code> = <strong>4.5b</strong> (6.5b Creative), <code>Reach +2</code> = <strong>5.5b</strong> (7.8b), <code>Reach +3</code> = <strong>6.5b</strong> (9.0b).",
              ],
              fr: [
                "<strong>Cadence de Frappe :</strong> Dagues (<code>450 ms</code>), 1 Main (<code>510 ms</code>), 2 Mains Lourdes (<code>525 ms</code>).",
                "<strong>Portee Etendue :</strong> <code>Reach +1</code> = <strong>4,5 blocs</strong>, <code>Reach +2</code> = <strong>5,5 blocs</strong>, <code>Reach +3</code> = <strong>6,5 blocs</strong> (raycast + <code>piercing_weapon</code> natif).",
              ],
            },
          },
        ],
      },
      {
        num: "02",
        title: { en: "Custom Bows (3) & Knight Horse Barding (1)", fr: "Arcs Speciaux (3) & Armure de Cheval" },
        specialShowcase: ["knights:long_bow", "knights:saracen_bow", "knights:yumi_bow", "knights:knights_barding"],
        table: {
          headers: {
            en: ["Item", "ID", "Durability", "Notes & Synergies"],
            fr: ["Objet", "Identifiant", "Durabilite", "Notes & Synergies"],
          },
          rows: [
            ["<strong>Long Bow</strong>", "<code>knights:long_bow</code>", "384", { en: "English heavy warbow — receives <strong>Hunter Keen Bow I–III (+15/30/45% + crits)</strong>!", fr: "Grand arc de guerre anglais — compatible <strong>Tir Precis I–III du Chasseur (+15/30/45% + critiques)</strong> !" }],
            ["<strong>Saracen Bow</strong>", "<code>knights:saracen_bow</code>", "384", { en: "Eastern composite recurve bow — receives <strong>Hunter Keen Bow I–III</strong>.", fr: "Arc composite oriental — compatible <strong>Tir Precis I–III du Chasseur</strong>." }],
            ["<strong>Yumi Bow</strong>", "<code>knights:yumi_bow</code>", "384", { en: "Asymmetric Japanese longbow — receives <strong>Hunter Keen Bow I–III</strong>.", fr: "Arc japonais asymetrique — compatible <strong>Tir Precis I–III du Chasseur</strong>." }],
            ["<strong>Knight Horse Barding</strong>", "<code>knights:knights_barding</code>", "Horse Armor (Prot 11)", { en: "Crafted medieval caparisoned horse armor (`slot.armor.body`).", fr: "Armure caparaçonnee historique pour chevaux (`slot.armor.body`)." }],
          ],
        },
      },
      {
        num: "03",
        title: { en: "v1.2.2 Combat Archetypes (9 Families) & Kinetic Charge Spears", fr: "Archetypes de Combat v1.2.2 (9 Familles) & Charges Cinetiques" },
        lead: {
          en: "Every weapon carries a combat archetype tag triggered by FrontierEK_BP's script engine, while all 12 Lances & Spears also use native Bedrock kinetic charge physics and custom 1st/3rd person animations.",
          fr: "Chaque arme possede un archetype de combat gere par FrontierEK_BP, et les 12 Lances & Piques utilisent la mécanique native Bedrock de charge cinetique avec animations 1re et 3e personne.",
        },
        table: {
          headers: {
            en: ["Archetype Tag", "Weapon Count", "Exact Passive Effect (Verified in scripts/main.js)"],
            fr: ["Archetype", "Nombre", "Effet Exact (Verifie dans scripts/main.js)"],
          },
          rows: [
            ["<strong>Cleave</strong> (<code>cat_cleave</code>)", "56 weapons", { en: "Deals <code>+35%</code> cleave splash damage to up to <strong>3 nearby enemies</strong> within <code>2.6</code> blocks.", fr: "Inflige <code>+35%</code> de degats de fente jusqu'a <strong>3 cibles proches</strong> dans <code>2,6</code> blocs." }],
            ["<strong>Polearm</strong> (<code>cat_polearm</code>)", "78 weapons", { en: "Anti-cavalry/sprint: <code>+35%</code> dmg vs mounts/riders/sprinters + knockback push; Chivalry Lances add another <code>+35%</code> while mounted.", fr: "Anti-cavalerie : <code>+35%</code> vs montures/cavaliers/sprinters + recul ; Chivalry Lances ajoutent encore <code>+35%</code> a cheval." }],
            ["<strong>Bleed</strong> (<code>cat_bleed</code>)", "42 weapons", { en: "Grants attacker <code>Speed I (1.5s)</code> on hit + <code>30%</code> chance to inflict <code>Wither I (2s)</code>.", fr: "Confere <code>Vitesse I (1,5s)</code> + <code>30%</code> de chance d'appliquer <code>Wither I (2s)</code>." }],
            ["<strong>Blunt</strong> (<code>cat_blunt</code>)", "34 weapons", { en: "Inflicts <code>Slowness I (2s)</code> + <code>Weakness I (1.5s)</code>; deals <code>+1</code> bonus dmg vs targets wearing 3+ armor pieces.", fr: "Applique <code>Lenteur I (2s)</code> + <code>Faiblesse I (1,5s)</code> et <code>+1</code> degat brut contre cibles en armure (3+ pieces)." }],
            ["<strong>Duelist</strong> (<code>cat_duelist</code>)", "32 weapons", { en: "Grants wielder <code>Resistance I (1.5s)</code> upon landing a melee strike.", fr: "Accorde <code>Resistance I (1,5s)</code> au porteur a chaque coup touche." }],
            ["<strong>Dagger</strong> (<code>cat_dagger</code>)", "29 weapons", { en: "Fastest <code>450 ms</code> cadence, grants <code>Speed I (1.5s)</code>, and deals <strong>+30% backstab crit</strong> when striking from behind.", fr: "Cadence rapide <code>450 ms</code>, accorde <code>Vitesse I (1,5s)</code> et <strong>+30% degat critique</strong> dans le dos." }],
            ["<strong>Axe</strong> (<code>cat_axe</code>)", "21 weapons", { en: "Executes wounded targets below <code>40% HP</code> with <code>+25%</code> bonus damage + <code>Slowness I (1s)</code>.", fr: "Execute les cibles sous <code>40% PV</code> avec <code>+25%</code> de degats bonus + <code>Lenteur I (1s)</code>." }],
            ["<strong>Pierce</strong> (<code>cat_pierce</code>)", "8 weapons", { en: "Bypass hit: deals <code>+2</code> armor-piercing magic damage when the victim wears any armor piece.", fr: "Perce-armure : inflige <code>+2</code> degats magiques bruts des que la cible porte de l'armure." }],
            ["<strong>Staff</strong> (<code>cat_staff</code>)", "2 weapons", { en: "Strong defensive knockback push (<code>0.85h / 0.3v</code>) + grants <code>Speed I (2s)</code>.", fr: "Repousse fortement l'adversaire (<code>0,85h / 0,3v</code>) + accorde <code>Vitesse I (2s)</code>." }],
            ["<strong>Kinetic Charge</strong> (<code>12 Lances & Spears</code>)", "12 weapons", { en: "7 Chivalry Lances + <code>steel_lance</code> + 4 <code>steel_*spear*</code>: native <code>minecraft:kinetic_weapon</code>, <code>melee_spear</code> enchant slot, and custom 1st/3rd person charge animations.", fr: "7 Chivalry Lances + <code>steel_lance</code> + 4 <code>steel_*spear*</code> : composant natif <code>minecraft:kinetic_weapon</code>, slot <code>melee_spear</code> et animations 1re/3e personne." }],
          ],
        },
      },
    ],
  },

  {
    id: "ek-steel-crafting",
    groupId: "guide",
    kicker: { en: "24 MATERIALS • BLACKSMITH INTEGRATION • CRAFTING CHAIN", fr: "24 MATERIAUX • LIAISON FORGERON • CHAINE DE CRAFT" },
    title: { en: "Steel Economy, Plates & Component Recipes", fr: "Economie de l'Acier, Plaques & Composants" },
    subtitle: {
      en: "How Steel Ingots, Steel Plates, Chainmail Links, Woollen Cloth, Leather Strips, Lamellar Rows, and Hilts are produced on The Frontier.",
      fr: "Comment produire les Lingots d'Acier, Plaques d'Acier, Mailles, Tissu de Laine, Lanieres de Cuir, Ecailles Lamellaires et Poignees.",
    },
    sections: [
      {
        num: "01",
        title: { en: "Two Paths to Steel Plates (Server Economy Loop)", fr: "Deux Voies Pour Obtenir les Plaques d'Acier" },
        lead: {
          en: "Every Steel plate armor & shield requires Steel Plates. Vanilla players spend Diamonds on the Crafting Table, whereas leveling a Blacksmith lets you forge Steel Plates on an Anvil with ZERO Diamonds!",
          fr: "Chaque plaque d'acier demande des diamants sur Table de Craft... sauf pour les Forgerons, qui les martelent sur Enclume sans aucun diamant !",
        },
        sampleMaterials: [
          "knights:steel_plate",
          "knights:small_steel_plate",
          "knights:steel_ring",
          "knights:steel_chain",
          "knights:steel_chainmail",
          "knights:lacquered_iron_plate",
          "knights:lamellar_rows",
          "knights:mountain_pattern_rows",
          "knights:woollen_cloth",
          "knights:leather_strip",
          "knights:hilt",
          "knights:pole",
        ],
      },
    ],
  },
];
