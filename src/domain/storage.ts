// LocalStorage 저장/복원 (기획서 5절)
// 한계 명시: 캐시 삭제·시크릿 모드·기기 변경 시 소실될 수 있음 → Post-MVP 계정 동기화로 이관.

import {
  STORAGE_KEY,
  SCHEMA_VERSION,
  initialProgress,
  type ProgressState,
} from './progress';

/** 저장된 진행도를 불러온다. 없거나 손상/버전 불일치면 초기값을 반환. */
export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialProgress();

    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (parsed.schemaVersion === SCHEMA_VERSION && isValid(parsed)) {
      return parsed as ProgressState;
    }
    // 손상/버전 불일치 → 안전하게 초기화 (학습 흐름 우선).
    // (향후 v2 도입 시 여기에 버전별 변환을 추가한다.)
    return initialProgress();
  } catch {
    return initialProgress();
  }
}

/** 진행도를 저장한다. updatedAt을 현재 시각으로 갱신. */
export function saveProgress(state: ProgressState): void {
  try {
    const toSave: ProgressState = { ...state, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // 용량 초과/프라이빗 모드 등 → 저장 실패는 무시(다음 시도에 재저장).
  }
}

function isValid(p: Partial<ProgressState>): boolean {
  return (
    !!p.modes &&
    !!p.modes.name &&
    !!p.modes.find &&
    typeof p.tutorialDone === 'boolean'
  );
}
