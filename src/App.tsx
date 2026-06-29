// 임시 메뉴 + 두 모드(Name/Find) 플레이 (진행도 저장/해금 연결, 모드별 독립 진행도).
import { useCallback, useState } from 'react';
import { NameTheNote } from './screens/NameTheNote';
import { FindTheNote } from './screens/FindTheNote';
import { STEPS } from './domain/steps';
import { loadProgress, saveProgress } from './domain/storage';
import { applySetResult, type GameMode, type SetResult } from './domain/progress';

const MODE_LABEL: Record<GameMode, string> = {
  name: '음 이름 맞히기',
  find: '음 위치 찾기',
};

function App() {
  const [progress, setProgress] = useState(loadProgress);
  const [mode, setMode] = useState<GameMode>('name');
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const unlocked = progress.modes[mode].unlockedStep;
  const step = picked ?? unlocked; // 선택 전엔 해금 최전선

  const handleComplete = useCallback(
    (result: SetResult) => {
      setProgress((prev) => {
        const next = applySetResult(prev, mode, step, result);
        saveProgress(next);
        return next;
      });
    },
    [mode, step],
  );

  if (playing) {
    const Screen = mode === 'name' ? NameTheNote : FindTheNote;
    return (
      <Shell>
        <Screen
          key={`${mode}-${step}`}
          step={step}
          onExit={() => setPlaying(false)}
          onComplete={handleComplete}
        />
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 style={{ fontSize: 22, margin: '0 0 4px' }}>🐾 FretPick</h1>
      <p style={{ margin: '0 0 16px', opacity: 0.7, fontSize: 13 }}>모드와 단계를 고르고 시작하세요</p>

      {/* 모드 선택 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['name', 'find'] as GameMode[]).map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setPicked(null); // 모드마다 해금 단계가 다르므로 선택 초기화
              }}
              style={{
                flex: 1,
                padding: '12px 14px',
                borderRadius: 14,
                border: active ? '2px solid #e0962a' : '2px solid transparent',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: active ? 800 : 600,
                color: active ? '#4a2e1d' : '#6b4a32',
                background: '#fff',
                boxShadow: '0 2px 5px rgba(0,0,0,0.12)',
              }}
            >
              {MODE_LABEL[m]}
              <div style={{ fontSize: 11, fontWeight: 500, opacity: 0.6, marginTop: 2 }}>
                해금: Step {progress.modes[m].unlockedStep}
              </div>
            </button>
          );
        })}
      </div>

      {/* 단계 선택 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {STEPS.map((s) => {
          const locked = s.id > unlocked;
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              disabled={locked}
              onClick={() => setPicked(s.id)}
              style={{
                padding: '8px 14px',
                borderRadius: 999,
                border: 'none',
                cursor: locked ? 'not-allowed' : 'pointer',
                fontSize: 13,
                fontWeight: active ? 700 : 500,
                color: locked ? '#b0a48f' : active ? '#fff' : '#6b4a32',
                background: locked ? '#ece4d5' : active ? '#e0962a' : '#fff',
                boxShadow: locked ? 'none' : '0 2px 5px rgba(0,0,0,0.12)',
              }}
            >
              {locked ? '🔒 ' : ''}
              {s.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setPlaying(true)}
        style={{
          padding: '12px 28px',
          borderRadius: 999,
          border: 'none',
          cursor: 'pointer',
          fontSize: 16,
          fontWeight: 800,
          color: '#fff',
          background: '#4a2e1d',
          boxShadow: '0 3px 8px rgba(0,0,0,0.2)',
        }}
      >
        시작하기 ▶
      </button>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        boxSizing: 'border-box',
        padding: '28px 20px',
        background: 'radial-gradient(ellipse at 50% 38%, #fdf3df 0%, #f3ddb6 70%, #eccfa0 100%)',
        fontFamily: 'system-ui, sans-serif',
        color: '#4a2e1d',
      }}
    >
      {children}
    </div>
  );
}

export default App;
