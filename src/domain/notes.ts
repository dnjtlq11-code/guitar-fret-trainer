// 음 이름 체계 (국제 표준 표기 기준)
// 기획서 2절: 샤프(#)를 메인으로, 이명동음(플랫)을 보조로 병기한다.

/** 한 옥타브의 12개 반음. 샤프 표기를 정식 명칭(pitch class id)으로 사용한다. */
export const PITCH_CLASSES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

export type PitchClass = (typeof PITCH_CLASSES)[number];

/** 0(C) ~ 11(B) 사이의 반음 인덱스. */
export type PitchClassIndex = number;

/** pitch class index를 정규화(0~11)한다. 음수/12 이상도 안전하게 wrap. */
export function normalizePc(index: number): PitchClassIndex {
  return ((index % 12) + 12) % 12;
}

/** index -> PitchClass */
export function pcFromIndex(index: number): PitchClass {
  return PITCH_CLASSES[normalizePc(index)];
}

/** 해당 음이 반음(샤프)인지 여부. */
export function isAccidental(pc: PitchClass): boolean {
  return pc.includes('#');
}

/** 반음의 보조(플랫) 표기. 온음이면 null. 예: 'A#' -> 'Bb' */
export function enharmonicFlat(pc: PitchClass): string | null {
  const map: Record<string, string> = {
    'C#': 'Db',
    'D#': 'Eb',
    'F#': 'Gb',
    'G#': 'Ab',
    'A#': 'Bb',
  };
  return map[pc] ?? null;
}
