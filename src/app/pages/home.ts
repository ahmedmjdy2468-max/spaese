import { EVENTS } from '../../data/meteors.ts';
import { ORBITS } from '../../data/satellites.ts';
import { eventPanel } from '../../render/meteors.ts';
import { orbitPanel } from '../../render/satellites.ts';
import { setupApod } from '../apod.ts';
import { $, $$ } from '../env.ts';
import { setupFilters } from '../filters.ts';
import { setupLab } from '../lab.ts';
import { startPlanets } from '../planets-stage.ts';
import { setupTabs } from '../tabs.ts';
import { startTelemetry } from '../telemetry.ts';
import { setupTrivia } from '../trivia.ts';

export const start = (): void => {
  const selectEvent = setupTabs('event', (id) => {
    const event = EVENTS.find((e) => e.id === id);
    if (event) $('#event-panel').innerHTML = eventPanel(event);
    for (const g of $$<SVGGElement>('[data-sky]')) g.classList.toggle('is-on', g.dataset.sky === id);
  });
  const asked = new URLSearchParams(location.search).get('event');
  selectEvent(EVENTS.some((e) => e.id === asked) ? (asked as string) : 'chicxulub');

  const selectOrbit = setupTabs('orbit', (id) => {
    const orbit = ORBITS.find((o) => o.id === id);
    if (orbit) $('#orbit-panel').innerHTML = orbitPanel(orbit);
    for (const r of $$('[data-ring]')) r.classList.toggle('is-on', r.dataset.ring === id);
  });
  selectOrbit('leo');

  setupFilters();
  setupLab();
  setupTrivia();
  setupApod();
  startTelemetry();
  try {
    startPlanets();
  } catch (e) {
    document.documentElement.dataset.webgl = 'off';
    console.warn('Planet rendering is unavailable', e);
  }
};
