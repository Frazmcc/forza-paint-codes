export function normalize(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function validCode(value) {
  const match = value.trim().match(/^(0(?:\.\d+)?|1(?:\.0+)?)\s*([LR])$/i);
  return match ? Number(match[1]) : null;
}

export function needsCheck(row) {
  const primary = row.slice(3, 6);
  const secondary = row.slice(6, 9);
  const hasSecond = secondary.some(value => value.trim());
  const expectsSecond = /metal\s*flake|two[\s-]*tone/i.test(row[2]);
  return primary.some(value => validCode(value) === null)
    || ((hasSecond || expectsSecond) && secondary.some(value => validCode(value) === null));
}

export function swatch(row) {
  const values = row.slice(3, 6).map(validCode);
  if (values.some(value => value === null)) return null;
  const [h, s, v] = values;
  const lightness = v * (1 - s / 2);
  const saturation = lightness === 0 || lightness === 1 ? 0 : (v - lightness) / Math.min(lightness, 1 - lightness);
  return `hsl(${h * 360} ${saturation * 100}% ${lightness * 100}%)`;
}

export function matches(row, filters) {
  const { query, make, finish, status } = filters;
  return (!query || normalize(row.join(" ")).includes(normalize(query)))
    && (!make || row[0] === make)
    && (!finish || row[2] === finish)
    && (!status || (status === "check") === needsCheck(row));
}
