// 하단 음 버튼 (기획서 4-A) — 반음 순서(C C# D ... B) 나열형.
// 동일 크기 버튼이라 선택 위치가 명확(추후 Pick 이동 목표점). 샤프는 색으로 구분.

import { PITCH_CLASSES, isAccidental, enharmonicFlat, type PitchClass } from '../domain/notes';
import './NoteButtons.css';

interface NoteButtonsProps {
  onPick: (pc: PitchClass) => void;
  disabled?: boolean;
  /** 정답으로 강조할 음 (초록). */
  correctNote?: PitchClass | null;
  /** 오답으로 강조할 음 (빨강). */
  wrongNote?: PitchClass | null;
}

export function NoteButtons({ onPick, disabled, correctNote, wrongNote }: NoteButtonsProps) {
  function stateClass(pc: PitchClass): string {
    if (pc === correctNote) return ' correct';
    if (pc === wrongNote) return ' wrong';
    return '';
  }

  return (
    <div className="note-buttons">
      {PITCH_CLASSES.map((pc) => {
        const accidental = isAccidental(pc);
        return (
          <button
            key={pc}
            type="button"
            className={`key${accidental ? ' accidental' : ''}${stateClass(pc)}`}
            disabled={disabled}
            onClick={() => onPick(pc)}
          >
            <span className="main" translate="no">{pc}</span>
            {accidental && (
              <span className="alt" translate="no">{enharmonicFlat(pc)}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
