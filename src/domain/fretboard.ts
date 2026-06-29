// 지판 음 매핑
// 기획서 1절: 표준 튜닝(EADGBE), 6현, 오른손잡이 기준.
// 기획서 7절: 오디오는 음이름(pitch class)이 아닌 실제 음높이(pitch) 기준으로 재생.
//            -> 위치별 MIDI 번호를 계산해 두면 피치시프트 재생의 기준이 된다.

import { pcFromIndex, type PitchClass, type PitchClassIndex, normalizePc } from './notes';

/** 현 번호: 1 = 가장 얇은 줄(high E), 6 = 가장 굵은 줄(low E). */
export type StringNumber = 1 | 2 | 3 | 4 | 5 | 6;

export const STRING_NUMBERS: readonly StringNumber[] = [1, 2, 3, 4, 5, 6];

/** 출제 가능한 프렛 범위: 개방현(0프렛)은 제외하고 1~12프렛만 사용 (기획서 v2.2). */
export const MIN_FRET = 1;
export const MAX_FRET = 12;

/**
 * 각 개방현의 MIDI 노트 번호 (표준 튜닝).
 * MIDI: C4 = 60, A4 = 69. C = pitch class 0.
 *  1현 high E = E4 = 64
 *  2현 B      = B3 = 59
 *  3현 G      = G3 = 55
 *  4현 D      = D3 = 50
 *  5현 A      = A2 = 45
 *  6현 low E  = E2 = 40
 */
const OPEN_STRING_MIDI: Record<StringNumber, number> = {
  1: 64,
  2: 59,
  3: 55,
  4: 50,
  5: 45,
  6: 40,
};

/** 지판 위의 한 위치. */
export interface Position {
  string: StringNumber;
  fret: number;
}

/** 위치의 MIDI 노트 번호(실제 음높이). 오디오 재생/피치시프트 기준. */
export function midiAt(string: StringNumber, fret: number): number {
  return OPEN_STRING_MIDI[string] + fret;
}

/** 위치의 pitch class 인덱스(0~11). */
export function pcIndexAt(string: StringNumber, fret: number): PitchClassIndex {
  return normalizePc(midiAt(string, fret));
}

/** 위치의 음 이름(pitch class). */
export function noteAt(string: StringNumber, fret: number): PitchClass {
  return pcFromIndex(pcIndexAt(string, fret));
}
