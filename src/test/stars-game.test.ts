import { describe, it, expect } from 'vitest';
import { startGame, collectStar, tickSecond, spawnStar, ROUND_SECONDS, MAX_STARS, STAR_LIFETIME_MS, challengeForDay } from '@/lib/stars-game';

describe('Catch the Stars', () => {
  it('collecting a star adds exactly one point and removes it', () => {
    const g = spawnStar(startGame(), 0, () => 0.5);
    const id = g.stars[0]!.id;
    const after = collectStar(g, id);
    expect(after.score).toBe(1);
    expect(after.stars).toHaveLength(0);
    expect(collectStar(after, id).score).toBe(1);
  });

  it('the round ends when the timer reaches zero', () => {
    let g = startGame();
    for (let i = 0; i < ROUND_SECONDS - 1; i++) g = tickSecond(g);
    expect(g.phase).toBe('playing');
    g = tickSecond(g);
    expect(g.phase).toBe('done');
    expect(g.timeLeft).toBe(0);
  });

  it('no points after the round is over', () => {
    let g = spawnStar(startGame(), 0);
    const id = g.stars[0]!.id;
    for (let i = 0; i < ROUND_SECONDS; i++) g = tickSecond(g);
    expect(collectStar(g, id).score).toBe(0);
  });

  it('play again resets score and timer', () => {
    const g = startGame();
    expect(g.score).toBe(0);
    expect(g.timeLeft).toBe(ROUND_SECONDS);
  });

  it('caps live stars and drops expired ones', () => {
    let g = startGame();
    for (let i = 0; i < 10; i++) g = spawnStar(g, 0);
    expect(g.stars).toHaveLength(MAX_STARS);
    g = spawnStar(g, STAR_LIFETIME_MS + 1);
    expect(g.stars).toHaveLength(1);
  });

  it('the daily challenge stays the same within a day', () => {
    expect(challengeForDay('2026-12-09')).toBe(challengeForDay('2026-12-09'));
  });
});
