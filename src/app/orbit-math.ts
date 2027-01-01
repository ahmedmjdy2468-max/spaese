/** JPL approximate Keplerian elements (J2000), valid 1800 to 2050: a, e, L, perihelion longitude, L per century. */
const ELEMENTS: Record<string, [number, number, number, number, number]> = {
  mercury: [0.38709927, 0.20563593, 252.2503235, 77.45779628, 149472.67411175],
  venus: [0.72333566, 0.00677672, 181.9790995, 131.60246718, 58517.81538729],
  earth: [1.00000261, 0.01671123, 100.46457166, 102.93768193, 35999.37244981],
  mars: [1.52371034, 0.0933941, -4.55343205, -23.94362959, 19140.30268499],
  jupiter: [5.202887, 0.04838624, 34.39644051, 14.72847983, 3034.74612775],
  saturn: [9.53667594, 0.05386179, 49.95424423, 92.59887831, 1222.49362201],
  uranus: [19.18916464, 0.04725744, 313.23810451, 170.9542763, 428.48202785],
  neptune: [30.06992276, 0.00859048, -55.12002969, 44.96476227, 218.45945325],
};

const RAD = Math.PI / 180;
export const AU_KM = 149_597_870.7;
/** Solar gravitational parameter in km^3/s^2. */
const GM_SUN = 1.32712440018e11;

export interface Place {
  /** Heliocentric ecliptic longitude in radians. */
  longitude: number;
  distanceAu: number;
  speedKmS: number;
}

export const placeOf = (id: string, at: Date): Place => {
  const el = ELEMENTS[id];
  if (!el) throw new Error(`No orbital elements for ${id}`);
  const [a, e, l0, peri, rate] = el;
  const centuries = (at.getTime() / 86_400_000 + 2_440_587.5 - 2_451_545) / 36_525;
  const mean = ((((l0 + rate * centuries - peri) % 360) + 360) % 360) * RAD;
  let ecc = mean + e * Math.sin(mean);
  for (let i = 0; i < 6; i++) ecc -= (ecc - e * Math.sin(ecc) - mean) / (1 - e * Math.cos(ecc));
  const truth = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(ecc / 2), Math.sqrt(1 - e) * Math.cos(ecc / 2));
  const distanceAu = a * (1 - e * Math.cos(ecc));
  const speedKmS = Math.sqrt((GM_SUN / AU_KM) * (2 / distanceAu - 1 / a));
  return { longitude: truth + peri * RAD, distanceAu, speedKmS };
};

/** Shape of an orbit: semi-major axis in au, eccentricity, and the direction of its closest point in radians. */
export const shapeOf = (id: string): { a: number; e: number; peri: number } => {
  const el = ELEMENTS[id];
  if (!el) throw new Error(`No orbital elements for ${id}`);
  return { a: el[0], e: el[1], peri: el[3] * RAD };
};
