import { startPlanets } from '../planets-stage.ts';

export const start = (): void => {
  if (!document.querySelector('[data-planet-stage]')) return;
  try {
    startPlanets();
  } catch (e) {
    console.warn('Planet rendering is unavailable', e);
  }
};
