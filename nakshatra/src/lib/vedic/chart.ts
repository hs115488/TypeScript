import {
  ELEMENTS,
  NAKSHATRAS,
  NAKSHATRA_LORDS,
  PLANET_SANSKRIT,
  PLANETS,
  RASHI_EN,
  RASHI_LORDS,
  RASHIS,
  type PlanetName,
  type RashiName,
} from "./constants";
import {
  computeJulianDay,
  lahiriAyanamsa,
  toSidereal,
  tropicalLongitudes,
} from "./ephemeris";

export type BirthInput = {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  birthPlace: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number; // hours east of UTC
};

export type PlanetPlacement = {
  planet: PlanetName;
  sanskrit: string;
  longitude: number;
  rashi: RashiName;
  rashiEn: string;
  rashiIndex: number;
  degreeInSign: number;
  nakshatra: string;
  pada: number;
  nakshatraLord: string;
  house: number;
  element: string;
  lord: PlanetName;
};

export type VedicChart = {
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
  ayanamsa: number;
  lagna: RashiName;
  lagnaEn: string;
  lagnaDegree: number;
  moonRashi: RashiName;
  moonNakshatra: string;
  sunRashi: RashiName;
  planets: PlanetPlacement[];
  houses: { house: number; rashi: RashiName; rashiEn: string; lord: PlanetName }[];
  summary: string;
};

function rashiFromLong(lon: number): { index: number; degreeInSign: number } {
  const index = Math.floor(lon / 30) % 12;
  return { index, degreeInSign: lon - index * 30 };
}

function nakshatraFromLong(lon: number): { name: string; pada: number; lord: string } {
  const span = 360 / 27;
  const idx = Math.floor(lon / span) % 27;
  const within = lon - idx * span;
  const pada = Math.floor(within / (span / 4)) + 1;
  return {
    name: NAKSHATRAS[idx],
    pada,
    lord: NAKSHATRA_LORDS[idx % 9],
  };
}

function houseFromLagna(planetRashiIndex: number, lagnaIndex: number): number {
  return ((planetRashiIndex - lagnaIndex + 12) % 12) + 1;
}

export function computeChart(input: BirthInput): VedicChart {
  const [y, m, d] = input.birthDate.split("-").map(Number);
  const [hh, mm] = input.birthTime.split(":").map(Number);
  const localHours = hh + mm / 60;
  const utHours = localHours - input.timezoneOffset;

  const jd = computeJulianDay(y, m, d, utHours);
  const ayan = lahiriAyanamsa(jd);
  const trop = tropicalLongitudes(y, m, d, utHours, input.longitude);

  const sidereal: Record<PlanetName, number> = {
    Sun: toSidereal(trop.sun, ayan),
    Moon: toSidereal(trop.moon, ayan),
    Mars: toSidereal(trop.mars, ayan),
    Mercury: toSidereal(trop.mercury, ayan),
    Jupiter: toSidereal(trop.jupiter, ayan),
    Venus: toSidereal(trop.venus, ayan),
    Saturn: toSidereal(trop.saturn, ayan),
    Rahu: toSidereal(trop.rahu, ayan),
    Ketu: toSidereal(trop.ketu, ayan),
  };

  // Ascendant: RAMC ≈ LST; oblique ascension simplified via latitude tilt
  const obliquity = 23.4393;
  const ramc = trop.lstDeg;
  const latRad = (input.latitude * Math.PI) / 180;
  const ramcRad = (ramc * Math.PI) / 180;
  const oblRad = (obliquity * Math.PI) / 180;
  const yAsc =
    Math.sin(ramcRad) * Math.cos(oblRad) + Math.tan(latRad) * Math.sin(oblRad) * Math.cos(ramcRad);
  const xAsc = Math.cos(ramcRad);
  let tropicalAsc = (Math.atan2(yAsc, xAsc) * 180) / Math.PI;
  tropicalAsc = ((tropicalAsc % 360) + 360) % 360;
  const lagnaLon = toSidereal(tropicalAsc, ayan);
  const lagnaInfo = rashiFromLong(lagnaLon);
  const lagna = RASHIS[lagnaInfo.index];

  const planets: PlanetPlacement[] = PLANETS.map((planet) => {
    const lon = sidereal[planet];
    const { index, degreeInSign } = rashiFromLong(lon);
    const nak = nakshatraFromLong(lon);
    const rashi = RASHIS[index];
    return {
      planet,
      sanskrit: PLANET_SANSKRIT[planet],
      longitude: Math.round(lon * 1000) / 1000,
      rashi,
      rashiEn: RASHI_EN[index],
      rashiIndex: index,
      degreeInSign: Math.round(degreeInSign * 1000) / 1000,
      nakshatra: nak.name,
      pada: nak.pada,
      nakshatraLord: nak.lord,
      house: houseFromLagna(index, lagnaInfo.index),
      element: ELEMENTS[index],
      lord: RASHI_LORDS[rashi],
    };
  });

  const houses = Array.from({ length: 12 }, (_, i) => {
    const rashiIndex = (lagnaInfo.index + i) % 12;
    const rashi = RASHIS[rashiIndex];
    return {
      house: i + 1,
      rashi,
      rashiEn: RASHI_EN[rashiIndex],
      lord: RASHI_LORDS[rashi],
    };
  });

  const moon = planets.find((p) => p.planet === "Moon")!;
  const sun = planets.find((p) => p.planet === "Sun")!;

  return {
    name: input.name,
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    birthPlace: input.birthPlace,
    latitude: input.latitude,
    longitude: input.longitude,
    timezoneOffset: input.timezoneOffset,
    ayanamsa: Math.round(ayan * 1000) / 1000,
    lagna,
    lagnaEn: RASHI_EN[lagnaInfo.index],
    lagnaDegree: Math.round(lagnaInfo.degreeInSign * 1000) / 1000,
    moonRashi: moon.rashi,
    moonNakshatra: moon.nakshatra,
    sunRashi: sun.rashi,
    planets,
    houses,
    summary: `${input.name}'s Lagna is ${lagna} (${RASHI_EN[lagnaInfo.index]}), Moon in ${moon.nakshatra} (${moon.rashi}), Sun in ${sun.rashi}.`,
  };
}
