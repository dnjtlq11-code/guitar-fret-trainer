// 출제 엔진 (기획서 4-C)
// 순수 로직 — React/DOM에 의존하지 않음. 세트 생성 · 판정 · 세션(진행·복습·합격).

import {
  STRING_NUMBERS,
  noteAt,
  MIN_FRET,
  type Position,
  type StringNumber,
} from '../domain/fretboard';
import type { PitchClass } from '../domain/notes';
import { SET_SIZE, PASS_THRESHOLD } from '../domain/steps';
import type { GameMode } from '../domain/progress';

/** 한 문제 = 지판 위의 한 위치. (모드는 세션 단위로 정해짐) */
export type Question = Position;

/** [from, to] 정수 배열. */
function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

/** Fisher-Yates 셔플 (rng 주입 가능 — 테스트 결정성). */
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 한 세트(기본 count문제) 생성.
 * - 6줄에 기본 균등 배분(floor(count/6))하고, 나머지는 **매 세트 랜덤으로 고른 줄**에 +1.
 *   → 줄 분포가 세트마다 달라져 반복 학습 시 특정 줄이 늘 덜 나오는 편향이 없음.
 * - 줄별로 사용한 프렛을 제외해 위치가 모두 distinct → 직전 위치 반복이 구조적으로 없음.
 * - 마지막에 순서를 셔플해 줄 등장 순서가 뻔하지 않게.
 */
export function generateSet(
  maxFret: number,
  count = SET_SIZE,
  rng: () => number = Math.random,
): Question[] {
  const strings = STRING_NUMBERS.length;
  const perString = Math.floor(count / strings);
  const remainder = count % strings;

  // 줄별 출제 횟수: 기본 perString번, 그 중 remainder개 줄만 랜덤으로 +1.
  const stringSlots: StringNumber[] = [];
  for (const s of STRING_NUMBERS) {
    for (let k = 0; k < perString; k++) stringSlots.push(s);
  }
  stringSlots.push(...shuffle([...STRING_NUMBERS], rng).slice(0, remainder));

  // 줄별로 안 쓴 프렛 중 랜덤 선택 → 위치 distinct 보장.
  const available = new Map<StringNumber, number[]>();
  for (const s of STRING_NUMBERS) available.set(s, range(MIN_FRET, maxFret));

  const questions: Question[] = stringSlots.map((string) => {
    const pool = available.get(string)!;
    const fret = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    return { string, fret };
  });

  return shuffle(questions, rng);
}

// --- 판정 ---

/** Name the Note: 누른 음이 해당 위치의 음과 같은가. */
export function judgeName(q: Question, picked: PitchClass): boolean {
  return picked === noteAt(q.string, q.fret);
}

/** Find the Note: 누른 프렛이 정답 프렛과 같은가. (위치는 줄당 유일하므로 q.fret 단일 정답) */
export function judgeFind(q: Question, pickedFret: number): boolean {
  return pickedFret === q.fret;
}

// --- 세션 ---

export interface AnswerRecord {
  question: Question;
  correct: boolean;
}

export interface QuizSession {
  mode: GameMode;
  maxFret: number;
  /** 출제 순서 (정확히 SET_SIZE개 고정). */
  questions: Question[];
  /** 현재 출제할 인덱스. */
  index: number;
  results: AnswerRecord[];
}

export function startSession(
  mode: GameMode,
  maxFret: number,
  rng: () => number = Math.random,
): QuizSession {
  const questions = generateSet(maxFret, SET_SIZE, rng);
  return { mode, maxFret, questions, index: 0, results: [] };
}

export function currentQuestion(s: QuizSession): Question | null {
  return s.index < s.questions.length ? s.questions[s.index] : null;
}

/** 정답 여부를 기록하고 다음 문제로 진행한 새 세션을 반환(불변). */
export function recordAnswer(s: QuizSession, correct: boolean): QuizSession {
  const results = [...s.results, { question: s.questions[s.index], correct }];
  return { ...s, results, index: s.index + 1 };
}

export function isFinished(s: QuizSession): boolean {
  return s.index >= s.questions.length;
}

/** 맞힌 문제 수. */
export function correctCount(s: QuizSession): number {
  return s.results.filter((r) => r.correct).length;
}

/** 합격(다음 단계 해금) 여부. 통과 못 하면 실패 → 처음부터 재도전. */
export function isPassed(s: QuizSession): boolean {
  return correctCount(s) >= PASS_THRESHOLD;
}
