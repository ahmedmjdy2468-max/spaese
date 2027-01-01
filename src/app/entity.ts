import { CATALOG } from '../data/catalog.ts';
import { hrefOf } from '../data/routes.ts';
import { icon } from '../render/icons.ts';
import { actions } from '../render/parts.ts';
import { syncSaved } from './saved.ts';
import { AGENCIES, MISSIONS } from '../data/missions.ts';
import { PEOPLE } from '../data/people.ts';
import { PLANETS } from '../data/planets.ts';
import { SATELLITES } from '../data/satellites.ts';
import { agencyDetail, missionDetail } from '../render/missions.ts';
import { personDetail } from '../render/people.ts';
import { planetDetail } from '../render/planets.ts';
import { satelliteDetail } from '../render/satellites.ts';
import { onClose, openDialog } from './dialogs.ts';
import { $ } from './env.ts';
import { attachPlanet, spinPlanets } from './planets-stage.ts';

const find = <T extends { id: string }>(list: T[], id: string, render: (item: T) => string): string => {
  const item = list.find((x) => x.id === id);
  return item ? render(item) : '';
};

const detail = (ref: string): string => {
  const [kind, id = ''] = ref.split(':');
  switch (kind) {
    case 'planet':
      return find(PLANETS, id, planetDetail);
    case 'satellite':
      return find(SATELLITES, id, satelliteDetail);
    case 'mission':
      return find(MISSIONS, id, missionDetail);
    case 'agency':
      return find(AGENCIES, id, agencyDetail);
    case 'person':
      return find(PEOPLE, id, personDetail);
    default:
      return '';
  }
};

let detach = (): void => undefined;

export const openEntity = (ref: string): void => {
  const html = detail(ref);
  if (!html) return;
  const dialog = $<HTMLDialogElement>('#entity');
  const body = $('#entity-body');
  detach();
  detach = () => undefined;
  const entry = CATALOG.find((e) => e.ref === ref);
  const href = hrefOf(ref);
  $('#entity-tools').innerHTML = entry
    ? `${actions(ref, entry.name, entry.hint, entry.img, href)}<a class="iconbtn" href="${href}" aria-label="افتح صفحة ${entry.name}" title="الصفحة الكاملة">${icon('page')}</a>`
    : '';
  syncSaved();
  body.innerHTML = html;
  body.scrollTop = 0;
  openDialog(dialog, $<HTMLElement>('[data-close]', dialog));
  const stage = body.querySelector<HTMLCanvasElement>('[data-planet-stage]');
  if (stage) {
    detach = attachPlanet(stage, stage.dataset.planetStage ?? '');
    spinPlanets();
  }
};

onClose($<HTMLDialogElement>('#entity'), () => {
  detach();
  detach = () => undefined;
  $('#entity-body').replaceChildren();
});
