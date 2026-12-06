/**
 * Points de vue nommés, proches des angles des photos de référence :
 *  - facade  : depuis Bridge Street, au nord-ouest (photo « north front », 2022)
 *  - pont    : depuis le pont de Westminster, à l'est
 *  - aerien  : vue plongeante depuis la rive sud (photo prise de la grande roue)
 *  - horloge : gros plan sur l'étage de l'horloge, le beffroi et la flèche
 */
export const VIEWPOINTS = [
  { id: 'facade', label: 'Façade', icon: 'account_balance', position: [-46, 3, -128], target: [0, 48, 0], fov: 45 },
  { id: 'pont', label: 'Pont', icon: 'water', position: [128, 3.2, -36], target: [0, 47, 2], fov: 45 },
  { id: 'aerien', label: 'Aérien', icon: 'flight', position: [235, 125, -205], target: [12, 28, 40], fov: 45 },
  { id: 'horloge', label: 'Horloge', icon: 'schedule', position: [-30, 50, -40], target: [0, 69, 0], fov: 45 },
];

export const DEFAULT_VIEW = 'facade';

export function viewFromHash(hash = window.location.hash) {
  const id = hash.replace('#', '').toLowerCase();
  return VIEWPOINTS.find((v) => v.id === id) || null;
}
