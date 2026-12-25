// Which packages belong to which city. Few packages have their stops filled in, so a package also
// counts for a city when its name, highlights or places mention it.

const plain = (text) => ` ${String(text ?? "").normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

/**
 * `here` go to the city; `nearby` are the rest of its region.
 * @template {{ name: string, region: string, regionId?: number, highlights?: string[], destinations?: string[], destinationIds?: number[] }} P
 * @param {{ name: string, regionId: string, regionName: string, spots: { id: string }[] }} city
 * @param {P[]} packages
 * @returns {{ here: P[], nearby: P[] }}
 */
export function packagesFor(city, packages) {
  const ids = new Set(city.spots.map((spot) => Number(spot.id)));
  const word = plain(city.name);
  const goes = (p) => p.destinationIds?.some((id) => ids.has(Number(id))) || [p.name, ...(p.highlights ?? []), ...(p.destinations ?? [])].some((text) => plain(text).includes(word));
  const near = (p) => (p.regionId !== undefined ? String(p.regionId) === city.regionId : p.region === city.regionName);
  const here = packages.filter(goes);
  return { here, nearby: packages.filter((p) => near(p) && !here.includes(p)) };
}

/**
 * Cities whose name, state, region or places contain every word typed.
 * @template {{ name: string, state: string, regionName: string, spots: { name: string }[] }} C
 * @param {C[]} cities
 * @param {string} text
 * @returns {C[]}
 */
export function findCities(cities, text) {
  const words = plain(text).trim().split(" ").filter(Boolean);
  if (!words.length) return cities;
  const first = plain(text).trim();
  const found = cities.filter((city) => {
    const all = plain([city.name, city.state, city.regionName, ...city.spots.map((spot) => spot.name)].join(" "));
    return words.every((word) => all.includes(` ${word}`));
  });
  // A city by that name comes before one that only has a place or a state by it.
  return found.sort((a, b) => Number(plain(b.name).trim().startsWith(first)) - Number(plain(a.name).trim().startsWith(first)));
}
