export const WAVE_WIDTH = 382;
export const WAVE_HEIGHT = 104;
export const WAVE_LENGTH = 191;
export const COIN_RADIUS = 15.1087;
export const WAVE_SPEED = 48;
const amplitude = 13.8889;
const frequency = 2 * Math.PI / WAVE_LENGTH;

export function wavePoint(position: number) {
  const phase = frequency * position;
  return {
    y: 52 - amplitude * Math.cos(phase),
    slope: amplitude * frequency * Math.sin(phase),
    curvature: amplitude * frequency ** 2 * Math.cos(phase),
  };
}

/** Parallel offsets give the coins a true diameter-wide channel, even on slopes. */
export function wavePaths() {
  const top: string[] = [], bottom: string[] = [];
  const start = -WAVE_LENGTH, end = WAVE_WIDTH + WAVE_LENGTH * 2;
  const samples = Math.round((end - start) / WAVE_LENGTH * 48);
  for (let sample = 0; sample <= samples; sample++) {
    const x = start + sample / 48 * WAVE_LENGTH;
    const { y, slope } = wavePoint(x);
    const normal = Math.hypot(1, slope);
    top.push(`${(x + COIN_RADIUS * slope / normal).toFixed(3)},${(y - COIN_RADIUS / normal).toFixed(3)}`);
    bottom.push(`${(x - COIN_RADIUS * slope / normal).toFixed(3)},${(y + COIN_RADIUS / normal).toFixed(3)}`);
  }
  return {
    top: `M${start - 30},-30H${end + 30}V${top.at(-1)!.split(',')[1]}L${top.reverse().join('L')}Z`,
    bottom: `M${start - 30},134H${end + 30}V${bottom.at(-1)!.split(',')[1]}L${bottom.reverse().join('L')}Z`,
  };
}

export interface RollingCoin { restX: number; position: number; velocity: number; rotation: number; }
export function initialCoins(): RollingCoin[] {
  return Array.from({ length: 4 }, (_, index) => {
    const restX = WAVE_WIDTH / 2 - (3 - index) * 44;
    return { restX, position: restX, velocity: 0, rotation: index * .8 };
  });
}

export function stepCoins(coins: RollingCoin[], waveShift: number, seconds: number) {
  const previous = coins.map(coin => coin.position);
  const gravity = 320;
  const inertia = 1.5; // Translation plus the rotational inertia of a solid disk.
  const left = COIN_RADIUS + 3, right = WAVE_WIDTH - left;
  const contain = (coin: RollingCoin) => {
    if (coin.position < left) { coin.position = left; coin.velocity = Math.max(0, -coin.velocity * .15); }
    if (coin.position > right) { coin.position = right; coin.velocity = Math.min(0, -coin.velocity * .15); }
  };
  const spacingForces = coins.map(() => 0);
  // Soft, damped spacing starts acting before contact, rather than on impact.
  for (let index = 1; index < coins.length; index++) {
    const a = coins[index - 1], b = coins[index];
    const separation = b.position - a.position;
    const relativeVelocity = b.velocity - a.velocity;
    const force = 12 * (separation - 44) + 3.5 * relativeVelocity;
    spacingForces[index - 1] += force;
    spacingForces[index] -= force;
  }
  coins.forEach((coin, index) => {
    const { slope, curvature } = wavePoint(coin.position + waveShift - WAVE_SPEED * seconds / 2);
    const relativeVelocity = coin.velocity + WAVE_SPEED;
    // Gravity and curve geometry accelerate velocity rather than setting it.
    const rollingAcceleration = (gravity / inertia * slope - slope * curvature * relativeVelocity ** 2) / (1 + slope ** 2);
    // A gentle restoring force keeps the composition on the card without pins.
    const onwardDrive = Math.max(0, 20 - relativeVelocity) * 6;
    const leftEase = Math.max(0, left + 24 - coin.position);
    const rightEase = Math.max(0, coin.position - right + 24);
    const acceleration = rollingAcceleration + spacingForces[index] + onwardDrive
      - 1.15 * (coin.position - coin.restX) - 1.8 * coin.velocity
      + .3 * (leftEase ** 2 - rightEase ** 2);
    coin.velocity += acceleration * seconds;
    coin.position += coin.velocity * seconds;
    contain(coin);
  });
  coins.forEach((coin, index) => {
    const midpoint = (previous[index] + coin.position) / 2 + waveShift - WAVE_SPEED * seconds / 2;
    const { slope } = wavePoint(midpoint);
    const relativeTravel = coin.position - previous[index] + WAVE_SPEED * seconds;
    coin.rotation += relativeTravel * Math.hypot(1, slope) / COIN_RADIUS;
  });
}
