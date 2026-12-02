/** Ballistic motion in em units, with energy lost at each floor collision. */
export function letterDropFrames({ restitution = .46, bounces = 3 }: { restitution?: number; bounces?: number } = {}) {
  const gravity = 22;
  const height = 1;
  const fallTime = Math.sqrt(2 * height / gravity);
  const segments = [{ duration: fallTime, position: (t: number) => -height + gravity * t * t / 2 }];
  let velocity = Math.sqrt(2 * gravity * height) * restitution;
  for (let bounce = 0; bounce < bounces; bounce++) {
    const launch = velocity;
    segments.push({ duration: 2 * launch / gravity, position: (t: number) => -launch * t + gravity * t * t / 2 });
    velocity *= restitution;
  }
  const seconds = segments.reduce((sum, segment) => sum + segment.duration, 0);
  const keyframes: Keyframe[] = [];
  let elapsed = 0;
  for (const segment of segments) {
    for (let sample = 0; sample <= 16; sample++) {
      const t = segment.duration * sample / 16;
      keyframes.push({
        offset: (elapsed + t) / seconds,
        transform: `translateY(${Math.min(0, segment.position(t)).toFixed(5)}em)`,
        opacity: Math.min(1, (elapsed + t) / .07),
      });
    }
    elapsed += segment.duration;
  }
  return { keyframes, duration: seconds * 1000 };
}
