// Name the Note 모드 화면 — 출제 엔진을 지판 + 음 버튼에 연결 (기획서 4-A).
// 문제 표시 → 음 클릭 → 정답/오답 피드백(오답 시 정답 공개) → 다음 → 결과.

import { useEffect, useRef, useState } from 'react';
import { Fretboard } from '../components/Fretboard';
import { NoteButtons } from '../components/NoteButtons';
import { getStep } from '../domain/steps';
import { noteAt } from '../domain/fretboard';
import type { PitchClass } from '../domain/notes';
import type { SetResult } from '../domain/progress';
import {
  startSession,
  currentQuestion,
  recordAnswer,
  judgeName,
  isFinished,
  isPassed,
  correctCount,
} from '../engine/quiz';
import './NameTheNote.css';

interface NameTheNoteProps {
  step: number;
  onExit: () => void;
  /** 세트가 끝났을 때 1회 호출 (진행도 반영용). */
  onComplete?: (result: SetResult) => void;
}

interface Feedback {
  picked: PitchClass;
  correct: boolean;
  answer: PitchClass;
}

export function NameTheNote({ step, onExit, onComplete }: NameTheNoteProps) {
  const maxFret = getStep(step).maxFret;
  const [session, setSession] = useState(() => startSession('name', maxFret));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timer = useRef<number | null>(null);
  const reported = useRef(false);

  // 언마운트 시 타이머 정리
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const q = currentQuestion(session);
  const finished = isFinished(session);

  // 세트 종료 시 결과를 1회만 보고 (새 세션이면 다시 보고 가능하도록 리셋)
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
    setSession(startSession('name', maxFret));
    setFeedback(null);
  }

  function handlePick(picked: PitchClass) {
    if (feedback || !q) return; // 피드백 표시 중 입력 무시
    const answer = noteAt(q.string, q.fret);
    const correct = judgeName(q, picked);
    setFeedback({ picked, correct, answer });
    // 정답: 짧게 / 오답: 정답 공개 위해 길게 (기획서 4-C: 1.2초)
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

  const prompt = feedback
    ? feedback.correct
      ? '정답이에요! 🐾'
      : `땡! 정답은 ${feedback.answer}`
    : '이 위치의 음은?';

  return (
    <div className="ntn">
      <div className="ntn-top">
        <button type="button" className="ntn-exit" onClick={onExit}>
          ←
        </button>
        <div className={`ntn-prompt${feedback ? (feedback.correct ? ' ok' : ' no') : ''}`}>
          {prompt}
        </div>
        <div className="ntn-progress">
          {session.index + 1} / {session.questions.length}
        </div>
      </div>

      <Fretboard activeMaxFret={maxFret} marker={q} />

      <NoteButtons
        onPick={handlePick}
        disabled={!!feedback}
        correctNote={feedback ? feedback.answer : null}
        wrongNote={feedback && !feedback.correct ? feedback.picked : null}
      />
    </div>
  );
}
