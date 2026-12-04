// PC 화면의 오른쪽 판 (concept 11-86, 시안 B): 휴대폰에는 없어요
// 홈 = 다음 작품(다음 대화 장소의 빈 그림) + 최근에 끝낸 작품 · 학습 = 고른 장소를 크게 미리 보기
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { talkWords } from '../content/build.js';
import { artCells, artSize } from '../content/art.js';
import ArtPic, { artFor } from './Art.jsx';
import { artWorks } from './ArtShelf.jsx';
import Face, { FACE_OF } from './Face.jsx';

const SHELF = 6; // 홈 판에 놓는 작품 수 (나머지는 내 탑의 작품 모음)

/** 홈 오른쪽: 내 작품 판 */
export function HomeBoard({ next, resume, plays, floors, days }) {
  const works = useMemo(() => artWorks(plays || []), [plays]);
  const ac = next ? artCells(next, resume ? resume.bricks : [], resume?.stats?.tags || null) : null;
  return (
    <aside className="pcb" aria-labelledby="pcb-h">
      <div className="pcb-h">
        <h2 id="pcb-h">내 작품 {works.length}개</h2>
        <span className="small muted">탑 {floors}층 · 공부한 날 {days}일</span>
      </div>
      <div className="pcb-body">
        {next && (
          <div className="pcb-next">
            <span className="pcb-tag">{resume ? '만드는 중' : '다음 작품'}</span>
            <span className="pcb-big">
              <ArtPic art={artFor(next)} cells={ac.cells} next={ac.next} height="100%" width="100%" label={`${next.place} 그림`} />
            </span>
            <span className="small">{next.place} · 대화를 주고받으면 한 칸씩 끼워져요</span>
          </div>
        )}
        <div className="pcb-shelf">
          {works.length === 0 ? (
            <p className="small muted pcb-empty">대화를 하나 끝내면 그 장소의 작품이 여기 모여요.</p>
          ) : (
            works.slice(0, SHELF).map((w) => (
              <Link key={w.talk.id} className="pcb-work" to="/tower" aria-label={`${w.talk.place} 작품, 내 탑에서 모두 보기`}>
                <span className="pcb-art">
                  <ArtPic art={w.art} cells={w.cells} height="100%" width="100%" label={`${w.talk.place} ${w.art.name}`} />
                </span>
                <span className="pcb-name">{w.talk.place}</span>
              </Link>
            ))
          )}
          {works.length > SHELF && <Link to="/tower" className="pcb-more small">작품 {works.length}개 모두 보기</Link>}
        </div>
      </div>
    </aside>
  );
}

/** 학습 오른쪽: 고른 장소 크게 보기 + 대화 시작 */
export function SpotBoard({ talk, ac, status, fixN, resuming, done, onStart, onFix }) {
  const words = talkWords(talk).slice(0, 3).map((w) => w.ko);
  return (
    <aside className="pcb pcb-spot" aria-labelledby="pcb-spot-h">
      <div className="pcb-who">
        <Face kind={FACE_OF[talk.id]} size={64} />
        <div style={{ minWidth: 0 }}>
          <div className="small muted">Lv{talk.level} · {status}</div>
          <h2 id="pcb-spot-h" className="pcb-place">{talk.place}</h2>
          <div className="small">{talk.partnerDesc || talk.partner}</div>
        </div>
      </div>
      <span className="pcb-big">
        <ArtPic art={artFor(talk)} cells={ac.cells} next={done ? -1 : ac.next} height="100%" width="100%" label={`${talk.place} 그림`} />
      </span>
      <div className="pcb-foot">
        <div className="small muted">브릭 {artSize(talk)}칸 · 들을 단어 {words.join(' · ')}</div>
        <div className="pcb-btns">
          {fixN > 0 && <button className="ob-btn" onClick={onFix}><span className="t">고치기 {fixN}곳</span></button>}
          <button className="ob-btn coral" onClick={onStart}><span className="t">{resuming ? '이어서 하기' : done ? '다시 하기' : '대화 시작'}</span></button>
        </div>
      </div>
    </aside>
  );
}
