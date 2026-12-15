(function (root) {
  'use strict';
  const modes = Object.freeze({
    Relaxed: { limit: 0, penalty: 0, cost: 150 },
    Keeper: { limit: 300, penalty: 10, cost: 150 },
    'Comet Rush': { limit: 180, penalty: 20, cost: 300 }
  });
  const clamp = (v, max) => Math.min(max, Math.max(0, v));
  const validMode = name => typeof name === 'string' && Object.hasOwn(modes, name) ? name : 'Keeper';
  const hit = (diffs, x, y) => Number.isFinite(x) && Number.isFinite(y)
    ? diffs.find(d => (x-d.x)**2 + (y-d.y)**2 <= d.r*d.r + 1e-9) : undefined;

  function start(index = 0, difficulty = 'Keeper', patrol = false) {
    const mode = validMode(difficulty);
    return { index, mode, patrol, phase: 'playing', found: [], streak: 0, bonus: 0,
      mistakes: 0, hints: 0, hintId: null, hintTime: 0, elapsed: 0,
      time: modes[mode].limit, clockBonus: 0, score: 0, stars: 0,
      cursor: {x: 320, y: 240, side: 0}, magnifying: false };
  }
  function restart(s) {
    return start(s.index, s.mode, s.patrol);
  }
  function toggleLens(s) {
    if (s.phase === 'playing') s.magnifying = !s.magnifying;
  }
  // Charge early hints against later finds too, with a zero floor on the total.
  function updateScore(s) {
    const earned = 100*s.found.length + s.bonus + s.clockBonus;
    s.score = Math.max(0, earned - s.hints*modes[s.mode].cost);
  }
  function rating(s) {
    const limit = modes[s.mode].limit;
    const late = limit ? s.time < limit/3 : s.elapsed > 240;
    const faults = s.mistakes + 2*s.hints + Number(late);
    return faults === 0 ? 3 : faults <= 4 ? 2 : 1;
  }
  function deduct(s, seconds) {
    if (modes[s.mode].limit) {
      s.time = Math.max(0, s.time - seconds);
      if (s.time < 1e-8) {
        s.time = 0;
        s.phase = 'failed';
        s.hintId = null;
        s.hintTime = 0;
      }
    }
  }
  function tick(s, seconds) {
    if (s.phase !== 'playing' || !Number.isFinite(seconds) || seconds <= 0) return;
    const dt = modes[s.mode].limit ? Math.min(s.time, seconds) : seconds;
    s.elapsed += dt;
    deduct(s, dt);
    s.hintTime = Math.max(0, s.hintTime - dt);
    if (s.hintTime < 1e-8) { s.hintTime = 0; s.hintId = null; }
  }
  function pause(s) {
    if (s.phase === 'playing') s.phase = 'paused';
    else if (s.phase === 'paused') s.phase = 'playing';
  }
  function mark(s, diffs, x, y) {
    if (s.phase !== 'playing') return 'inactive';
    const d = hit(diffs, x, y);
    if (!d) {
      s.mistakes++;
      s.streak = 0;
      deduct(s, modes[s.mode].penalty);
      return 'miss';
    }
    if (s.found.includes(d.id)) return 'repeat';
    if (s.hintId === d.id) { s.hintId = null; s.hintTime = 0; }
    s.bonus += 25 * s.streak++;
    s.found.push(d.id);
    if (s.found.length === diffs.length) {
      s.phase = 'complete';
      s.stars = rating(s);
      s.clockBonus = Math.floor(s.time + 1e-8) * 2;
    }
    updateScore(s);
    return 'found';
  }
  function hint(s, diffs) {
    if (s.phase !== 'playing' || s.hints >= 3 || s.hintTime > 0) return null;
    const unseen = diffs.filter(d => !s.found.includes(d.id));
    if (!unseen.length) return null;
    const d = unseen[(s.index * 3 + s.hints) % unseen.length];
    s.hints++;
    updateScore(s);
    s.hintId = d.id;
    s.hintTime = 2.5;
    return d;
  }
  function move(s, dx, dy, swap = false) {
    if (s.phase !== 'playing') return;
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const c = s.cursor;
    c.x = clamp(c.x + dx, 640);
    c.y = clamp(c.y + dy, 480);
    if (swap) c.side ^= 1;
  }
  const key = 'mothlight.v1';
  function read(storage) {
    let value;
    try { value = JSON.parse(storage.getItem(key)); } catch {}
    const saved = Array.isArray(value?.best) ? value.best : [];
    const best = Array.from({length: 8}, (_, i) => {
      const b = saved[i];
      const stars = [1,2,3].includes(b?.stars) ? b.stars : 0;
      return { stars, score: stars && Number.isSafeInteger(b.score) ? clamp(b.score, 2100) : 0 };
    });
    return { best, mode: validMode(value?.mode), muted: value?.muted === true, pad: value?.pad === true };
  }
  function save(storage, data) {
    try { storage.setItem(key, JSON.stringify(data)); return true; } catch { return false; }
  }
  function record(profile, s) {
    const b = profile.best[s.index];
    if (s.phase === 'complete' && b) {
      b.score = b.stars ? Math.max(b.score, s.score) : s.score;
      b.stars = Math.max(b.stars, s.stars);
    }
  }
  function unlocked(profile, i) {
    return Number.isInteger(i) && i >= 0 && i < 8 && profile.best.slice(0,i).every(b => b.stars > 0);
  }
  function totals(best) {
    const score = best.reduce((n,b) => n+b.score, 0);
    const stars = best.reduce((n,b) => n+b.stars, 0);
    const rank = stars >= 22 ? 'Grand Keeper' : stars >= 16 ? 'Star Cartographer'
      : stars >= 10 ? 'Night Keeper' : 'Apprentice';
    return {score, stars, rank};
  }
  const api = {modes, hit, start, restart, toggleLens, pause, tick, rating, mark, hint, move, read, save, record, unlocked, totals};
  Object.assign(root.Mothlight ||= {}, api);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
