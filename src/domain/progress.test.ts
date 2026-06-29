import { describe, it, expect } from 'vitest';
import { initialProgress, applySetResult, type SetResult } from './progress';

const pass = (attempts = 12, correct = 9): SetResult => ({ passed: true, attempts, correct });
const fail = (attempts = 11, correct = 6): SetResult => ({ passed: false, attempts, correct });

describe('applySetResult — 해금', () => {
  it('최전선 단계를 합격하면 다음 단계가 해금된다', () => {
    const s0 = initialProgress(); // name.unlockedStep = 1
    const s1 = applySetResult(s0, 'name', 1, pass());
    expect(s1.modes.name.unlockedStep).toBe(2);
  });

  it('불합격이면 해금되지 않는다', () => {
    const s = applySetResult(initialProgress(), 'name', 1, fail());
    expect(s.modes.name.unlockedStep).toBe(1);
  });

  it('이미 해금된 이전 단계를 다시 합격해도 최전선은 그대로', () => {
    let s = applySetResult(initialProgress(), 'name', 1, pass()); // unlocked 2
    s = applySetResult(s, 'name', 1, pass()); // 단계 1 재도전
    expect(s.modes.name.unlockedStep).toBe(2);
  });

  it('마지막 단계(5)를 합격해도 그 이상으로 넘어가지 않는다', () => {
    let s = initialProgress();
    s.modes.name.unlockedStep = 5;
    s = applySetResult(s, 'name', 5, pass());
    expect(s.modes.name.unlockedStep).toBe(5);
  });

  it('모드별 진행도는 독립적이다', () => {
    const s = applySetResult(initialProgress(), 'name', 1, pass());
    expect(s.modes.name.unlockedStep).toBe(2);
    expect(s.modes.find.unlockedStep).toBe(1); // find는 영향 없음
  });
});

describe('applySetResult — 통계', () => {
  it('시도/정답/세트 수가 누적된다 (복습 포함)', () => {
    let s = applySetResult(initialProgress(), 'name', 1, pass(12, 9));
    s = applySetResult(s, 'name', 1, fail(11, 6));
    const stats = s.modes.name.stats;
    expect(stats.totalAttempts).toBe(23);
    expect(stats.totalCorrect).toBe(15);
    expect(stats.setsCompleted).toBe(2);
  });
});
