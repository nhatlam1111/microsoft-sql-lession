import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cleanCode, maskCode } from '../../lib/access-code';
import { nextFocusIndex } from '../../lib/focus-trap';

interface Props {
  open: boolean;
  /** The code saved in this browser, or null. */
  code: string | null;
  onSave: (code: string) => void;
  onForget: () => void;
  onClose: () => void;
}

/** One place to see, change or forget the access code that exercises and Luyện SQL share. */
export default function AccessCodeDialog({ open, code, onSave, onForget, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState('');
  const [shown, setShown] = useState(false);
  // A selection dragged out of the field ends on the backdrop; only a press that starts there closes the box.
  const pressedBackdrop = useRef(false);
  // The parent hands a new onClose on every render; reading it through a ref keeps the effect from running again.
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    setTyped('');
    setShown(false);
    const before = document.activeElement as HTMLElement | null;
    const host = ref.current?.closest('astro-island') ?? ref.current?.parentElement;
    const siblings = [...document.body.children].filter((element): element is HTMLElement => element instanceof HTMLElement && element !== host && !element.contains(ref.current));
    const inertStates = siblings.map(element => element.inert);
    siblings.forEach(element => { element.inert = true; });
    field.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      siblings.forEach((element, index) => { element.inert = inertStates[index]; });
      before?.focus();
    };
  }, [open]);

  if (!open) return null;

  const keepTabInside = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input'));
    const next = items[nextFocusIndex(items.length, items.indexOf(document.activeElement as HTMLElement), e.shiftKey)];
    e.preventDefault();
    next?.focus();
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const c = cleanCode(typed);
    if (c) onSave(c);
  };

  return (
    <div
      className="dbd-backdrop"
      onMouseDown={e => { pressedBackdrop.current = e.target === e.currentTarget; }}
      onClick={e => { if (pressedBackdrop.current && e.target === e.currentTarget) onClose(); }}
    >
      <div className="dbd acd" role="dialog" aria-modal="true" aria-labelledby="acd-title" tabIndex={-1} ref={ref} onKeyDown={keepTabInside}>
        <div className="dbd-head">
          <h2 id="acd-title">Mã truy cập</h2>
          <button type="button" className="dbd-close" aria-label="Đóng" onClick={onClose}>×</button>
        </div>
        <form className="acd-body" onSubmit={save} noValidate>
          <p className="acd-current">
            Đang dùng:{' '}
            {code === null ? <span>Chưa có mã</span> : <code>{shown ? code : maskCode(code)}</code>}
            {code !== null && <button type="button" className="ws-btn is-ghost" onClick={() => setShown(s => !s)}>{shown ? 'Ẩn' : 'Hiện'}</button>}
          </p>
          <label htmlFor="acd-input">Mã mới</label>
          <input id="acd-input" ref={field} value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
          <div className="acd-actions">
            <button type="submit" className="ws-btn is-primary">Lưu mã</button>
            <button type="button" className="ws-btn" disabled={code === null} onClick={onForget}>Xóa mã khỏi máy này</button>
          </div>
          <p className="acd-note">Mã dùng chung cho bài tập và Luyện SQL trên trình duyệt này.</p>
        </form>
      </div>
    </div>
  );
}
