import { describe, it, expect } from 'vitest';
import {
  generateSet,
  judgeName,
  judgeFind,
  startSession,
  currentQuestion,
  recordAnswer,
  isFinished,
  isPassed,
  correctCount,
  type QuizSession,
} from './quiz';
import { noteAt } from '../domain/fretboard';

/** 결정적 rng (mulberry32) — 테스트 재현성. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('generateSet', () => {
  const maxFret = 3; // 가장 좁은 구역(Step 1)에서도 성립해야 함
  const set = generateSet(maxFret, 10, seeded(1));

  it('정확히 10문제를 만든다', () => {
    expect(set).toHaveLength(10);
  });

  it('모든 프렛이 1~maxFret 범위 안이다', () => {
    for (const q of set) {
      expect(q.fret).toBeGreaterThanOrEqual(1);
      expect(q.fret).toBeLessThanOrEqual(maxFret);
    }
  });

  it('모든 위치가 서로 다르다 (직전 위치 반복 없음)', () => {
    const keys = set.map((q) => `${q.string}-${q.fret}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('6줄이 모두 등장한다 (고른 분포)', () => {
    const strings = new Set(set.map((q) => q.string));
    expect(strings.size).toBe(6);
  });

  it('한 세트에서 줄별 문제 수는 1 또는 2, 정확히 4개 줄이 2문제', () => {
    const counts = new Map<number, number>();
    for (const q of set) counts.set(q.string, (counts.get(q.string) ?? 0) + 1);
    const values = [...counts.values()];
    expect(values.every((c) => c === 1 || c === 2)).toBe(true);
    expect(values.filter((c) => c === 2)).toHaveLength(4); // 10 - 6
  });

  it('반복 학습 공평성: 여러 세트에서 +1 받는 줄이 6줄 전체에 걸쳐 나타난다', () => {
    const doubledOverall = new Set<number>();
    for (let seed = 0; seed < 50; seed++) {
      const s = generateSet(maxFret, 10, seeded(seed));
      const counts = new Map<number, number>();
      for (const q of s) counts.set(q.string, (counts.get(q.string) ?? 0) + 1);
      for (const [str, c] of counts) if (c === 2) doubledOverall.add(str);
    }
    expect(doubledOverall.size).toBe(6); // 특정 줄에 고정돼 있지 않음
  });
});

describe('판정', () => {
  it('judgeName: 위치의 음과 일치해야 정답', () => {
    const q = { string: 5 as const, fret: 3 }; // A현 3프렛 = C
    expect(noteAt(q.string, q.fret)).toBe('C');
    expect(judgeName(q, 'C')).toBe(true);
    expect(judgeName(q, 'C#')).toBe(false);
  });

  it('judgeFind: 정답 프렛과 일치해야 정답', () => {
    const q = { string: 6 as const, fret: 5 }; // 저음E현 5프렛 = A
    expect(judgeFind(q, 5)).toBe(true);
    expect(judgeFind(q, 6)).toBe(false);
  });
});

/** 세션을 일련의 정답여부 배열대로 진행시킨다. */
function play(s: QuizSession, corrects: boolean[]): QuizSession {
  let cur = s;
  for (const c of corrects) cur = recordAnswer(cur, c);
  return cur;
}

describe('세션 — 합격/실패', () => {
  it('세트는 항상 10문제 고정 (복습 재출제 없음)', () => {
    const s = startSession('name', 5, seeded(3));
    // 오답이 섞여도 문제 수는 늘지 않는다
    const done = play(s, [false, false, ...Array(8).fill(true)]);
    expect(done.questions).toHaveLength(10);
    expect(isFinished(done)).toBe(true);
  });

  it('전부 정답이면 10문제로 끝나고 합격', () => {
    const done = play(startSession('name', 5, seeded(2)), Array(10).fill(true));
    expect(isFinished(done)).toBe(true);
    expect(done.questions).toHaveLength(10);
    expect(isPassed(done)).toBe(true);
  });

  it('합격선: 8개 정답이면 합격, 7개면 불합격', () => {
    const pass = play(startSession('name', 5, seeded(5)), [...Array(8).fill(true), false, false]);
    expect(correctCount(pass)).toBe(8);
    expect(isPassed(pass)).toBe(true);

    const fail = play(startSession('name', 5, seeded(6)), [...Array(7).fill(true), ...Array(3).fill(false)]);
    expect(correctCount(fail)).toBe(7);
    expect(isPassed(fail)).toBe(false);
  });

  it('currentQuestion은 끝나면 null', () => {
    const s = startSession('find', 3, seeded(7));
    const done = play(s, Array(10).fill(true));
    expect(currentQuestion(done)).toBeNull();
  });
});
