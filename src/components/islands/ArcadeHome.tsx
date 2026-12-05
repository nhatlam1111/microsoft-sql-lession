import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { ArcadeChapter, ArcadeLevel } from '../../data/arcade';
import { onAccessCodeChange, readAccessCode } from '../../lib/access-code';
import { createArcadeClient } from '../../lib/arcade-client';
import type { MeResponse } from '../../lib/arcade-types';
import {
  STATUS_LABEL, arcadeUrl, chapterView, levelView, linePath, mapPoints, stationPercent, type ChallengeCard, type ChapterItem, type ChapterView,
} from '../../lib/arcade-view';
import { ASK_CODE, MESSAGES, WAITING } from '../../lib/exercise-messages';
import { EVENTS, emit } from '../../lib/events';
import { loadAccessCode, saveAccessCode } from '../../lib/exercise-storage';

interface Props {
  levels: ArcadeLevel[];
  chapters: ArcadeChapter[];
  cards: ChallengeCard[];
  apiBase: string;
}

function Station({ item, flip, count, i }: { item: ChapterItem; flip: boolean; count: number; i: number }) {
  const body = (
    <>
      <span className="ac-dot">{item.n}</span>
      <strong>{item.title}</strong>
      <small>{STATUS_LABEL[item.status]}</small>
    </>
  );
  const className = `ac-stop is-${item.status}`;
  const style = { left: `${stationPercent(i, count, flip)}%` };
  return item.status === 'locked'
    ? <span className={className} style={style}>{body}</span>
    : <a className={className} style={style} href={arcadeUrl(item.id)}>{body}</a>;
}

function Line({ view, width }: { view: ChapterView[]; width: number }) {
  const points = mapPoints(view.map(c => c.items.length), width);
  const items = view.flatMap(c => c.items);
  const reached = items.filter(i => i.status !== 'locked').length;
  return (
    <svg className="ac-line" aria-hidden="true">
      <path d={linePath(points, width)} />
      <path className="is-done" d={linePath(points.slice(0, reached), width)} />
    </svg>
  );
}

function RouteMap({ view }: { view: ChapterView[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="ac-map" ref={box}>
      {width > 0 && <Line view={view} width={width} />}
      {view.map((chapter, row) => (
        <section className={`ac-row${row % 2 ? ' is-flip' : ''}`} key={chapter.id}>
          <h3>Chương {chapter.number}: {chapter.title}<span>{chapter.done}/{chapter.total}</span></h3>
          {chapter.items.map((item, i) => <Station key={item.id} item={item} i={i} count={chapter.items.length} flip={row % 2 === 1} />)}
        </section>
      ))}
    </div>
  );
}

function RouteList({ view }: { view: ChapterView[] }) {
  return (
    <div className="ac-list">
      {view.map(chapter => (
        <section key={chapter.id}>
          <h3>Chương {chapter.number}: {chapter.title}<span>{chapter.done}/{chapter.total}</span></h3>
          <ol>
            {chapter.items.map(item => {
              const body = <><b>{item.n}</b><span>{item.title}</span><small>{STATUS_LABEL[item.status]}</small></>;
              return (
                <li key={item.id} className={`is-${item.status}`}>
                  {item.status === 'locked' ? <div>{body}</div> : <a href={arcadeUrl(item.id)}>{body}</a>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default function ArcadeHome({ levels, chapters, cards, apiBase }: Props) {
  const client = useMemo(() => createArcadeClient(apiBase), [apiBase]);
  const [code, setCode] = useState<string | null>(() => loadAccessCode());
  const [codeInput, setCodeInput] = useState('');
  const [me, setMe] = useState<MeResponse | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  // Bumped when the code box saves, so saving the same code again still reloads.
  const [reload, setReload] = useState(0);

  // Forgetting the code removes Đổi mã, which opened the box, so focus moves to the code field that takes its place.
  const [focusField, setFocusField] = useState(false);
  const codeField = useRef<HTMLInputElement>(null);

  useEffect(() => onAccessCodeChange(() => {
    const next = readAccessCode();
    setMe(null); setFailure(null); setCode(next); setReload(n => n + 1);
    if (next === null) setFocusField(true);
  }), []);

  useEffect(() => {
    if (!focusField || code) return;
    codeField.current?.focus();
    setFocusField(false);
  }, [focusField, code]);

  useEffect(() => {
    if (!code) return;
    let live = true;
    void (async () => {
      setFailure(null);
      const r = await client.me(code, () => { if (live) setSlow(true); });
      if (!live) return;
      setSlow(false);
      if (r.ok) { setMe(r); return; }
      if (r.kind === 'bad-code') { saveAccessCode(null); setCode(null); }
      setFailure(r.kind === 'blocked' ? r.reason ?? '' : MESSAGES[r.kind]);
    })();
    return () => { live = false; };
  }, [client, code, reload]);

  const submitCode = (e: FormEvent) => {
    e.preventDefault();
    const c = codeInput.trim();
    if (!c) return;
    saveAccessCode(c); setCode(c); setCodeInput('');
  };

  const blocks = levelView(levels, chapterView(chapters, cards, new Set(me?.completed ?? []), me?.admin ?? false));

  return (
    <>
      <div className="ac-head">
        <div>
          <h1>Luyện SQL</h1>
          <p>Hai cấp Cơ bản và Trung cấp mở riêng. Trong mỗi cấp, xong bài trước mới mở bài sau.</p>
          <p>Mỗi bài có test công khai để tự kiểm và test khóa chỉ chấm khi nộp. Đạt hết thì được thưởng coin; dùng coin để mở test khóa khi cần xem dữ liệu của nó.</p>
        </div>
        {/* Stays mounted while a new code loads, so the box can hand focus back to Đổi mã. */}
        {code && (
          <div className="ac-stats">
            {me?.admin && <span className="ac-admin">Chế độ admin</span>}
            {me && <span className="ac-coin">{me.coins} coin</span>}
            <button type="button" className="ws-btn is-ghost" aria-haspopup="dialog" onClick={() => emit(EVENTS.openAccessCode)}>Đổi mã</button>
          </div>
        )}
      </div>
      {!code && (
        <form className="ws-code" onSubmit={submitCode} noValidate>
          <label htmlFor="ac-code-input">{ASK_CODE}</label>
          <input id="ac-code-input" ref={codeField} value={codeInput} onChange={e => setCodeInput(e.target.value)} autoComplete="off" spellCheck={false} />
          <button type="submit" className="ws-btn">Lưu mã</button>
        </form>
      )}
      {slow && <p className="ws-wait" role="status">{WAITING}</p>}
      {failure && <p className="ws-fail" role="alert">{failure}</p>}
      {/* With a code, the map waits for the real progress rather than showing an empty one that looks lost. */}
      {(!code || me) && blocks.map(level => (
        <section className="ac-level" key={level.id} aria-labelledby={`ac-level-${level.id}`}>
          <div className="ac-level-head">
            <h2 id={`ac-level-${level.id}`}>{level.name}<span>{level.done}/{level.total} bài</span></h2>
            {me && level.next && <a className="ws-btn is-primary ac-go" href={arcadeUrl(level.next.id)}>Làm tiếp bài {level.next.n}</a>}
          </div>
          <RouteMap view={level.chapters} />
          <RouteList view={level.chapters} />
        </section>
      ))}
    </>
  );
}
