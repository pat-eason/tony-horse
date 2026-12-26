// Project onto the nearest playable rectangle. Overlap adjoining rectangles
// by more than twice the inset so a rider can cross the seam freely.
export function confine(builder, p, inset, velocity) {
  if (!builder?.limit) return;
  let best = Infinity, x = p.x, z = p.z;
  const areas = builder.playAreas;
  for (let i = 0; i < (areas?.length ?? 1); i++) {
    const [left, back, right, front] = areas ? areas[i] : builder.limit;
    const u = Math.max(left + inset, Math.min(right - inset, p.x));
    const v = Math.max(back + inset, Math.min(front - inset, p.z));
    const d = (u - p.x) ** 2 + (v - p.z) ** 2;
    if (!d) return;
    if (d < best) { best = d; x = u; z = v; }
  }
  if (velocity) {
    if ((p.x - x) * velocity.x > 0) velocity.x = 0;
    if ((p.z - z) * velocity.z > 0) velocity.z = 0;
  }
  p.x = x;
  p.z = z;
}
