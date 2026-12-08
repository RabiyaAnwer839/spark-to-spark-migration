import { describe, it, expect } from 'vitest';
import { addStroke, clear, emptyHistory, isBlank, redo, undo, type Stroke } from '@/lib/drawing';

const s = (n: number): Stroke => ({ tool: 'brush', color: '#000', size: 4, points: [[n, n]] });

describe('drawing history', () => {
  it('undo removes the last stroke and redo brings it back', () => {
    let h = addStroke(addStroke(emptyHistory(), s(1)), s(2));
    h = undo(h);
    expect(h.strokes).toEqual([s(1)]);
    h = redo(h);
    expect(h.strokes).toEqual([s(1), s(2)]);
  });

  it('a new stroke after undo drops the redo stack', () => {
    let h = undo(addStroke(addStroke(emptyHistory(), s(1)), s(2)));
    h = addStroke(h, s(3));
    expect(h.redo).toHaveLength(0);
    expect(redo(h).strokes).toEqual([s(1), s(3)]);
  });

  it('clear empties the page and undo brings the drawing back', () => {
    let h = addStroke(addStroke(emptyHistory(), s(1)), s(2));
    h = clear(h);
    expect(isBlank(h.strokes)).toBe(true);
    h = undo(h);
    expect(h.strokes).toEqual([s(1), s(2)]);
  });
});
