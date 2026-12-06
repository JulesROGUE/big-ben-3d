/**
 * Dimensions de l'Elizabeth Tower (Big Ben), en mètres (1 unité = 1 m).
 *
 * Sources :
 *  - Wikipédia (en) « Big Ben » : hauteur 96,3 m (316 ft), base carrée de 12,2 m (40 ft),
 *    fondations en béton de 3,7 m, cadrans de 6,9 m (22,5 ft) centrés à 54,9 m (180 ft),
 *    324 pièces de verre opalin par cadran, aiguilles des heures 2,7 m et des minutes 4,3 m,
 *    cadres et aiguilles rendus au bleu de Prusse lors de la restauration 2017-2022.
 *  - UK Parliament, « Big Ben facts and figures » : 96 m, 11 étages, cadrans de 7 m,
 *    334 marches jusqu'au beffroi, cloche Big Ben de 13,7 t.
 *
 * Les hauteurs intermédiaires (cordons, beffroi, toiture, lanterne, flèche) ont été mesurées
 * sur des photographies de Wikimedia Commons (vue ouest et vue nord, 2022), en prenant
 * pour étalons la largeur du fût (12,2 m) et le centre des cadrans (54,9 m).
 */

export const TOWER = {
  totalHeight: 96.3,
  base: 12.2, // côté du fût
  plinth: { height: 1.4, width: 12.9 },

  // Fût : cordons horizontaux tous les ~9,8 m (mesurés sur la vue nord)
  shaft: { top: 45.5, stringCourses: [8.2, 18.0, 27.8, 37.6], bandHeight: 0.7, buttress: 1.0 },

  // Encorbellement (consoles) qui porte l'étage de l'horloge
  corbels: { bottom: 45.5, top: 47.8, perFace: 13 },

  // Étage de l'horloge
  clock: {
    bottom: 47.8,
    top: 60.5,
    width: 12.9,
    dialCenter: 54.9, // Wikipédia : 180 ft
    dialRadius: 3.45, // 6,9 m de diamètre
    frame: 8.0, // cadre carré doré mesuré ≈ 1,16 × le cadran
    hourHand: 2.7,
    minuteHand: 4.3,
    pier: 1.5, // piliers d'angle
  },

  // Beffroi (6 arcades par face sur les photos)
  belfry: { bottom: 60.8, top: 65.7, width: 11.6, arches: 6, parapet: 0.9 },

  // Toiture en fonte (tronc de pyramide) à trois rangs de lucarnes (4 / 3 / 2)
  roof: { bottom: 66.05, top: 72.6, baseHalf: 6.1, topHalf: 3.75, dormers: [4, 3, 2] },

  // Lanterne dorée (Ayrton Light, 1873)
  lantern: { bottom: 72.6, top: 78.5, width: 7.0, openings: 6 },

  // Flèche en tuiles de fonte et épi de faîtage doré
  spire: { bottom: 78.6, top: 92.5, baseHalf: 3.3, topHalf: 0.3 },
  finial: { bottom: 92.5, top: 96.3 },
};

// Contexte (repères approximatifs d'après la vue aérienne depuis la rive sud)
export const SITE = {
  riverEdge: 62, // berge de la Tamise, à l'est de la tour
  waterLevel: -6,
  bridge: { z: -26, width: 26, spans: [30, 33, 36, 38, 36, 33, 30], pier: 6 },
  road: { zMin: -36, zMax: -16 },
};

export const FACTS = [
  { value: '96,3 m', label: 'de hauteur' },
  { value: '6,9 m', label: 'par cadran, ×4' },
  { value: '13,7 t', label: 'pour la cloche' },
  { value: '334', label: 'marches au beffroi' },
];
