import { setupFilter } from '../filters.ts';

export const start = (): void => setupFilter('ops', '#ops-grid', (c, v) => c.dataset.state === v);
