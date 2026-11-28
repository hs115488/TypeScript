/**
 * Approximate sidereal planetary longitudes for product use.
 * For production-grade Swiss Ephemeris precision, swap this module
 * for a server-side Swiss/astronomy library while keeping the same API.
 */

function julianDay(year: number, month: number, day: number, utHours: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utHours / 24 +
    B -
    1524.5
  );
}

function norm360(deg: number): number {
  const x = deg % 360;
  return x < 0 ? x + 360 : x;
}

/** Lahiri ayanamsa approximation */
export function lahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  return 23.85 + 1.396971 * (t * 100) / 100 + 0.0003089 * t * t;
}

function meanLongitude(
  jd: number,
  L0: number,
  n: number,
  eccentricityTerms: number[] = [],
): number {
  const d = jd - 2451545.0;
  let L = L0 + n * d;
  for (let i = 0; i < eccentricityTerms.length; i += 2) {
    L += eccentricityTerms[i] * Math.sin(((eccentricityTerms[i + 1] + n * d) * Math.PI) / 180);
  }
  return norm360(L);
}

export type TropicalLongitudes = {
  sun: number;
  moon: number;
  mercury: number;
  venus: number;
  mars: number;
  jupiter: number;
  saturn: number;
  rahu: number;
  ketu: number;
  lstDeg: number;
};

export function tropicalLongitudes(
  year: number,
  month: number,
  day: number,
  utHours: number,
  longitudeEast: number,
): TropicalLongitudes {
  const jd = julianDay(year, month, day, utHours);
  const d = jd - 2451545.0;

  const sun = meanLongitude(jd, 280.46, 0.9856474, [1.915, 357.529, 0.02, 640.41]);
  const moon = meanLongitude(jd, 218.316, 13.176396, [6.289, 134.963]);
  const mercury = norm360(sun + 1.4 * Math.sin(((d * 4.0923 + 48.76) * Math.PI) / 180));
  const venus = norm360(sun + 1.2 * Math.sin(((d * 1.6021 + 77.47) * Math.PI) / 180));
  const mars = meanLongitude(jd, 355.43, 0.524071, [5.5, 19.37]);
  const jupiter = meanLongitude(jd, 34.35, 0.083129, [5.5, 19.9]);
  const saturn = meanLongitude(jd, 50.08, 0.033497, [6.4, 316.9]);
  const rahu = norm360(125.04 - 0.052954 * d);
  const ketu = norm360(rahu + 180);

  const gmst = norm360(280.46061837 + 360.98564736629 * d);
  const lstDeg = norm360(gmst + longitudeEast);

  return { sun, moon, mercury, venus, mars, jupiter, saturn, rahu, ketu, lstDeg };
}

export function toSidereal(tropical: number, ayanamsa: number): number {
  return norm360(tropical - ayanamsa);
}

export function computeJulianDay(
  year: number,
  month: number,
  day: number,
  utHours: number,
): number {
  return julianDay(year, month, day, utHours);
}
