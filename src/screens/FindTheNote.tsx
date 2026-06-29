// Find the Note 모드 화면 — 제시된 음을 해당 줄에서 찾아 프렛 클릭 (기획서 4-B).
// 음 제시 + 줄 하이라이트 → 프렛 클릭 → 정답/오답 피드백(오답 시 정답 위치 공개) → 다음 → 결과.
// 공용 UI(.ntn/.result)는 NameTheNote.css 재사용.

import { useEffect, useRef, useState } from 'react';
import { Fretboard } from '../components/Fretboard';
import { getStep } from '../domain/steps';
import { noteAt, type Position, type StringNumber } from '../domain/fretboard';
import { enharmonicFlat } from '../domain/notes';
import type { SetResult } from '../domain/progress';
import {
  startSession,
  currentQuestion,
  recordAnswer,
  judgeFind,
  isFinished,
  isPassed,
  correctCount,
} from '../engine/quiz';
import './NameTheNote.css';

interface FindTheNoteProps {
  step: number;
  onExit: () => void;
  /** 세트가 끝났을 때 1회 호출 (진행도 반영용). */
  onComplete?: (result: SetResult) => void;
}

interface Feedback {
  picked: Position;
  correct: boolean;
  answer: Position;
}

export function FindTheNote({ step, onExit, onComplete }: FindTheNoteProps) {
  const maxFret = getStep(step).maxFret;
  const [session, setSession] = useState(() => startSession('find', maxFret));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timer = useRef<number | null>(null);
  const reported = useRef(false);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const q = currentQuestion(session);
  const finished = isFinished(session);

  useEffect(() => {
    if (!finished) {
      reported.current = false;
      return;
    }
    if (reported.current) return;
    reported.current = true;
    onComplete?.({
      passed: isPassed(session),
      attempts: session.results.length,
      correct: session.results.filter((r) => r.correct).length,
    });
  }, [finished, session, onComplete]);

  function restart() {
    setSession(startSession('find', maxFret));
    setFeedback(null);
  }

  function handleFretClick(string: StringNumber, fret: number) {
    if (feedback || !q) return;
    const correct = judgeFind(q, fret);
    setFeedback({ picked: { string, fret }, correct, answer: q });
    timer.current = window.setTimeout(() => {
      setSession((s) => recordAnswer(s, correct));
      setFeedback(null);
    }, correct ? 700 : 1300);
  }

  if (finished) {
    const passed = isPassed(session);
    return (
      <div className="result">
        <div className="result-emoji">{passed ? '🎉' : '😿'}</div>
        <h2>{passed ? '통과!' : '실패'}</h2>
        <p>
          10문제 중 <strong>{correctCount(session)}</strong>개 정답
          {passed ? ' (합격선 8개)' : ' — 8개 이상이어야 통과예요'}
        </p>
        <div className="result-actions">
          <button type="button" className="btn-primary" onClick={restart}>
            {passed ? '다시 풀기' : '처음부터 다시'}
          </button>
          <button type="button" className="btn-ghost" onClick={onExit}>
            나가기
          </button>
        </div>
      </div>
    );
  }

  const note = q ? noteAt(q.string, q.fret) : null;
  const promptNode = feedback
    ? feedback.correct
      ? '정답이에요! 🐾'
      : '땡! 여기예요'
    : '아래 음을 지판에서 찾아 눌러주세요';

  return (
    <div className="ntn">
      <div className="ntn-top">
        <button type="button" className="ntn-exit" onClick={onExit}>
          ←
        </button>
        <div className={`ntn-prompt${feedback ? (feedback.correct ? ' ok' : ' no') : ''}`}>
          {promptNode}
        </div>
        <div className="ntn-progress">
          {session.index + 1} / {session.questions.length}
        </div>
      </div>

      <Fretboard
        activeMaxFret={maxFret}
        highlightString={q ? q.string : null}
        onFretClick={feedback ? undefined : handleFretClick}
        correctPos={feedback ? feedback.answer : null}
        wrongPos={feedback && !feedback.correct ? feedback.picked : null}
      />

      {/* 찾을 음 — 지판 아래 강아지 간식(뼈다귀) 아이콘 */}
      <div className="ftn-target">
        {note && (
          <div className="note-badge">
            <svg className="treat" viewBox="0 0 110 70" aria-hidden="true">
              <defs>
                <linearGradient id="treatG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ecc188" />
                  <stop offset="1" stopColor="#cf9a55" />
                </linearGradient>
              </defs>
              {/* 외곽(테두리) 레이어 */}
              <g fill="#9a6a33">
                <circle cx="20" cy="22" r="19.5" />
                <circle cx="20" cy="48" r="19.5" />
                <circle cx="90" cy="22" r="19.5" />
                <circle cx="90" cy="48" r="19.5" />
                <rect x="16" y="12.5" width="78" height="45" rx="9" />
              </g>
              {/* 본체 */}
              <g fill="url(#treatG)">
                <circle cx="20" cy="22" r="18" />
                <circle cx="20" cy="48" r="18" />
                <circle cx="90" cy="22" r="18" />
                <circle cx="90" cy="48" r="18" />
                <rect x="18" y="14" width="74" height="42" rx="8" />
              </g>
            </svg>
            <span className="nb-text">
              <span className="nb-main" translate="no">{note}</span>
              {enharmonicFlat(note) && (
                <span className="nb-alt" translate="no">{enharmonicFlat(note)}</span>
              )}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
