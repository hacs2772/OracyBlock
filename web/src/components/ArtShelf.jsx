// 작품 모음 (concept 11-78 C): 끝낸 대화마다 가장 최근 작품. 하나씩 보기 · 판으로 보기
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { talkById, GAME_TALKS } from '../content/build.js';
import { latestByTalk, parseBricks } from '../lib/progress.js';
import { artCells, artCount } from '../content/art.js';
import { useStore } from '../lib/store.js';
import { pickLooks } from '../lib/looks.js';
import ArtPic, { artFor } from './Art.jsx';
import { noisyDone } from '../lib/noise.js';
import { earDone } from '../lib/earonly.js';

const FIRST = 9; // 하나씩 보기에서 처음 보여 줄 수

/** plays(최근 것부터) → 대화마다 가장 최근 작품 */
export function artWorks(plays) {
  const out = [];
  for (const p of latestByTalk(plays).values()) {
    const talk = talkById(p.talkId);
    if (!talk) continue;
    const bricks = parseBricks(p.bricks);
    if (bricks.length !== talk.steps.length + 1) continue; // 대사가 바뀌기 전 기록은 칸이 안 맞아요
    const { cells } = artCells(talk, bricks);
    const c = artCount(cells);
    out.push({ talk, art: artFor(talk), cells, gaps: c.empty, bent: c.tilt, holes: c.miss, whole: c.empty + c.tilt + c.miss === 0 });
  }
  return out;
}

export default function ArtShelf({ plays }) {
  const works = useMemo(() => artWorks(plays), [plays]);
  const frame = pickLooks(useStore().looks).frame; // 상점 작품 액자 (concept 11-129)
  const fr = frame ? 'art-fr fr-' + frame : '';
  const noisy = useMemo(() => noisyDone(plays), [plays]); // 시끄러운 곳에서 해낸 장소 (concept 11-90)
  const eared = useMemo(() => earDone(plays), [plays]); // 귀로만 해낸 장소 (concept 11-142)
  const nz = (id) => (
    <>
      {noisy.has(id) && <span className="ash-nz" title="시끄러운 곳에서 해냈어요"><i /><i /><i /></span>}
      {eared.has(id) && <span className="ash-eo" title="귀로만 해냈어요">귀</span>}
    </>
  );
  const [view, setView] = useState('one');
  const [all, setAll] = useState(false);
  const whole = works.filter((w) => w.whole).length;
  const list = all ? works : works.slice(0, FIRST);
  return (
    <section className="ash" aria-labelledby="ash-h">
      <div className="title-row">
        <h2 id="ash-h" style={{ fontSize: 21 }}>작품 모음</h2>
        <span className="small muted">{works.length}/{GAME_TALKS.length}곳</span>
      </div>
      {works.length === 0 ? (
        <p className="card small">대화를 하나 끝내면 그 장소의 그림이 여기 모여요.</p>
      ) : (
        <>
          <div className="segs" role="group" aria-label="작품 보는 방법">
            <button className={'seg' + (view === 'one' ? ' on' : '')} aria-pressed={view === 'one'} onClick={() => setView('one')}>하나씩</button>
            <button className={'seg' + (view === 'board' ? ' on' : '')} aria-pressed={view === 'board'} onClick={() => setView('board')}>판으로 보기</button>
          </div>
          {view === 'one' ? (
            <>
              <div className="ash-grid">
                {list.map((w) => {
                  const body = (
                    <>
                      {nz(w.talk.id)}
                      <ArtPic className={fr} art={w.art} cells={w.cells} height={58} width="100%" label={`${w.talk.place} ${w.art.name}${noisy.has(w.talk.id) ? ', 시끄러운 곳에서 해냈어요' : ''}${eared.has(w.talk.id) ? ', 귀로만 해냈어요' : ''}`} />
                      <span className="ash-name">{w.talk.place}</span>
                      <span className={'ash-st' + (w.whole ? '' : ' fix')}>{w.whole ? '완성' : w.gaps ? `빈 칸 ${w.gaps}` : w.bent ? `비뚤 ${w.bent}` : `구멍 ${w.holes}`}</span>
                    </>
                  );
                  // 누르면 그 대화 기록 (concept 11-138). 고칠 곳이 있으면 기록 맨 아래 "놓친 차례만 다시"
                  return <Link key={w.talk.id} className="ash-cell" to={`/log/${w.talk.id}`} aria-label={`${w.talk.place} 대화 다시 보기`}>{body}</Link>;
                })}
              </div>
              {works.length > FIRST && (
                <button className="link-btn" onClick={() => setAll(!all)}>{all ? '접기' : `${works.length - FIRST}개 더 보기`}</button>
              )}
              <p className="small muted">작품을 누르면 그 대화를 다시 볼 수 있어요. 빈 칸 · 비뚤 · 구멍이 있으면 거기서 고쳐요.</p>
            </>
          ) : (
            <>
              <div className="plate ash-board" role="list" aria-label={`나의 여행 판, 작품 ${works.length}개`}>
                {works.map((w) => (
                  <div key={w.talk.id} role="listitem" className="ash-piece">
                    {nz(w.talk.id)}
                    <ArtPic className={fr} art={w.art} cells={w.cells} height={46} label={`${w.talk.place} ${w.art.name}`} />
                  </div>
                ))}
              </div>
              <p className="small muted">완성한 작품 {whole}개 · 고칠 작품 {works.length - whole}개{noisy.size ? ` · 시끄러운 곳에서 ${works.filter((w) => noisy.has(w.talk.id)).length}개` : ''}{eared.size ? ` · 귀로만 ${works.filter((w) => eared.has(w.talk.id)).length}개` : ''}</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
