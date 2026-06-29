// 프렛 단계 확장 구조 (기획서 5절, v2.2: 개방현 제외 → 5단계)

export interface Step {
  /** 1부터 시작하는 단계 번호. */
  id: number;
  /** 화면 표시용 라벨. */
  label: string;
  /** 출제 최소 프렛 (항상 1 — 개방현 제외). */
  minFret: number;
  /** 출제 최대 프렛. */
  maxFret: number;
}

export const STEPS: readonly Step[] = [
  { id: 1, label: 'Frets 1–3', minFret: 1, maxFret: 3 },
  { id: 2, label: 'Frets 1–5', minFret: 1, maxFret: 5 },
  { id: 3, label: 'Frets 1–7', minFret: 1, maxFret: 7 },
  { id: 4, label: 'Frets 1–9', minFret: 1, maxFret: 9 },
  { id: 5, label: 'Frets 1–12', minFret: 1, maxFret: 12 },
];

export const FIRST_STEP = STEPS[0].id;
export const LAST_STEP = STEPS[STEPS.length - 1].id;

export function getStep(id: number): Step {
  const step = STEPS.find((s) => s.id === id);
  if (!step) throw new Error(`Unknown step id: ${id}`);
  return step;
}

// 세트/합격 규칙 (기획서 4-C, 5절)
/** 한 세트의 문제 수. */
export const SET_SIZE = 10;
/** 클리어(다음 단계 해금) 합격선: 최초 10문제 중 정답 수. (80%) */
export const PASS_THRESHOLD = 8;
