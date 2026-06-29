// 표시용 지판 컴포넌트 (기획서 4·5절)
// - 6현 × 1~12프렛, 인레이 마커(3·5·7·9 단점, 12 더블닷)
// - activeMaxFret 이하 구역은 밝게, 초과 구역은 흐리게
// - marker 위치에 발바닥 점 표시 (Name the Note 출제용)
// 방향: TAB 기준(고음 e 위, 저음 E 아래). 입력·캐릭터·오디오는 다음 단계.

import { MAX_FRET, STRING_NUMBERS, type Position, type StringNumber } from '../domain/fretboard';
import './Fretboard.css';

/** 인레이 마커가 찍히는 프렛. 12는 더블닷. */
const SINGLE_DOT_FRETS = [3, 5, 7, 9];
const DOUBLE_DOT_FRET = 12;

const FRETS = Array.from({ length: MAX_FRET }, (_, i) => i + 1); // 1..12

/** 이 번호 이상(저음측, 화면 아래)은 브론즈 와운드 줄로 표현. (4·5·6 = D·A·E) */
const WOUND_MIN_STRING = 4;

interface FretboardProps {
  /** 이 프렛 이하는 밝게(활성), 초과는 흐리게(잠금). */
  activeMaxFret: number;
  /** 발바닥 마커 위치 (Name the Note 출제용). */
  marker?: Position | null;
  /** Find the Note: 이 줄만 강조, 나머지는 흐리게. */
  highlightString?: StringNumber | null;
  /** Find the Note: 강조된 줄의 (잠기지 않은) 프렛 클릭. */
  onFretClick?: (string: StringNumber, fret: number) => void;
  /** 피드백: 정답 위치(초록). */
  correctPos?: Position | null;
  /** 피드백: 오답으로 누른 위치(빨강). */
  wrongPos?: Position | null;
}

export function Fretboard({
  activeMaxFret,
  marker,
  highlightString,
  onFretClick,
  correctPos,
  wrongPos,
}: FretboardProps) {
  return (
    <div className="fretboard-wrap">
      {/* 헤드스톡 (장식, 일부 크롭) — 곡선 실루엣 + 크림 바인딩 + 금색 노브 2개.
          줄을 보드와 동일 높이·굵기·색으로 그려 헤드스톡→너트→넥까지 이어지게 함. */}
      <div className="headstock" aria-hidden="true">
        <svg className="headstock-svg" viewBox="0 0 72 360">
          <defs>
            <linearGradient id="hsWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5e3e27" />
              <stop offset="0.5" stopColor="#4a3019" />
              <stop offset="1" stopColor="#36210f" />
            </linearGradient>
            <radialGradient id="hsGold" cx="0.36" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#fff0b0" />
              <stop offset="0.55" stopColor="#e6bb52" />
              <stop offset="1" stopColor="#9c7320" />
            </radialGradient>
            {/* 줄 드롭 섀도 — 보드 줄(box-shadow)과 톤 맞춤 */}
            <filter id="strShadow" x="-10%" y="-30%" width="120%" height="180%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="1.4" floodColor="#000000" floodOpacity="0.75" />
            </filter>
          </defs>

          {/* 월넛 바디 + 크림 바인딩 — 넥 접합부(오른쪽)보다 크라운(왼쪽)이 더 벌어지는 플레어.
              왼쪽 크라운은 화면 밖으로 크롭 */}
          <path
            d="M72,40 L56,40 C50,40 48,32 42,30 C24,26 2,26 -10,20 L-10,340 C2,334 24,334 42,330 C48,328 50,320 56,320 L72,320 Z"
            fill="url(#hsWood)"
            stroke="#e7dcc1"
            strokeWidth="4"
          />

          {/* 우드 결 */}
          <g stroke="#2c1c0e" strokeWidth="1" opacity="0.18" fill="none">
            <path d="M-8,110 C16,118 38,118 58,114" />
            <path d="M-8,180 C16,188 38,188 58,184" />
            <path d="M-8,250 C16,242 38,242 58,246" />
          </g>

          {/* 금색 줄감개 노브 2개 — 왼쪽에서 일부만 보임. 각각 1번줄(y=80)·6번줄(y=280) 부근 */}
          <g fill="url(#hsGold)" stroke="#8a6a1f" strokeWidth="1.5">
            <circle cx="-1" cy="74" r="19" />
            <circle cx="-1" cy="286" r="19" />
          </g>

          {/* 너트 (본/크림) — 오른쪽 끝, 넥과의 접합부. 보드보다 살짝 크게(위아래로 약간 넘침) */}
          <rect x="60" y="36" width="12" height="288" fill="#ece0c6" />
          <rect x="60" y="36" width="2" height="288" fill="#cdbf9c" />

          {/* 줄 — 너트~보드(x=72~60)는 수평으로 보드 줄과 연결, 너트 왼쪽부터 각도.
              1·6번은 직선 유지, 안쪽 2·3·4·5번만 노브 쪽으로 모임. nutY=보드 줄 높이(80~280) */}
          <g filter="url(#strShadow)">
            {[
              { nutY: 80, leftY: 80, w: 2, base: '#bdbdbd', hi: '#f2f2f2' },
              { nutY: 120, leftY: 108, w: 2.7, base: '#bdbdbd', hi: '#f2f2f2' },
              { nutY: 160, leftY: 136, w: 3.4, base: '#bdbdbd', hi: '#f2f2f2' },
              { nutY: 200, leftY: 224, w: 4.1, base: '#c2963c', hi: '#f0cf86' },
              { nutY: 240, leftY: 252, w: 4.8, base: '#c2963c', hi: '#f0cf86' },
              { nutY: 280, leftY: 280, w: 5.5, base: '#c2963c', hi: '#f0cf86' },
            ].map((s) => {
              const o = s.w * 0.28; // 하이라이트 오프셋
              return (
                <g key={s.nutY} fill="none">
                  <polyline
                    points={`72,${s.nutY} 60,${s.nutY} -10,${s.leftY}`}
                    stroke={s.base}
                    strokeWidth={s.w}
                  />
                  <polyline
                    points={`72,${s.nutY - o} 60,${s.nutY - o} -10,${s.leftY - o}`}
                    stroke={s.hi}
                    strokeWidth={s.w * 0.38}
                  />
                </g>
              );
            })}
          </g>

          {/* 노브 안쪽 원 — 줄 위에 덮어서, 줄이 노브 중심으로 들어가 사라지는 느낌 */}
          <g>
            <g fill="url(#hsGold)">
              <circle cx="-1" cy="74" r="10.5" />
              <circle cx="-1" cy="286" r="10.5" />
            </g>
            <g fill="none" stroke="#8a6a1f" strokeWidth="1" opacity="0.55">
              <circle cx="-1" cy="74" r="10.5" />
              <circle cx="-1" cy="286" r="10.5" />
            </g>
          </g>
        </svg>
      </div>

      <div className="fretboard">
        <div className="board" style={{ ['--fret-count' as string]: MAX_FRET }}>
          {STRING_NUMBERS.map((string) =>
            FRETS.map((fret) => {
              const locked = fret > activeMaxFret;
              const marked = marker?.string === string && marker?.fret === fret;
              const wound = string >= WOUND_MIN_STRING;
              const onTarget = highlightString != null && string === highlightString;
              const dim = highlightString != null && string !== highlightString;
              const clickable = onTarget && !locked && !!onFretClick;
              const correct = correctPos?.string === string && correctPos?.fret === fret;
              const wrong = wrongPos?.string === string && wrongPos?.fret === fret;
              return (
                <div
                  key={`${string}-${fret}`}
                  className={
                    `cell${locked ? ' locked' : ''}${wound ? ' wound' : ''}` +
                    `${dim ? ' dim' : ''}${clickable ? ' clickable' : ''}`
                  }
                  style={{ ['--str' as string]: string }}
                  onClick={clickable ? () => onFretClick!(string, fret) : undefined}
                >
                  {marked && <span className="dot" />}
                  {correct && <span className="fb correct" />}
                  {wrong && <span className="fb wrong" />}
                </div>
              );
            }),
          )}

          {/* 인레이 마커: 보드 위에 겹쳐 프렛 열에 정렬, 세로 중앙 배치 */}
          <div className="inlays">
            {FRETS.map((fret) => (
              <div
                key={fret}
                className={`inlay-slot${fret === DOUBLE_DOT_FRET ? ' double' : ''}`}
              >
                {fret === DOUBLE_DOT_FRET ? (
                  <>
                    <span className="inlay" />
                    <span className="inlay" />
                  </>
                ) : SINGLE_DOT_FRETS.includes(fret) ? (
                  <span className="inlay" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
