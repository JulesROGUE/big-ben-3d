<p align="center">
  <img src="docs/banner.png" alt="Big Ben 3D : l'Elizabeth Tower de Londres reproduite en 3D, uniquement en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/big-ben-3d/releases/latest"><img alt="Version" src="https://img.shields.io/github/v/release/JulesROGUE/big-ben-3d?label=version&color=6750A4"></a>
  <img alt="Windows · Linux" src="https://img.shields.io/badge/plateformes-Windows%20%C2%B7%20Linux-2ea44f">
  <img alt="Three.js + Electron" src="https://img.shields.io/badge/Three.js%20%2B%20Electron-r187%20%C2%B7%2045-111111?logo=threedotjs">
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-blue">
</p>

<p align="center"><b>Big Ben, l'horloge la plus célèbre de Londres, reconstruite pièce par pièce en Three.js :<br>aucun modèle 3D, aucune texture téléchargée, seulement du code.</b></p>

<p align="center"><a href="https://github.com/JulesROGUE/big-ben-3d/releases/latest"><b>⬇️ Télécharger pour Windows ou Linux</b></a></p>

---

## L'idée

Le défi : reproduire l'**Elizabeth Tower** (Big Ben), construite de 1843 à 1859 sur les plans de Charles Barry et d'Augustus Pugin, **uniquement avec du code**, avec l'aide de l'IA. Chaque pierre, chaque lucarne, chaque aiguille est une géométrie Three.js ; les décors (panneaux gothiques, cadrans, inscription latine, écus) sont dessinés en code sur des `<canvas>`.

Pour que le résultat ressemble vraiment à la tour, le modèle a été **calé sur des photos réelles** (Wikimedia Commons) : les hauteurs de chaque niveau ont été mesurées sur une vue ouest et une vue nord, en prenant pour étalons la largeur du fût (12,2 m) et le centre des cadrans (54,9 m). Les captures ci-dessous ont ensuite été comparées aux photos prises sous le même angle.

C'est une reproduction **stylisée** : fidèle aux proportions et aux éléments qui rendent la tour reconnaissable, pas un relevé architectural.

## Aperçu

<p align="center">
  <img src="docs/screenshots/facade.png" alt="Vue depuis Bridge Street, au nord-ouest" width="49%">
  <img src="docs/screenshots/horloge.png" alt="Gros plan sur les cadrans, le beffroi et la flèche" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/aerien.png" alt="Vue plongeante depuis la rive sud de la Tamise" width="49%">
  <img src="docs/screenshots/nuit.png" alt="Ambiance de nuit : façades dorées et cadrans éclairés" width="49%">
</p>
<p align="center">
  <img src="docs/screenshots/pont.png" alt="Vue depuis le pont de Westminster" width="49%">
</p>

## Références visuelles

Le modèle a été mesuré et comparé à ces images. Elles restent sur Wikimedia Commons sous leurs licences respectives : **elles ne sont pas redistribuées** dans ce dépôt ni dans l'application.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
|---|---|
| [Elizabeth Tower, vue ouest](https://commons.wikimedia.org/wiki/File:Elizabeth_Tower,_Palace_of_Westminster_-_west_view.jpg) | Hauteur de chaque niveau (fût, horloge, beffroi, toiture, lanterne, flèche), cordons tous les ~9,8 m, rapport cadran / largeur du fût (≈ 0,57) |
| [Elizabeth Tower et façade nord du palais](https://commons.wikimedia.org/wiki/File:Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg) | Cadrans restaurés (blanc opalin et bleu de Prusse), 6 arcades du beffroi, 3 rangs de lucarnes, point de vue « Façade » |
| [Elizabeth Tower, juin 2022](https://commons.wikimedia.org/wiki/File:Elizabeth_Tower,_June_2022.jpg) | Cadre carré doré, écoinçons à rosaces bleues, frise d'écus, lanterne dorée, pinacles d'angle à croix |
| [Big Ben, gros plan](https://commons.wikimedia.org/wiki/File:Big_Ben_London_closeup.jpg) | Toiture et flèche : lucarnes, crochets dorés, épi de faîtage, point de vue « Horloge » |
| [Dessin du cadran (Clock Tower dial sketch)](https://commons.wikimedia.org/wiki/File:Clock_Tower_dial_sketch.jpg) | Remplage du cadran, chiffres romains, inscription latine sous le cadran, rosaces des écoinçons |
| [Big Ben, vue d'ensemble en contre-plongée](https://commons.wikimedia.org/wiki/File:Big_Ben_Elizabeth_Tower_Full_View.JPG) | Contreforts d'angle, encorbellement sous l'horloge, panneaux verticaux du fût |
| [Palais de Westminster vu de la rive sud](https://commons.wikimedia.org/wiki/File:Palace.of.westminster.arp.jpg) | Implantation : tour au nord du palais, pont de Westminster, Tamise, tour centrale et tour Victoria, point de vue « Aérien » |
| [Palais de Westminster, février 2007](https://commons.wikimedia.org/wiki/File:Palace_of_Westminster,_London_-_Feb_2007.jpg) | Ambiance de nuit : façades dorées, cadran éclairé, reflets sur l'eau |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
|---|---|---|
| Fût | `BoxGeometry` + texture canvas (8 panneaux par face, lancettes, quadrilobes), 4 contreforts, 28 nervures, 4 cordons | 12,2 m de côté, 0 → 45,5 m, cordons à 8,2 / 18 / 27,8 / 37,6 m |
| Encorbellement | 52 consoles en trois ressauts | 45,5 → 47,8 m |
| Étage de l'horloge | Box + texture : arcature, inscription latine, cadre doré, écoinçons, frise d'écus de Saint-Georges ; cadre doré en relief | 12,9 m de côté, 47,8 → 60,5 m |
| Cadrans (×4) | `CircleGeometry` + texture canvas 1024 px (verre opalin, chiffres romains, remplage bleu de Prusse), anneau `TorusGeometry` doré | Ø 6,9 m, centre à 54,9 m |
| Aiguilles (×8) | `ExtrudeGeometry` à partir d'une `Shape` (pique pour les heures), réglées sur l'heure de Londres | 4,3 m et 2,7 m (contrepoids compris) |
| Pinacles d'angle | Piliers, fûts octogonaux, boules et croix dorées | jusqu'à ≈ 67 m |
| Beffroi | Box + texture (6 arcades par face, abat-sons), garde-corps ajouré, crête dorée | 11,6 m, 60,8 → 65,7 m |
| Toiture en fonte | Tronc de pyramide sur mesure (`BufferGeometry`), 36 lucarnes, 24 crochets dorés | 12,2 → 7,5 m, 66 → 72,6 m |
| Lanterne (Ayrton Light) | Box dorée + masque lumineux de nuit, meneaux et pinacles | 7 m, 72,6 → 78,5 m |
| Flèche et épi | Tronc de pyramide, 24 lucarnes, 44 crochets, orbe et croix fleuronnée | 78,6 → 96,3 m |
| Palais (contexte) | Ailes, Speaker's House, façade sur la Tamise à pavillons, Westminster Hall, tour centrale, tour Victoria (simplifiés) | d'après la vue aérienne |
| Site | Pont de Westminster à 7 arches vertes, Tamise et quais, Bridge Street, New Palace Yard (grilles noir et or), Parliament Square, platanes en `InstancedMesh` | ≈ 1,8 km de décor |

La tour seule compte 725 pièces. Toutes sont regroupées par matériau puis fusionnées avec `mergeGeometries` : la scène entière tient en moins de 100 draw calls. Le rendu se fait **à la demande** (au chargement, quand la caméra bouge, pendant les transitions) : pas de boucle d'animation permanente. Les dimensions et leurs sources sont regroupées dans [`src/model/dimensions.js`](src/model/dimensions.js).

## Commandes

| Action | Souris / clavier |
|---|---|
| Tourner autour de la tour | Glisser avec le clic gauche |
| Zoomer | Molette |
| Se déplacer | Glisser avec le clic droit |
| Points de vue Façade, Pont, Aérien, Horloge | Boutons de la barre du bas ou touches `1` à `4` |
| Jour / nuit | Bouton « Nuit » / « Jour » ou touche `N` |
| Visite (rotation lente) | Bouton « Visite » ou touche `V` (s'arrête dès qu'on touche la souris) |

Les aiguilles des quatre cadrans affichent l'heure de Londres, mise à jour toutes les 20 secondes.

## Installation

Téléchargez la dernière version sur la page [**Releases**](https://github.com/JulesROGUE/big-ben-3d/releases/latest).

- **Windows** : téléchargez l'exécutable portable `Big.Ben.3D-1.0.0-portable.exe` et lancez-le, sans installation.
  L'exécutable n'est pas signé : si Windows SmartScreen affiche un avertissement, cliquez sur « Informations complémentaires » puis « Exécuter quand même ».
- **Linux** :
  - **AppImage** : `chmod +x Big.Ben.3D-1.0.0-linux-x86_64.AppImage` puis `./Big.Ben.3D-1.0.0-linux-x86_64.AppImage` ;
  - **.deb** (Debian, Ubuntu…) : `sudo apt install ./Big.Ben.3D-1.0.0-linux-amd64.deb`.

## Développement

```bash
npm install      # dépendances
npm start        # lance l'application en mode développement
npm run dist     # construit les exécutables (electron-builder)
```

| Outil | Rôle |
|---|---|
| [Three.js](https://threejs.org/) 0.187.0 | Scène 3D, géométries, lumières, ombres, `OrbitControls` |
| Electron | Application de bureau Windows / Linux |
| Vite + React | Coquille de l'application et petite surcouche HTML |
| electron-builder | Exécutable portable Windows, AppImage et .deb |
| GitHub Actions | Compilation des versions à chaque tag |

Organisation du code :

```
src/
├── App.jsx            # monte le canvas et la surcouche
├── viewpoints.js      # points de vue nommés (#facade, #pont, #aerien, #horloge)
├── scene/             # renderer, caméra, lumières, ciel, sol, orchestration
├── model/             # tour, horloge, palais, pont, textures, dimensions
└── ui/                # surcouche (carte, barre de commandes)
```

## Sources

- Wikipédia (en), [Big Ben](https://en.wikipedia.org/wiki/Big_Ben) : hauteur (96,3 m), base (12,2 m), cadrans (6,9 m, centrés à 54,9 m), aiguilles, inscription, dernière restauration et retour du bleu de Prusse.
- UK Parliament, [Facts and figures: Big Ben and Elizabeth Tower](https://www.parliament.uk/about/living-heritage/building/palace/big-ben/facts-figures/) : 96 m, cadrans de 7 m, 324 verres par cadran, 334 marches jusqu'au beffroi, cloche de 13,7 t.
- Wikimedia Commons : images de référence listées plus haut.

## Licence

Code sous licence **MIT** © Jules ROGUE. Police Roboto : SIL Open Font License.

Reproduction stylisée et **non officielle**, réalisée avec l'aide de l'IA, sans lien avec le Parlement du Royaume-Uni ni avec les gestionnaires du palais de Westminster. « Big Ben » désigne ici le monument.
