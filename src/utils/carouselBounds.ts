/** Circle radius from a 400-unit chord and the requested rise at its centre. */
export function carouselRadius(curvature: number) {
  return Math.abs(curvature) < 1e-8 ? Infinity : (200 ** 2 + curvature ** 2) / (2 * curvature);
}

/** Each screen is fixed to the same wheel, tangent to its circular orbit. */
export function carouselOrbit(distance: number, curvature: number) {
  const radius = carouselRadius(curvature);
  if (!Number.isFinite(radius)) return { x: distance, y: 0, angle: 0 };
  const angle = distance / radius;
  return { x: radius * Math.sin(angle), y: radius * (1 - Math.cos(angle)), angle };
}

/** Vertical bounds of the rotating screens visible in a 400-unit viewport. */
export function carouselBounds(screenWidth: number, curvature: number) {
  const halfWidth = screenWidth / 2;
  const halfHeight = screenWidth;
  const radius = carouselRadius(curvature);
  const limit = Number.isFinite(radius) ? Math.abs(radius) * Math.PI / 2 : 200 + Math.hypot(halfWidth, halfHeight);
  let min = Infinity;
  let max = -Infinity;
  for (let sample = 0; sample <= 800; sample++) {
    const { x, y, angle } = carouselOrbit(-limit + sample / 800 * limit * 2, curvature);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const corners = [[-halfWidth, -halfHeight], [halfWidth, -halfHeight], [halfWidth, halfHeight], [-halfWidth, halfHeight]]
      .map(([dx, dy]) => ({ x: x + dx * cos - dy * sin, y: y + dx * sin + dy * cos }));
    const include = (value: number) => { min = Math.min(min, value); max = Math.max(max, value); };
    for (let index = 0; index < 4; index++) {
      const a = corners[index], b = corners[(index + 1) % 4];
      if (a.x >= -200 && a.x <= 200) include(a.y);
      for (const edge of [-200, 200]) {
        if ((a.x < edge && b.x > edge) || (a.x > edge && b.x < edge)) {
          include(a.y + (b.y - a.y) * (edge - a.x) / (b.x - a.x));
        }
      }
    }
  }
  // A small safety inset also covers borders and the sampling interval.
  return { offset: -min + 6, height: max - min + 12 };
}
