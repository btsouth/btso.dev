// FAA AIM 5-3-8. Compare the inbound aircraft heading to the reciprocal
// of the holding course. Mirror the diagram for a nonstandard left hold.
export const wrap = (angle: number) => ((angle % 360) + 360) % 360;
export const bearing = (angle: number) => String(wrap(angle) || 360).padStart(3, '0') + '°';
export function solve(course: number, heading: number, left: boolean) {
  const outbound = wrap(course + 180);
  const difference = wrap((heading - outbound) * (left ? -1 : 1));
  let entry: string;
  if (difference === 0) entry = 'Parallel / teardrop boundary';
  else if (difference === 110) entry = 'Parallel / direct boundary';
  else if (difference === 290) entry = 'Direct / teardrop boundary';
  else if (difference < 110) entry = 'Parallel';
  else if (difference < 290) entry = 'Direct';
  else entry = 'Teardrop';
  return { entry, outbound, teardrop: wrap(outbound + (left ? 30 : -30)) };
}
