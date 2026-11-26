// Same El Nino years as the ITD112 charts
export const EL_NINO_YEARS = [
  [2015, 2016],
  [2019, 2019],
  [2023, 2024],
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function isElNino(year) {
  return EL_NINO_YEARS.some(([from, to]) => year >= from && year <= to);
}

// Ten-year average per calendar month
export function monthlyAverage(rows) {
  return MONTHS.map((name, index) => {
    const month = rows.filter((r) => r.month === index + 1);
    const mean = (key) => (month.length ? month.reduce((sum, r) => sum + r[key], 0) / month.length : null);
    return { month: name, rain_mm: mean("rain_mm"), tmean_c: mean("tmean_c") };
  });
}

export function formatSigned(value, digits = 2) {
  const fixed = Math.abs(value).toFixed(digits);
  if (Number(fixed) === 0) return `±${fixed}`;
  return `${value > 0 ? "+" : "−"}${fixed}`;
}
