(function () {
  "use strict";

  const STORAGE_TOKEN = "frontier_web_jwt";
  const STORAGE_RELAY = "frontier_web_relay_url";
  const STORAGE_THEME = "frontier_web_theme";
  const STORAGE_LANG = "frontier_web_lang";

  const I18N = {
    fr: {
      "app.title": "The Frontier - Panel Admin Web",
      "ui.theme_btn": "Theme",
      "ui.theme_title": "Theme Sombre / Clair",
      "ui.lang_title": "Changer de langue (FR / EN)",
      "ui.apply": "Appliquer",
      "ui.logout": "Quitter",
      "ui.refresh": "Actualiser",
      "ui.send": "Envoyer",
      "ui.save": "Sauver",
      "ui.save_settings": "Enregistrer Parametres",
      "ui.close": "Fermer",
      "role.0": "Joueur",
      "role.1": "Modo",
      "role.2": "Admin",
      "role.3": "Server Manager",
      "role.4": "Owner",
      "login.badge": "THE FRONTIER STAFF",
      "login.title": "PANEL ADMIN WEB",
      "login.subtitle": "Moderation et gestion serveur en temps reel (Modo / Admin / Manager / Owner)",
      "login.hint_before": "Definissez votre mot de passe directement en jeu via ",
      "login.hint_path": "/frontier:menu -> Admin -> Panel Web",
      "login.hint_after": ". Aucun secret n'est enregistre sur ce site.",
      "login.user_label": "Pseudo Minecraft",
      "login.user_ph": "Votre gamertag exact",
      "login.pass_label": "Mot de passe Admin (defini en jeu)",
      "login.pass_ph": "Mot de passe Web",
      "login.submit": "Se connecter",
      "login.api_summary": "Configuration connexion API / Mode Local",
      "login.relay_label": "URL du Relais HTTPS (vide = meme origine / mode local)",
      "login.local_mode_label": "Mode du Lanceur Local PC :",
      "login.mode_standalone": "Autonome Local (BDS local)",
      "login.mode_relay": "Proxy Relais Cloudflare (The Frontier live)",
      "login.failed": "Connexion refusee.",
      "sidebar.subtitle": "Tableau de bord staff",
      "topbar.local_badge": "Lanceur Local PC",
      "status.online": "Serveur en ligne",
      "status.offline": "Serveur hors ligne / En attente",
      "status.tps": "TPS",
      "status.players": "Joueurs",
      "status.uptime": "Uptime: {val}",
      "status.sync": "Dernier sync: {val}",
      "status.sync_wait": "En attente de synchronisation...",
      "nav.overview": "Vue d'ensemble",
      "nav.analytics": "Statistiques & Retention",
      "nav.players": "Joueurs & Moderation",
      "nav.chat": "Chat & Annonces",
      "nav.anticheat": "Anti-Cheat & PacketGuard",
      "nav.progression": "Progression & Codes",
      "nav.staff": "Staff & Acces Web",
      "nav.console": "Console & Audit",
      "ov.online": "Joueurs en ligne",
      "ov.known": "Joueurs connus",
      "ov.tps": "TPS Serveur",
      "ov.sanctions": "Bannis / Mutes / Geles",
      "ov.suspects": "Suspects AC en ligne",
      "ov.alerts": "Alertes PacketGuard / Sec",
      "ov.recent_alerts": "Dernieres Alertes Securite",
      "ov.recent_audits": "Dernieres Actions Audit",
      "ov.empty_alerts": "Aucune alerte securite recente.",
      "ov.empty_audits": "Aucune entree d'audit recente.",
      "an.heading": "Analytics Serveur, Retention & Economie",
      "an.preview_notice": "Mode apercu client (redemarrez le serveur Bedrock pour activer la capture chat, les metiers, heures de pointe, combat et Tebex).",
      "an.sub.exec": "Vue Executive",
      "an.sub.jobs": "Metiers & Equilibrage",
      "an.sub.eco": "Economie & Tebex",
      "an.sub.gameplay": "Combat & Churn",
      "an.sub.calendar": "Calendrier & Jour",
      "an.period.day": "Jour",
      "an.period.week": "Semaine",
      "an.period.month": "Mois",
      "an.period.year": "Annee",
      "an.period.global": "Global",
      "an.period.today": "Aujourd'hui",
      "an.period.prev_tip": "Periode precedente",
      "an.period.next_tip": "Periode suivante",
      "an.period.open_cal": "Calendrier",
      "an.period.global_label": "Vue globale (cumule)",
      "an.period.days_archived": "{n} jours archives",
      "an.period.vs_prev_day": "{arrow} {val}% vs veille",
      "an.period.vs_prev_week": "{arrow} {val}% vs sem. prec.",
      "an.period.vs_prev_month": "{arrow} {val}% vs mois prec.",
      "an.period.vs_prev_year": "{arrow} {val}% vs annee prec.",
      "an.period.no_prev_data": "Aucune donnee periode prec.",
      "an.period.click_day_hint": "Cliquer un jour pour l'inspecter",
      "an.period.click_month_hint": "Cliquer un mois pour zoomer",
      "an.pkpi.active_day": "Joueurs actifs (jour)",
      "an.pkpi.active_period": "Moy. joueurs actifs / jour",
      "an.pkpi.active_tip": "Moyenne et maximum d'actifs quotidiens sur la periode",
      "an.pkpi.active_sub_day": "Connus: {known} | Discord lies: {disc} ({discPct}%)",
      "an.pkpi.active_sub": "Pic jour: {maxDau} ({maxDay}) | {days}/{total}j suivis",
      "an.pkpi.peak_period": "Pic simultane & TPS",
      "an.pkpi.peak_tip": "Pic maximal en ligne et TPS moyen sur la periode",
      "an.pkpi.peak_sub": "Moy. en ligne: {avg} | TPS moy: {tps}",
      "an.pkpi.new_period": "Nouveaux joueurs (periode)",
      "an.pkpi.new_tip": "Premieres connexions cumulees sur la periode selectionnee",
      "an.pkpi.new_sub": "Discord lies (fin periode): {disc} ({discPct}%)",
      "an.pkpi.ret_period": "Fidelisation & Stickiness",
      "an.pkpi.ret_tip": "Retention J+7 et stickiness en fin de periode",
      "an.pkpi.ret_sub": "J+1: {d1} | Stickiness: {stick}%",
      "an.pkpi.playtime_period": "Temps de jeu (periode)",
      "an.pkpi.playtime_tip": "Heures jouees gagnees sur la periode (via snapshots quotidiens)",
      "an.pkpi.playtime_cumul_sub": "Cumul fin periode: {tot}h",
      "an.pkpi.playtime_no_delta": "Delta complet apres 2 jours d'archive",
      "an.pkpi.activity_period": "Tebex & Combat (periode)",
      "an.pkpi.activity_tip": "Revenu/commandes Tebex et kills/morts sur la periode",
      "an.pkpi.act_sub1": "Commandes: {orders} | Rev: ${rev}",
      "an.pkpi.act_sub2": "PvP: {pvp} | PvE: {pve} | Morts: {deaths}",
      "an.chart.week_title": "Activite de la semaine (Lun-Dim UTC)",
      "an.chart.month_title": "Activite du mois (jour par jour UTC)",
      "an.chart.year_title": "Activite annuelle (moy. DAU / nouveaux par mois)",
      "an.chart.day_context_title": "Contexte +/- 3 jours autour du {day}",
      "an.chart.hourly_day_title": "Heures de pointe du {day} (24h UTC)",
      "an.cal.legend_none": "Aucune donnee",
      "an.cal.legend_low": "Faible",
      "an.cal.legend_mid": "Moyen",
      "an.cal.legend_high": "Fort",
      "an.cal.legend_full": "Archive complete",
      "an.cal.legend_basic": "DAU seul",
      "an.day.badge_full": "Archive complete",
      "an.day.badge_basic": "DAU & nouveaux seuls",
      "an.day.badge_empty": "Aucune donnee",
      "an.day.to_week": "Voir cette semaine",
      "an.day.to_month": "Voir ce mois",
      "an.day.export_json": "Exporter ce jour JSON",
      "an.day.empty_msg": "Aucune donnee archivee pour ce jour.",
      "an.day.no_hourly": "Profil horaire non enregistre pour ce jour.",
      "an.day.no_jobs": "Repartition metiers non enregistree pour ce jour.",
      "an.day.hourly_title": "Profil horaire du jour (24h UTC)",
      "an.day.jobs_title": "Metiers enregistres ce jour",
      "an.day.m_dau": "Joueurs actifs (DAU)",
      "an.day.m_new": "Nouveaux joueurs",
      "an.day.m_peak": "Pic / Moy. en ligne",
      "an.day.m_avg_tps": "TPS moyen",
      "an.day.m_playtime": "Temps de jeu (+jour)",
      "an.day.m_tebex": "Tebex (+jour)",
      "an.day.m_combat": "PvP / PvE / Morts (+jour)",
      "an.day.m_eco": "Coins / Jetons / Discord",
      "an.waiting": "En attente des statistiques serveur (redemarrez le serveur si la mise a jour vient d'etre installee).",
      "an.updated": "Mise a jour stats: {date} | Pic 7j: {peak} joueurs",
      "an.export_json": "Export Stats JSON",
      "an.export_csv": "Export Stats CSV",
      "an.kpi.wau": "Visiteurs hebdomadaires (7j)",
      "an.kpi.wau_tip": "Joueurs uniques actifs sur les 7 derniers jours",
      "an.kpi.wau_sub": "Aujourd'hui (DAU): {dau} | Mois (MAU): {mau}",
      "an.kpi.regulars": "Joueurs reguliers (>= 3j/7j)",
      "an.kpi.regulars_tip": "Joueurs connectes au moins 3 jours distincts sur 7 jours",
      "an.kpi.regulars_sub": "Stickiness (DAU/WAU): {stick}% | Moy. 7j: {avg} en ligne",
      "an.kpi.new7": "Nouveaux joueurs (7j)",
      "an.kpi.new7_tip": "Premieres connexions enregistrees sur les 7 derniers jours",
      "an.kpi.new7_sub": "Total connus: {known} | Discord lies: {disc} ({discPct}%)",
      "an.kpi.retention": "Fidelisation nouveaux (J+7)",
      "an.kpi.retention_tip": "Part des nouveaux joueurs revenus la semaine suivante",
      "an.kpi.retention_sub": "Retention J+1: {d1} | J+30: {d30}",
      "an.kpi.playtime": "Temps de jeu cumule",
      "an.kpi.playtime_tip": "Heures totales tracees et duree moyenne par session",
      "an.kpi.playtime_sub1": "Moyenne / joueur: {avg}h",
      "an.kpi.playtime_sub2": "Session moyenne: {sess} min",
      "an.kpi.monetization": "Monetisation Tebex",
      "an.kpi.monetization_tip": "Acheteurs uniques, taux de conversion et Jetons Tebex livres",
      "an.kpi.mon_sub1": "Acheteurs: {buyers} | Commandes: {orders}",
      "an.kpi.mon_sub2": "Jetons Tebex: {tok} (ARPPU: {arppu})",
      "an.delta.vs_prev": "{arrow} {val}% depuis la semaine derniere",
      "an.delta.no_prev": "Premiere semaine de mesure",
      "an.chart.daily_title": "Activite quotidienne (14 jours UTC)",
      "an.chart.daily_legend": "DAU / Nouveaux",
      "an.chart.daily_tip": "{day} : {dau} actifs, {nw} nouveaux",
      "an.chart.hourly_title": "Heures de pointe (24h UTC, moy. 7j)",
      "an.chart.peak_badge": "Pic 7j: {peak} en ligne",
      "an.chart.hourly_tip": "{hour}h UTC : moy {avg} | pic {peak} | TPS {tps}",
      "an.jobs.title": "Popularite des Metiers (Jobs & Skills)",
      "an.jobs.adoption": "Adoption: {pct}% ({withJob} avec metier)",
      "an.jobs.row_meta": "{players} joueurs ({online} en ligne) | Moy. {avg}/{max} comp. ({comp}%)",
      "an.job.miner": "Mineur",
      "an.job.lumberjack": "Bucheron",
      "an.job.blacksmith": "Forgeron",
      "an.job.rancher": "Eleveur",
      "an.job.farmer": "Fermier",
      "an.job.fisher": "Pecheur",
      "an.job.hunter": "Chasseur",
      "an.job.knight": "Chevalier",
      "an.job.none": "Aucun metier",
      "an.engagement.title": "Engagement Temps de jeu & FrontierPass",
      "an.playtime_dist_title": "Distribution du temps de jeu",
      "an.pass_dist_title": "Paliers FrontierPass",
      "an.eco.title": "Sante Economique & Equilibre",
      "an.eco.total_coins": "Masse monetaire (Coins)",
      "an.eco.avg_median_coins": "Moyenne / Mediane Coins",
      "an.eco.top10_share": "Part du Top 10% richesses",
      "an.eco.total_tokens": "Jetons en circulation",
      "an.eco.avg_pass": "Palier Pass moyen",
      "an.eco.quests_done": "Quetes J / H completees",
      "an.eco.code_uses": "Codes cadeaux utilises",
      "an.eco.discord_links": "Comptes Discord lies",
      "an.ranks.title": "Repartition des Rangs & Discord",
      "an.top.title": "Top 15 Joueurs les plus actifs",
      "an.top.col_player": "Joueur",
      "an.top.col_state": "Etat",
      "an.top.col_playtime": "Temps de jeu",
      "an.top.col_days": "Jours (30j)",
      "an.top.col_sessions": "Sessions",
      "an.top.col_job": "Metier",
      "an.top.col_pass": "Pass / Rang",
      "an.top.col_eco": "Coins / Jetons",
      "an.top.empty": "Aucune donnee joueur enregistree.",
      "an.lifecycle.title": "Segmentation Cycle de vie Joueurs",
      "an.lifecycle.new7": "Nouveaux (< 7j)",
      "an.lifecycle.regular": "Reguliers (>= 3j/7j)",
      "an.lifecycle.casual": "Occasionnels (< 3j/7j)",
      "an.lifecycle.at_risk": "A risque (7-14j inactifs)",
      "an.lifecycle.churned": "Inactifs (> 14j)",
      "an.funnel.title": "Funnel de Conversion & Adoption",
      "an.funnel.known": "Joueurs connus",
      "an.funnel.active7d": "Actifs (7j)",
      "an.funnel.withJob": "Avec un Metier",
      "an.funnel.discord": "Discord lie",
      "an.funnel.paying": "Acheteurs Tebex",
      "an.jobs.balance_heading": "Matrice d'Equilibrage Metiers (Aide Nerf / Buff)",
      "an.jobs.col_job": "Metier",
      "an.jobs.col_players": "Joueurs (%)",
      "an.jobs.col_online": "En ligne",
      "an.jobs.col_switch": "Switchs (+/-)",
      "an.jobs.col_actives": "Actifs utilises",
      "an.jobs.col_mastery": "Maitrise arbre",
      "an.jobs.col_hours": "Heures moy.",
      "an.jobs.col_coins": "Coins moy.",
      "an.jobs.col_combat": "PvP / PvE",
      "an.jobs.col_diag": "Diagnostic",
      "an.jobs.diag_overpicked": "SUR-JOUE (NERF ?)",
      "an.jobs.diag_high": "TRES POPULAIRE",
      "an.jobs.diag_balanced": "EQUILIBRE",
      "an.jobs.diag_underpicked": "SOUS-JOUE (BUFF ?)",
      "an.skills.top_heading": "Top 10 Competences les plus debloquees",
      "an.skills.empty": "Aucune competence debloquee enregistree.",
      "an.tebex.title": "Ventilation des Packs Tebex",
      "an.tebex.col_pack": "Pack Jetons",
      "an.tebex.col_orders": "Commandes",
      "an.tebex.col_tokens": "Total Jetons",
      "an.tebex.col_usd": "Revenu est. ($)",
      "an.tebex.empty": "Aucune commande Tebex enregistree.",
      "an.tebex.total_row": "Total ({orders} cmd)",
      "an.wealth.title": "Tranches de Richesse (Coins)",
      "an.eco.est_rev": "Revenu Tebex estime",
      "an.combat.title": "Combat, Mortalite & Dimensions",
      "an.combat.pvp": "Kills PvP",
      "an.combat.pve": "Kills PvE (Mobs)",
      "an.combat.deaths": "Morts joueurs (K/D)",
      "an.combat.dims": "Dimensions (OW / Neth / End)",
      "an.weapons.title": "Top 10 Armes les plus utilisees (PvP / PvE)",
      "an.weapons.col_item": "Arme",
      "an.weapons.col_pvp": "PvP",
      "an.weapons.col_pve": "PvE",
      "an.weapons.col_total": "Total",
      "an.weapons.empty": "Aucun combat enregistre depuis le demarrage.",
      "an.churn.title": "Watchlist Churn (Veterans inactifs >= 7j)",
      "an.churn.col_inactive": "Inactivite",
      "an.churn.days_ago": "Il y a {d}j",
      "an.churn.empty": "Aucun veteran a risque de depart detecte.",
      "modal.playtime_label": "Temps de jeu :",
      "modal.job_label": "Metier :",
      "modal.days30_label": "Jours actifs (30j) :",
      "modal.tebex_label": "Tebex :",
      "players.filter.online": "En ligne",
      "players.filter.all": "Tous",
      "players.filter.sanctioned": "Sanctionnes",
      "players.filter.banned": "Bannis",
      "players.search_ph": "Rechercher un pseudo...",
      "players.col.player": "Joueur",
      "players.col.state": "Etat",
      "players.col.role": "Role",
      "players.col.status": "Statut",
      "players.col.vl": "VL AC",
      "players.col.actions": "Actions",
      "players.online_badge": "En ligne",
      "players.offline_badge": "Hors ligne",
      "players.banned_badge": "Banni",
      "players.good_badge": "Good",
      "players.freeze_badge": "Freeze",
      "players.mute_badge": "Mute",
      "players.manage": "Gerer",
      "players.empty": "Aucun joueur trouve.",
      "modal.status_label": "Statut :",
      "modal.reason": "Raison",
      "modal.expires": "Expire",
      "modal.online_label": "En ligne :",
      "modal.yes": "Oui",
      "modal.no_seen": "Non (Vu: {date})",
      "modal.freeze_label": "Freeze :",
      "modal.active": "ACTIF",
      "modal.inactive": "Inactif",
      "modal.mute_label": "Mute :",
      "modal.permanent": "Permanent",
      "modal.vl_label": "VL AC :",
      "modal.pass_label": "Pass :",
      "modal.tier": "Palier {tier} ({xp} XP)",
      "modal.rank_label": "Rang :",
      "modal.vault_label": "Coffre :",
      "modal.coins": "Coins",
      "modal.tokens_label": "Jetons :",
      "modal.self_notice": "Vous consultez votre propre fiche.",
      "modal.hierarchy_notice": "Protection hierarchique : vous ne pouvez pas sanctionner un rang egal ou superieur.",
      "modal.btn.unfreeze": "Degeler",
      "modal.btn.freeze": "Geler (Freeze)",
      "modal.btn.unmute": "Unmute",
      "modal.btn.mute": "Mute",
      "modal.mute.5m": "Mute 5m",
      "modal.mute.15m": "15m",
      "modal.mute.1h": "1h",
      "modal.mute.24h": "24h",
      "modal.mute_ph": "Raison mute",
      "modal.kick_ph": "Raison kick",
      "modal.btn.kick": "Kick",
      "modal.btn.set_status": "Appliquer Statut",
      "modal.btn.unban": "Debannir",
      "modal.ban.perm": "Ban Permanent",
      "modal.ban.1h": "Tempban 1h",
      "modal.ban.6h": "Tempban 6h",
      "modal.ban.24h": "Tempban 24h",
      "modal.ban.7d": "Tempban 7 jours",
      "modal.ban.30d": "Tempban 30 jours",
      "modal.ban_ph": "Raison du ban",
      "modal.btn.ban": "Bannir",
      "modal.btn.reset_vl": "Reset VL AC",
      "modal.btn.tp": "Teleporter",
      "modal.inv_heading": "Inventaire en Direct / Snapshot",
      "modal.inv_give": "Donner",
      "modal.inv_clear": "Vider Tout",
      "modal.eq.head": "Casque",
      "modal.eq.chest": "Plastron",
      "modal.eq.legs": "Jambieres",
      "modal.eq.feet": "Bottes",
      "modal.eq.offhand": "Main G",
      "modal.slot_title": "{item} (clic = retirer si Admin+)",
      "modal.last_snap": "Dernier snapshot sauvegarde: {date}",
      "modal.no_snap": "Aucun inventaire sauvegarde.",
      "modal.confirm_clear_inv": "Vider tout l'inventaire et equipement de ce joueur ?",
      "modal.confirm_rm_slot": "Supprimer le contenu du slot #{slot} ?",
      "chat.heading": "Chat en Direct (Jeu <-> Web)",
      "chat.input_ph": "Envoyer un message en jeu...",
      "chat.empty": "Aucun message chat capture depuis le demarrage.",
      "broadcast.heading": "Annonce Globale (Admin+)",
      "broadcast.header_label": "Titre ecran",
      "broadcast.msg_label": "Message",
      "broadcast.msg_ph": "Message diffuse en titre + chat...",
      "broadcast.submit": "Diffuser l'annonce",
      "ac.suspects_heading": "Suspects en ligne & Alertes PacketGuard",
      "ac.no_suspects": "Aucun suspect en ligne",
      "ac.empty_logs": "Journal Anti-Cheat vide.",
      "ac.settings_heading": "Parametres Anti-Cheat & Maintenance (Manager+)",
      "ac.cfg.enabled": "Activer Frontier Anti-Cheat",
      "ac.cfg.alerts": "Diffuser les alertes au staff en ligne",
      "ac.cfg.exempt": "Exempter le staff",
      "ac.cfg.maps": "Purger cartes de localisation",
      "ac.cfg.shulkers": "Purger Shulker & EnderChest",
      "ac.cfg.hidetag": "Masquer pseudos par distance",
      "ac.cfg.dist_label": "Distance max pseudos (6..48)",
      "ac.maint.reset_vl": "Reset Tous les VL",
      "ac.maint.clear_logs": "Vider Logs AC",
      "ac.maint.defaults": "Defauts 15 Modules",
      "ac.confirm_maint": "Confirmer operation Anti-Cheat: {op} ?",
      "ac.modules_heading": "Modules Anti-Cheat (15)",
      "ac.col.module": "Module",
      "ac.col.category": "Categorie",
      "ac.col.enabled": "Actif",
      "ac.col.action": "Action",
      "ac.col.max_vl": "Max VL",
      "ac.col.save": "Enregistrer",
      "prog.heading": "Progression & Economie Joueur (Manager+)",
      "prog.target_label": "Joueur en ligne",
      "prog.no_online": "Aucun joueur en ligne",
      "prog.target_opt": "{name} (Palier {tier}, {coins} Coins)",
      "prog.btn_xp": "Ajouter XP Pass",
      "prog.btn_rank": "Appliquer Rang",
      "prog.coins_ph": "Coins",
      "prog.tokens_ph": "Jetons",
      "prog.btn_eco": "Definir Solde",
      "prog.btn_key": "Donner Cle Lootbox",
      "prog.btn_reset_pass": "Reset FrontierPass",
      "prog.confirm_reset_pass": "Reinitialiser la progression FrontierPass de ce joueur ?",
      "codes.heading": "Codes Cadeaux",
      "codes.ph.code": "CODE (ex: FRONTIER)",
      "codes.ph.max_uses": "Max uses (0=inf)",
      "codes.ph.tokens": "Jetons",
      "codes.ph.coins": "Coins",
      "codes.ph.xp": "XP",
      "codes.ph.item": "Item (ex: minecraft:diamond)",
      "codes.ph.item_count": "Qte Item",
      "codes.no_rank": "Aucun rang",
      "codes.submit": "Creer / Mettre a jour Code",
      "codes.col.code": "Code",
      "codes.col.uses": "Uses",
      "codes.col.rewards": "Recompenses",
      "codes.col.actions": "Actions",
      "codes.disable": "Desactiver",
      "codes.enable": "Activer",
      "codes.del": "Suppr",
      "codes.empty": "Aucun code cadeau cree.",
      "codes.confirm_del": "Supprimer ce code cadeau ?",
      "staff.heading": "Gestion Staff & Acces Panel Web",
      "staff.col.member": "Membre",
      "staff.col.role": "Role",
      "staff.col.web_access": "Acces Web",
      "staff.col.actions": "Actions",
      "staff.ws.revoked": "REVOQUE",
      "staff.ws.active": "ACTIF (v{v})",
      "staff.ws.unset": "MDP NON DEFINI",
      "staff.btn.restore": "Reautoriser",
      "staff.btn.revoke": "Revoquer Web",
      "staff.btn.kill": "Couper Session",
      "staff.locked": "Verrouille",
      "staff.empty": "Aucun membre staff enregistre.",
      "staff.prompt_revoke": "Raison de revocation acces Web :",
      "staff.prompt_revoke_default": "Securite / Fin de mission",
      "staff.promote_heading": "Nommer un Role Staff & Protections",
      "staff.role.player_revoke": "Joueur (Retirer Staff & Revoquer Web)",
      "staff.role.modo": "Modo",
      "staff.role.admin": "Admin",
      "staff.role.manager": "Server Manager (Owner uniquement)",
      "staff.promote_submit": "Appliquer Role Staff",
      "prot.auto_deop": "Auto-Deop protect",
      "prot.restrictions": "Restrictions (Bundles / EnderChest / Perles)",
      "prot.save": "Sauver Protections",
      "prot.deop_all": "Executer Deop-All",
      "prot.confirm_deop": "Deop tous les joueurs hors admin/owner/manager ?",
      "console.heading": "Commandes Rapides & Console",
      "quick.day": "Jour",
      "quick.night": "Nuit",
      "quick.clear": "Meteo Claire",
      "quick.rain": "Pluie",
      "quick.clearlag": "ClearLag",
      "console.cmd_label": "Console Serveur (Admin+ | commandes critiques reservees Owner)",
      "console.cmd_ph": "Ex: say Maintenance dans 5 minutes",
      "console.execute": "Executer",
      "audit.heading": "Journal d'Audit Complet",
      "audit.export_json": "Export JSON",
      "audit.export_csv": "Export CSV",
      "audit.empty": "Journal d'audit vide.",
      "toast.action_sent": "Action \"{action}\" envoyee au serveur...",
      "toast.error": "Erreur: {msg}",
      "toast.server_msg": "[Serveur] {msg}",
      "toast.export_err": "Export impossible: {msg}",
      "toast.local_mode": "Lanceur local bascule en mode {mode}.",
      "toast.local_err": "Erreur config locale: {msg}",
      "err.missing_relay": "URL du Relais HTTPS non configuree (ouvrez Configuration connexion API).",
      "err.session_expired": "Session revoquee ou expiree.",
      "err.code.UNAUTHORIZED": "Authentification requise.",
      "err.code.SESSION_EXPIRED": "Session expiree ou invalidee.",
      "err.code.REVOKED": "Acces Web revoque par un Manager/Owner.",
      "err.code.PASSWORD_NOT_SET": "Definissez d'abord votre mot de passe Web en jeu (/frontier:menu -> Admin -> Panel Web).",
      "err.code.RATE_LIMITED": "Trop de tentatives echouees. Reessayez plus tard.",
      "err.code.INVALID_CREDENTIALS": "Pseudo Minecraft ou mot de passe Web invalide.",
      "err.code.NO_PERMISSION": "Permission staff insuffisante pour le Panel Web.",
    },
    en: {
      "app.title": "The Frontier - Web Admin Panel",
      "ui.theme_btn": "Theme",
      "ui.theme_title": "Dark / Light Theme",
      "ui.lang_title": "Switch Language (FR / EN)",
      "ui.apply": "Apply",
      "ui.logout": "Log out",
      "ui.refresh": "Refresh",
      "ui.send": "Send",
      "ui.save": "Save",
      "ui.save_settings": "Save Settings",
      "ui.close": "Close",
      "role.0": "Player",
      "role.1": "Mod",
      "role.2": "Admin",
      "role.3": "Server Manager",
      "role.4": "Owner",
      "login.badge": "THE FRONTIER STAFF",
      "login.title": "WEB ADMIN PANEL",
      "login.subtitle": "Real-time server moderation & management (Mod / Admin / Manager / Owner)",
      "login.hint_before": "Set your Web password directly in-game via ",
      "login.hint_path": "/frontier:menu -> Admin -> Web Panel",
      "login.hint_after": ". No secrets are stored on this website.",
      "login.user_label": "Minecraft Username",
      "login.user_ph": "Your exact gamertag",
      "login.pass_label": "Admin Password (set in-game)",
      "login.pass_ph": "Web password",
      "login.submit": "Sign in",
      "login.api_summary": "API Connection / Local Mode Settings",
      "login.relay_label": "HTTPS Relay URL (empty = same origin / local mode)",
      "login.local_mode_label": "Local PC Launcher Mode:",
      "login.mode_standalone": "Local Standalone (local BDS)",
      "login.mode_relay": "Cloudflare Relay Proxy (The Frontier live)",
      "login.failed": "Login refused.",
      "sidebar.subtitle": "Staff dashboard",
      "topbar.local_badge": "Local PC Launcher",
      "status.online": "Server online",
      "status.offline": "Server offline / Waiting",
      "status.tps": "TPS",
      "status.players": "Players",
      "status.uptime": "Uptime: {val}",
      "status.sync": "Last sync: {val}",
      "status.sync_wait": "Waiting for synchronization...",
      "nav.overview": "Overview",
      "nav.analytics": "Analytics & Retention",
      "nav.players": "Players & Moderation",
      "nav.chat": "Chat & Broadcasts",
      "nav.anticheat": "Anti-Cheat & PacketGuard",
      "nav.progression": "Progression & Codes",
      "nav.staff": "Staff & Web Access",
      "nav.console": "Console & Audit",
      "ov.online": "Online Players",
      "ov.known": "Known Players",
      "ov.tps": "Server TPS",
      "ov.sanctions": "Banned / Muted / Frozen",
      "ov.suspects": "Online AC Suspects",
      "ov.alerts": "PacketGuard / Sec Alerts",
      "ov.recent_alerts": "Recent Security Alerts",
      "ov.recent_audits": "Recent Audit Actions",
      "ov.empty_alerts": "No recent security alerts.",
      "ov.empty_audits": "No recent audit entries.",
      "an.heading": "Server Analytics, Retention & Economy",
      "an.preview_notice": "Client preview mode (restart the Bedrock server to enable live chat capture, jobs balancing, peak hours, combat and Tebex telemetry).",
      "an.sub.exec": "Executive View",
      "an.sub.jobs": "Jobs & Balancing",
      "an.sub.eco": "Economy & Tebex",
      "an.sub.gameplay": "Combat & Churn",
      "an.sub.calendar": "Calendar & Day",
      "an.period.day": "Day",
      "an.period.week": "Week",
      "an.period.month": "Month",
      "an.period.year": "Year",
      "an.period.global": "Global",
      "an.period.today": "Today",
      "an.period.prev_tip": "Previous period",
      "an.period.next_tip": "Next period",
      "an.period.open_cal": "Calendar",
      "an.period.global_label": "Global view (lifetime)",
      "an.period.days_archived": "{n} days archived",
      "an.period.vs_prev_day": "{arrow} {val}% vs prev day",
      "an.period.vs_prev_week": "{arrow} {val}% vs prev week",
      "an.period.vs_prev_month": "{arrow} {val}% vs prev month",
      "an.period.vs_prev_year": "{arrow} {val}% vs prev year",
      "an.period.no_prev_data": "No previous period data",
      "an.period.click_day_hint": "Click a day to inspect",
      "an.period.click_month_hint": "Click a month to drill down",
      "an.pkpi.active_day": "Active players (day)",
      "an.pkpi.active_period": "Avg daily active (DAU)",
      "an.pkpi.active_tip": "Average and peak daily active players in period",
      "an.pkpi.active_sub_day": "Known: {known} | Discord linked: {disc} ({discPct}%)",
      "an.pkpi.active_sub": "Day peak: {maxDau} ({maxDay}) | {days}/{total}d tracked",
      "an.pkpi.peak_period": "Concurrent peak & TPS",
      "an.pkpi.peak_tip": "Maximum online peak and average TPS over period",
      "an.pkpi.peak_sub": "Avg online: {avg} | Avg TPS: {tps}",
      "an.pkpi.new_period": "New players (period)",
      "an.pkpi.new_tip": "Total first-time joins during selected period",
      "an.pkpi.new_sub": "Discord linked (end): {disc} ({discPct}%)",
      "an.pkpi.ret_period": "Retention & Stickiness",
      "an.pkpi.ret_tip": "D7 retention and stickiness at period end",
      "an.pkpi.ret_sub": "D1: {d1} | Stickiness: {stick}%",
      "an.pkpi.playtime_period": "Playtime gained",
      "an.pkpi.playtime_tip": "Hours gained over the period (from daily snapshots)",
      "an.pkpi.playtime_cumul_sub": "Period end total: {tot}h",
      "an.pkpi.playtime_no_delta": "Full delta available after 2 archived days",
      "an.pkpi.activity_period": "Tebex & Combat (period)",
      "an.pkpi.activity_tip": "Tebex orders/revenue and combat activity in period",
      "an.pkpi.act_sub1": "Orders: {orders} | Rev: ${rev}",
      "an.pkpi.act_sub2": "PvP: {pvp} | PvE: {pve} | Deaths: {deaths}",
      "an.chart.week_title": "Weekly activity (Mon-Sun UTC)",
      "an.chart.month_title": "Monthly activity (day by day UTC)",
      "an.chart.year_title": "Yearly activity (avg DAU / new per month)",
      "an.chart.day_context_title": "Context +/- 3 days around {day}",
      "an.chart.hourly_day_title": "Peak hours on {day} (24h UTC)",
      "an.cal.legend_none": "No data",
      "an.cal.legend_low": "Low",
      "an.cal.legend_mid": "Medium",
      "an.cal.legend_high": "High",
      "an.cal.legend_full": "Full snapshot",
      "an.cal.legend_basic": "DAU only",
      "an.day.badge_full": "Full snapshot",
      "an.day.badge_basic": "DAU & new only",
      "an.day.badge_empty": "No data",
      "an.day.to_week": "View this week",
      "an.day.to_month": "View this month",
      "an.day.export_json": "Export day JSON",
      "an.day.empty_msg": "No archived data recorded for this day.",
      "an.day.no_hourly": "Hourly profile not recorded for this day.",
      "an.day.no_jobs": "Jobs breakdown not recorded for this day.",
      "an.day.hourly_title": "Day hourly profile (24h UTC)",
      "an.day.jobs_title": "Jobs recorded on this day",
      "an.day.m_dau": "Daily Active (DAU)",
      "an.day.m_new": "New Players",
      "an.day.m_peak": "Peak / Avg Online",
      "an.day.m_avg_tps": "Average TPS",
      "an.day.m_playtime": "Playtime (+day)",
      "an.day.m_tebex": "Tebex (+day)",
      "an.day.m_combat": "PvP / PvE / Deaths (+day)",
      "an.day.m_eco": "Coins / Tokens / Discord",
      "an.waiting": "Waiting for server analytics snapshot (restart the Bedrock server if the update was just installed).",
      "an.updated": "Stats updated: {date} | 7d Peak: {peak} players",
      "an.export_json": "Export Stats JSON",
      "an.export_csv": "Export Stats CSV",
      "an.kpi.wau": "Weekly Visitors (7d)",
      "an.kpi.wau_tip": "Unique players active during the last 7 days",
      "an.kpi.wau_sub": "Today (DAU): {dau} | Monthly (MAU): {mau}",
      "an.kpi.regulars": "Regular Players (>= 3d/7d)",
      "an.kpi.regulars_tip": "Players connected at least 3 distinct days in the last 7 days",
      "an.kpi.regulars_sub": "Stickiness (DAU/WAU): {stick}% | 7d Avg: {avg} online",
      "an.kpi.new7": "New Players (7d)",
      "an.kpi.new7_tip": "First joins recorded in the last 7 days",
      "an.kpi.new7_sub": "Total known: {known} | Discord linked: {disc} ({discPct}%)",
      "an.kpi.retention": "New Player Retention (D7)",
      "an.kpi.retention_tip": "Share of new players returning in the following week",
      "an.kpi.retention_sub": "D1 Retention: {d1} | D30: {d30}",
      "an.kpi.playtime": "Cumulative Playtime",
      "an.kpi.playtime_tip": "Total tracked hours and average session duration",
      "an.kpi.playtime_sub1": "Avg / player: {avg}h",
      "an.kpi.playtime_sub2": "Avg session: {sess} min",
      "an.kpi.monetization": "Tebex Monetization",
      "an.kpi.monetization_tip": "Unique buyers, conversion rate and Tebex Tokens delivered",
      "an.kpi.mon_sub1": "Buyers: {buyers} | Orders: {orders}",
      "an.kpi.mon_sub2": "Tebex Tokens: {tok} (ARPPU: {arppu})",
      "an.delta.vs_prev": "{arrow} {val}% since last week",
      "an.delta.no_prev": "First measurement week",
      "an.chart.daily_title": "Daily Activity (14 days UTC)",
      "an.chart.daily_legend": "DAU / New",
      "an.chart.daily_tip": "{day}: {dau} active, {nw} new",
      "an.chart.hourly_title": "Peak Hours (24h UTC, 7d avg)",
      "an.chart.peak_badge": "7d Peak: {peak} online",
      "an.chart.hourly_tip": "{hour}h UTC: avg {avg} | peak {peak} | TPS {tps}",
      "an.jobs.title": "Job Popularity (Jobs & Skills)",
      "an.jobs.adoption": "Adoption: {pct}% ({withJob} with job)",
      "an.jobs.row_meta": "{players} players ({online} online) | Avg {avg}/{max} skills ({comp}%)",
      "an.job.miner": "Miner",
      "an.job.lumberjack": "Lumberjack",
      "an.job.blacksmith": "Blacksmith",
      "an.job.rancher": "Rancher",
      "an.job.farmer": "Farmer",
      "an.job.fisher": "Fisher",
      "an.job.hunter": "Hunter",
      "an.job.knight": "Knight",
      "an.job.none": "No job",
      "an.engagement.title": "Playtime Engagement & FrontierPass",
      "an.playtime_dist_title": "Playtime Distribution",
      "an.pass_dist_title": "FrontierPass Tiers",
      "an.eco.title": "Economic Health & Balance",
      "an.eco.total_coins": "Total Money Supply (Coins)",
      "an.eco.avg_median_coins": "Avg / Median Coins",
      "an.eco.top10_share": "Top 10% Wealth Share",
      "an.eco.total_tokens": "Circulating Tokens",
      "an.eco.avg_pass": "Average Pass Tier",
      "an.eco.quests_done": "Daily / Weekly Quests",
      "an.eco.code_uses": "Gift Code Redemptions",
      "an.eco.discord_links": "Linked Discord Accounts",
      "an.ranks.title": "Rank Distribution & Discord",
      "an.top.title": "Top 15 Most Active Players",
      "an.top.col_player": "Player",
      "an.top.col_state": "State",
      "an.top.col_playtime": "Playtime",
      "an.top.col_days": "Days (30d)",
      "an.top.col_sessions": "Sessions",
      "an.top.col_job": "Job",
      "an.top.col_pass": "Pass / Rank",
      "an.top.col_eco": "Coins / Tokens",
      "an.top.empty": "No player telemetry recorded yet.",
      "an.lifecycle.title": "Player Lifecycle Segmentation",
      "an.lifecycle.new7": "New (< 7d)",
      "an.lifecycle.regular": "Regulars (>= 3d/7d)",
      "an.lifecycle.casual": "Casual (< 3d/7d)",
      "an.lifecycle.at_risk": "At Risk (7-14d inactive)",
      "an.lifecycle.churned": "Churned (> 14d inactive)",
      "an.funnel.title": "Conversion & Adoption Funnel",
      "an.funnel.known": "Known Players",
      "an.funnel.active7d": "Active (7d)",
      "an.funnel.withJob": "Has Active Job",
      "an.funnel.discord": "Discord Linked",
      "an.funnel.paying": "Tebex Buyers",
      "an.jobs.balance_heading": "Job Balancing Matrix (Nerf / Buff Decisions)",
      "an.jobs.col_job": "Job",
      "an.jobs.col_players": "Players (%)",
      "an.jobs.col_online": "Online",
      "an.jobs.col_switch": "Switches (+/-)",
      "an.jobs.col_actives": "Actives Used",
      "an.jobs.col_mastery": "Tree Mastery",
      "an.jobs.col_hours": "Avg Hours",
      "an.jobs.col_coins": "Avg Coins",
      "an.jobs.col_combat": "PvP / PvE",
      "an.jobs.col_diag": "Status",
      "an.jobs.diag_overpicked": "OVERPICKED (NERF?)",
      "an.jobs.diag_high": "HIGH PICK",
      "an.jobs.diag_balanced": "BALANCED",
      "an.jobs.diag_underpicked": "UNDERPICKED (BUFF?)",
      "an.skills.top_heading": "Top 10 Most Unlocked Skills",
      "an.skills.empty": "No skill unlocks recorded yet.",
      "an.tebex.title": "Tebex Package Breakdown",
      "an.tebex.col_pack": "Token Pack",
      "an.tebex.col_orders": "Orders",
      "an.tebex.col_tokens": "Total Tokens",
      "an.tebex.col_usd": "Est. Revenue ($)",
      "an.tebex.empty": "No Tebex orders recorded yet.",
      "an.tebex.total_row": "Total ({orders} orders)",
      "an.wealth.title": "Wealth Distribution (Coins)",
      "an.eco.est_rev": "Est. Tebex Revenue",
      "an.combat.title": "Combat, Deaths & Dimensions",
      "an.combat.pvp": "PvP Kills",
      "an.combat.pve": "PvE Kills (Mobs)",
      "an.combat.deaths": "Player Deaths (K/D)",
      "an.combat.dims": "Dimensions (OW / Neth / End)",
      "an.weapons.title": "Top 10 Most Used Weapons (PvP / PvE)",
      "an.weapons.col_item": "Weapon",
      "an.weapons.col_pvp": "PvP",
      "an.weapons.col_pve": "PvE",
      "an.weapons.col_total": "Total",
      "an.weapons.empty": "No combat kills recorded since startup.",
      "an.churn.title": "Churn Watchlist (Veterans inactive >= 7d)",
      "an.churn.col_inactive": "Inactive",
      "an.churn.days_ago": "{d}d ago",
      "an.churn.empty": "No at-risk veterans detected.",
      "modal.playtime_label": "Playtime:",
      "modal.job_label": "Job:",
      "modal.days30_label": "Active Days (30d):",
      "modal.tebex_label": "Tebex:",
      "players.filter.online": "Online",
      "players.filter.all": "All",
      "players.filter.sanctioned": "Sanctioned",
      "players.filter.banned": "Banned",
      "players.search_ph": "Search username...",
      "players.col.player": "Player",
      "players.col.state": "State",
      "players.col.role": "Role",
      "players.col.status": "Status",
      "players.col.vl": "AC VL",
      "players.col.actions": "Actions",
      "players.online_badge": "Online",
      "players.offline_badge": "Offline",
      "players.banned_badge": "Banned",
      "players.good_badge": "Good",
      "players.freeze_badge": "Frozen",
      "players.mute_badge": "Muted",
      "players.manage": "Manage",
      "players.empty": "No players found.",
      "modal.status_label": "Status:",
      "modal.reason": "Reason",
      "modal.expires": "Expires",
      "modal.online_label": "Online:",
      "modal.yes": "Yes",
      "modal.no_seen": "No (Last seen: {date})",
      "modal.freeze_label": "Freeze:",
      "modal.active": "ACTIVE",
      "modal.inactive": "Inactive",
      "modal.mute_label": "Mute:",
      "modal.permanent": "Permanent",
      "modal.vl_label": "AC VL:",
      "modal.pass_label": "Pass:",
      "modal.tier": "Tier {tier} ({xp} XP)",
      "modal.rank_label": "Rank:",
      "modal.vault_label": "Vault:",
      "modal.coins": "Coins",
      "modal.tokens_label": "Tokens:",
      "modal.self_notice": "You are viewing your own profile.",
      "modal.hierarchy_notice": "Hierarchy protection: you cannot sanction an equal or higher staff role.",
      "modal.btn.unfreeze": "Unfreeze",
      "modal.btn.freeze": "Freeze",
      "modal.btn.unmute": "Unmute",
      "modal.btn.mute": "Mute",
      "modal.mute.5m": "Mute 5m",
      "modal.mute.15m": "15m",
      "modal.mute.1h": "1h",
      "modal.mute.24h": "24h",
      "modal.mute_ph": "Mute reason",
      "modal.kick_ph": "Kick reason",
      "modal.btn.kick": "Kick",
      "modal.btn.set_status": "Apply Status",
      "modal.btn.unban": "Unban",
      "modal.ban.perm": "Permanent Ban",
      "modal.ban.1h": "Tempban 1h",
      "modal.ban.6h": "Tempban 6h",
      "modal.ban.24h": "Tempban 24h",
      "modal.ban.7d": "Tempban 7 days",
      "modal.ban.30d": "Tempban 30 days",
      "modal.ban_ph": "Ban reason",
      "modal.btn.ban": "Ban",
      "modal.btn.reset_vl": "Reset AC VL",
      "modal.btn.tp": "Teleport",
      "modal.inv_heading": "Live Inventory / Snapshot",
      "modal.inv_give": "Give",
      "modal.inv_clear": "Clear All",
      "modal.eq.head": "Helmet",
      "modal.eq.chest": "Chestplate",
      "modal.eq.legs": "Leggings",
      "modal.eq.feet": "Boots",
      "modal.eq.offhand": "Offhand",
      "modal.slot_title": "{item} (click = remove if Admin+)",
      "modal.last_snap": "Last saved snapshot: {date}",
      "modal.no_snap": "No saved inventory snapshot.",
      "modal.confirm_clear_inv": "Clear the entire inventory and equipment of this player?",
      "modal.confirm_rm_slot": "Delete contents of slot #{slot}?",
      "chat.heading": "Live Chat (In-Game <-> Web)",
      "chat.input_ph": "Send a message in-game...",
      "chat.empty": "No chat messages captured since startup.",
      "broadcast.heading": "Global Broadcast (Admin+)",
      "broadcast.header_label": "Screen Title",
      "broadcast.msg_label": "Message",
      "broadcast.msg_ph": "Message sent as title + chat...",
      "broadcast.submit": "Send Broadcast",
      "ac.suspects_heading": "Online Suspects & PacketGuard Alerts",
      "ac.no_suspects": "No suspects online",
      "ac.empty_logs": "Anti-Cheat log is empty.",
      "ac.settings_heading": "Anti-Cheat Settings & Maintenance (Manager+)",
      "ac.cfg.enabled": "Enable Frontier Anti-Cheat",
      "ac.cfg.alerts": "Broadcast alerts to online staff",
      "ac.cfg.exempt": "Exempt staff",
      "ac.cfg.maps": "Purge locator maps",
      "ac.cfg.shulkers": "Purge Shulker & EnderChest",
      "ac.cfg.hidetag": "Hide nametags by distance",
      "ac.cfg.dist_label": "Max nametag distance (6..48)",
      "ac.maint.reset_vl": "Reset All VL",
      "ac.maint.clear_logs": "Clear AC Logs",
      "ac.maint.defaults": "Reset 15 Modules",
      "ac.confirm_maint": "Confirm Anti-Cheat maintenance operation: {op}?",
      "ac.modules_heading": "Anti-Cheat Modules (15)",
      "ac.col.module": "Module",
      "ac.col.category": "Category",
      "ac.col.enabled": "Enabled",
      "ac.col.action": "Action",
      "ac.col.max_vl": "Max VL",
      "ac.col.save": "Save",
      "prog.heading": "Player Progression & Economy (Manager+)",
      "prog.target_label": "Online Player",
      "prog.no_online": "No players online",
      "prog.target_opt": "{name} (Tier {tier}, {coins} Coins)",
      "prog.btn_xp": "Add Pass XP",
      "prog.btn_rank": "Apply Rank",
      "prog.coins_ph": "Coins",
      "prog.tokens_ph": "Tokens",
      "prog.btn_eco": "Set Balance",
      "prog.btn_key": "Give Lootbox Key",
      "prog.btn_reset_pass": "Reset FrontierPass",
      "prog.confirm_reset_pass": "Reset FrontierPass progression for this player?",
      "codes.heading": "Gift Codes",
      "codes.ph.code": "CODE (e.g. FRONTIER)",
      "codes.ph.max_uses": "Max uses (0=inf)",
      "codes.ph.tokens": "Tokens",
      "codes.ph.coins": "Coins",
      "codes.ph.xp": "XP",
      "codes.ph.item": "Item (e.g. minecraft:diamond)",
      "codes.ph.item_count": "Item Qty",
      "codes.no_rank": "No rank",
      "codes.submit": "Create / Update Code",
      "codes.col.code": "Code",
      "codes.col.uses": "Uses",
      "codes.col.rewards": "Rewards",
      "codes.col.actions": "Actions",
      "codes.disable": "Disable",
      "codes.enable": "Enable",
      "codes.del": "Delete",
      "codes.empty": "No gift codes created.",
      "codes.confirm_del": "Delete this gift code?",
      "staff.heading": "Staff Management & Web Panel Access",
      "staff.col.member": "Member",
      "staff.col.role": "Role",
      "staff.col.web_access": "Web Access",
      "staff.col.actions": "Actions",
      "staff.ws.revoked": "REVOKED",
      "staff.ws.active": "ACTIVE (v{v})",
      "staff.ws.unset": "PASSWORD UNSET",
      "staff.btn.restore": "Re-authorize",
      "staff.btn.revoke": "Revoke Web",
      "staff.btn.kill": "Kill Sessions",
      "staff.locked": "Locked",
      "staff.empty": "No staff members recorded.",
      "staff.prompt_revoke": "Web access revocation reason:",
      "staff.prompt_revoke_default": "Security / End of duty",
      "staff.promote_heading": "Assign Staff Role & Protections",
      "staff.role.player_revoke": "Player (Remove Staff & Revoke Web)",
      "staff.role.modo": "Mod",
      "staff.role.admin": "Admin",
      "staff.role.manager": "Server Manager (Owner only)",
      "staff.promote_submit": "Apply Staff Role",
      "prot.auto_deop": "Auto-Deop protection",
      "prot.restrictions": "Restrictions (Bundles / EnderChest / Pearls)",
      "prot.save": "Save Protections",
      "prot.deop_all": "Run Deop-All",
      "prot.confirm_deop": "Deop all players except admin/owner/manager?",
      "console.heading": "Quick Commands & Console",
      "quick.day": "Day",
      "quick.night": "Night",
      "quick.clear": "Clear Weather",
      "quick.rain": "Rain",
      "quick.clearlag": "ClearLag",
      "console.cmd_label": "Server Console (Admin+ | critical commands Owner only)",
      "console.cmd_ph": "e.g. say Maintenance in 5 minutes",
      "console.execute": "Execute",
      "audit.heading": "Full Audit Log",
      "audit.export_json": "Export JSON",
      "audit.export_csv": "Export CSV",
      "audit.empty": "Audit log is empty.",
      "toast.action_sent": "Action \"{action}\" sent to server...",
      "toast.error": "Error: {msg}",
      "toast.server_msg": "[Server] {msg}",
      "toast.export_err": "Export failed: {msg}",
      "toast.local_mode": "Local launcher switched to {mode} mode.",
      "toast.local_err": "Local config error: {msg}",
      "err.missing_relay": "HTTPS Relay URL not configured (open API Connection Settings).",
      "err.session_expired": "Session revoked or expired.",
      "err.code.UNAUTHORIZED": "Authentication required.",
      "err.code.SESSION_EXPIRED": "Session expired or invalidated.",
      "err.code.REVOKED": "Web access revoked by a Manager/Owner.",
      "err.code.PASSWORD_NOT_SET": "Set your Web password in-game first (/frontier:menu -> Admin -> Web Panel).",
      "err.code.RATE_LIMITED": "Too many failed attempts. Please try again later.",
      "err.code.INVALID_CREDENTIALS": "Invalid Minecraft username or Web password.",
      "err.code.NO_PERMISSION": "Insufficient staff permission for the Web Panel.",
    },
  };

  function resolveInitialLang() {
    const saved = localStorage.getItem(STORAGE_LANG);
    if (saved === "fr" || saved === "en") return saved;
    const cfgDefault = window.FRONTIER_WEB_CONFIG?.defaultLang;
    if (cfgDefault === "en" || cfgDefault === "fr") return cfgDefault;
    return "en";
  }

  const state = {
    token: localStorage.getItem(STORAGE_TOKEN) || "",
    relayUrl: localStorage.getItem(STORAGE_RELAY) || (window.FRONTIER_WEB_CONFIG?.defaultRelayUrl || ""),
    theme: localStorage.getItem(STORAGE_THEME) || "dark",
    lang: resolveInitialLang(),
    user: null,
    pollTimer: null,
    playerFilter: "online",
    searchQuery: "",
    modalPlayerId: null,
    snapshot: null,
    securityAlerts: [],
    recentResults: [],
    serverOnline: false,
    lastSyncAt: 0,
    seenResultIds: new Set(),
    initialStateLoaded: false,
    sessionStartedAt: 0,
    activeAnalyticsSub: "anSubExec",
    isLocalLauncher: false,
    anPeriodMode: "week",
    anAnchorDate: new Date().toISOString().slice(0, 10),
    anSelectedDay: new Date().toISOString().slice(0, 10),
    anCalMonth: new Date().toISOString().slice(0, 7),
    anHistoryDays: [],
    anHistoryByDay: new Map(),
    anHistoryLoadedAt: 0,
    anHistoryLoading: false,
    anDayDetailCache: new Map(),
    refreshInFlight: false,
    autoRefresh: true,
    activeTab: "tabOverview",
    consoleOutputs: [],
    renderCache: {
      playersSig: "",
      chatSig: "",
      modalPlayerId: "",
      modalModSig: "",
      modalInvSig: "",
      acCfgSig: "",
      staffSig: "",
      auditSig: "",
    },
  };

  // Expose pour controle automatise si besoin sans secret
  window.FRONTIER_I18N_KEYS = I18N;

  function $(id) {
    return document.getElementById(id);
  }

  function t(key, vars = null) {
    const dict = I18N[state.lang] || I18N.fr;
    let str = dict[key] !== undefined ? dict[key] : (I18N.fr[key] !== undefined ? I18N.fr[key] : key);
    if (vars && typeof vars === "object") {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll(`{${k}}`, String(v ?? ""));
      }
    }
    return str;
  }

  function roleLabel(level) {
    return t(`role.${Number(level) || 0}`);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/§./g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLocale() {
    return state.lang === "en" ? "en-US" : "fr-FR";
  }

  function fmtTime(ms) {
    if (!ms) return "--";
    return new Date(ms).toLocaleTimeString(getLocale(), { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function fmtDate(ms) {
    if (!ms) return "--";
    return new Date(ms).toLocaleString(getLocale());
  }

  function fmtUptime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  }

  function fmtHours(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString(getLocale());
  }

  function jobLabel(jobId) {
    if (!jobId) return t("an.job.none");
    const k = `an.job.${jobId}`;
    return I18N[state.lang]?.[k] ? t(k) : jobId;
  }

  function renderDeltaEl(el, pct) {
    if (!el) return;
    if (pct === null || pct === undefined || Number.isNaN(Number(pct))) {
      el.className = "kpi-delta flat";
      el.textContent = t("an.delta.no_prev");
      return;
    }
    const num = Number(pct);
    if (num > 0) {
      el.className = "kpi-delta up";
      el.textContent = t("an.delta.vs_prev", { arrow: "\u25B2", val: `+${num}` });
    } else if (num < 0) {
      el.className = "kpi-delta down";
      el.textContent = t("an.delta.vs_prev", { arrow: "\u25BC", val: String(num) });
    } else {
      el.className = "kpi-delta flat";
      el.textContent = t("an.delta.vs_prev", { arrow: "=", val: "0" });
    }
  }

  function getApiBase() {
    if (state.isLocalLauncher) return "";
    const raw = String(state.relayUrl || "").trim().replace(/\/+$/, "");
    if (raw) return raw;
    if (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") {
      return "";
    }
    return "";
  }

  function showToast(message, ok = true) {
    const stack = $("toastStack");
    const el = document.createElement("div");
    el.className = `toast ${ok ? "ok" : "err"}`;
    el.textContent = String(message || "");
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4500);
  }

  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem(STORAGE_THEME, state.theme);
  }

  function applyLanguage(lang, reRender = true) {
    state.lang = lang === "en" ? "en" : "fr";
    localStorage.setItem(STORAGE_LANG, state.lang);
    document.documentElement.lang = state.lang;
    document.title = t("app.title");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });

    if ($("loginLangBtn")) {
      $("loginLangBtn").textContent = state.lang === "en" ? "Lang: EN" : "Lang: FR";
    }
    if ($("langToggleBtn")) {
      $("langToggleBtn").textContent = state.lang.toUpperCase();
    }

    const activeBtn = document.querySelector(".nav-btn.active");
    if (activeBtn && $("pageTitle")) {
      $("pageTitle").textContent = activeBtn.textContent;
    }

    const codeRankSel = $("codeRank");
    if (codeRankSel && codeRankSel.options.length > 0 && codeRankSel.options[0].value === "") {
      codeRankSel.options[0].textContent = t("codes.no_rank");
    }

    if (reRender && state.user) {
      renderAll();
    }
  }

  function forceLogout(reasonMessage = "") {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
    state.token = "";
    state.user = null;
    localStorage.removeItem(STORAGE_TOKEN);
    $("appView").classList.add("hidden");
    $("loginView").classList.remove("hidden");
    $("playerModal").classList.add("hidden");
    if (reasonMessage) {
      $("loginError").textContent = reasonMessage;
      $("loginError").classList.remove("hidden");
    }
  }

  function resolveApiError(data, status) {
    if (data?.code && I18N[state.lang]?.[`err.code.${data.code}`]) {
      return t(`err.code.${data.code}`);
    }
    return data?.error || `HTTP ${status}`;
  }

  async function apiFetch(path, options = {}) {
    const base = getApiBase();
    if (!base && !state.isLocalLauncher && window.location.protocol !== "http:" && window.location.hostname !== "127.0.0.1") {
      throw new Error(t("err.missing_relay"));
    }
    const headers = { ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const res = await fetch(`${base}${path}`, { ...options, headers });
    let data = {};
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      data = await res.json();
    }
    if (res.status === 401 && path !== "/api/auth/login") {
      const msg = resolveApiError(data, res.status) || t("err.session_expired");
      forceLogout(msg);
      throw new Error(msg);
    }
    if (!res.ok) {
      throw new Error(resolveApiError(data, res.status));
    }
    return data;
  }

  async function checkLocalLauncher() {
    try {
      const res = await fetch("/api/local/config");
      if (!res.ok) return;
      const cfg = await res.json();
      if (cfg && cfg.isLocalLauncher) {
        state.isLocalLauncher = true;
        $("localLauncherBadge").classList.remove("hidden");
        $("localModePanel").classList.remove("hidden");
        $("localModeSelect").value = cfg.mode || "standalone";
        if (cfg.relayUrl && !$("relayUrlInput").value) {
          $("relayUrlInput").value = cfg.relayUrl;
        }
      }
    } catch {}
  }

  async function sendAction(action, payload = {}) {
    try {
      const data = await apiFetch("/api/panel/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      showToast(t("toast.action_sent", { action }), true);
      setTimeout(() => refreshState(true), 900);
      return data;
    } catch (err) {
      showToast(t("toast.error", { msg: err.message }), false);
      return null;
    }
  }

  function applyRoleVisibility() {
    const lvl = state.user?.staffLevel || 0;
    document.querySelectorAll("[data-min]").forEach((el) => {
      const min = Number(el.getAttribute("data-min")) || 1;
      if (lvl >= min) el.classList.remove("hidden");
      else el.classList.add("hidden");
    });
  }

  function switchTab(tabId) {
    state.activeTab = tabId || "tabOverview";
    document.querySelectorAll(".tab-section").forEach((s) => s.classList.add("hidden"));
    const target = $(tabId);
    if (target) target.classList.remove("hidden");
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === tabId);
      if (b.getAttribute("data-tab") === tabId) {
        $("pageTitle").textContent = b.textContent;
      }
    });
    if (state.user && state.snapshot) {
      renderActiveTab(true);
    }
    if (tabId === "tabAnalytics") {
      fetchAnalyticsHistory(false);
    }
  }

  function renderHeaderAndSidebar() {
    const snap = state.snapshot || {};
    const meta = snap.meta || {};
    $("serverDot").className = `dot ${state.serverOnline ? "online" : "offline"}`;
    $("serverOnlineLabel").textContent = state.serverOnline ? t("status.online") : t("status.offline");
    $("sideTps").textContent = meta.tps ? Number(meta.tps).toFixed(1) : "--";
    $("sidePlayers").textContent = String(meta.onlineCount ?? 0);
    $("sideUptime").textContent = t("status.uptime", { val: fmtUptime(meta.uptimeSeconds || 0) });
    $("syncInfo").textContent = state.lastSyncAt
      ? t("status.sync", { val: fmtTime(state.lastSyncAt) })
      : t("status.sync_wait");

    if (state.user) {
      $("staffNameLabel").textContent = state.user.name;
      const badge = $("staffRoleBadge");
      badge.textContent = roleLabel(state.user.staffLevel);
      badge.className = `role-pill role-${state.user.staffLevel}`;
    }
  }

  function setValColor(el, tone = "neutral") {
    if (!el) return;
    el.classList.remove("val-pos", "val-warn", "val-neg", "val-neutral");
    el.classList.add(`val-${tone}`);
  }

  function renderOverview() {
    const snap = state.snapshot || {};
    const meta = snap.meta || {};
    const roster = snap.roster || [];
    const banned = roster.filter((r) => r.status === "Banned").length;
    const muted = roster.filter((r) => Boolean(r.mute)).length;
    const frozen = roster.filter((r) => Boolean(r.frozen)).length;
    const suspects = snap.anticheat?.suspects || [];
    const onlineCnt = meta.onlineCount ?? 0;
    const tpsNum = Number(meta.tps || 0);
    const sanctTotal = banned + muted + frozen;
    const alertCnt = state.securityAlerts.length;

    $("ovOnline").textContent = String(onlineCnt);
    setValColor($("ovOnline"), onlineCnt > 0 ? "pos" : "neutral");

    $("ovKnown").textContent = String(meta.knownCount ?? roster.length);

    $("ovTps").textContent = meta.tps ? tpsNum.toFixed(1) : "--";
    setValColor($("ovTps"), !meta.tps ? "neutral" : tpsNum >= 18 ? "pos" : tpsNum >= 14 ? "warn" : "neg");

    $("ovSanctions").textContent = `${banned} / ${muted} / ${frozen}`;
    setValColor($("ovSanctions"), sanctTotal === 0 ? "pos" : sanctTotal <= 5 ? "warn" : "neg");

    $("ovSuspects").textContent = String(suspects.length);
    setValColor($("ovSuspects"), suspects.length === 0 ? "pos" : "neg");

    $("ovAlerts").textContent = String(alertCnt);
    setValColor($("ovAlerts"), alertCnt === 0 ? "pos" : alertCnt <= 10 ? "warn" : "neg");

    $("ovAlertFeed").innerHTML = state.securityAlerts.length
      ? state.securityAlerts
          .slice(0, 20)
          .map(
            (a) =>
              `<div class="feed-item"><span class="feed-time">[${fmtTime(a.timestamp)}]</span><strong>[${esc(a.source)}]</strong> ${esc(a.playerName)} -> <span style="color:#ff8c80">${esc(a.category)}</span> (${esc(a.details)}) <strong>[${esc(a.action)}]</strong></div>`,
          )
          .join("")
      : `<div class="feed-item">${esc(t("ov.empty_alerts"))}</div>`;

    const audits = snap.audits || [];
    $("ovAuditFeed").innerHTML = audits.length
      ? audits
          .slice(0, 20)
          .map(
            (a) =>
              `<div class="feed-item"><span class="feed-time">[${fmtTime(a.occurredAt)}]</span><strong>${esc(a.actor?.name)}</strong> -> ${esc(a.action)} ${a.target ? `(${esc(a.target.name)})` : ""} : ${esc(a.details)}</div>`,
          )
          .join("")
      : `<div class="feed-item">${esc(t("ov.empty_audits"))}</div>`;
  }

  function switchAnalyticsSub(subId) {
    state.activeAnalyticsSub = subId;
    document.querySelectorAll(".an-subpanel").forEach((el) => el.classList.add("hidden"));
    const target = $(subId);
    if (target) target.classList.remove("hidden");
    document.querySelectorAll(".subtab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-sub") === subId);
    });
    if (subId === "anSubCalendar") {
      fetchAnalyticsHistory(false);
      fetchDayDetail(state.anSelectedDay);
      renderCalendarView();
    }
  }

  function buildFallbackAnalytics(snap) {
    if (!snap || (!Array.isArray(snap.roster) && !Array.isArray(snap.onlinePlayers))) return null;
    const now = snap.meta?.now || Date.now();
    const DAY_MS = 86400000;
    const todayIdx = Math.floor(now / DAY_MS);
    const roster = snap.roster || [];
    const online = snap.onlinePlayers || [];
    const onlineMap = new Map(online.map((p) => [p.id, p]));
    let dau = 0, wau = 0, mau = 0, newWeekly = 0, prevNewWeekly = 0, discordLinked = 0;
    let d1Coh = 0, d1Ret = 0, d7Coh = 0, d7Ret = 0;
    let totalCoins = 0, totalTokens = 0, tierSum = 0;
    const lifecycle = { new7: 0, regular: 0, casual: 0, atRisk: 0, churned: 0 };
    const dailyMap = new Map();
    for (let i = 13; i >= 0; i--) dailyMap.set(todayIdx - i, { day: new Date((todayIdx - i) * DAY_MS).toISOString().slice(0, 10), dau: 0, newPlayers: 0 });
    const rankCounts = new Map();
    for (const p of online) {
      totalCoins += Number(p.bankBalance) || 0;
      totalTokens += Number(p.tokens) || 0;
      tierSum += Number(p.passTier) || 0;
      if (p.rankId) rankCounts.set(p.rankId, (rankCounts.get(p.rankId) || 0) + 1);
    }
    for (const r of roster) {
      if (r.discordName) discordLinked++;
      const fj = r.firstJoin > 0 ? Math.floor(r.firstJoin / DAY_MS) : 0;
      const ls = r.online ? todayIdx : (r.lastSeen > 0 ? Math.floor(r.lastSeen / DAY_MS) : 0);
      if (ls === todayIdx) dau++;
      if (ls >= todayIdx - 6) wau++;
      if (ls >= todayIdx - 29) mau++;
      if (fj >= todayIdx - 6) newWeekly++;
      else if (fj >= todayIdx - 13) prevNewWeekly++;
      if (fj > 0 && dailyMap.has(fj)) dailyMap.get(fj).newPlayers++;
      if (ls > 0 && dailyMap.has(ls)) dailyMap.get(ls).dau++;
      if (fj > 0 && fj <= todayIdx - 1) { d1Coh++; if (ls >= fj + 1) d1Ret++; }
      if (fj > 0 && fj <= todayIdx - 7) { d7Coh++; if (ls >= fj + 7) d7Ret++; }
      const daysOff = ls > 0 ? Math.max(0, todayIdx - ls) : 999;
      if (fj >= todayIdx - 6) lifecycle.new7++;
      else if (daysOff < 7) lifecycle.casual++;
      else if (daysOff <= 14) lifecycle.atRisk++;
      else lifecycle.churned++;
    }
    const dims = { overworld: 0, nether: 0, end: 0 };
    for (const p of online) {
      if (p.dimension === "minecraft:nether") dims.nether++;
      else if (p.dimension === "minecraft:the_end") dims.end++;
      else dims.overworld++;
    }
    return {
      _isFallback: true,
      generatedAt: now,
      kpis: {
        dau,
        wau,
        wauDeltaPct: null,
        mau,
        regularPlayers: 0,
        regularDeltaPct: null,
        stickinessPct: wau > 0 ? Math.round((dau / wau) * 1000) / 10 : 0,
        newWeekly,
        newWeeklyDeltaPct: prevNewWeekly > 0 ? Math.round(((newWeekly - prevNewWeekly) / prevNewWeekly) * 1000) / 10 : null,
        retentionD1Pct: d1Coh > 0 ? Math.round((d1Ret / d1Coh) * 1000) / 10 : null,
        retentionD7Pct: d7Coh > 0 ? Math.round((d7Ret / d7Coh) * 1000) / 10 : null,
        retentionD7DeltaPct: null,
        retentionD30Pct: null,
        totalPlayHours: 0,
        avgPlayHoursPerActive: 0,
        avgSessionMinutes: 0,
        peakOnline7d: online.length,
        avgOnline7d: online.length,
        discordLinkedCount: discordLinked,
        discordLinkedPct: roster.length > 0 ? Math.round((discordLinked / roster.length) * 1000) / 10 : 0,
      },
      dailySeries: [...dailyMap.values()],
      hourlyProfile: Array.from({ length: 24 }, (_, hour) => ({ hour, avgOnline: 0, peakOnline: 0, avgTps: 0, samples: 0 })),
      lifecycle,
      funnel: [
        { id: "known", count: roster.length },
        { id: "active7d", count: wau },
        { id: "withJob", count: 0 },
        { id: "discord", count: discordLinked },
        { id: "paying", count: 0 },
      ],
      jobs: { totalWithJob: 0, totalWithoutJob: roster.length, adoptionPct: 0, breakdown: [] },
      economy: {
        totalCoins,
        avgCoins: online.length > 0 ? Math.round(totalCoins / online.length) : 0,
        medianCoins: 0,
        top10SharePct: 0,
        wealthTiers: [],
        totalTokens,
        tebexTokensTotal: 0,
        tebexOrdersTotal: 0,
        payingPlayersCount: 0,
        conversionRatePct: 0,
        arppuTokens: 0,
        estRevenueUsd: 0,
        tebexPackages: [],
        rankDistribution: [...rankCounts.entries()].map(([id, count]) => ({ id, count })),
        passTierBuckets: [],
        avgPassTier: online.length > 0 ? Math.round((tierSum / online.length) * 10) / 10 : 0,
        dailyQuestsDone: 0,
        weeklyQuestsDone: 0,
        totalCodeRedemptions: 0,
      },
      gameplay: { pvpKills: 0, pveKills: 0, playerDeaths: 0, kdRatio: 0, topWeapons: [], topSkills: [], dimensions: dims },
      playtimeBuckets: [],
      churnRiskPlayers: [],
      topPlayers: roster
        .map((r) => {
          const on = onlineMap.get(r.playerId);
          return {
            playerId: r.playerId,
            name: r.name,
            online: Boolean(on),
            playTimeSeconds: 0,
            activeDays30: 0,
            sessions: 0,
            jobId: "",
            jobSkills: 0,
            jobMaxSkills: 0,
            passTier: on ? on.passTier : 0,
            rankId: on ? on.rankId : "-",
            coins: on ? on.bankBalance : 0,
            tokens: on ? on.tokens : 0,
            tebexTokens: 0,
          };
        })
        .sort((a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || b.passTier - a.passTier || b.coins - a.coins)
        .slice(0, 15),
    };
  }

  function todayUtcStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function parseUtcDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ""));
    if (!m) return new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
    return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  }

  function fmtUtcDate(d) {
    return d.toISOString().slice(0, 10);
  }

  function addUtcDays(dayStr, delta) {
    const d = parseUtcDate(dayStr);
    d.setUTCDate(d.getUTCDate() + delta);
    return fmtUtcDate(d);
  }

  function addUtcMonths(ymStr, delta) {
    const m = /^(\d{4})-(\d{2})/.exec(String(ymStr || ""));
    const y = m ? Number(m[1]) : new Date().getUTCFullYear();
    const mo = m ? Number(m[2]) - 1 : new Date().getUTCMonth();
    const d = new Date(Date.UTC(y, mo + delta, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  }

  function getIsoWeekBounds(dayStr) {
    const d = parseUtcDate(dayStr);
    const dow = d.getUTCDay() || 7; // Mon=1..Sun=7
    const mon = new Date(d);
    mon.setUTCDate(d.getUTCDate() - (dow - 1));
    const days = [];
    for (let i = 0; i < 7; i++) {
      const cur = new Date(mon);
      cur.setUTCDate(mon.getUTCDate() + i);
      days.push(fmtUtcDate(cur));
    }
    const thu = new Date(mon);
    thu.setUTCDate(mon.getUTCDate() + 3);
    const isoYear = thu.getUTCFullYear();
    const jan4 = new Date(Date.UTC(isoYear, 0, 4));
    const jan4Dow = jan4.getUTCDay() || 7;
    const week1Mon = new Date(jan4);
    week1Mon.setUTCDate(jan4.getUTCDate() - (jan4Dow - 1));
    const isoWeek = Math.round((mon - week1Mon) / (7 * 86400000)) + 1;
    return { start: days[0], end: days[6], isoYear, isoWeek, days };
  }

  function getMonthBounds(dayStr) {
    const d = parseUtcDate(dayStr);
    const year = d.getUTCFullYear();
    const monthIndex = d.getUTCMonth();
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const ym = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(`${ym}-${String(i).padStart(2, "0")}`);
    }
    return { ym, year, monthIndex, start: days[0], end: days[days.length - 1], days };
  }

  function getYearBounds(dayStr) {
    const d = parseUtcDate(dayStr);
    const year = d.getUTCFullYear();
    const months = [];
    for (let m = 1; m <= 12; m++) {
      months.push(`${year}-${String(m).padStart(2, "0")}`);
    }
    const days = [];
    const cur = new Date(Date.UTC(year, 0, 1));
    while (cur.getUTCFullYear() === year) {
      days.push(fmtUtcDate(cur));
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return { year, start: `${year}-01-01`, end: `${year}-12-31`, months, days };
  }

  function shiftAnchor(mode, anchor, dir) {
    const today = todayUtcStr();
    let next = anchor;
    if (mode === "day") {
      next = addUtcDays(anchor, dir);
      if (next > today) next = today;
    } else if (mode === "week") {
      next = addUtcDays(anchor, dir * 7);
      const currWeek = getIsoWeekBounds(today);
      if (next > currWeek.end) next = today;
    } else if (mode === "month") {
      const d = parseUtcDate(anchor);
      const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + dir, 1));
      const maxYm = today.slice(0, 7);
      const tgtYm = `${target.getUTCFullYear()}-${String(target.getUTCMonth() + 1).padStart(2, "0")}`;
      next = tgtYm > maxYm ? today : `${tgtYm}-01`;
    } else if (mode === "year") {
      const y = parseUtcDate(anchor).getUTCFullYear() + dir;
      const curY = Number(today.slice(0, 4));
      next = y >= curY ? today : `${y}-01-01`;
    }
    return next;
  }

  function canGoNextPeriod(mode, anchor) {
    const today = todayUtcStr();
    if (mode === "day") return anchor < today;
    if (mode === "week") return getIsoWeekBounds(anchor).end < getIsoWeekBounds(today).end;
    if (mode === "month") return anchor.slice(0, 7) < today.slice(0, 7);
    if (mode === "year") return anchor.slice(0, 4) < today.slice(0, 4);
    return false;
  }

  function formatPeriodLabel(mode, anchor) {
    const locale = getLocale();
    if (mode === "global") return t("an.period.global_label");
    if (mode === "day") {
      const d = parseUtcDate(anchor);
      return d.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    }
    if (mode === "week") {
      const wk = getIsoWeekBounds(anchor);
      const s = parseUtcDate(wk.start).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" });
      const e = parseUtcDate(wk.end).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
      return `${state.lang === "en" ? "Wk" : "Sem."} ${wk.isoWeek} - ${s} - ${e}`;
    }
    if (mode === "month") {
      const d = parseUtcDate(`${anchor.slice(0, 7)}-01`);
      const str = d.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
      return str.charAt(0).toUpperCase() + str.slice(1);
    }
    if (mode === "year") {
      return `${state.lang === "en" ? "Year" : "Annee"} ${anchor.slice(0, 4)}`;
    }
    return anchor;
  }

  function synthesizeHistoryFromSnapshot(an) {
    if (!an) return [];
    const today = todayUtcStr();
    const map = new Map();
    for (const pt of an.dailySeries || []) {
      if (!pt?.day) continue;
      map.set(pt.day, {
        day: pt.day,
        hasFull: false,
        backfilled: true,
        dau: Number(pt.dau) || 0,
        newPlayers: Number(pt.newPlayers) || 0,
        peakOnline: 0,
        avgOnline: 0,
        avgTps: 0,
      });
    }
    const prevToday = map.get(today) || {};
    const k = an.kpis || {};
    const eco = an.economy || {};
    const gp = an.gameplay || {};
    map.set(today, {
      ...prevToday,
      day: today,
      hasFull: true,
      backfilled: false,
      dau: Number(prevToday.dau || k.dau || 0),
      newPlayers: Number(prevToday.newPlayers || 0),
      wau: Number(k.wau || 0),
      mau: Number(k.mau || 0),
      regularPlayers: Number(k.regularPlayers || 0),
      stickinessPct: Number(k.stickinessPct || 0),
      peakOnline: Math.max(Number(k.peakOnline7d || 0), Number(state.snapshot?.meta?.onlineCount || 0)),
      avgOnline: Number(k.avgOnline7d || state.snapshot?.meta?.onlineCount || 0),
      avgTps: Number(state.snapshot?.meta?.tps || 0),
      retentionD1Pct: k.retentionD1Pct ?? null,
      retentionD7Pct: k.retentionD7Pct ?? null,
      retentionD30Pct: k.retentionD30Pct ?? null,
      knownCount: Number(state.snapshot?.meta?.knownCount || 0),
      discordLinkedCount: Number(k.discordLinkedCount || 0),
      discordLinkedPct: Number(k.discordLinkedPct || 0),
      totalPlayHours: Number(k.totalPlayHours || 0),
      totalCoins: Number(eco.totalCoins || 0),
      totalTokens: Number(eco.totalTokens || 0),
      tebexOrdersTotal: Number(eco.tebexOrdersTotal || 0),
      estRevenueUsd: Number(eco.estRevenueUsd || 0),
      conversionRatePct: Number(eco.conversionRatePct || 0),
      payingPlayersCount: Number(eco.payingPlayersCount || 0),
      pvpKills: Number(gp.pvpKills || 0),
      pveKills: Number(gp.pveKills || 0),
      playerDeaths: Number(gp.playerDeaths || 0),
      playHoursDelta: null,
      coinsDelta: null,
      tebexOrdersDelta: null,
      revenueDelta: null,
      pvpDelta: null,
      pveDelta: null,
      deathsDelta: null,
    });
    return [...map.values()].sort((a, b) => a.day.localeCompare(b.day));
  }

  function applyHistoryDays(rawDays) {
    const days = Array.isArray(rawDays) ? rawDays.slice() : [];
    const byDay = new Map();
    for (const d of days) {
      if (d?.day) byDay.set(d.day, d);
    }
    const liveAn = getAnalyticsData();
    if (liveAn && liveAn.kpis) {
      const today = todayUtcStr();
      const synth = synthesizeHistoryFromSnapshot(liveAn);
      const liveToday = synth.find((x) => x.day === today);
      for (const s of synth) {
        if (!byDay.has(s.day)) byDay.set(s.day, s);
      }
      if (liveToday) {
        const existingToday = byDay.get(today);
        if (existingToday && existingToday.hasFull) {
          byDay.set(today, {
            ...existingToday,
            dau: Math.max(existingToday.dau || 0, liveToday.dau || 0),
            newPlayers: Math.max(existingToday.newPlayers || 0, liveToday.newPlayers || 0),
            peakOnline: Math.max(existingToday.peakOnline || 0, Number(state.snapshot?.meta?.onlineCount || 0)),
          });
        } else {
          byDay.set(today, liveToday);
        }
      }
    }
    state.anHistoryDays = [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
    state.anHistoryByDay = byDay;
  }

  async function fetchAnalyticsHistory(force = false) {
    if (!state.token || state.anHistoryLoading) return;
    const now = Date.now();
    if (!force && state.anHistoryLoadedAt && now - state.anHistoryLoadedAt < 60000) return;
    state.anHistoryLoading = true;
    try {
      const res = await apiFetch("/api/panel/analytics/history");
      if (res && Array.isArray(res.days)) {
        applyHistoryDays(res.days);
      } else {
        applyHistoryDays([]);
      }
      state.anHistoryLoadedAt = Date.now();
    } catch {
      applyHistoryDays([]);
      state.anHistoryLoadedAt = Date.now();
    } finally {
      state.anHistoryLoading = false;
      renderAnalytics();
    }
  }

  async function fetchDayDetail(dayStr) {
    if (!dayStr || !state.token) return null;
    const today = todayUtcStr();
    if (dayStr === today) {
      const liveAn = getAnalyticsData();
      const rec = state.anHistoryByDay.get(today);
      if (liveAn) {
        state.anDayDetailCache.set(today, {
          ...(rec || { day: today, dau: liveAn.kpis?.dau || 0, newPlayers: 0, hasFull: true }),
          kpis: liveAn.kpis || {},
          jobs: liveAn.jobs || {},
          economy: liveAn.economy || {},
          gameplay: liveAn.gameplay || {},
          hourlyProfile: liveAn.hourlyProfile || [],
        });
      }
    }
    const existing = state.anHistoryByDay.get(dayStr);
    if (!existing) return null;
    if (!existing.hasFull && dayStr !== today) {
      state.anDayDetailCache.set(dayStr, existing);
      return existing;
    }
    const cached = state.anDayDetailCache.get(dayStr);
    if (cached && dayStr !== today) return cached;
    try {
      const res = await apiFetch(`/api/panel/analytics/history?day=${encodeURIComponent(dayStr)}`);
      if (res?.dayDetail) {
        state.anDayDetailCache.set(dayStr, res.dayDetail);
        if (state.anSelectedDay === dayStr || (state.anPeriodMode === "day" && state.anAnchorDate === dayStr)) {
          renderAnalytics();
        }
        return res.dayDetail;
      }
    } catch {}
    return state.anDayDetailCache.get(dayStr) || existing;
  }

  function pctDelta(curr, prev) {
    if (curr === null || curr === undefined || prev === null || prev === undefined) return null;
    if (prev === 0) return curr === 0 ? 0 : null;
    return Math.round(((curr - prev) / prev) * 1000) / 10;
  }

  function aggregateDayList(dayKeys) {
    let daysWithData = 0;
    let dauSum = 0;
    let maxDau = 0;
    let maxDauDay = "";
    let totalNewPlayers = 0;
    let peakOnline = 0;
    let avgOnlineSum = 0;
    let avgOnlineCount = 0;
    let tpsSum = 0;
    let tpsCount = 0;
    let playHoursGain = 0;
    let hasPlayDelta = false;
    let tebexOrdersGain = 0;
    let revenueGain = 0;
    let hasTebexDelta = false;
    let pvpGain = 0;
    let pveGain = 0;
    let deathsGain = 0;
    let hasCombatDelta = false;
    let lastFull = null;

    for (const dayKey of dayKeys) {
      const rec = state.anHistoryByDay.get(dayKey);
      if (!rec) continue;
      daysWithData++;
      const dau = Number(rec.dau || 0);
      dauSum += dau;
      if (dau >= maxDau) {
        maxDau = dau;
        maxDauDay = dayKey;
      }
      totalNewPlayers += Number(rec.newPlayers || 0);
      peakOnline = Math.max(peakOnline, Number(rec.peakOnline || 0));
      if (rec.hasFull) {
        lastFull = rec;
        if (Number(rec.avgOnline) > 0) {
          avgOnlineSum += Number(rec.avgOnline);
          avgOnlineCount++;
        }
        if (Number(rec.avgTps) > 0) {
          tpsSum += Number(rec.avgTps);
          tpsCount++;
        }
        if (rec.playHoursDelta !== null && rec.playHoursDelta !== undefined) {
          playHoursGain += Number(rec.playHoursDelta);
          hasPlayDelta = true;
        }
        if (rec.tebexOrdersDelta !== null && rec.tebexOrdersDelta !== undefined) {
          tebexOrdersGain += Number(rec.tebexOrdersDelta);
          revenueGain += Number(rec.revenueDelta || 0);
          hasTebexDelta = true;
        }
        if (rec.pvpDelta !== null && rec.pvpDelta !== undefined) {
          pvpGain += Number(rec.pvpDelta);
          pveGain += Number(rec.pveDelta || 0);
          deathsGain += Number(rec.deathsDelta || 0);
          hasCombatDelta = true;
        }
      }
    }

    return {
      totalDays: dayKeys.length,
      daysWithData,
      avgDau: daysWithData > 0 ? Math.round((dauSum / daysWithData) * 10) / 10 : 0,
      maxDau,
      maxDauDay,
      totalNewPlayers,
      peakOnline,
      avgOnline: avgOnlineCount > 0 ? Math.round((avgOnlineSum / avgOnlineCount) * 10) / 10 : 0,
      avgTps: tpsCount > 0 ? Math.round((tpsSum / tpsCount) * 10) / 10 : 0,
      playHoursGain: Math.round(playHoursGain * 10) / 10,
      hasPlayDelta,
      tebexOrdersGain,
      revenueGain: Math.round(revenueGain * 100) / 100,
      hasTebexDelta,
      pvpGain,
      pveGain,
      deathsGain,
      hasCombatDelta,
      lastFull,
    };
  }

  function getPeriodDayKeys(mode, anchor) {
    if (mode === "day") return [anchor];
    if (mode === "week") return getIsoWeekBounds(anchor).days;
    if (mode === "month") return getMonthBounds(anchor).days;
    if (mode === "year") return getYearBounds(anchor).days;
    return state.anHistoryDays.map((d) => d.day);
  }

  function renderPeriodDeltaEl(el, pct, mode) {
    if (!el) return;
    if (pct === null || pct === undefined || Number.isNaN(Number(pct))) {
      el.className = "kpi-delta flat";
      el.textContent = t("an.period.no_prev_data");
      return;
    }
    const key =
      mode === "day"
        ? "an.period.vs_prev_day"
        : mode === "month"
          ? "an.period.vs_prev_month"
          : mode === "year"
            ? "an.period.vs_prev_year"
            : "an.period.vs_prev_week";
    const num = Number(pct);
    if (num > 0) {
      el.className = "kpi-delta up";
      el.textContent = t(key, { arrow: "\u25B2", val: `+${num}` });
    } else if (num < 0) {
      el.className = "kpi-delta down";
      el.textContent = t(key, { arrow: "\u25BC", val: String(num) });
    } else {
      el.className = "kpi-delta flat";
      el.textContent = t(key, { arrow: "=", val: "0" });
    }
  }

  function buildDailyChartColumns(mode, anchor, an) {
    if (mode === "global") {
      return {
        gridClass: "",
        title: t("an.chart.daily_title"),
        legend: t("an.chart.daily_legend"),
        items: (an.dailySeries || []).map((d) => ({
          key: d.day,
          attr: `data-day="${esc(d.day)}"`,
          label: d.day.slice(5),
          val: d.dau || 0,
          barA: d.dau || 0,
          barB: d.newPlayers || 0,
          tip: t("an.chart.daily_tip", { day: d.day, dau: d.dau || 0, nw: d.newPlayers || 0 }),
          selected: false,
          odd: false,
        })),
      };
    }

    if (mode === "year") {
      const yb = getYearBounds(anchor);
      const locale = getLocale();
      const items = yb.months.map((ym) => {
        const mDays = getMonthBounds(`${ym}-01`).days;
        const agg = aggregateDayList(mDays);
        const mDate = parseUtcDate(`${ym}-01`);
        const lbl = mDate.toLocaleDateString(locale, { month: "short", timeZone: "UTC" }).replace(".", "");
        return {
          key: ym,
          attr: `data-month="${esc(ym)}"`,
          label: lbl,
          val: agg.daysWithData > 0 ? Math.round(agg.avgDau) : 0,
          barA: agg.avgDau,
          barB: agg.totalNewPlayers,
          tip: `${ym} : avg DAU ${agg.avgDau}, +${agg.totalNewPlayers} (${t("an.period.click_month_hint")})`,
          selected: ym === state.anSelectedDay.slice(0, 7),
          odd: false,
        };
      });
      return {
        gridClass: "chart-cols-12",
        title: t("an.chart.year_title"),
        legend: t("an.period.click_month_hint"),
        items,
      };
    }

    let dayKeys = [];
    let gridClass = "chart-cols-7";
    let title = t("an.chart.week_title");
    if (mode === "week") {
      dayKeys = getIsoWeekBounds(anchor).days;
    } else if (mode === "month") {
      dayKeys = getMonthBounds(anchor).days;
      gridClass = "chart-cols-31";
      title = t("an.chart.month_title");
    } else {
      for (let i = -3; i <= 3; i++) dayKeys.push(addUtcDays(anchor, i));
      title = t("an.chart.day_context_title", { day: anchor });
    }

    const items = dayKeys.map((day, idx) => {
      const rec = state.anHistoryByDay.get(day);
      const dau = rec ? Number(rec.dau || 0) : 0;
      const nw = rec ? Number(rec.newPlayers || 0) : 0;
      return {
        key: day,
        attr: `data-day="${esc(day)}"`,
        label: mode === "month" ? String(Number(day.slice(8, 10))) : day.slice(5),
        val: dau,
        barA: dau,
        barB: nw,
        tip: t("an.chart.daily_tip", { day, dau, nw }),
        selected: day === (mode === "day" ? anchor : state.anSelectedDay),
        odd: mode === "month" && idx % 2 === 1,
      };
    });

    return {
      gridClass,
      title,
      legend: t("an.period.click_day_hint"),
      items,
    };
  }

  function renderCalendarView() {
    const grid = $("anCalendarGrid");
    if (!grid) return;

    const ym = /^\d{4}-\d{2}$/.test(state.anCalMonth) ? state.anCalMonth : todayUtcStr().slice(0, 7);
    state.anCalMonth = ym;
    const monthStart = parseUtcDate(`${ym}-01`);
    const locale = getLocale();
    if ($("anCalMonthTitle")) {
      const mTitle = monthStart.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
      $("anCalMonthTitle").textContent = mTitle.charAt(0).toUpperCase() + mTitle.slice(1);
    }
    if ($("anCalDatePick")) {
      $("anCalDatePick").value = state.anSelectedDay;
      $("anCalDatePick").max = todayUtcStr();
    }
    if ($("anCalNextMonth")) {
      $("anCalNextMonth").disabled = ym >= todayUtcStr().slice(0, 7);
    }

    const wdEl = $("anCalWeekdays");
    if (wdEl) {
      const wds = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(Date.UTC(2026, 10, 30 + i)); // Mon 2026-11-30 .. Sun 2026-12-06
        wds.push(`<div class="an-cal-wd">${esc(d.toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }).replace(".", ""))}</div>`);
      }
      wdEl.innerHTML = wds.join("");
    }

    const firstDow = monthStart.getUTCDay() || 7;
    const gridStart = new Date(monthStart);
    gridStart.setUTCDate(1 - (firstDow - 1));
    const daysInMonth = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 0)).getUTCDate();
    const totalCells = firstDow - 1 + daysInMonth > 35 ? 42 : 35;

    const monthRecs = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const key = `${ym}-${String(i).padStart(2, "0")}`;
      const r = state.anHistoryByDay.get(key);
      if (r && r.dau > 0) monthRecs.push(r.dau);
    }
    const maxCalDau = Math.max(1, ...monthRecs, ...state.anHistoryDays.map((d) => d.dau || 0));
    const today = todayUtcStr();
    const activeWeekSet = state.anPeriodMode === "week" ? new Set(getIsoWeekBounds(state.anAnchorDate).days) : new Set();

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(gridStart);
      d.setUTCDate(gridStart.getUTCDate() + i);
      const dayKey = fmtUtcDate(d);
      const outside = dayKey.slice(0, 7) !== ym;
      const rec = state.anHistoryByDay.get(dayKey);
      const dau = rec ? Number(rec.dau || 0) : 0;
      const nw = rec ? Number(rec.newPlayers || 0) : 0;
      let heat = 0;
      if (dau > 0) {
        const ratio = dau / maxCalDau;
        heat = ratio >= 0.75 ? 4 : ratio >= 0.45 ? 3 : ratio >= 0.2 ? 2 : 1;
      }
      const dotHtml = rec
        ? `<span class="${rec.hasFull ? "cal-dot-full" : "cal-dot-basic"}"></span>`
        : "";
      const classes = [
        "an-cal-cell",
        `heat-${heat}`,
        outside ? "is-outside" : "",
        dayKey === today ? "is-today" : "",
        dayKey === state.anSelectedDay ? "is-selected" : "",
        activeWeekSet.has(dayKey) ? "in-selected-week" : "",
      ]
        .filter(Boolean)
        .join(" ");

      cells.push(`<div class="${classes}" data-day="${esc(dayKey)}" title="${esc(dayKey)} : ${dau} DAU, +${nw}">
        <div class="cal-cell-top">
          <span>${d.getUTCDate()}</span>
          ${dotHtml}
        </div>
        <div class="cal-cell-bot">
          <span class="cal-cell-dau">${rec ? fmtNum(dau) : "--"}</span>
          ${nw > 0 ? `<span class="cal-cell-new">+${nw}</span>` : ""}
        </div>
      </div>`);
    }
    grid.innerHTML = cells.join("");

    renderDayDetail(state.anSelectedDay);
  }

  function renderDayDetail(dayStr) {
    const titleEl = $("anDayDetailTitle");
    const badgeEl = $("anDayDetailBadge");
    const sumEl = $("anDayDetailSummary");
    const extraEl = $("anDayDetailExtra");
    if (!titleEl || !sumEl || !extraEl) return;

    const d = parseUtcDate(dayStr);
    titleEl.textContent = d.toLocaleDateString(getLocale(), {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

    const baseRec = state.anHistoryByDay.get(dayStr);
    const detail = state.anDayDetailCache.get(dayStr) || baseRec || null;

    if (!detail) {
      if (badgeEl) {
        badgeEl.className = "tag-badge";
        badgeEl.textContent = t("an.day.badge_empty");
      }
      sumEl.innerHTML = "";
      extraEl.innerHTML = `<div class="feed-item">${esc(t("an.day.empty_msg"))}</div>`;
      return;
    }

    if (badgeEl) {
      badgeEl.className = `tag-badge ${detail.hasFull ? "tag-ok" : "tag-warn"}`;
      badgeEl.textContent = detail.hasFull ? t("an.day.badge_full") : t("an.day.badge_basic");
    }

    const ptVal =
      detail.playHoursDelta !== null && detail.playHoursDelta !== undefined
        ? `+${detail.playHoursDelta}h`
        : detail.hasFull
          ? `${fmtNum(detail.totalPlayHours)}h`
          : "--";
    const tebexVal =
      detail.tebexOrdersDelta !== null && detail.tebexOrdersDelta !== undefined
        ? `+${detail.tebexOrdersDelta} ($${Number(detail.revenueDelta || 0).toFixed(2)})`
        : detail.hasFull
          ? `${fmtNum(detail.tebexOrdersTotal)} ($${Number(detail.estRevenueUsd || 0).toFixed(2)})`
          : "--";
    const combatVal =
      detail.pvpDelta !== null && detail.pvpDelta !== undefined
        ? `+${detail.pvpDelta} / +${detail.pveDelta || 0} / +${detail.deathsDelta || 0}`
        : detail.hasFull
          ? `${fmtNum(detail.pvpKills)} / ${fmtNum(detail.pveKills)} / ${fmtNum(detail.playerDeaths)}`
          : "--";
    const ecoVal = detail.hasFull
      ? `${fmtNum(detail.totalCoins)} C | ${fmtNum(detail.totalTokens)} J | ${fmtNum(detail.discordLinkedCount)} Disc.`
      : "--";

    const cells = [
      [t("an.day.m_dau"), fmtNum(detail.dau), detail.dau > 0 ? "pos" : "neutral"],
      [t("an.day.m_new"), `+${fmtNum(detail.newPlayers)}`, detail.newPlayers > 0 ? "pos" : "neutral"],
      [t("an.day.m_peak"), detail.hasFull ? `${detail.peakOnline || 0} / ${detail.avgOnline || 0}` : "--", "neutral"],
      [t("an.day.m_avg_tps"), detail.hasFull && detail.avgTps ? Number(detail.avgTps).toFixed(1) : "--", detail.avgTps >= 18 ? "pos" : detail.avgTps > 0 ? "warn" : "neutral"],
      [t("an.day.m_playtime"), ptVal, "pos"],
      [t("an.day.m_tebex"), tebexVal, (detail.revenueDelta || 0) > 0 ? "pos" : "neutral"],
      [t("an.day.m_combat"), combatVal, "neutral"],
      [t("an.day.m_eco"), ecoVal, "neutral"],
    ];

    sumEl.innerHTML = cells
      .map(([lbl, val, tone]) => `<div class="eco-cell"><div class="eco-cell-lbl">${esc(lbl)}</div><div class="eco-cell-val val-${tone}">${esc(val)}</div></div>`)
      .join("");

    let extraHtml = "";
    const hourly = Array.isArray(detail.hourlyProfile) ? detail.hourlyProfile : [];
    if (hourly.length) {
      const maxHr = Math.max(1, ...hourly.map((h) => Math.max(h.peakOnline || 0, h.avgOnline || 0)));
      const bars = hourly
        .map((h) => {
          const v = h.avgOnline > 0 ? h.avgOnline : h.peakOnline;
          const pct = Math.max(2, Math.round((v / maxHr) * 100));
          const tip = t("an.chart.hourly_tip", {
            hour: String(h.hour).padStart(2, "0"),
            avg: h.avgOnline,
            peak: h.peakOnline,
            tps: h.avgTps || "--",
          });
          return `<div class="chart-col" title="${esc(tip)}">
            <div class="chart-col-val">${h.peakOnline || 0}</div>
            <div class="chart-bar-wrap"><div class="chart-bar" style="height:${pct}%"></div></div>
            <div class="chart-col-lbl">${h.hour}</div>
          </div>`;
        })
        .join("");
      extraHtml += `<div class="an-subhead">${esc(t("an.day.hourly_title"))}</div><div class="chart-cols chart-cols-24" style="margin-bottom:14px;">${bars}</div>`;
    } else {
      extraHtml += `<div class="feed-item" style="margin-bottom:10px;">${esc(t("an.day.no_hourly"))}</div>`;
    }

    const jobsList = detail.jobs?.breakdown || [];
    if (jobsList.length) {
      const denom = Math.max(1, detail.jobs?.totalWithJob || Math.max(...jobsList.map((j) => j.players || 0), 1));
      const rows = jobsList
        .slice(0, 6)
        .map((j) => {
          const pct = Math.min(100, Math.round(((j.players || 0) / denom) * 1000) / 10);
          return `<div class="hbar-row">
            <div class="hbar-meta"><strong>${esc(jobLabel(j.id))}</strong><span>${fmtNum(j.players)} (${pct}%)</span></div>
            <div class="hbar-track"><div class="hbar-fill" style="width:${pct}%"></div></div>
          </div>`;
        })
        .join("");
      extraHtml += `<div class="an-subhead">${esc(t("an.day.jobs_title"))}</div><div class="hbar-list">${rows}</div>`;
    } else {
      extraHtml += `<div class="feed-item">${esc(t("an.day.no_jobs"))}</div>`;
    }

    extraEl.innerHTML = extraHtml;
  }

  function exportSelectedDayJson(dayStr) {
    const detail = state.anDayDetailCache.get(dayStr) || state.anHistoryByDay.get(dayStr);
    if (!detail) {
      showToast(t("an.day.empty_msg"), false);
      return;
    }
    const blob = new Blob([JSON.stringify(detail, null, 2)], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `frontier-day-${dayStr}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function getAnalyticsData() {
    return state.snapshot?.analytics || state.snapshot?.meta?.analytics || buildFallbackAnalytics(state.snapshot);
  }

  function renderHbarList(containerId, items, totalBase, gold = false) {
    const el = $(containerId);
    if (!el) return;
    if (!items || !items.length) {
      el.innerHTML = `<div class="feed-item">${esc(t("an.waiting"))}</div>`;
      return;
    }
    const denom = Math.max(1, totalBase || Math.max(...items.map((x) => x.count || 0), 1));
    el.innerHTML = items
      .map((it) => {
        const pct = Math.min(100, Math.round(((it.count || 0) / denom) * 1000) / 10);
        return `<div class="hbar-row">
          <div class="hbar-meta"><strong>${esc(it.label)}</strong><span>${fmtNum(it.count)} (${pct}%)</span></div>
          <div class="hbar-track"><div class="hbar-fill ${gold ? "hbar-fill-gold" : ""}" style="width:${pct}%"></div></div>
        </div>`;
      })
      .join("");
  }

  function renderAnalytics() {
    const an = getAnalyticsData();
    if ($("anPreviewBanner")) {
      $("anPreviewBanner").classList.toggle("hidden", !(an && an._isFallback));
    }
    if (!state.anHistoryDays.length && an) {
      applyHistoryDays([]);
    }

    const mode = state.anPeriodMode || "week";
    const anchor = state.anAnchorDate || todayUtcStr();

    document.querySelectorAll(".period-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mode") === mode);
    });
    if ($("anPeriodLabel")) $("anPeriodLabel").textContent = formatPeriodLabel(mode, anchor);
    if ($("anPeriodNav")) $("anPeriodNav").classList.toggle("hidden", mode === "global");
    if ($("anPeriodNext")) $("anPeriodNext").disabled = !canGoNextPeriod(mode, anchor);
    if ($("anHistoryBadge")) {
      $("anHistoryBadge").textContent = t("an.period.days_archived", { n: fmtNum(state.anHistoryDays.length) });
    }

    if (!an || !an.kpis) {
      if ($("anGeneratedAt")) $("anGeneratedAt").textContent = t("an.waiting");
      if ($("anTopPlayersBody")) {
        $("anTopPlayersBody").innerHTML = `<tr><td colspan="9">${esc(t("an.waiting"))}</td></tr>`;
      }
      renderCalendarView();
      return;
    }
    const k = an.kpis;
    const eco = an.economy || {};
    $("anGeneratedAt").textContent = t("an.updated", { date: fmtDate(an.generatedAt), peak: k.peakOnline7d ?? 0 });

    if (mode === "global") {
      if ($("anKpiTitle1")) $("anKpiTitle1").textContent = t("an.kpi.wau");
      if ($("anKpiTip1")) $("anKpiTip1").title = t("an.kpi.wau_tip");
      if ($("anKpiTitle2")) $("anKpiTitle2").textContent = t("an.kpi.regulars");
      if ($("anKpiTip2")) $("anKpiTip2").title = t("an.kpi.regulars_tip");
      if ($("anKpiTitle3")) $("anKpiTitle3").textContent = t("an.kpi.new7");
      if ($("anKpiTip3")) $("anKpiTip3").title = t("an.kpi.new7_tip");
      if ($("anKpiTitle4")) $("anKpiTitle4").textContent = t("an.kpi.retention");
      if ($("anKpiTip4")) $("anKpiTip4").title = t("an.kpi.retention_tip");
      if ($("anKpiTitle5")) $("anKpiTitle5").textContent = t("an.kpi.playtime");
      if ($("anKpiTip5")) $("anKpiTip5").title = t("an.kpi.playtime_tip");
      if ($("anKpiTitle6")) $("anKpiTitle6").textContent = t("an.kpi.monetization");
      if ($("anKpiTip6")) $("anKpiTip6").title = t("an.kpi.monetization_tip");
      if ($("anKpiPlaytimeDelta")) $("anKpiPlaytimeDelta").classList.add("hidden");
      if ($("anKpiMonDelta")) $("anKpiMonDelta").classList.add("hidden");

      $("anKpiWau").textContent = fmtNum(k.wau);
      setValColor($("anKpiWau"), k.wau > 0 ? "pos" : "neutral");
      renderDeltaEl($("anKpiWauDelta"), k.wauDeltaPct);
      $("anKpiWauSub").textContent = t("an.kpi.wau_sub", { dau: fmtNum(k.dau), mau: fmtNum(k.mau) });

      $("anKpiRegulars").textContent = fmtNum(k.regularPlayers);
      setValColor($("anKpiRegulars"), k.regularPlayers > 0 ? "pos" : "neutral");
      renderDeltaEl($("anKpiRegularsDelta"), k.regularDeltaPct);
      $("anKpiRegularsSub").textContent = t("an.kpi.regulars_sub", { stick: k.stickinessPct ?? 0, avg: k.avgOnline7d ?? 0 });

      $("anKpiNew7").textContent = fmtNum(k.newWeekly);
      setValColor($("anKpiNew7"), k.newWeekly > 0 ? "pos" : "neutral");
      renderDeltaEl($("anKpiNew7Delta"), k.newWeeklyDeltaPct);
      $("anKpiNew7Sub").textContent = t("an.kpi.new7_sub", {
        known: fmtNum(state.snapshot?.meta?.knownCount ?? 0),
        disc: fmtNum(k.discordLinkedCount),
        discPct: k.discordLinkedPct ?? 0,
      });

      const hasRet7 = k.retentionD7Pct !== null && k.retentionD7Pct !== undefined;
      $("anKpiRet7").textContent = hasRet7 ? `${k.retentionD7Pct}%` : "--";
      setValColor($("anKpiRet7"), !hasRet7 ? "neutral" : k.retentionD7Pct >= 40 ? "pos" : k.retentionD7Pct >= 20 ? "warn" : "neg");
      renderDeltaEl($("anKpiRet7Delta"), k.retentionD7DeltaPct);
      $("anKpiRet7Sub").textContent = t("an.kpi.retention_sub", {
        d1: k.retentionD1Pct !== null && k.retentionD1Pct !== undefined ? `${k.retentionD1Pct}%` : "--",
        d30: k.retentionD30Pct !== null && k.retentionD30Pct !== undefined ? `${k.retentionD30Pct}%` : "--",
      });

      $("anKpiPlaytime").textContent = `${fmtNum(k.totalPlayHours)}h`;
      setValColor($("anKpiPlaytime"), (k.totalPlayHours || 0) > 0 ? "pos" : "neutral");
      $("anKpiPlaytimeSub1").textContent = t("an.kpi.playtime_sub1", { avg: k.avgPlayHoursPerActive ?? 0 });
      $("anKpiPlaytimeSub2").textContent = t("an.kpi.playtime_sub2", { sess: k.avgSessionMinutes ?? 0 });

      const conv = Number(eco.conversionRatePct) || 0;
      $("anKpiConversion").textContent = `${conv}%`;
      setValColor($("anKpiConversion"), conv >= 5 ? "pos" : conv > 0 ? "warn" : "neutral");
      $("anKpiMonSub1").textContent = t("an.kpi.mon_sub1", {
        buyers: fmtNum(eco.payingPlayersCount),
        orders: fmtNum(eco.tebexOrdersTotal),
      });
      $("anKpiMonSub2").textContent = t("an.kpi.mon_sub2", {
        tok: fmtNum(eco.tebexTokensTotal),
        arppu: fmtNum(eco.arppuTokens),
      });
    } else {
      const currKeys = getPeriodDayKeys(mode, anchor);
      const prevAnchor = shiftAnchor(mode, anchor, -1);
      const prevKeys = prevAnchor !== anchor ? getPeriodDayKeys(mode, prevAnchor) : [];
      const curr = aggregateDayList(currKeys);
      const prev = prevKeys.length ? aggregateDayList(prevKeys) : { daysWithData: 0 };
      const refFull = curr.lastFull || {};
      const prevFull = prev.lastFull || {};

      if ($("anKpiTitle1")) $("anKpiTitle1").textContent = mode === "day" ? t("an.pkpi.active_day") : t("an.pkpi.active_period");
      if ($("anKpiTip1")) $("anKpiTip1").title = t("an.pkpi.active_tip");
      if ($("anKpiTitle2")) $("anKpiTitle2").textContent = t("an.pkpi.peak_period");
      if ($("anKpiTip2")) $("anKpiTip2").title = t("an.pkpi.peak_tip");
      if ($("anKpiTitle3")) $("anKpiTitle3").textContent = t("an.pkpi.new_period");
      if ($("anKpiTip3")) $("anKpiTip3").title = t("an.pkpi.new_tip");
      if ($("anKpiTitle4")) $("anKpiTitle4").textContent = t("an.pkpi.ret_period");
      if ($("anKpiTip4")) $("anKpiTip4").title = t("an.pkpi.ret_tip");
      if ($("anKpiTitle5")) $("anKpiTitle5").textContent = t("an.pkpi.playtime_period");
      if ($("anKpiTip5")) $("anKpiTip5").title = t("an.pkpi.playtime_tip");
      if ($("anKpiTitle6")) $("anKpiTitle6").textContent = t("an.pkpi.activity_period");
      if ($("anKpiTip6")) $("anKpiTip6").title = t("an.pkpi.activity_tip");
      if ($("anKpiPlaytimeDelta")) $("anKpiPlaytimeDelta").classList.remove("hidden");
      if ($("anKpiMonDelta")) $("anKpiMonDelta").classList.remove("hidden");

      const dauVal = mode === "day" ? curr.maxDau : curr.avgDau;
      const prevDauVal = prev.daysWithData > 0 ? (mode === "day" ? prev.maxDau : prev.avgDau) : null;
      $("anKpiWau").textContent = curr.daysWithData > 0 ? fmtNum(dauVal) : "--";
      setValColor($("anKpiWau"), dauVal > 0 ? "pos" : "neutral");
      renderPeriodDeltaEl($("anKpiWauDelta"), prevDauVal !== null ? pctDelta(dauVal, prevDauVal) : null, mode);
      $("anKpiWauSub").textContent =
        mode === "day"
          ? t("an.pkpi.active_sub_day", {
              known: fmtNum(refFull.knownCount || 0),
              disc: fmtNum(refFull.discordLinkedCount || 0),
              discPct: refFull.discordLinkedPct ?? 0,
            })
          : t("an.pkpi.active_sub", {
              maxDau: fmtNum(curr.maxDau),
              maxDay: curr.maxDauDay ? curr.maxDauDay.slice(5) : "--",
              days: curr.daysWithData,
              total: curr.totalDays,
            });

      $("anKpiRegulars").textContent = curr.peakOnline > 0 ? fmtNum(curr.peakOnline) : "--";
      setValColor($("anKpiRegulars"), curr.peakOnline > 0 ? "pos" : "neutral");
      renderPeriodDeltaEl(
        $("anKpiRegularsDelta"),
        prev.daysWithData > 0 && prev.peakOnline > 0 ? pctDelta(curr.peakOnline, prev.peakOnline) : null,
        mode,
      );
      $("anKpiRegularsSub").textContent = t("an.pkpi.peak_sub", {
        avg: curr.avgOnline || "--",
        tps: curr.avgTps ? Number(curr.avgTps).toFixed(1) : "--",
      });

      $("anKpiNew7").textContent = curr.daysWithData > 0 ? fmtNum(curr.totalNewPlayers) : "--";
      setValColor($("anKpiNew7"), curr.totalNewPlayers > 0 ? "pos" : "neutral");
      renderPeriodDeltaEl(
        $("anKpiNew7Delta"),
        prev.daysWithData > 0 ? pctDelta(curr.totalNewPlayers, prev.totalNewPlayers) : null,
        mode,
      );
      $("anKpiNew7Sub").textContent = t("an.pkpi.new_sub", {
        disc: fmtNum(refFull.discordLinkedCount ?? k.discordLinkedCount ?? 0),
        discPct: refFull.discordLinkedPct ?? k.discordLinkedPct ?? 0,
      });

      const ret7 = refFull.retentionD7Pct;
      const hasRet7 = ret7 !== null && ret7 !== undefined;
      $("anKpiRet7").textContent = hasRet7 ? `${ret7}%` : "--";
      setValColor($("anKpiRet7"), !hasRet7 ? "neutral" : ret7 >= 40 ? "pos" : ret7 >= 20 ? "warn" : "neg");
      renderPeriodDeltaEl(
        $("anKpiRet7Delta"),
        hasRet7 && prevFull.retentionD7Pct !== null && prevFull.retentionD7Pct !== undefined
          ? Math.round((ret7 - prevFull.retentionD7Pct) * 10) / 10
          : null,
        mode,
      );
      $("anKpiRet7Sub").textContent = t("an.pkpi.ret_sub", {
        d1: refFull.retentionD1Pct !== null && refFull.retentionD1Pct !== undefined ? `${refFull.retentionD1Pct}%` : "--",
        stick: refFull.stickinessPct ?? "--",
      });

      if (curr.hasPlayDelta) {
        $("anKpiPlaytime").textContent = `+${fmtNum(curr.playHoursGain)}h`;
        setValColor($("anKpiPlaytime"), curr.playHoursGain > 0 ? "pos" : "neutral");
        renderPeriodDeltaEl(
          $("anKpiPlaytimeDelta"),
          prev.hasPlayDelta ? pctDelta(curr.playHoursGain, prev.playHoursGain) : null,
          mode,
        );
        $("anKpiPlaytimeSub1").textContent = t("an.pkpi.playtime_cumul_sub", { tot: fmtNum(refFull.totalPlayHours || 0) });
        $("anKpiPlaytimeSub2").textContent = formatPeriodLabel(mode, anchor);
      } else {
        $("anKpiPlaytime").textContent = refFull.totalPlayHours !== undefined ? `${fmtNum(refFull.totalPlayHours)}h` : "--";
        setValColor($("anKpiPlaytime"), "neutral");
        renderPeriodDeltaEl($("anKpiPlaytimeDelta"), null, mode);
        $("anKpiPlaytimeSub1").textContent = t("an.pkpi.playtime_no_delta");
        $("anKpiPlaytimeSub2").textContent = t("an.pkpi.playtime_cumul_sub", { tot: fmtNum(refFull.totalPlayHours ?? k.totalPlayHours ?? 0) });
      }

      if (curr.hasTebexDelta || curr.hasCombatDelta) {
        $("anKpiConversion").textContent = `$${Number(curr.revenueGain || 0).toFixed(2)}`;
        setValColor($("anKpiConversion"), curr.revenueGain > 0 ? "pos" : "neutral");
        renderPeriodDeltaEl(
          $("anKpiMonDelta"),
          prev.hasTebexDelta ? pctDelta(curr.revenueGain, prev.revenueGain) : null,
          mode,
        );
        $("anKpiMonSub1").textContent = t("an.pkpi.act_sub1", {
          orders: fmtNum(curr.tebexOrdersGain),
          rev: Number(curr.revenueGain || 0).toFixed(2),
        });
        $("anKpiMonSub2").textContent = t("an.pkpi.act_sub2", {
          pvp: fmtNum(curr.pvpGain),
          pve: fmtNum(curr.pveGain),
          deaths: fmtNum(curr.deathsGain),
        });
      } else {
        $("anKpiConversion").textContent = refFull.estRevenueUsd !== undefined ? `$${Number(refFull.estRevenueUsd || 0).toFixed(2)}` : "--";
        setValColor($("anKpiConversion"), "neutral");
        renderPeriodDeltaEl($("anKpiMonDelta"), null, mode);
        $("anKpiMonSub1").textContent = t("an.pkpi.playtime_no_delta");
        $("anKpiMonSub2").textContent = t("an.pkpi.act_sub2", {
          pvp: fmtNum(refFull.pvpKills ?? 0),
          pve: fmtNum(refFull.pveKills ?? 0),
          deaths: fmtNum(refFull.playerDeaths ?? 0),
        });
      }
    }

    const chartSpec = buildDailyChartColumns(mode, anchor, an);
    if ($("anDailyChartTitle")) $("anDailyChartTitle").textContent = chartSpec.title;
    if ($("anDailyChartLegend")) $("anDailyChartLegend").textContent = chartSpec.legend;
    const dailyChartEl = $("anDailyChart");
    if (dailyChartEl) {
      dailyChartEl.className = `chart-cols ${chartSpec.gridClass}`.trim();
      const maxDau = Math.max(1, ...chartSpec.items.map((d) => Math.max(d.barA || 0, d.barB || 0)));
      dailyChartEl.innerHTML = chartSpec.items
        .map((d) => {
          const hDau = Math.max(2, Math.round(((d.barA || 0) / maxDau) * 100));
          const hNew = Math.max(2, Math.round(((d.barB || 0) / maxDau) * 100));
          const cls = ["chart-col", "chart-col-clickable", d.selected ? "is-selected" : ""].filter(Boolean).join(" ");
          const lblCls = d.odd ? "chart-col-lbl is-odd" : "chart-col-lbl";
          return `<div class="${cls}" ${d.attr} title="${esc(d.tip)}">
            <div class="chart-col-val">${d.val}</div>
            <div class="chart-bar-wrap">
              <div class="chart-bar" style="height:${hDau}%"></div>
              <div class="chart-bar chart-bar-new" style="height:${hNew}%"></div>
            </div>
            <div class="${lblCls}">${esc(d.label)}</div>
          </div>`;
        })
        .join("");
    }

    const dayDetailForHour = mode === "day" ? state.anDayDetailCache.get(anchor) : null;
    const hourly =
      mode === "day" && Array.isArray(dayDetailForHour?.hourlyProfile) && dayDetailForHour.hourlyProfile.length
        ? dayDetailForHour.hourlyProfile
        : an.hourlyProfile || [];
    if ($("anHourlyChartTitle")) {
      $("anHourlyChartTitle").textContent =
        mode === "day" && Array.isArray(dayDetailForHour?.hourlyProfile) && dayDetailForHour.hourlyProfile.length
          ? t("an.chart.hourly_day_title", { day: anchor })
          : t("an.chart.hourly_title");
    }
    const maxHr = Math.max(1, ...hourly.map((h) => Math.max(h.peakOnline || 0, h.avgOnline || 0)));
    $("anPeakBadge").textContent = t("an.chart.peak_badge", { peak: k.peakOnline7d ?? 0 });
    $("anHourlyChart").innerHTML = hourly
      .map((h) => {
        const val = h.avgOnline > 0 ? h.avgOnline : h.peakOnline;
        const pct = Math.max(2, Math.round((val / maxHr) * 100));
        const isPeak = h.peakOnline > 0 && h.peakOnline >= (k.peakOnline7d || 0) && (k.peakOnline7d || 0) > 0;
        const tip = t("an.chart.hourly_tip", {
          hour: String(h.hour).padStart(2, "0"),
          avg: h.avgOnline,
          peak: h.peakOnline,
          tps: h.avgTps || "--",
        });
        return `<div class="chart-col" title="${esc(tip)}">
          <div class="chart-col-val">${h.peakOnline || 0}</div>
          <div class="chart-bar-wrap">
            <div class="chart-bar ${isPeak ? "chart-bar-peak" : ""}" style="height:${pct}%"></div>
          </div>
          <div class="chart-col-lbl">${h.hour}</div>
        </div>`;
      })
      .join("");

    renderCalendarView();

    const lc = an.lifecycle || {};
    const lcTotal = Math.max(1, (lc.new7 || 0) + (lc.regular || 0) + (lc.casual || 0) + (lc.atRisk || 0) + (lc.churned || 0));
    renderHbarList("anLifecycleList", [
      { label: t("an.lifecycle.new7"), count: lc.new7 || 0 },
      { label: t("an.lifecycle.regular"), count: lc.regular || 0 },
      { label: t("an.lifecycle.casual"), count: lc.casual || 0 },
      { label: t("an.lifecycle.at_risk"), count: lc.atRisk || 0 },
      { label: t("an.lifecycle.churned"), count: lc.churned || 0 },
    ], lcTotal, false);

    const funnel = an.funnel || [];
    const funnelBase = Math.max(1, funnel[0]?.count || 1);
    renderHbarList("anFunnelList", funnel.map((f) => ({ label: t(`an.funnel.${f.id}`), count: f.count || 0 })), funnelBase, true);

    const jobs = an.jobs || {};
    $("anJobsAdoptionBadge").textContent = t("an.jobs.adoption", {
      pct: jobs.adoptionPct ?? 0,
      withJob: fmtNum(jobs.totalWithJob),
    });
    const jList = jobs.breakdown || [];
    const jDenom = Math.max(1, jobs.totalWithJob || Math.max(...jList.map((j) => j.players || 0), 1));
    $("anJobsList").innerHTML = jList.length
      ? jList
          .map((j) => {
            const share = Math.min(100, Math.round(((j.players || 0) / jDenom) * 1000) / 10);
            return `<div class="hbar-row">
              <div class="hbar-meta">
                <strong>${esc(jobLabel(j.id))}</strong>
                <span>${esc(t("an.jobs.row_meta", { players: j.players, online: j.online, avg: j.avgSkills, max: j.maxSkills || "-", comp: j.completionPct }))}</span>
              </div>
              <div class="hbar-track"><div class="hbar-fill" style="width:${share}%"></div></div>
            </div>`;
          })
          .join("")
      : `<div class="feed-item">${esc(t("an.waiting"))}</div>`;

    $("anJobsBalanceBody").innerHTML = jList.length
      ? jList
          .map((j) => {
            const net = Number(j.netSwitches) || 0;
            const netCls = net > 0 ? "val-pos" : net < 0 ? "val-neg" : "val-neutral";
            const netTxt = net > 0 ? `+${net}` : String(net);
            const flag = j.balanceFlag || "balanced";
            return `<tr>
              <td><strong>${esc(jobLabel(j.id))}</strong></td>
              <td>${fmtNum(j.players)} (${j.sharePct ?? 0}%)</td>
              <td>${fmtNum(j.online)}</td>
              <td class="${netCls}">+${j.switchesIn || 0} / -${j.switchesOut || 0} (<strong>${netTxt}</strong>)</td>
              <td>${fmtNum(j.activeUses)}</td>
              <td>${j.avgSkills || 0}/${j.maxSkills || "-"} (${j.completionPct || 0}%)</td>
              <td>${j.avgPlayHours || 0}h</td>
              <td>${fmtNum(j.avgCoins)}</td>
              <td>${fmtNum(j.pvpKills)} / ${fmtNum(j.pveKills)}</td>
              <td><span class="tag-badge bal-${esc(flag)}">${esc(t(`an.jobs.diag_${flag}`))}</span></td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="10">${esc(t("an.waiting"))}</td></tr>`;

    const gp = an.gameplay || {};
    const topSkills = gp.topSkills || [];
    const maxSkillCnt = Math.max(1, ...topSkills.map((s) => s.count || 0));
    renderHbarList("anTopSkillsList", topSkills.map((s) => ({ label: s.id, count: s.count })), maxSkillCnt, false);

    const knownTotal = Math.max(1, state.snapshot?.meta?.knownCount || 0);
    renderHbarList("anPlaytimeDist", an.playtimeBuckets || [], knownTotal, false);
    const passSum = (eco.passTierBuckets || []).reduce((s, b) => s + (b.count || 0), 0);
    renderHbarList("anPassDist", eco.passTierBuckets || [], Math.max(1, passSum), true);
    const wealthSum = (eco.wealthTiers || []).reduce((s, b) => s + (b.count || 0), 0);
    renderHbarList("anWealthList", eco.wealthTiers || [], Math.max(1, wealthSum), true);

    const top10Pct = Number(eco.top10SharePct) || 0;
    const top10Tone = top10Pct >= 75 ? "neg" : top10Pct >= 55 ? "warn" : "pos";
    const ecoCells = [
      [t("an.eco.total_coins"), fmtNum(eco.totalCoins), "neutral"],
      [t("an.eco.avg_median_coins"), `${fmtNum(eco.avgCoins)} / ${fmtNum(eco.medianCoins)}`, "neutral"],
      [t("an.eco.top10_share"), `${top10Pct}%`, top10Tone],
      [t("an.eco.total_tokens"), fmtNum(eco.totalTokens), "neutral"],
      [t("an.eco.est_rev"), `$${Number(eco.estRevenueUsd || 0).toFixed(2)}`, (eco.estRevenueUsd || 0) > 0 ? "pos" : "neutral"],
      [t("an.eco.avg_pass"), String(eco.avgPassTier ?? 0), "neutral"],
      [t("an.eco.quests_done"), `${fmtNum(eco.dailyQuestsDone)} / ${fmtNum(eco.weeklyQuestsDone)}`, "pos"],
      [t("an.eco.code_uses"), fmtNum(eco.totalCodeRedemptions), "neutral"],
      [t("an.eco.discord_links"), `${fmtNum(k.discordLinkedCount)} (${k.discordLinkedPct ?? 0}%)`, (k.discordLinkedPct || 0) >= 30 ? "pos" : "warn"],
    ];
    $("anEcoGrid").innerHTML = ecoCells
      .map(([lbl, val, tone]) => `<div class="eco-cell"><div class="eco-cell-lbl">${esc(lbl)}</div><div class="eco-cell-val val-${tone}">${esc(val)}</div></div>`)
      .join("");

    const pkgs = eco.tebexPackages || [];
    $("anTebexPkgBody").innerHTML = pkgs.length
      ? pkgs
          .map((pk) => `<tr><td><strong>${fmtNum(pk.tokens)} J</strong></td><td>${fmtNum(pk.orders)}</td><td>${fmtNum(pk.totalTokens)}</td><td class="val-pos">$${Number(pk.estUsd || 0).toFixed(2)}</td></tr>`)
          .join("") +
        `<tr><td><strong>${esc(t("an.tebex.total_row", { orders: fmtNum(eco.tebexOrdersTotal) }))}</strong></td><td><strong>${fmtNum(eco.tebexOrdersTotal)}</strong></td><td><strong>${fmtNum(eco.tebexTokensTotal)}</strong></td><td class="val-pos"><strong>$${Number(eco.estRevenueUsd || 0).toFixed(2)}</strong></td></tr>`
      : `<tr><td colspan="4">${esc(t("an.tebex.empty"))}</td></tr>`;

    const rankDefs = new Map((state.snapshot?.metaOptions?.ranks || []).map((r) => [r.id, r.label]));
    const rankItems = (eco.rankDistribution || []).map((r) => ({
      label: rankDefs.get(r.id) || r.id,
      count: r.count,
    }));
    const rankSum = rankItems.reduce((s, x) => s + x.count, 0);
    renderHbarList("anRanksList", rankItems, Math.max(1, rankSum), false);

    const dims = gp.dimensions || {};
    $("anCombatGrid").innerHTML = [
      [t("an.combat.pvp"), fmtNum(gp.pvpKills), "warn"],
      [t("an.combat.pve"), fmtNum(gp.pveKills), "pos"],
      [t("an.combat.deaths"), `${fmtNum(gp.playerDeaths)} (K/D ${gp.kdRatio ?? 0})`, "neg"],
      [t("an.combat.dims"), `${dims.overworld || 0} / ${dims.nether || 0} / ${dims.end || 0}`, "neutral"],
    ]
      .map(([lbl, val, tone]) => `<div class="eco-cell"><div class="eco-cell-lbl">${esc(lbl)}</div><div class="eco-cell-val val-${tone}">${esc(val)}</div></div>`)
      .join("");

    const weapons = gp.topWeapons || [];
    $("anTopWeaponsBody").innerHTML = weapons.length
      ? weapons.map((w) => `<tr><td><strong>${esc(String(w.id).replace("minecraft:", ""))}</strong></td><td>${fmtNum(w.pvp)}</td><td>${fmtNum(w.pve)}</td><td><strong>${fmtNum(w.total)}</strong></td></tr>`).join("")
      : `<tr><td colspan="4">${esc(t("an.weapons.empty"))}</td></tr>`;

    const churn = an.churnRiskPlayers || [];
    $("anChurnBody").innerHTML = churn.length
      ? churn
          .map((c) => `<tr>
            <td><strong>${esc(c.name)}</strong></td>
            <td class="val-neg">${esc(t("an.churn.days_ago", { d: c.daysInactive }))}</td>
            <td>${esc(fmtHours(c.playTimeSeconds))}</td>
            <td>${esc(jobLabel(c.jobId))}</td>
            <td>${fmtNum(c.coins)} C / ${fmtNum(c.tokens)} J</td>
            <td><button class="oreui-btn oreui-btn-info oreui-btn-sm open-player-btn" data-pid="${esc(c.playerId)}">${esc(t("players.manage"))}</button></td>
          </tr>`)
          .join("")
      : `<tr><td colspan="6">${esc(t("an.churn.empty"))}</td></tr>`;

    const top = an.topPlayers || [];
    $("anTopPlayersBody").innerHTML = top.length
      ? top
          .map((p) => {
            const onlineTxt = p.online ? `<span class="tag-badge tag-ok">${esc(t("players.online_badge"))}</span>` : `<span class="tag-badge">${esc(t("players.offline_badge"))}</span>`;
            const jobTxt = p.jobId ? `${esc(jobLabel(p.jobId))} (${p.jobSkills}/${p.jobMaxSkills || "-"})` : esc(t("an.job.none"));
            return `<tr>
              <td><strong>${esc(p.name)}</strong></td>
              <td>${onlineTxt}</td>
              <td>${esc(fmtHours(p.playTimeSeconds))}</td>
              <td>${p.activeDays30 || 0}</td>
              <td>${p.sessions || 0}</td>
              <td>${jobTxt}</td>
              <td>T${p.passTier || 0} / ${esc(rankDefs.get(p.rankId) || p.rankId || "-")}</td>
              <td>${fmtNum(p.coins)} C / ${fmtNum(p.tokens)} J</td>
              <td><button class="oreui-btn oreui-btn-info oreui-btn-sm open-player-btn" data-pid="${esc(p.playerId)}">${esc(t("players.manage"))}</button></td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="9">${esc(t("an.top.empty"))}</td></tr>`;
  }

  function exportAnalytics(format) {
    const an = getAnalyticsData();
    if (!an) {
      showToast(t("an.waiting"), false);
      return;
    }
    let content;
    let mime;
    let filename;
    if (format === "csv") {
      const rows = [["Section", "Key", "Value", "Extra"]];
      for (const [k, v] of Object.entries(an.kpis || {})) rows.push(["KPI", k, v ?? "", ""]);
      for (const d of an.dailySeries || []) rows.push(["DAILY_14D", d.day, d.dau, `new=${d.newPlayers}`]);
      for (const h of an.hourlyProfile || []) rows.push(["HOURLY_24H", `${h.hour}h`, h.avgOnline, `peak=${h.peakOnline};tps=${h.avgTps}`]);
      for (const j of an.jobs?.breakdown || []) {
        rows.push(["JOB", j.id, j.players, `share=${j.sharePct}%;online=${j.online};sw=${j.switchesIn}/${j.switchesOut};act=${j.activeUses};avgSkills=${j.avgSkills}/${j.maxSkills};pvp=${j.pvpKills};pve=${j.pveKills};diag=${j.balanceFlag}`]);
      }
      for (const [k, v] of Object.entries(an.economy || {})) {
        if (typeof v !== "object") rows.push(["ECONOMY", k, v ?? "", ""]);
      }
      for (const w of an.gameplay?.topWeapons || []) rows.push(["WEAPON", w.id, w.total, `pvp=${w.pvp};pve=${w.pve}`]);
      for (const p of an.topPlayers || []) {
        rows.push(["TOP_PLAYER", p.name, `${Math.round((p.playTimeSeconds || 0) / 360) / 10}h`, `job=${p.jobId};coins=${p.coins};tokens=${p.tokens}`]);
      }
      content = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
      mime = "text/csv;charset=utf-8";
      filename = "frontier-analytics.csv";
    } else {
      content = JSON.stringify({ exportedAt: new Date().toISOString(), analytics: an }, null, 2);
      mime = "application/json;charset=utf-8";
      filename = "frontier-analytics.json";
    }
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function renderPlayersTable() {
    const roster = (state.snapshot?.roster || []).slice();
    const q = state.searchQuery.trim().toLowerCase();
    let filtered = roster;
    if (state.playerFilter === "online") filtered = filtered.filter((r) => r.online);
    else if (state.playerFilter === "sanctioned") filtered = filtered.filter((r) => r.status !== "Good Standing" || r.frozen || r.mute);
    else if (state.playerFilter === "banned") filtered = filtered.filter((r) => r.status === "Banned");

    if (q) filtered = filtered.filter((r) => r.name.toLowerCase().includes(q));
    filtered.sort((a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || b.staffLevel - a.staffLevel || a.name.localeCompare(b.name));

    $("playersTableBody").innerHTML = filtered.length
      ? filtered
          .map((r) => {
            const roleTxt = r.staffLevel > 0 ? `<span class="role-pill role-${r.staffLevel}">${esc(roleLabel(r.staffLevel))}</span>` : `<span class="tag-badge">${esc(roleLabel(0))}</span>`;
            const onlineTxt = r.online ? `<span class="tag-badge tag-ok">${esc(t("players.online_badge"))}</span>` : `<span class="tag-badge">${esc(t("players.offline_badge"))}</span>`;
            const badges = [];
            if (r.status === "Banned") badges.push(`<span class="tag-badge tag-danger">${esc(t("players.banned_badge"))}</span>`);
            else if (r.status !== "Good Standing") badges.push(`<span class="tag-badge tag-warn">${esc(r.status)}</span>`);
            else badges.push(`<span class="tag-badge tag-ok">${esc(t("players.good_badge"))}</span>`);
            if (r.frozen) badges.push(`<span class="tag-badge tag-info">${esc(t("players.freeze_badge"))}</span>`);
            if (r.mute) badges.push(`<span class="tag-badge tag-warn">${esc(t("players.mute_badge"))}</span>`);
            return `<tr>
              <td><strong>${esc(r.name)}</strong>${r.discordName ? `<br><small style="color:var(--text-muted)">Discord: ${esc(r.discordName)}</small>` : ""}</td>
              <td>${onlineTxt}</td>
              <td>${roleTxt}</td>
              <td>${badges.join(" ")}</td>
              <td>${r.acVl || 0}</td>
              <td><button class="oreui-btn oreui-btn-info oreui-btn-sm open-player-btn" data-pid="${esc(r.playerId)}">${esc(t("players.manage"))}</button></td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="6">${esc(t("players.empty"))}</td></tr>`;

    if (state.modalPlayerId && !$("playerModal").classList.contains("hidden")) {
      renderPlayerModal(state.modalPlayerId);
    }
  }

  function buildMcSlotHtml(item, slotIndex, extraClass = "", dataSlotAttr = true) {
    if (!item || !item.typeId) {
      return `<div class="inv-slot inv-slot-empty ${extraClass}">${slotIndex !== null && slotIndex !== undefined ? `<span class="mc-slot-num">${esc(slotIndex)}</span>` : ""}</div>`;
    }
    const icons = window.FRONTIER_ITEM_ICONS;
    const candidates = icons ? icons.getCandidates(item.typeId) : [];
    const displayName = icons ? icons.formatName(item.typeId, item.nameTag) : String(item.typeId).replace(/^[^:]+:/, "");
    const amount = Number(item.amount) || 1;
    const titleLines = [displayName];
    if (item.nameTag && String(item.nameTag).trim()) titleLines.push(`(${item.typeId})`);
    else titleLines.push(item.typeId);
    titleLines.push(`x${amount}`);
    if (dataSlotAttr && slotIndex !== null && slotIndex !== undefined) {
      titleLines.push(t("modal.slot_title", { item: item.typeId }));
    }
    const titleStr = titleLines.join(" - ");
    const shortFallback = displayName.slice(0, 14);
    const imgHtml = candidates.length
      ? `<img class="mc-slot-img" src="${esc(candidates[0])}" data-fallbacks="${esc(candidates.join("|"))}" data-fb-idx="0" alt="${esc(displayName)}" loading="lazy" onerror="window.FRONTIER_ITEM_ICONS && window.FRONTIER_ITEM_ICONS.onError(this)"><span class="mc-slot-fallback">${esc(shortFallback)}</span>`
      : `<span class="mc-slot-fallback" style="display:flex">${esc(shortFallback)}</span>`;
    const slotAttr = dataSlotAttr && slotIndex !== null && slotIndex !== undefined ? ` data-slot="${esc(slotIndex)}"` : "";
    return `<div class="inv-slot ${extraClass}"${slotAttr} title="${esc(titleStr)}">
      ${slotIndex !== null && slotIndex !== undefined ? `<span class="mc-slot-num">${esc(slotIndex)}</span>` : ""}
      ${imgHtml}
      ${amount > 1 ? `<span class="inv-slot-qty">${esc(amount)}</span>` : ""}
    </div>`;
  }

  function parseSnapshotItem(it) {
    if (!it) return null;
    if (it.typeId) return it;
    const txt = String(it.text || "").trim();
    if (!txt) return null;
    const m = txt.match(/^([a-z0-9_]+:[a-z0-9_]+|[a-z0-9_]+)\s*(?:x(\d+))?/i);
    if (!m) return { typeId: txt, amount: 1, nameTag: txt };
    const rawId = m[1].includes(":") ? m[1] : `minecraft:${m[1]}`;
    return { typeId: rawId, amount: Number(m[2]) || 1, nameTag: "" };
  }

  function renderPlayerModal(playerId, forceRebuild = false) {
    const roster = state.snapshot?.roster || [];
    const entry = roster.find((r) => r.playerId === playerId);
    if (!entry) {
      $("playerModal").classList.add("hidden");
      return;
    }
    const online = (state.snapshot?.onlinePlayers || []).find((p) => p.id === playerId);
    const actorLvl = state.user?.staffLevel || 0;
    const isSelf = playerId === state.user?.playerId;
    const canMod = !isSelf && actorLvl > (entry.staffLevel || 0);

    $("modalPlayerName").textContent = `${entry.name} (${roleLabel(entry.staffLevel)})`;
    $("modalPlayerMeta").innerHTML = `
      <div><strong>${esc(t("modal.status_label"))}</strong> ${esc(entry.status)} ${entry.banReason ? `| ${esc(t("modal.reason"))}: ${esc(entry.banReason)}` : ""} ${entry.banExpiresAt ? `| ${esc(t("modal.expires"))}: ${fmtDate(entry.banExpiresAt)}` : ""}</div>
      <div><strong>${esc(t("modal.online_label"))}</strong> ${online ? `${esc(t("modal.yes"))} (${esc(online.dimension)} : ${online.x}, ${online.y}, ${online.z} | HP ${online.hp}/${online.maxHp} | ${esc(online.gamemode)})` : esc(t("modal.no_seen", { date: fmtDate(entry.lastSeen) }))}</div>
      <div><strong>${esc(t("modal.freeze_label"))}</strong> ${entry.frozen ? esc(t("modal.active")) : esc(t("modal.inactive"))} | <strong>${esc(t("modal.mute_label"))}</strong> ${entry.mute ? `${esc(entry.mute.reason)} (${entry.mute.until ? fmtDate(entry.mute.until) : esc(t("modal.permanent"))})` : esc(t("modal.inactive"))} | <strong>${esc(t("modal.vl_label"))}</strong> ${entry.acVl || 0}</div>
      <div><strong>${esc(t("modal.playtime_label"))}</strong> ${esc(fmtHours(online ? online.playTimeSeconds : entry.playTimeSeconds))} | <strong>${esc(t("modal.days30_label"))}</strong> ${entry.activeDays30 || 0} (${entry.sessionsCount || 0} sess.) | <strong>${esc(t("modal.job_label"))}</strong> ${esc(jobLabel(online ? online.jobId : entry.jobId))}${(online ? online.jobId : entry.jobId) ? ` (${(online ? online.jobSkills : entry.jobSkills) || 0}/${(online ? online.jobMaxSkills : entry.jobMaxSkills) || "-"})` : ""} | <strong>${esc(t("modal.tebex_label"))}</strong> ${(online ? online.tebexTokens : entry.tebexTokens) || 0} J (${(online ? online.tebexOrders : entry.tebexOrders) || 0})</div>
      ${online ? `<div><strong>${esc(t("modal.pass_label"))}</strong> ${esc(t("modal.tier", { tier: online.passTier, xp: online.passXp }))} | <strong>${esc(t("modal.rank_label"))}</strong> ${esc(online.rankId)} | <strong>${esc(t("modal.vault_label"))}</strong> ${online.bankBalance}/${online.bankLimit} ${esc(t("modal.coins"))} | <strong>${esc(t("modal.tokens_label"))}</strong> ${online.tokens}</div>` : ""}
    `;

    const modWrap = $("modalModActions");
    const modSig = `${playerId}|${canMod}|${actorLvl}|${Boolean(online)}|${Boolean(entry.frozen)}|${Boolean(entry.mute)}|${entry.status}|${state.lang}`;
    const userEditingMod = modWrap.contains(document.activeElement) && ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName);
    if (forceRebuild || (modSig !== state.renderCache.modalModSig && !userEditingMod)) {
      state.renderCache.modalModSig = modSig;
      if (!canMod) {
        modWrap.innerHTML = `<div class="alert-box alert-info">${esc(isSelf ? t("modal.self_notice") : t("modal.hierarchy_notice"))}</div>`;
      } else {
        const parts = [];
        parts.push(`<div class="toolbar-group">
          ${entry.frozen
            ? `<button class="oreui-btn oreui-btn-primary oreui-btn-sm modal-act" data-act="unfreeze">${esc(t("modal.btn.unfreeze"))}</button>`
            : `<button class="oreui-btn oreui-btn-info oreui-btn-sm modal-act" data-act="freeze">${esc(t("modal.btn.freeze"))}</button>`}
          ${entry.mute
            ? `<button class="oreui-btn oreui-btn-primary oreui-btn-sm modal-act" data-act="unmute">${esc(t("modal.btn.unmute"))}</button>`
            : `<select id="mMuteDur" class="select-ore" style="width:auto"><option value="300000">${esc(t("modal.mute.5m"))}</option><option value="900000">${esc(t("modal.mute.15m"))}</option><option value="3600000">${esc(t("modal.mute.1h"))}</option><option value="86400000">${esc(t("modal.mute.24h"))}</option><option value="0">${esc(t("modal.permanent"))}</option></select>
               <input id="mMuteReason" class="input-ore" style="width:150px" placeholder="${esc(t("modal.mute_ph"))}">
               <button class="oreui-btn oreui-btn-gold oreui-btn-sm modal-act" data-act="mute">${esc(t("modal.btn.mute"))}</button>`}
          ${online ? `<input id="mKickReason" class="input-ore" style="width:150px" placeholder="${esc(t("modal.kick_ph"))}"><button class="oreui-btn oreui-btn-sm modal-act" data-act="kick">${esc(t("modal.btn.kick"))}</button>` : ""}
        </div>`);

        parts.push(`<div class="toolbar-group">
          <select id="mStatusVal" class="select-ore" style="width:auto">
            <option value="Good Standing">Good Standing</option>
            <option value="Warned">Warned</option>
            <option value="Repeatedly Warned">Repeatedly Warned</option>
            <option value="Problematic">Problematic</option>
          </select>
          <button class="oreui-btn oreui-btn-sm modal-act" data-act="set_status">${esc(t("modal.btn.set_status"))}</button>
        </div>`);

        if (actorLvl >= 2) {
          parts.push(`<div class="toolbar-group">
            ${entry.status === "Banned"
              ? `<button class="oreui-btn oreui-btn-primary oreui-btn-sm modal-act" data-act="unban">${esc(t("modal.btn.unban"))}</button>`
              : `<select id="mBanDur" class="select-ore" style="width:auto">
                   <option value="0">${esc(t("modal.ban.perm"))}</option>
                   <option value="3600">${esc(t("modal.ban.1h"))}</option>
                   <option value="21600">${esc(t("modal.ban.6h"))}</option>
                   <option value="86400">${esc(t("modal.ban.24h"))}</option>
                   <option value="604800">${esc(t("modal.ban.7d"))}</option>
                   <option value="2592000">${esc(t("modal.ban.30d"))}</option>
                 </select>
                 <input id="mBanReason" class="input-ore" style="width:180px" placeholder="${esc(t("modal.ban_ph"))}">
                 <button class="oreui-btn oreui-btn-danger oreui-btn-sm modal-act" data-act="ban_apply">${esc(t("modal.btn.ban"))}</button>`}
            <button class="oreui-btn oreui-btn-sm modal-act" data-act="ac_reset_vl">${esc(t("modal.btn.reset_vl"))}</button>
          </div>`);

          if (online) {
            parts.push(`<div class="toolbar-group">
              <input id="mTpX" class="input-ore" style="width:70px" type="number" value="${Math.round(online.x)}" placeholder="X">
              <input id="mTpY" class="input-ore" style="width:70px" type="number" value="${Math.round(online.y)}" placeholder="Y">
              <input id="mTpZ" class="input-ore" style="width:70px" type="number" value="${Math.round(online.z)}" placeholder="Z">
              <select id="mTpDim" class="select-ore" style="width:auto">
                <option value="minecraft:overworld">Overworld</option>
                <option value="minecraft:nether">Nether</option>
                <option value="minecraft:the_end">The End</option>
              </select>
              <button class="oreui-btn oreui-btn-info oreui-btn-sm modal-act" data-act="tp_coords">${esc(t("modal.btn.tp"))}</button>
            </div>`);
          }
        }
        modWrap.innerHTML = parts.join("");
      }
    }

    const canEditInv = Boolean(online) && actorLvl >= 2 && canMod;
    $("modalInvControls").classList.toggle("hidden", !canEditInv);

    const invSig = JSON.stringify({
      playerId,
      live: Boolean(online && online.inventory),
      inv: online?.inventory || null,
      snapAt: entry.inventorySnapshotAt || 0,
      snapLen: (entry.inventorySnapshot || []).length,
      lang: state.lang,
    });
    if (!forceRebuild && invSig === state.renderCache.modalInvSig) {
      return;
    }
    state.renderCache.modalInvSig = invSig;

    const invSec = $("modalInventorySection");
    if (invSec) invSec.classList.add("mc-inv-panel");

    if (online && online.inventory) {
      const armor = online.inventory.armor || {};
      const eqSlots = [
        [t("modal.eq.head"), armor.head],
        [t("modal.eq.chest"), armor.chest],
        [t("modal.eq.legs"), armor.legs],
        [t("modal.eq.feet"), armor.feet],
        [t("modal.eq.offhand"), online.inventory.offhand],
      ];
      $("modalArmorBar").className = "mc-armor-row";
      $("modalArmorBar").innerHTML = eqSlots
        .map(([lbl, obj]) => `<div class="mc-armor-item"><span class="mc-armor-lbl">${esc(lbl)}</span>${buildMcSlotHtml(obj, null, "", false)}</div>`)
        .join("");

      const bySlot = new Map((online.inventory.main || []).map((it) => [it.slot, it]));
      const cells = [];
      // Inventaire principal (slots 9..35) en haut comme dans Minecraft
      for (let i = 9; i < 36; i++) {
        cells.push(buildMcSlotHtml(bySlot.get(i), i, "", true));
      }
      // Separateur visuel Hotbar
      cells.push(`<div class="mc-hotbar-sep"></div>`);
      // Hotbar (slots 0..8) en bas comme dans Minecraft
      for (let i = 0; i < 9; i++) {
        cells.push(buildMcSlotHtml(bySlot.get(i), i, "", true));
      }
      $("modalInvGrid").innerHTML = cells.join("");
    } else {
      $("modalArmorBar").className = "mc-snap-note";
      $("modalArmorBar").textContent = entry.inventorySnapshotAt
        ? t("modal.last_snap", { date: fmtDate(entry.inventorySnapshotAt) })
        : t("modal.no_snap");
      const snapItems = entry.inventorySnapshot || [];
      $("modalInvGrid").innerHTML = snapItems.length
        ? snapItems
            .map((it, idx) => buildMcSlotHtml(parseSnapshotItem(it), it.slot ?? idx, "", false))
            .join("")
        : "";
    }
  }

  function renderChat(force = false) {
    const msgs = state.snapshot?.chat || [];
    const sig = `${state.lang}|${msgs.length}|${msgs.map((m) => m.id || `${m.timestamp}:${m.senderName}:${m.message}`).join(",")}`;
    if (!force && sig === state.renderCache.chatSig) return;
    state.renderCache.chatSig = sig;
    const feed = $("chatFeed");
    const wasNearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 48;
    feed.innerHTML = msgs.length
      ? msgs
          .map(
            (m) =>
              `<div class="feed-item"><span class="feed-time">[${fmtTime(m.timestamp)}]</span><span class="tag-badge">${esc(m.roleTag)}</span> <strong>${esc(m.senderName)}</strong> : ${esc(m.message)}</div>`,
          )
          .join("")
      : `<div class="feed-item">${esc(t("chat.empty"))}</div>`;
    if (wasNearBottom || msgs.length <= 20) {
      feed.scrollTop = feed.scrollHeight;
    }
  }

  function renderAntiCheat() {
    const ac = state.snapshot?.anticheat || {};
    const suspects = ac.suspects || [];
    $("suspectsList").innerHTML = suspects.length
      ? suspects
          .map(
            (s) =>
              `<span class="tag-badge tag-danger" style="margin-right:6px;">${esc(s.name)} : VL ${s.totalVl}</span>`,
          )
          .join("")
      : `<span class="tag-badge tag-ok">${esc(t("ac.no_suspects"))}</span>`;

    const logs = ac.logs || [];
    $("acLogsFeed").innerHTML = logs.length
      ? logs
          .map(
            (l) =>
              `<div class="feed-item"><span class="feed-time">[${fmtTime(l.t)}]</span><strong>${esc(l.pName)}</strong> -> <span style="color:#ff8c80">${esc(l.mod)}</span> (VL ${l.vl}/${l.maxVl}) [${esc(l.act)}] : ${esc(l.info)}</div>`,
          )
          .join("")
      : `<div class="feed-item">${esc(t("ac.empty_logs"))}</div>`;

    const cfg = ac.config;
    const acEditing = ($("acSettingsPanel")?.contains(document.activeElement) || $("acModulesPanel")?.contains(document.activeElement)) && ["INPUT", "SELECT"].includes(document.activeElement?.tagName);
    const acCfgSig = JSON.stringify({ cfg, lang: state.lang });
    if (cfg && (state.user?.staffLevel || 0) >= 3 && !acEditing && acCfgSig !== state.renderCache.acCfgSig) {
      state.renderCache.acCfgSig = acCfgSig;
      $("acCfgEnabled").checked = Boolean(cfg.enabled);
      $("acCfgAlerts").checked = Boolean(cfg.staffAlerts);
      $("acCfgExempt").checked = Boolean(cfg.exemptStaff);
      $("acCfgMaps").checked = Boolean(cfg.purgeLocatorMaps);
      $("acCfgShulkers").checked = Boolean(cfg.purgeShulkerAndEnder);
      $("acCfgHideTag").checked = Boolean(cfg.hideNametagByDistance);
      $("acCfgDist").value = cfg.nametagMaxDistance || 16;

      const defs = ac.moduleDefs || [];
      const actions = ac.actions || ["alert", "cancel", "freeze", "kick", "ban"];
      $("acModulesBody").innerHTML = defs
        .map((def) => {
          const cur = cfg.modules?.[def.id] || { enabled: def.defaultEnabled, action: def.defaultAction, maxVl: def.defaultMaxVl };
          const opts = actions.map((a) => `<option value="${a}" ${cur.action === a ? "selected" : ""}>${a}</option>`).join("");
          return `<tr data-mod="${esc(def.id)}">
            <td><strong>${esc(def.id)}</strong></td>
            <td>${esc(def.category)}</td>
            <td><input type="checkbox" class="mod-enabled" ${cur.enabled ? "checked" : ""}></td>
            <td><select class="select-ore mod-action" style="width:auto">${opts}</select></td>
            <td><input type="number" class="input-ore mod-vl" style="width:72px" min="1" max="20" value="${cur.maxVl}"></td>
            <td><button type="button" class="oreui-btn oreui-btn-primary oreui-btn-sm save-ac-mod-btn">${esc(t("ui.save"))}</button></td>
          </tr>`;
        })
        .join("");
    }
  }

  function renderProgressionAndCodes() {
    if ((state.user?.staffLevel || 0) < 3) return;
    const online = state.snapshot?.onlinePlayers || [];
    const targetSel = $("progTargetSelect");
    const prevTarget = targetSel.value;
    targetSel.innerHTML = online.length
      ? online.map((p) => `<option value="${esc(p.id)}">${esc(t("prog.target_opt", { name: p.name, tier: p.passTier, coins: p.bankBalance }))}</option>`).join("")
      : `<option value="">${esc(t("prog.no_online"))}</option>`;
    if (prevTarget && online.some((p) => p.id === prevTarget)) targetSel.value = prevTarget;

    const opts = state.snapshot?.metaOptions || {};
    const ranks = opts.ranks || [];
    const progRankSel = $("progRankSelect");
    if (!progRankSel.options.length && ranks.length) {
      progRankSel.innerHTML = ranks
        .filter((r) => state.user.staffLevel >= 4 || (r.id !== "owner" && r.id !== "manager"))
        .map((r) => `<option value="${esc(r.id)}">${esc(r.label)} (${esc(r.id)})</option>`)
        .join("");
    }

    const codeRankSel = $("codeRank");
    if (codeRankSel.options.length <= 1 && (opts.redeemableRanks || []).length) {
      codeRankSel.innerHTML =
        `<option value="">${esc(t("codes.no_rank"))}</option>` +
        opts.redeemableRanks.map((id) => `<option value="${esc(id)}">${esc(id)}</option>`).join("");
    }

    const keySel = $("progKeyRarity");
    if (!keySel.options.length && (opts.lootboxes || []).length) {
      keySel.innerHTML = opts.lootboxes.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("");
    }

    const codes = state.snapshot?.codes || [];
    $("codesTableBody").innerHTML = codes.length
      ? codes
          .map(
            (c) => `<tr>
              <td><strong>${esc(c.code)}</strong> ${c.active ? `<span class="tag-badge tag-ok">ON</span>` : `<span class="tag-badge tag-danger">OFF</span>`}</td>
              <td>${c.uses}/${c.maxUses > 0 ? c.maxUses : "inf"}</td>
              <td>${c.tokens ? `${c.tokens}J ` : ""}${c.coins ? `${c.coins}C ` : ""}${c.xp ? `${c.xp}XP ` : ""}${c.rankId ? `Rank:${esc(c.rankId)}` : ""}</td>
              <td class="toolbar-group">
                <button type="button" class="oreui-btn oreui-btn-sm code-toggle-btn" data-code="${esc(c.code)}">${esc(c.active ? t("codes.disable") : t("codes.enable"))}</button>
                <button type="button" class="oreui-btn oreui-btn-danger oreui-btn-sm code-del-btn" data-code="${esc(c.code)}">${esc(t("codes.del"))}</button>
              </td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4">${esc(t("codes.empty"))}</td></tr>`;
  }

  function renderStaffAndProtections() {
    if ((state.user?.staffLevel || 0) < 3) return;
    const roster = state.snapshot?.roster || [];
    const actorLvl = state.user.staffLevel;

    const staffList = roster.filter((r) => r.staffLevel >= 1).sort((a, b) => b.staffLevel - a.staffLevel);
    $("staffTableBody").innerHTML = staffList.length
      ? staffList
          .map((s) => {
            const ws = s.webStatus || {};
            const wsBadge = ws.revoked
              ? `<span class="tag-badge tag-danger">${esc(t("staff.ws.revoked"))}</span>`
              : ws.configured
                ? `<span class="tag-badge tag-ok">${esc(t("staff.ws.active", { v: ws.sessionVersion || 1 }))}</span>`
                : `<span class="tag-badge tag-warn">${esc(t("staff.ws.unset"))}</span>`;
            const canManage = s.playerId !== state.user.playerId && actorLvl > s.staffLevel;
            const btns = canManage
              ? `${ws.revoked
                  ? `<button class="oreui-btn oreui-btn-primary oreui-btn-sm staff-web-btn" data-act="staff_restore_web" data-pid="${esc(s.playerId)}">${esc(t("staff.btn.restore"))}</button>`
                  : `<button class="oreui-btn oreui-btn-danger oreui-btn-sm staff-web-btn" data-act="staff_revoke_web" data-pid="${esc(s.playerId)}">${esc(t("staff.btn.revoke"))}</button>`}
                 <button class="oreui-btn oreui-btn-gold oreui-btn-sm staff-web-btn" data-act="staff_kill_sessions" data-pid="${esc(s.playerId)}">${esc(t("staff.btn.kill"))}</button>`
              : `<span style="color:var(--text-muted)">${esc(t("staff.locked"))}</span>`;
            return `<tr>
              <td><strong>${esc(s.name)}</strong></td>
              <td><span class="role-pill role-${s.staffLevel}">${esc(roleLabel(s.staffLevel))}</span></td>
              <td>${wsBadge}</td>
              <td class="toolbar-group">${btns}</td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="4">${esc(t("staff.empty"))}</td></tr>`;

    const promoteSel = $("promotePlayerSelect");
    const prevProm = promoteSel.value;
    const candidates = roster.filter((r) => r.playerId !== state.user.playerId && r.staffLevel < actorLvl);
    promoteSel.innerHTML = candidates.map((r) => `<option value="${esc(r.playerId)}">${esc(r.name)} (${esc(roleLabel(r.staffLevel))})</option>`).join("");
    if (prevProm && candidates.some((c) => c.playerId === prevProm)) promoteSel.value = prevProm;

    $("promoteLevelSelect").querySelector('option[value="3"]').disabled = actorLvl < 4;

    const prot = state.snapshot?.protections || {};
    $("protAutoDeop").checked = Boolean(prot.autoDeop);
    $("protRestrictions").checked = Boolean(prot.restrictions);
  }

  function renderConsoleOutputs() {
    const box = $("consoleOutputFeed");
    if (!box) return;
    if (!state.consoleOutputs.length) {
      box.innerHTML = "";
      return;
    }
    box.innerHTML = state.consoleOutputs
      .map(
        (o) =>
          `<div class="feed-item"><span class="feed-time">[${fmtTime(o.timestamp)}]</span><span class="tag-badge ${o.ok ? "tag-ok" : "tag-danger"}">${o.ok ? "OK" : "ERR"}</span> ${esc(o.message)}</div>`,
      )
      .join("");
  }

  function renderConsoleAndAudit(force = false) {
    renderConsoleOutputs();
    const audits = state.snapshot?.audits || [];
    const sig = `${state.lang}|${audits.length}|${audits[0]?.occurredAt || 0}`;
    if (!force && sig === state.renderCache.auditSig) return;
    state.renderCache.auditSig = sig;
    $("auditFullFeed").innerHTML = audits.length
      ? audits
          .map(
            (a) =>
              `<div class="feed-item"><span class="feed-time">[${fmtDate(a.occurredAt)}]</span><strong>${esc(a.actor?.name)}</strong> -> ${esc(a.action)} ${a.target ? `(${esc(a.target.name)})` : ""} : ${esc(a.details)}</div>`,
          )
          .join("")
      : `<div class="feed-item">${esc(t("audit.empty"))}</div>`;
  }

  function renderActiveTab(force = false) {
    applyRoleVisibility();
    renderHeaderAndSidebar();
    const tab = state.activeTab || "tabOverview";
    if (tab === "tabOverview") renderOverview();
    else if (tab === "tabAnalytics") renderAnalytics();
    else if (tab === "tabPlayers") renderPlayersTable();
    else if (tab === "tabChat") renderChat(force);
    else if (tab === "tabAntiCheat") renderAntiCheat();
    else if (tab === "tabProgression") renderProgressionAndCodes();
    else if (tab === "tabStaff") renderStaffAndProtections();
    else if (tab === "tabConsole") renderConsoleAndAudit(force);
    if (state.modalPlayerId && !$("playerModal").classList.contains("hidden")) {
      renderPlayerModal(state.modalPlayerId, force);
    }
  }

  function renderAll() {
    state.renderCache.chatSig = "";
    state.renderCache.modalModSig = "";
    state.renderCache.modalInvSig = "";
    state.renderCache.acCfgSig = "";
    state.renderCache.auditSig = "";
    renderActiveTab(true);
  }

  async function refreshState(force = false) {
    if (!state.token) return;
    if (!force && (state.refreshInFlight || document.hidden || !state.autoRefresh)) return;
    if (state.refreshInFlight) return;
    state.refreshInFlight = true;
    try {
      const res = await apiFetch("/api/panel/state");
      if (res.user) state.user = res.user;
      state.serverOnline = Boolean(res.serverOnline);
      state.lastSyncAt = res.lastSyncAt || 0;
      state.snapshot = res.data || null;
      state.securityAlerts = res.securityAlerts || [];
      const isInitial = !state.initialStateLoaded;
      for (const r of res.recentResults || []) {
        if (r.commandId && !state.seenResultIds.has(r.commandId)) {
          state.seenResultIds.add(r.commandId);
          if (state.seenResultIds.size > 150) {
            state.seenResultIds.delete(state.seenResultIds.values().next().value);
          }
          const isOld = r.timestamp && state.sessionStartedAt && r.timestamp < state.sessionStartedAt - 10000;
          if (!isInitial && !isOld) {
            showToast(t("toast.server_msg", { msg: r.message }), Boolean(r.ok));
            state.consoleOutputs.unshift({
              timestamp: r.timestamp || Date.now(),
              ok: Boolean(r.ok),
              message: r.message || "",
            });
            if (state.consoleOutputs.length > 25) state.consoleOutputs.pop();
          }
        }
      }
      state.initialStateLoaded = true;
      renderActiveTab(false);
      if (state.activeTab === "tabAnalytics") {
        fetchAnalyticsHistory(false);
      }
    } catch {} finally {
      state.refreshInFlight = false;
    }
  }

  function startSession(token, user) {
    state.token = token;
    state.user = user;
    state.initialStateLoaded = false;
    state.sessionStartedAt = Date.now();
    state.seenResultIds.clear();
    state.consoleOutputs = [];
    localStorage.setItem(STORAGE_TOKEN, token);
    $("loginView").classList.add("hidden");
    $("appView").classList.remove("hidden");
    $("loginError").classList.add("hidden");
    refreshState(true);
    if (state.pollTimer) clearInterval(state.pollTimer);
    const interval = Math.max(3000, Number(window.FRONTIER_WEB_CONFIG?.pollIntervalMs) || 5000);
    state.pollTimer = setInterval(() => refreshState(false), interval);
  }

  async function downloadAuditExport(format) {
    try {
      const base = getApiBase();
      const res = await fetch(`${base}/api/panel/audit/export?format=${encodeURIComponent(format)}`, {
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = format === "csv" ? "frontier-audit.csv" : "frontier-audit.json";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (err) {
      showToast(t("toast.export_err", { msg: err.message }), false);
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    applyTheme(state.theme);
    applyLanguage(state.lang, false);
    $("relayUrlInput").value = state.relayUrl;
    await checkLocalLauncher();

    const toggleTheme = () => applyTheme(state.theme === "dark" ? "light" : "dark");
    const toggleLang = () => applyLanguage(state.lang === "fr" ? "en" : "fr", true);

    $("themeToggleBtn").addEventListener("click", toggleTheme);
    $("loginThemeBtn")?.addEventListener("click", toggleTheme);
    $("langToggleBtn").addEventListener("click", toggleLang);
    $("loginLangBtn")?.addEventListener("click", toggleLang);

    $("relayUrlInput").addEventListener("change", (e) => {
      state.relayUrl = e.target.value.trim().replace(/\/+$/, "");
      localStorage.setItem(STORAGE_RELAY, state.relayUrl);
    });

    $("saveLocalModeBtn").addEventListener("click", async () => {
      try {
        const mode = $("localModeSelect").value;
        const relayUrl = $("relayUrlInput").value.trim().replace(/\/+$/, "");
        await fetch("/api/local/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, relayUrl }),
        });
        showToast(t("toast.local_mode", { mode }), true);
      } catch (err) {
        showToast(t("toast.local_err", { msg: err.message }), false);
      }
    });

    $("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      $("loginError").classList.add("hidden");
      state.relayUrl = $("relayUrlInput").value.trim().replace(/\/+$/, "");
      if (state.relayUrl) localStorage.setItem(STORAGE_RELAY, state.relayUrl);
      const username = $("loginUser").value.trim();
      const password = $("loginPass").value;
      $("loginSubmitBtn").disabled = true;
      try {
        const data = await apiFetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        $("loginPass").value = "";
        startSession(data.token, data.user);
      } catch (err) {
        $("loginError").textContent = err.message || t("login.failed");
        $("loginError").classList.remove("hidden");
      } finally {
        $("loginSubmitBtn").disabled = false;
      }
    });

    $("logoutBtn").addEventListener("click", async () => {
      try {
        await apiFetch("/api/auth/logout", { method: "POST" });
      } catch {}
      forceLogout("");
    });

    $("refreshNowBtn").addEventListener("click", () => {
      refreshState(true);
      if (state.activeTab === "tabAnalytics") {
        fetchAnalyticsHistory(true);
      }
    });

    $("autoSyncToggleBtn")?.addEventListener("click", () => {
      state.autoRefresh = !state.autoRefresh;
      const btn = $("autoSyncToggleBtn");
      if (btn) {
        btn.textContent = state.autoRefresh ? "Auto-Sync: ON" : "Auto-Sync: PAUSE";
        btn.classList.toggle("oreui-btn-primary", state.autoRefresh);
        btn.classList.toggle("oreui-btn-gold", !state.autoRefresh);
      }
      if (state.autoRefresh) refreshState(true);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && state.token && state.autoRefresh) {
        refreshState(true);
      }
    });

    $("navList").addEventListener("click", (e) => {
      const btn = e.target.closest(".nav-btn");
      if (btn) switchTab(btn.getAttribute("data-tab"));
    });

    $("anSubtabBar")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".subtab-btn");
      if (btn) switchAnalyticsSub(btn.getAttribute("data-sub"));
    });

    $("anPeriodModes")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".period-mode-btn");
      if (!btn) return;
      state.anPeriodMode = btn.getAttribute("data-mode") || "week";
      if (state.anPeriodMode === "day") {
        fetchDayDetail(state.anAnchorDate);
      }
      renderAnalytics();
    });

    $("anPeriodPrev")?.addEventListener("click", () => {
      state.anAnchorDate = shiftAnchor(state.anPeriodMode, state.anAnchorDate, -1);
      state.anSelectedDay = state.anAnchorDate;
      state.anCalMonth = state.anAnchorDate.slice(0, 7);
      if (state.anPeriodMode === "day") fetchDayDetail(state.anAnchorDate);
      renderAnalytics();
    });

    $("anPeriodNext")?.addEventListener("click", () => {
      state.anAnchorDate = shiftAnchor(state.anPeriodMode, state.anAnchorDate, 1);
      state.anSelectedDay = state.anAnchorDate;
      state.anCalMonth = state.anAnchorDate.slice(0, 7);
      if (state.anPeriodMode === "day") fetchDayDetail(state.anAnchorDate);
      renderAnalytics();
    });

    $("anPeriodToday")?.addEventListener("click", () => {
      const today = todayUtcStr();
      state.anAnchorDate = today;
      state.anSelectedDay = today;
      state.anCalMonth = today.slice(0, 7);
      if (state.anPeriodMode === "day") fetchDayDetail(today);
      renderAnalytics();
    });

    $("anOpenCalendarBtn")?.addEventListener("click", () => {
      state.anCalMonth = (state.anSelectedDay || state.anAnchorDate).slice(0, 7);
      switchAnalyticsSub("anSubCalendar");
      renderAnalytics();
    });

    $("anDailyChart")?.addEventListener("click", (e) => {
      const col = e.target.closest(".chart-col-clickable");
      if (!col) return;
      const monthAttr = col.getAttribute("data-month");
      if (monthAttr) {
        state.anPeriodMode = "month";
        state.anAnchorDate = `${monthAttr}-01`;
        state.anSelectedDay = `${monthAttr}-01`;
        state.anCalMonth = monthAttr;
        renderAnalytics();
        return;
      }
      const dayAttr = col.getAttribute("data-day");
      if (!dayAttr) return;
      state.anSelectedDay = dayAttr;
      state.anCalMonth = dayAttr.slice(0, 7);
      if (state.anPeriodMode === "day") {
        state.anAnchorDate = dayAttr;
        fetchDayDetail(dayAttr);
        renderAnalytics();
      } else {
        switchAnalyticsSub("anSubCalendar");
        renderAnalytics();
      }
    });

    $("anCalPrevMonth")?.addEventListener("click", () => {
      state.anCalMonth = addUtcMonths(state.anCalMonth, -1);
      renderCalendarView();
    });

    $("anCalNextMonth")?.addEventListener("click", () => {
      const nextYm = addUtcMonths(state.anCalMonth, 1);
      if (nextYm <= todayUtcStr().slice(0, 7)) {
        state.anCalMonth = nextYm;
        renderCalendarView();
      }
    });

    $("anCalTodayBtn")?.addEventListener("click", () => {
      const today = todayUtcStr();
      state.anSelectedDay = today;
      state.anCalMonth = today.slice(0, 7);
      fetchDayDetail(today);
      renderCalendarView();
    });

    $("anCalDatePick")?.addEventListener("change", (e) => {
      const val = String(e.target.value || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
      state.anSelectedDay = val;
      state.anCalMonth = val.slice(0, 7);
      fetchDayDetail(val);
      renderCalendarView();
    });

    $("anCalendarGrid")?.addEventListener("click", (e) => {
      const cell = e.target.closest(".an-cal-cell[data-day]");
      if (!cell) return;
      const dayKey = cell.getAttribute("data-day");
      if (!dayKey) return;
      state.anSelectedDay = dayKey;
      if (dayKey.slice(0, 7) !== state.anCalMonth) {
        state.anCalMonth = dayKey.slice(0, 7);
      }
      fetchDayDetail(dayKey);
      renderCalendarView();
    });

    $("anDayToWeekBtn")?.addEventListener("click", () => {
      state.anPeriodMode = "week";
      state.anAnchorDate = state.anSelectedDay || todayUtcStr();
      switchAnalyticsSub("anSubExec");
      renderAnalytics();
    });

    $("anDayToMonthBtn")?.addEventListener("click", () => {
      state.anPeriodMode = "month";
      state.anAnchorDate = state.anSelectedDay || todayUtcStr();
      switchAnalyticsSub("anSubExec");
      renderAnalytics();
    });

    $("anDayExportBtn")?.addEventListener("click", () => {
      exportSelectedDayJson(state.anSelectedDay || todayUtcStr());
    });

    document.querySelectorAll(".filter-player-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.playerFilter = btn.getAttribute("data-filter");
        document.querySelectorAll(".filter-player-btn").forEach((b) => b.classList.remove("oreui-btn-primary"));
        btn.classList.add("oreui-btn-primary");
        renderPlayersTable();
      });
    });

    $("playerSearchInput").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderPlayersTable();
    });

    $("playersTableBody").addEventListener("click", (e) => {
      const btn = e.target.closest(".open-player-btn");
      if (!btn) return;
      state.modalPlayerId = btn.getAttribute("data-pid");
      $("playerModal").classList.remove("hidden");
      renderPlayerModal(state.modalPlayerId);
    });

    $("anTopPlayersBody")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".open-player-btn");
      if (!btn) return;
      state.modalPlayerId = btn.getAttribute("data-pid");
      $("playerModal").classList.remove("hidden");
      renderPlayerModal(state.modalPlayerId);
    });

    $("anChurnBody")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".open-player-btn");
      if (!btn) return;
      state.modalPlayerId = btn.getAttribute("data-pid");
      $("playerModal").classList.remove("hidden");
      renderPlayerModal(state.modalPlayerId);
    });

    $("exportStatsJsonBtn")?.addEventListener("click", () => exportAnalytics("json"));
    $("exportStatsCsvBtn")?.addEventListener("click", () => exportAnalytics("csv"));

    $("closePlayerModalBtn").addEventListener("click", () => {
      state.modalPlayerId = null;
      $("playerModal").classList.add("hidden");
    });

    $("modalModActions").addEventListener("click", (e) => {
      const btn = e.target.closest(".modal-act");
      if (!btn || !state.modalPlayerId) return;
      const act = btn.getAttribute("data-act");
      const targetId = state.modalPlayerId;
      if (act === "freeze" || act === "unfreeze" || act === "unmute" || act === "unban" || act === "ac_reset_vl") {
        return sendAction(act, { targetId });
      }
      if (act === "mute") {
        return sendAction("mute", {
          targetId,
          durationMs: Number($("mMuteDur")?.value) || 0,
          reason: $("mMuteReason")?.value || "",
        });
      }
      if (act === "kick") {
        return sendAction("kick", { targetId, reason: $("mKickReason")?.value || "" });
      }
      if (act === "set_status") {
        return sendAction("set_status", { targetId, status: $("mStatusVal")?.value || "Good Standing" });
      }
      if (act === "ban_apply") {
        const dur = Number($("mBanDur")?.value) || 0;
        const reason = $("mBanReason")?.value || "Banned via Web Panel";
        return sendAction(dur > 0 ? "tempban" : "ban", { targetId, durationSeconds: dur, reason });
      }
      if (act === "tp_coords") {
        return sendAction("tp_coords", {
          targetId,
          x: Number($("mTpX")?.value),
          y: Number($("mTpY")?.value),
          z: Number($("mTpZ")?.value),
          dimension: $("mTpDim")?.value || "minecraft:overworld",
        });
      }
    });

    $("btnInvGive").addEventListener("click", () => {
      if (!state.modalPlayerId) return;
      const itemId = $("invGiveItem").value.trim();
      const amount = Number($("invGiveQty").value) || 1;
      if (itemId) sendAction("inv_give", { targetId: state.modalPlayerId, itemId, amount });
    });

    $("btnInvClear").addEventListener("click", () => {
      if (state.modalPlayerId && confirm(t("modal.confirm_clear_inv"))) {
        sendAction("inv_clear", { targetId: state.modalPlayerId });
      }
    });

    $("modalInvGrid").addEventListener("click", (e) => {
      const slotEl = e.target.closest(".inv-slot[data-slot]");
      if (!slotEl || !state.modalPlayerId || (state.user?.staffLevel || 0) < 2) return;
      const slot = Number(slotEl.getAttribute("data-slot"));
      if (confirm(t("modal.confirm_rm_slot", { slot }))) {
        sendAction("inv_remove", { targetId: state.modalPlayerId, slot });
      }
    });

    $("chatSendForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $("chatMessageInput").value.trim();
      if (!msg) return;
      $("chatMessageInput").value = "";
      sendAction("chat_send", { message: msg });
    });

    $("broadcastForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const header = $("broadcastHeader").value.trim() || "ANNONCE";
      const message = $("broadcastMessage").value.trim();
      if (!message) return;
      $("broadcastMessage").value = "";
      sendAction("broadcast", { header, message });
    });

    $("acGlobalForm").addEventListener("submit", (e) => {
      e.preventDefault();
      sendAction("ac_update_settings", {
        enabled: $("acCfgEnabled").checked,
        staffAlerts: $("acCfgAlerts").checked,
        exemptStaff: $("acCfgExempt").checked,
        purgeLocatorMaps: $("acCfgMaps").checked,
        purgeShulkerAndEnder: $("acCfgShulkers").checked,
        hideNametagByDistance: $("acCfgHideTag").checked,
        nametagMaxDistance: Number($("acCfgDist").value) || 16,
      });
    });

    document.querySelectorAll(".ac-maint-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const op = b.getAttribute("data-op");
        if (confirm(t("ac.confirm_maint", { op }))) {
          sendAction("ac_maintenance", { op });
        }
      });
    });

    $("acModulesBody").addEventListener("click", (e) => {
      const btn = e.target.closest(".save-ac-mod-btn");
      if (!btn) return;
      const tr = btn.closest("tr[data-mod]");
      sendAction("ac_update_module", {
        moduleId: tr.getAttribute("data-mod"),
        enabled: tr.querySelector(".mod-enabled").checked,
        action: tr.querySelector(".mod-action").value,
        maxVl: Number(tr.querySelector(".mod-vl").value) || 5,
      });
    });

    $("btnProgXp").addEventListener("click", () => {
      const targetId = $("progTargetSelect").value;
      if (targetId) sendAction("prog_xp", { targetId, amount: Number($("progXpAmount").value) || 100 });
    });
    $("btnProgRank").addEventListener("click", () => {
      const targetId = $("progTargetSelect").value;
      if (targetId) sendAction("prog_rank", { targetId, rankId: $("progRankSelect").value, equip: true });
    });
    $("btnProgEco").addEventListener("click", () => {
      const targetId = $("progTargetSelect").value;
      if (targetId) {
        sendAction("prog_economy", {
          targetId,
          bankBalance: Number($("progCoinsInput").value) || 0,
          frontierTokens: Number($("progTokensInput").value) || 0,
        });
      }
    });
    $("btnProgKey").addEventListener("click", () => {
      const targetId = $("progTargetSelect").value;
      if (targetId) {
        sendAction("prog_key", {
          targetId,
          rarity: $("progKeyRarity").value,
          count: Number($("progKeyCount").value) || 1,
        });
      }
    });
    $("btnProgResetPass").addEventListener("click", () => {
      const targetId = $("progTargetSelect").value;
      if (targetId && confirm(t("prog.confirm_reset_pass"))) {
        sendAction("prog_reset_pass", { targetId });
      }
    });

    $("codeCreateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      sendAction("code_upsert", {
        code: $("codeName").value.trim(),
        maxUses: Number($("codeMaxUses").value) || 0,
        tokens: Number($("codeTokens").value) || 0,
        coins: Number($("codeCoins").value) || 0,
        xp: Number($("codeXp").value) || 0,
        itemId: $("codeItem").value.trim(),
        itemCount: Number($("codeItemCount").value) || 0,
        rankId: $("codeRank").value,
      });
    });

    $("codesTableBody").addEventListener("click", (e) => {
      const tgl = e.target.closest(".code-toggle-btn");
      if (tgl) return sendAction("code_toggle", { code: tgl.getAttribute("data-code") });
      const del = e.target.closest(".code-del-btn");
      if (del && confirm(t("codes.confirm_del"))) {
        sendAction("code_delete", { code: del.getAttribute("data-code") });
      }
    });

    $("staffTableBody").addEventListener("click", (e) => {
      const btn = e.target.closest(".staff-web-btn");
      if (!btn) return;
      const act = btn.getAttribute("data-act");
      const targetId = btn.getAttribute("data-pid");
      let reason = "";
      if (act === "staff_revoke_web") {
        reason = prompt(t("staff.prompt_revoke"), t("staff.prompt_revoke_default")) || "";
      }
      sendAction(act, { targetId, reason });
    });

    $("promoteStaffForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const targetId = $("promotePlayerSelect").value;
      const nextLevel = Number($("promoteLevelSelect").value);
      if (targetId) sendAction("staff_set_role", { targetId, nextLevel, syncBadge: true });
    });

    $("protectionsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      sendAction("protections_update", {
        autoDeop: $("protAutoDeop").checked,
        restrictions: $("protRestrictions").checked,
      });
    });

    $("btnDeopNow").addEventListener("click", () => {
      if (confirm(t("prot.confirm_deop"))) {
        sendAction("protections_update", { deopNow: true });
      }
    });

    document.querySelectorAll(".quick-cmd-btn").forEach((b) => {
      b.addEventListener("click", () => {
        sendAction("quick_command", { preset: b.getAttribute("data-preset") });
      });
    });

    $("consoleCmdForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const cmd = $("consoleCmdInput").value.trim();
      if (!cmd) return;
      $("consoleCmdInput").value = "";
      sendAction("console_cmd", { command: cmd });
    });

    $("exportJsonBtn").addEventListener("click", () => downloadAuditExport("json"));
    $("exportCsvBtn").addEventListener("click", () => downloadAuditExport("csv"));

    if (state.token) {
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.user) startSession(state.token, res.user);
      } catch {}
    }
  });
})();
