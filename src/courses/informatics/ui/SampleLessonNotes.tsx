import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactPortal,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../components/button';
import { LegacyHtml } from '../../../components/legacy-html';
import type { LessonTextSample } from '../shared/content/types';

function SamplePresentation({ sample }: { sample: LessonTextSample }) {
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
        aria-label={sample.title}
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
          <div className="inf-projected-text">
            <h4>{sample.title}</h4>
            {sample.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function SampleLessonNotes({
  html,
  samples,
}: {
  html: string;
  samples: ReadonlyMap<string, LessonTextSample>;
}) {
  const notesRef = useRef<HTMLDivElement>(null);
  const [controls, setControls] = useState<ReactPortal[]>([]);
  const notes = useMemo(() => <LegacyHtml html={html} />, [html]);

  useLayoutEffect(() => {
    const portals: ReactPortal[] = [];
    for (const [stageId, sample] of samples) {
      const stage = notesRef.current?.querySelector(`#${stageId} .inf-sbody`);
      if (stage)
        portals.push(
          createPortal(<SamplePresentation sample={sample} />, stage, stageId),
        );
    }
    setControls(portals);
  }, [html, samples]);

  return (
    <>
      <div ref={notesRef}>{notes}</div>
      {controls}
    </>
  );
}
