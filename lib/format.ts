export function formatWealth(value: number) {
  const n = Number.isFinite(value) ? Math.round(value) : 0;
  return n.toLocaleString("en-US");
}

export function formatAgeYears(age: number) {
  const totalMonths = Math.max(0, Math.round(age * 12));
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (months === 0) return `${years}y`;
  return `${years}y ${months}m`;
}
