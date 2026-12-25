export const W = 560, H = 276, SANTA_X = 106;
export const stages = [
  { name: 'Snowy Village', goal: 5, speed: 74, width: 22, spacing: 145, wind: 0, time: 55 },
  { name: 'Christmas City', goal: 8, speed: 96, width: 17, spacing: 141, wind: 5, time: 62 },
  { name: 'North Pole', goal: 10, speed: 124, width: 13, spacing: 137, wind: 18, time: 65 },
] as const;
export type House = { x: number; y: number; id: number; done: boolean };
type Gift = { x: number; y: number; vx: number; vy: number };
export type Hazard = { x: number; y: number; kind: number; hit: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
export type Game = {
  phase: 'playing' | 'paused' | 'transition' | 'won' | 'lost';
  level: number; score: number; count: number; total: number; lives: number; time: number;
  camera: number; y: number; elapsed: number; shield: number; cooldown: number;
  houses: House[]; gifts: Gift[]; hazards: Hazard[]; sparks: Spark[];
  labels: { x: number; y: number; text: string; life: number; color: string }[];
  nextHouse: number; nextHazard: number; serial: number; transition: number; reason: string;
  sound: '' | 'drop' | 'score' | 'hit' | 'stage';
};
export function createGame(): Game {
  const g: Game = {
    phase: 'playing', level: 0, score: 0, count: 0, total: 0, lives: 3, time: 0,
    camera: 0, y: 113, elapsed: 0, shield: 0, cooldown: 0,
    houses: [], gifts: [], hazards: [], sparks: [], labels: [],
    nextHouse: 0, nextHazard: 0, serial: 0, transition: 0, reason: '', sound: '',
  };
  setupStage(g);
  return g;
}
function setupStage(g: Game) {
  g.count = 0; g.time = stages[g.level].time; g.camera = 0; g.y = 113;
  g.nextHouse = 340; g.nextHazard = 570; g.serial = 0; g.cooldown = 0; g.shield = 0;
  g.houses = []; g.gifts = []; g.hazards = []; g.sparks = []; g.labels = [];
}
export function wind(g: Game) { return stages[g.level].wind * Math.sin(g.elapsed * 2.1); }
export const gravity = 246;
export function drop(g: Game) {
  if (g.phase !== 'playing' || g.cooldown > 0) return;
  g.gifts.push({ x: g.camera + SANTA_X - 5, y: g.y + 11, vx: stages[g.level].speed * .48 + wind(g), vy: 21 });
  g.cooldown = .43;
  g.sound = 'drop';
}
function burst(g: Game, x: number, y: number, text: string, color: string) {
  g.labels.push({ x, y: y - 12, text, life: 1.12, color });
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.4;
    g.sparks.push({ x, y, vx: Math.cos(angle) * (25 + i * 2), vy: Math.sin(angle) * 52 - 18, life: .55 + (i % 4) * .09, color: i % 2 ? color : '#f7f3e8' });
  }
}
function hurt(g: Game, detail: string) {
  if (g.shield > 0) return;
  g.lives--; g.shield = 2; g.sound = 'hit';
  burst(g, g.camera + SANTA_X, g.y, '-1 LIFE', '#ff8297');
  if (!g.lives) { g.phase = 'lost'; g.reason = detail; }
}
export function rank(g: Pick<Game, 'phase' | 'score' | 'lives' | 'total'>) {
  if (g.phase === 'won' && g.score >= 2900 && g.lives === 3) return 'S+ Christmas Legend';
  if (g.phase === 'won') return "A Santa's Best Helper";
  return g.total >= 8 ? 'B Senior Elf' : 'C Christmas Intern';
}
export function step(g: Game, dt: number, input: { up: boolean; down: boolean; drop: boolean }) {
  if (g.phase === 'transition') {
    g.transition -= dt;
    if (g.transition <= 0) { g.level++; setupStage(g); g.phase = 'playing'; }
    return;
  }
  if (g.phase !== 'playing') return;
  const st = stages[g.level];
  g.elapsed += dt; g.time = Math.max(0, g.time - dt);
  if (!g.time) { g.phase = 'lost'; g.reason = 'Sunrise came before the last delivery.'; return; }
  g.camera += st.speed * dt;
  g.shield = Math.max(0, g.shield - dt);
  g.cooldown = Math.max(0, g.cooldown - dt);
  g.y = Math.max(38, Math.min(225, g.y + ((Number(input.down) - Number(input.up)) * 106 + wind(g) * .35) * dt));
  if (input.drop) drop(g);
  while (g.nextHouse < g.camera + W + 110) {
    const id = g.serial++;
    const heights = g.level === 1 ? [165, 181, 145, 190, 158] : g.level === 2 ? [190, 163, 184, 152, 177] : [202, 188, 211, 181, 196];
    g.houses.push({ x: g.nextHouse, y: heights[id % heights.length], id, done: false });
    g.nextHouse += st.spacing + (id % 3) * 9;
  }
  while (g.nextHazard < g.camera + W + 90) {
    const i = Math.floor(g.nextHazard / 110) % 5;
    g.hazards.push({ x: g.nextHazard, y: [73, 130, 103, 63, 150][i], kind: g.level === 0 ? i % 2 : i % 3, hit: false });
    g.nextHazard += [465, 330, 290][g.level] + (i % 3) * 27;
  }
  for (const h of g.hazards) {
    if (h.kind === 1) h.x -= 22 * dt;
    const y = hazardY(h, g.elapsed);
    if (!h.hit && g.shield <= 0 && Math.abs(h.x - g.camera - SANTA_X) < (h.kind === 2 ? 26 : 19) && Math.abs(y - g.y) < (h.kind === 2 ? 17 : 11)) {
      h.hit = true; hurt(g, 'The sleigh took one bump too many.');
    }
  }
  for (const h of g.houses) {
    if (Math.abs(h.x - g.camera - SANTA_X) < (g.level === 1 ? 24 : 21) && g.y + 6 >= h.y + 5) hurt(g, 'Watch out for the rooftops on your next flight.');
  }
  if (g.lives <= 0) return;
  g.gifts = g.gifts.filter(p => {
    const oldX = p.x, oldY = p.y;
    p.vx += wind(g) * 1.5 * dt; p.vy += gravity * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    for (const h of g.houses) {
      if (oldY > h.y || p.y < h.y) continue;
      const impactX = oldX + (p.x - oldX) * ((h.y - oldY) / (p.y - oldY));
      const distance = Math.abs(impactX - h.x);
      if (distance <= st.width / 2 && !h.done && g.count < st.goal) {
        const perfect = distance <= st.width * .19;
        h.done = true; g.count++; g.total++; g.score += perfect ? 150 : 100; g.sound = 'score';
        burst(g, h.x, h.y, perfect ? 'PERFECT +150' : '+100', perfect ? '#ffd166' : '#71f3c5');
        return false;
      }
      if (distance < 24) return false;
    }
    return p.y < H + 10 && p.x > g.camera - 25;
  });
  for (const p of g.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 85 * dt; p.life -= dt; }
  for (const l of g.labels) { l.y -= 22 * dt; l.life -= dt; }
  g.sparks = g.sparks.filter(p => p.life > 0);
  g.labels = g.labels.filter(l => l.life > 0);
  g.houses = g.houses.filter(h => h.x > g.camera - 80);
  g.hazards = g.hazards.filter(h => h.x > g.camera - 85 && !h.hit);
  if (g.count >= st.goal) {
    g.sound = 'stage';
    if (g.level === 2) g.phase = 'won';
    else { g.phase = 'transition'; g.transition = 2.7; }
  }
}
export function hazardY(h: Hazard, time: number) {
  return h.y + (h.kind === 1 ? Math.sin(time * 5 + h.x * .02) * 8 : 0);
}
