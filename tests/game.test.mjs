import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame, drop, rank, SANTA_X, stages, step, wind, gravity } from '../src/game.ts';

const idle = { up: false, down: false, drop: false };
function land(g, offset) {
  g.houses = [{ id: 0, x: 200, y: 195, done: false }];
  g.gifts = [{ x: 200 + offset, y: 185, vx: 0, vy: 500 }];
  step(g, 1 / 30, idle);
}
test('swept delivery collision scores perfect and regular hits, and prevents duplicates', () => {
  const g = createGame();
  land(g, 0);
  assert.equal(g.score, 150);
  g.gifts = [{ x: 201, y: 187, vx: 0, vy: 500 }];
  step(g, 1 / 30, idle);
  assert.equal(g.score, 150);
  land(g, 8);
  assert.equal(g.score, 250);
  assert.equal(g.count, 2);
  assert.equal(g.total, 2);
  assert.ok(g.labels.some(l => l.text === 'PERFECT +150'));
  assert.ok(g.sparks.length);
  land(g, 15);
  assert.equal(g.score, 250);
});
test('gravity accelerates gifts and the drop cooldown prevents an immediate duplicate', () => {
  const g = createGame();
  drop(g); drop(g);
  assert.equal(g.gifts.length, 1);
  const before = { ...g.gifts[0] };
  step(g, 1/60, idle);
  assert.ok(g.gifts[0].y > before.y && g.gifts[0].vy > before.vy && g.gifts[0].x > before.x);
});
test('clouds, birds, snowstorms and roofs can cost lives, with brief invulnerability', () => {
  for (const kind of [0, 1, 2, 'roof']) {
    const g = createGame();
    if (kind === 'roof') g.houses = [{ x: SANTA_X, y: g.y, id: 0, done: false }];
    else g.hazards = [{ x: SANTA_X, y: g.y, kind, hit: false }, { x: SANTA_X, y: g.y, kind, hit: false }];
    step(g, 1/60, idle);
    assert.equal(g.lives, 2);
    step(g, 1/60, idle);
    assert.equal(g.lives, 2);
  }
});
test('pause freezes gameplay; sunrise and zero lives both end the run', () => {
  const g=createGame();
  g.phase='paused'; step(g,.5,idle);
  assert.equal(g.time,stages[0].time);
  assert.equal(g.camera,0);
  g.phase='playing'; g.time=.01; step(g,.02,idle);
  assert.equal(g.phase,'lost');
  assert.match(g.reason,/Sunrise/);
  const h=createGame(); h.lives=1; h.hazards=[{x:SANTA_X,y:h.y,kind:0,hit:false}];
  step(h,1/60,idle);
  assert.equal(h.lives,0);
  assert.equal(h.phase,'lost');
});
test('a timed flight can clear all three stages using normal control inputs', () => {
  const g=createGame(), dt=1/120;
  const visited=new Set();
  for (let frame=0; frame<120*190 && ['playing','transition'].includes(g.phase); frame++) {
    visited.add(g.level);
    const st=stages[g.level];
    const commands={...idle,up:g.y>53,down:g.y<51};
    const target=g.houses.find(h=>!h.done && h.x>g.camera+SANTA_X-9);
    if (target && g.cooldown===0) {
      const v=st.speed*.48+wind(g);
      const fall=(-21+Math.sqrt(21**2+2*gravity*(target.y-g.y-11)))/gravity;
      let prediction=g.camera+SANTA_X-5+st.speed*dt+v*fall;
      for(let t=dt;t<fall;t+=dt) prediction+=st.wind*Math.sin((g.elapsed+t)*2.1)*1.5*(fall-t)*dt;
      commands.drop=Math.abs(prediction-target.x)<1.1;
    }
    step(g,dt,commands);
  }
  assert.deepEqual([...visited],[0,1,2]);
  assert.equal(g.phase,'won',`ended in level ${g.level + 1} with ${g.total} deliveries, ${g.lives} lives and ${g.time}s`);
  assert.equal(g.total,23);
  assert.ok(g.score>=2300);
  assert.match(rank(g),/^(S\+|A) /);
  assert.equal(createGame().total,0);
});
