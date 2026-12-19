# Bus 194 — Course Combat Arcade 3D à Antananarivo

Jeu de course-combat arcade en 3D (Three.js + React + TypeScript) inspiré de la vraie **ligne 194 d'Antananarivo** (Mercedes-Benz Sprinter, Mazda et Boeing bicolores jaune bouton d'or). Affrontez 5 rivaux dans le trafic tananarivien à travers 3 branches authentiques, avec monuments vérifiés, météo dynamique, voix malgaches en synthèse vocale et audio 100 % procédural Web Audio API.

---

## Sommaire

1. [Les 3 branches réelles Bus 194](#les-3-branches-réelles-bus-194)
2. [Monuments, entreprises et eau logique](#monuments-entreprises-et-eau-logique)
3. [Architecture d'Antananarivo](#architecture-dantananarivo)
4. [Modes de jeu, météo et difficulté](#modes-de-jeu-météo-et-difficulté)
5. [Power-ups, Garage et Trophées](#power-ups-garage-et-trophées)
6. [Commandes clavier](#commandes-clavier)
7. [Audio procédural (Web Audio API)](#audio-procédural-web-audio-api)
8. [Catalogue complet des voix malgaches (34 événements / 60 répliques)](#catalogue-complet-des-voix-malgaches)
9. [Installation et scripts](#installation-et-scripts)
10. [Architecture du projet](#architecture-du-projet)

---

## Les 3 branches réelles Bus 194

Chaque boucle fait **840 m** (3 tours en mode Course) avec un **départ commun plat** (`Andranomena` → pont métallique étroit **Pont de Tetezana / Ambodimita**, demi-largeur réduite de `13,5 m` à `8,4 m`), puis des courbes, plats, montées et descentes propres à chaque branche.

| Branche | Couleur / Bus | Itinéraire principal | Stats (Vitesse / Blindage / Maniabilité) | Relief & particularités |
| :--- | :--- | :--- | :--- | :--- |
| **194 BLEU** | `#1557B0` · Sprinter | Andranomena ↔ Mausolée via Analamahitsy & Nanisana | `92` / `68` / `94` · `100 PV` | Montée d'Ambohimanarina, descente d'Alarobia, chicane vallonnée Analamahitsy → Nanisana, forte côte Ampasampito / Fort Duchesne |
| **194 ROUGE** | `#C81D25` · Mazda | Andranomena ↔ Mausolée via Ankorondrano & Ambodivona | `82` / `84` / `80` · `125 PV` | Virage en montée vers Ambohimanarina, grand boulevard plat d'Ankorondrano en S, montée Ambodivona / Behoririka |
| **194 VERT** | `#1B7A43` · Boeing | Andranomena ↔ Antanimora via Route Digue & Anosy | `74` / `96` / `70` · `160 PV` | Longue ligne plate **Route Digue** longeant l'Ikopa, virage Gare Maki, contournement du Lac Anosy, avenue Soarano / Analakely, forte **Côte d'Ambanidia** |

### Arrêts officiels par branche

- **194 Bleu** : Terminus Andranomena → Ambodimita (Tetezana / Antanimalalaka) → Anosisoa (Magasin M / Pompe) → Ambohimanandray → Antanety (Fokontany) → Ambohimanarina (Pharmacie) → Anosivavaka (Bassin / Sampanana) → Alarobia (Tsarasaotra / Sanifer / Morarano) → Analamahitsy (Cité / Percepteur) → Nanisana (Capitonnage / PMU / Pompe / Sapin) → Ampasampito (Assurance / Rond-Point / Météo) → Fort Duchesne (Gendarmerie / Tsenakely) → Terminus Primus Mausolée.
- **194 Rouge** : Terminus Andranomena → Ambodimita → Anosisoa → Ambohimanarina → Anosivavaka → Alarobia (Andraharo / STAR) → Ankorondrano (Tour Redland / Savonnerie / Yas / Orange) → Ambodivona (Tana Water Front / BFV-SG) → Manjakaray / Anjanahary → Behoririka / Andravoahangy → Ampasampito → Terminus Primus Mausolée.
- **194 Vert** : Terminus 194 Andranomena → Ambodimita (Tetezana — Bifurcation Digue) → Ambodihady — Route Digue (Ikopa) → Score Digue → Gare Maki (Andohatapenaka / 67 Ha) → Anosy / Mahamasina (Lac Anosy) → Soarano / ODC Orange → Analakely (Kianja de l'Indépendance) → Ambanidia (Pompe) → Ambatoroka (Fiangonana / Sampanana) → Antsakaviro → Terminus 194 Antanimora.

---

## Monuments, entreprises et eau logique

Les plans d'eau sont placés uniquement là où ils existent réellement :
- **Rivière Ikopa** : longe la **Route Digue** uniquement sur **194 Vert** (plus une courte traversée perpendiculaire sous le Pont de Tetezana commun).
- **Lac Anosy** : uniquement sur **194 Vert** (avec l'Anjely Volamena).
- **Bassin décoratif Tana Water Front** : uniquement sur **194 Rouge**.

| Branche(s) | Monument / Entreprise | Quartier | Remarques |
| :--- | :--- | :--- | :--- |
| Bleu & Rouge | **JOVENA** | Anosisoa | Station-service |
| Bleu & Rouge | **MAUSOLÉE** | Mausolée / Avaradoha | Monument au rond-point |
| Bleu | **SANIFER** | Alarobia | Showroom |
| Bleu | **GALANA** | Analamahitsy | Station-service |
| Bleu | **BNI MADAGASCAR** | Nanisana | Banque |
| Rouge | **STAR MADAGASCAR / THB** | Andraharo | Brasserie avec silos inox et slogan **« SOA NY FIARAHATSIKA »** |
| Rouge | **SAVONNERIE TROPICALE** | Ankorondrano | Zone industrielle |
| Rouge | **TOUR REDLAND** | Ankorondrano | Tour vitrée et façade illuminée la nuit |
| Rouge | **TANA WATER FRONT** | Ambodivona | Centre commercial + petit bassin |
| Rouge | **YAS / TELMA** | Ankorondrano | Campus Axian |
| Rouge | **ORANGE MADAGASCAR** | Ankorondrano | Siège |
| Rouge | **SANIFER** | Ankorondrano | Showroom |
| Rouge | **SOCIÉTÉ GÉNÉRALE (BFV-SG)** | Ambodivona | Banque |
| Vert | **RIVIÈRE IKOPA · DIGUE** | Route Digue | Rivière latérale à gauche |
| Vert | **SCORE DIGUE** | Route Digue | Hypermarché |
| Vert | **GALANA DIGUE** | Andohatapenaka | Station-service |
| Vert | **GARE MAKI** | Andohatapenaka | Terminal routier national |
| Vert | **LAC ANOSY** | Anosy / Mahamasina | Lac et monument |
| Vert | **GARE DE SOARANO & ODC** | Soarano | Architecture historique + Orange Digital Center |
| Vert | **KIANJA DE L'INDÉPENDANCE** | Analakely | Parvis et Lapan'ny Tanàna |
| Vert | **BNI MADAGASCAR** | Ambanidia | Banque |

En fond panoramique sur la colline : le **Rova d'Antananarivo** et le lettrage **ANTANANARIVO**, qui s'illuminent la nuit et au coucher du soleil. Les panneaux publicitaires **THB** affichent le slogan **« SOA NY FIARAHATSIKA »**.

---

## Architecture d'Antananarivo

Les maisons des quartiers et collines reprennent le style ***trano gasy*** des Hautes Terres :
- Enduits majoritairement **blancs, ivoire et crème** (~70 %), nuances sable/pêche/ocre (~20 %) et rares accents brique ou ardoise (~10 %).
- **Toits à deux pentes** foncés (bordeaux, brun rouille, zinc, tôle) avec **lucarnes**, ainsi que des immeubles à **terrasse béton plate**.
- **Varangues à colonnes blanches**, fenêtres hautes et étroites (éclairées chaleureusement en mode Soir/Nuit) et enseignes de rez-de-chaussée sobres.

---

## Modes de jeu, météo et difficulté

### Modes de jeu
- **Course 3 Tours** (`course`) : 3 tours contre 5 rivaux Bus 194.
- **Service Express** (`express`) : 75 s au départ, **+8 s** par arrêt desservi.
- **Élimination** (`elimination`) : le dernier du classement est éliminé toutes les **22 s**.

### Trafic / Difficulté
- **Fluide** : `14` véhicules, agressivité IA `0.7` (Dimanche matin).
- **Heure de pointe** : `26` véhicules, agressivité IA `1.0`.
- **Infernal** : `40` véhicules, agressivité IA `1.35` (Embouteillage total).

### Météo & ambiance
- **Jour** (`day`) : Soleil des Hautes Terres (adhérence `100 %`).
- **Soir** (`sunset`) : Coucher de soleil sur le Rova, phares et façades allumés.
- **Pluie** (`rain`) : Pluie tropicale, essuie-glaces, phares allumés, **adhérence réduite (`78 %`)**.
- **Nuit** (`night`) : Nuit sur Antananarivo, Rova, Tour Redland, entreprises et fenêtres illuminés.

### Caméras
- **Poursuite** (`chase`), **Proche** (`close`), **Capot** (`hood`).

---

## Power-ups, Garage et Trophées

### 5 Power-ups
| Objet | Effet |
| :--- | :--- |
| **Missile Explosif** (`missile`) | Projectile offensif sur les rivaux |
| **Klaxon Onde de Choc** (`shockwave`) | Repousse les véhicules proches |
| **Nitro Fandehanana Mafy** (`nitro`) | Grosse accélération temporaire |
| **Pare-buffle Bélier** (`shield`) | Blindage et impact renforcé |
| **Fumée Diesel Noire** (`smoke`) | Écran de fumée derrière le bus |

### Garage (monnaie : Ariary `Ar`)
- **Améliorations (3 niveaux chacune)** : Moteur Diesel Turbo, Pare-buffle Renforcé, Pneus & Freins, Carrosserie Acier.
- **Personnalisation** :
  - Klaxons : *Klaxon Classique* (gratuit), *Trompe Air Double* (`1 500 Ar`), *Mélodie Taxi-be* (`2 800 Ar`).
  - Autocollants : *Standard 194* (gratuit), *Fihavanana* (`1 200 Ar`), *Tsara Tsara* (`2 000 Ar`).
  - Équipements : Galerie de toit (`1 800 Ar`), Feux LED (`1 400 Ar`).

### 7 Trophées
- **Premier Service** (`500 Ar`) : Terminer une course Bus 194.
- **Tompondaka de Tana** (`1 500 Ar`) : Finir 1er ou dernier survivant.
- **As du Slalom** (`1 200 Ar`) : Atteindre un combo x4 en course.
- **Pare-buffle Impitoyable** (`1 800 Ar`) : Mettre 3 rivaux K.O. au total.
- **Plein Complet** (`1 400 Ar`) : Embarquer 20 passagers au total.
- **Cap sur la Pluie** (`1 300 Ar`) : Terminer une course sous la pluie.
- **Patron de la Ligne** (`2 000 Ar`) : Accumuler 10 000 Ar en poche.

*(La progression, les améliorations et les préférences sont sauvegardées en local via `localStorage`.)*

---

## Commandes clavier

| Touche | Action |
| :--- | :--- |
| `Z / Q / S / D` ou `Flèches` | Conduire (accélérer, freiner, tourner) |
| `Espace` | Drift (avec turbo en sortie de virage) |
| `H` | Klaxon (écarte aussi les piétons qui traversent) |
| `E` ou `Entrée` | Activer le power-up sélectionné |
| `1` / `2` / `3` | Choisir un emplacement power-up |
| `C` ou `Tab` | Changer d'emplacement power-up |
| `L` | Changer de branche (`194 Bleu` ↔ `Rouge` ↔ `Vert`) |
| `T` | Changer la météo (`Jour` / `Soir` / `Pluie` / `Nuit`) |
| `V` | Changer la caméra (`Poursuite` / `Proche` / `Capot`) |
| `R` | Activer / couper la radio Salegy |
| `M` | Muet global |
| `P` ou `Échap` | Pause / Reprendre |
| `Entrée` / `Espace` *(menu)* | Lancer la course |

Des contrôles tactiles sont aussi prévus sur mobile.

---

## Audio procédural & Musiques MP3 (`public/voices/`)

Le jeu combine un synthétiseur Web Audio API (`src/game/audio.ts`) et un **lecteur automatique de fichiers MP3** depuis `public/voices/` (auto-détectés par `manifest.json` en dev et au build Vite, sans aucune erreur 404 pour les clips pas encore ajoutés) :

- **Musique Menu / Choix de trajet** : `public/voices/menu_music.mp3` (thème découverte 120 BPM stéréo, **32 s** en boucle).
- **Musique Garage / Atelier** : `public/voices/garage_music.mp3` (groove atelier 94 BPM stéréo, **20,5 s** en boucle).
- **Effets d'interface** : transitions sonores lors du choix de trajet, mode, météo, difficulté et achats au garage (+ préécoute du klaxon choisi).
- **Moteur diesel** continu & **crissement de pneus** en drift.
- **Radio Salegy 6/8** en course (kick, kayamba, basse, guitare/kabosy ~138 BPM).
- **3 klaxons** : classique double ton, trompe air poids lourd, mélodie taxi-be.
- **Compte à rebours façon Blur** : `3`, `2`, `1` montants et `GO !` explosif.
- **Cues de fin massifs** : `playVictoryFanfare()`, `playArrivalFinish()`, `playEliminatedFail()`, `playRivalEliminatedHit()`.
- **Voix personnalisées + secours TTS** : tout fichier `<event>_<n>.mp3` déposé dans `public/voices/` (ex. `start_1.mp3`) remplace automatiquement la synthèse vocale correspondante. Tant qu'un fichier manque, la voix TTS (`mg` ou `fr-FR`) prend le relais.

---

## Catalogue complet des voix malgaches

Défini dans `src/game/voices.ts`. Le jeu compte **34 événements vocaux** regroupant **60 fichiers MP3** (**58 phrases uniques**, car *« Marary litia ! »* et *« Mikisaha fa zaho maika ! »* sont partagées entre deux événements).

- **Dossier cible** : `public/voices/`
- **Cooldown global** : `1,85 s` (`GLOBAL_VOICE_COOLDOWN_MS = 1850`).
- **Priorités** : `1` (mineure), `2` (normale), `3` (forte — peut interrompre une réplique moins prioritaire).

| # | Événement (`VoiceEventKey`) | Badge HUD | Priorité | Cooldown | Fichiers attendus & répliques exactes |
| ---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `start` | Départ | 3 | 5,0 s | `start_1.mp3` : « Lasa tsika zalah ! »<br>`start_2.mp3` : « Alefa Bus 194 zalah ! » |
| 2 | `traffic_jam` | Bouchon | 1 | 14,0 s | `traffic_jam_1.mp3` : « Trop be le embouteillage ! »<br>`traffic_jam_2.mp3` : « Bouchon be eto Tana e ! » |
| 3 | `enemy_fire` | Alerte tir | 2 | 4,5 s | `enemy_fire_1.mp3` : « Marary litia ! »<br>`enemy_fire_2.mp3` : « Tandremo misy tifitra ! » |
| 4 | `enemy_hit` | Touché | 3 | 3,5 s | `enemy_hit_1.mp3` : « Marary litia ! »<br>`enemy_hit_2.mp3` : « Aiza ny frein e ! » |
| 5 | `player_fire` | Tir | 2 | 3,0 s | `player_fire_1.mp3` : « Mikisaha fa zaho maika ! »<br>`player_fire_2.mp3` : « Miala eo fa tifiriko ! » |
| 6 | `shockwave` | Onde de choc | 2 | 3,5 s | `shockwave_1.mp3` : « Mikisaha fa zaho maika ! »<br>`shockwave_2.mp3` : « Miala daholo ry zareo ! » |
| 7 | `horn` | Klaxon | 1 | 3,5 s | `horn_1.mp3` : « Miala fa ho avy ! »<br>`horn_2.mp3` : « Mitanila ry zareo ! » |
| 8 | `nitro` | Nitro | 2 | 4,0 s | `nitro_1.mp3` : « Fandehanana mafy ! »<br>`nitro_2.mp3` : « Alefa fa maika ! » |
| 9 | `shield` | Blindage | 2 | 4,0 s | `shield_1.mp3` : « Tsy matahotra ! »<br>`shield_2.mp3` : « Vy be ity bus ity ! » |
| 10 | `smoke` | Fumée | 1 | 4,5 s | `smoke_1.mp3` : « Setroka be ao aoriana ! »<br>`smoke_2.mp3` : « Tsy mahita lalana ry zareo ! » |
| 11 | `ko` | K.O. | 3 | 2,2 s | `ko_1.mp3` : « Maty izy ! »<br>`ko_2.mp3` : « Voa ilay zalah ! » |
| 12 | `repair` | Garage | 2 | 4,5 s | `repair_1.mp3` : « Atao tsara ny bus ! »<br>`repair_2.mp3` : « Salama tsara indray ! » |
| 13 | `crash` | Choc | 1 | 4,8 s | `crash_1.mp3` : « Aza voadona ! »<br>`crash_2.mp3` : « Misy loza ! » |
| 14 | `low_hp` | Carrosserie | 2 | 12,0 s | `low_hp_1.mp3` : « Potika ny bus e ! »<br>`low_hp_2.mp3` : « Mitandrema ry zalah ! » |
| 15 | `route_switch` | Trajet 194 | 2 | 2,0 s | `route_switch_1.mp3` : « Niova lalana tsika ! »<br>`route_switch_2.mp3` : « Trajet vaovao zalah ! » |
| 16 | `bonus` | Bonus | 1 | 4,2 s | `bonus_1.mp3` : « Bonus tsara be ! »<br>`bonus_2.mp3` : « Misy fitaovana ! » |
| 17 | `final_lap` | Dernier tour | 3 | 15,0 s | `final_lap_1.mp3` : « Fihodinana farany zalah ! » |
| 18 | `victory` | Victoire | 3 | 3,0 s | `victory_1.mp3` : « Nandresy tsika ! Tompondaka ! » |
| 19 | `finish` | Arrivée | 3 | 3,0 s | `finish_1.mp3` : « Tonga ihany tsika zalah ! » |
| 20 | `eliminated` | Hors course | 3 | 3,0 s | `eliminated_1.mp3` : « Vita ny bus e... » |
| 21 | `passenger` | Passagers | 2 | 3,8 s | `passenger_1.mp3` : « Tongasoa ! Misy toerana ! »<br>`passenger_2.mp3` : « Mandehana faingana zalah ! » |
| 22 | `pothole` | Nid-de-poule | 1 | 5,5 s | `pothole_1.mp3` : « Lavaka be ny lalana ! »<br>`pothole_2.mp3` : « Aza mandeha mafy eto e ! » |
| 23 | `drift_boost` | Turbo drift | 2 | 4,5 s | `drift_boost_1.mp3` : « Mirehitra ny kodiarana ! »<br>`drift_boost_2.mp3` : « Tsara be ny virage ! » |
| 24 | `weather_rain` | Météo | 2 | 5,0 s | `weather_rain_1.mp3` : « Avy ny orana e, malama ! » |
| 25 | `weather_night` | Météo | 2 | 5,0 s | `weather_night_1.mp3` : « Lasa alina tsika, areheto ny jiro ! » |
| 26 | `weather_sunset` | Météo | 2 | 5,0 s | `weather_sunset_1.mp3` : « Tsara ny masoandro mody eo amin’ny Rova ! » |
| 27 | `near_miss` | Frôlement | 1 | 3,2 s | `near_miss_1.mp3` : « Voatazona tsara ! »<br>`near_miss_2.mp3` : « Kely sisa e ! » |
| 28 | `elimination_cut` | Élimination | 3 | 4,0 s | `elimination_cut_1.mp3` : « Misy voaroaka ! Alefa ! »<br>`elimination_cut_2.mp3` : « Aza mijanona farany ! » |
| 29 | `express_bonus` | Express +8s | 2 | 4,0 s | `express_bonus_1.mp3` : « Mbola manam-potoana tsika ! »<br>`express_bonus_2.mp3` : « Faingana zalah ! » |
| 30 | `pedestrian` | Piéton ! | 2 | 4,2 s | `pedestrian_1.mp3` : « Tandremo olona miampita ! »<br>`pedestrian_2.mp3` : « Mitanila e ! » |
| 31 | `pedestrian_cleared` | Klaxon OK | 1 | 3,5 s | `pedestrian_cleared_1.mp3` : « Misaotra e ! Maika izahay ! » |
| 32 | `roadwork` | Travaux | 2 | 5,5 s | `roadwork_1.mp3` : « Misy asa lalana eto ! »<br>`roadwork_2.mp3` : « Déviation zalah ! » |
| 33 | `speed_bump` | Dos-d’âne | 1 | 5,0 s | `speed_bump_1.mp3` : « Dos-d’âne be e ! »<br>`speed_bump_2.mp3` : « Tsindrio ny frein ! » |
| 34 | `bridge` | Pont Ikopa | 2 | 12,0 s | `bridge_1.mp3` : « Tetezana tery ny Ikopa ! »<br>`bridge_2.mp3` : « Mitandrema eo ambonin’ny tetezana ! » |

---

## Installation et scripts

```bash
npm install
npm run dev       # Lance le serveur de développement Vite sur le port 3000
npm run lint      # Vérification TypeScript (tsc --noEmit)
npm run build     # Build de production dans dist/
npm run preview   # Prévisualise le build de production
npx tsx --test src/game/rules.test.ts   # Exécute les tests unitaires
```

---

## Architecture du projet

```text
src/
├── App.tsx                    # Orchestration UI & moteur de jeu
├── index.css                  # Styles Tailwind CSS
├── components/
│   ├── StartScreen.tsx        # Écran titre, choix trajet / mode / météo / trafic
│   ├── GameHud.tsx            # HUD en course (radar, arrêts, bulle vocale, power-ups)
│   ├── GarageModal.tsx        # Améliorations, klaxons, autocollants, trophées
│   ├── PauseModal.tsx         # Menu pause et mixage audio
│   ├── EndScreen.tsx          # Classement final et gains en Ariary
│   └── PowerupIcons.tsx       # Icônes des 5 power-ups
└── game/
    ├── engine.ts              # Moteur Three.js, physique, IA, collisions et boucle de jeu
    ├── config.ts              # Routes 194, profils bus, modes, météo, garage, trophées
    ├── track.ts               # Géométrie réelle des 3 routes (courbes, pentes, pont, Ikopa)
    ├── routeData.ts           # Registre vérifié des monuments, entreprises et plans d'eau
    ├── landmarks.ts           # Modèles 3D des monuments principaux
    ├── landmarksExtra.ts      # Entreprises et bâtiments détaillés (dont STAR / THB)
    ├── meshes.ts              # Bus, véhicules et maisons trano gasy blanches d'Antananarivo
    ├── textures.ts            # Textures procédurales, panneaux et enseignes (THB, etc.)
    ├── audio.ts               # Synthétiseur Web Audio API & lecture vocale TTS
    ├── voices.ts              # Catalogue des 34 événements vocaux malgaches et règles de cooldown
    ├── rules.ts               # Logique pure de scoring, progression et règles
    ├── rules.test.ts          # Suite de tests unitaires (node:test)
    └── storage.ts             # Sauvegarde locale (localStorage)
```
