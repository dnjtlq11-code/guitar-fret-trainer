// 진행도 / 통계 스키마 (기획서 5절)
// - 비로그인 LocalStorage 저장.
// - Post-MVP 계정 동기화 마이그레이션을 대비해 schemaVersion과 타임스탬프를 둔다.
// - 모드별(Name the Note / Find the Note) 독립 진행도.

import { FIRST_STEP, LAST_STEP } from './steps';

export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'fretpick:progress';

/** 학습 모드 식별자. */
export type GameMode = 'name' | 'find';

/** 한 모드의 진행 상황. */
export interface ModeProgress {
  /** 현재까지 해금된 최고 단계 id. */
  unlockedStep: number;
  /** 누적 통계. */
  stats: ModeStats;
}

export interface ModeStats {
  /** 시도한 총 문제 수(복습 포함). */
  totalAttempts: number;
  /** 맞힌 총 문제 수(복습 포함). */
  totalCorrect: number;
  /** 완료한 세트 수. */
  setsCompleted: number;
}

/** 저장 루트. 마이그레이션 키를 최상위에 둔다. */
export interface ProgressState {
  schemaVersion: number;
  /** 마지막 갱신 시각 (epoch ms). 동기화 충돌 해소용. */
  updatedAt: number;
  modes: Record<GameMode, ModeProgress>;
  /** 온보딩 튜토리얼 완료 여부 (기획서 4-D). */
  tutorialDone: boolean;
}

function emptyStats(): ModeStats {
  return { totalAttempts: 0, totalCorrect: 0, setsCompleted: 0 };
}

function emptyModeProgress(): ModeProgress {
  return { unlockedStep: FIRST_STEP, stats: emptyStats() };
}

export function initialProgress(): ProgressState {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: Date.now(),
    modes: {
      name: emptyModeProgress(),
      find: emptyModeProgress(),
    },
    tutorialDone: false,
  };
}

/** 한 세트 종료 결과 (엔진 세션에서 계산해 넘긴다 — 도메인은 엔진에 의존하지 않음). */
export interface SetResult {
  passed: boolean;
  /** 시도한 문제 수(복습 포함). */
  attempts: number;
  /** 맞힌 문제 수(복습 포함). */
  correct: number;
}

/**
 * 세트 결과를 진행도에 반영(불변). 통계를 누적하고, 해금 규칙을 적용한다.
 * 해금: 합격이고 방금 푼 단계가 현재 해금 최전선일 때만 다음 단계를 연다.
 */
export function applySetResult(
  state: ProgressState,
  mode: GameMode,
  step: number,
  result: SetResult,
): ProgressState {
  const mp = state.modes[mode];
  const stats: ModeStats = {
    totalAttempts: mp.stats.totalAttempts + result.attempts,
    totalCorrect: mp.stats.totalCorrect + result.correct,
    setsCompleted: mp.stats.setsCompleted + 1,
  };
  const unlockedStep =
    result.passed && step === mp.unlockedStep && step < LAST_STEP
      ? step + 1
      : mp.unlockedStep;

  return {
    ...state,
    updatedAt: Date.now(),
    modes: { ...state.modes, [mode]: { unlockedStep, stats } },
  };
}
