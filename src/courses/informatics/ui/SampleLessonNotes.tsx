import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../components/button';
import { LegacyHtml } from '../../../components/legacy-html';

function SamplePresentation({ text }: { text: HTMLElement }) {
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const screen = screenRef.current!;
    const doc = screen.ownerDocument;
    function fullscreenChanged() {
      if (doc.fullscreenElement !== screen) dialog.close();
      else if (!dialog.open) void doc.exitFullscreen().catch(() => {});
    }
    screen.addEventListener('fullscreenchange', fullscreenChanged);
    return () =>
      screen.removeEventListener('fullscreenchange', fullscreenChanged);
  }, []);

  function open(button: HTMLButtonElement) {
    openerRef.current = button;
    dialogRef.current?.showModal();
    // The dialog already fills the viewport if the browser declines fullscreen.
    void screenRef.current?.requestFullscreen?.().catch(() => {});
  }

  function close() {
    if (document.fullscreenElement === screenRef.current)
      void document.exitFullscreen().catch(() => dialogRef.current?.close());
    else dialogRef.current?.close();
  }

  return (
    <div className="inf-sample-controls noprint">
      <Button
        small
        variant="gray"
        aria-haspopup="dialog"
        onClick={(event) => open(event.currentTarget)}
      >
        На весь екран
      </Button>
      <dialog
        className="inf-sample-dialog"
        aria-label={text.querySelector('h4')?.textContent ?? undefined}
        ref={dialogRef}
        onClose={() => openerRef.current?.focus({ preventScroll: true })}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="inf-sample-screen" ref={screenRef}>
          <div className="inf-sample-toolbar">
            <Button small variant="gray" onClick={close}>
              Закрити показ
            </Button>
          </div>
          <LegacyHtml className="inf-projected-text" html={text.innerHTML} />
        </div>
      </dialog>
    </div>
  );
}

export function SampleLessonNotes({ html }: { html: string }) {
  const notesRef = useRef<HTMLDivElement>(null);
  const [texts, setTexts] = useState<HTMLElement[]>([]);
  const notes = useMemo(() => <LegacyHtml html={html} />, [html]);

  useLayoutEffect(() => {
    setTexts([
      ...notesRef.current!.querySelectorAll<HTMLElement>('.inf-sample-text'),
    ]);
  }, [html]);

  return (
    <>
      <div ref={notesRef}>{notes}</div>
      {texts.map((text) =>
        createPortal(<SamplePresentation text={text} />, text.parentElement!),
      )}
    </>
  );
}
