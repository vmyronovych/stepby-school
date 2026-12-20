import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactPortal,
} from 'react';
import { createPortal } from 'react-dom';
import { Button, LinkButton } from '../../../components/button';
import { LegacyHtml } from '../../../components/legacy-html';
import type { LessonSample } from '../shared/content/types';

function ProjectedSample({ sample }: { sample: LessonSample }) {
  if ('preview' in sample)
    return (
      <img className="inf-sample-page" src={sample.preview} alt={sample.alt} />
    );
  const isFile = 'lines' in sample;
  return (
    <div
      className={
        isFile ? 'inf-projected-text inf-notepad' : 'inf-projected-text'
      }
    >
      <h4>{sample.title}</h4>
      {(isFile ? sample.lines : sample.paragraphs).map((line, index) => (
        <p key={index}>{line}</p>
      ))}
    </div>
  );
}

function SamplePresentation({ sample }: { sample: LessonSample }) {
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
      {'filename' in sample && (
        <strong className="inf-file-label">{sample.label}</strong>
      )}
      <Button
        small
        variant="gray"
        aria-haspopup="dialog"
        onClick={(event) => open(event.currentTarget)}
      >
        На весь екран
      </Button>
      {'filename' in sample && (
        <LinkButton
          small
          variant="ghost"
          download={sample.filename}
          href={
            'href' in sample
              ? sample.href
              : 'data:text/plain;charset=utf-8,' +
                encodeURIComponent(
                  '\uFEFF' + sample.lines.join('\r\n') + '\r\n',
                )
          }
        >
          Завантажити {sample.filename.split('.').pop()?.toUpperCase()}
        </LinkButton>
      )}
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
          <ProjectedSample sample={sample} />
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
  samples: ReadonlyMap<string, LessonSample>;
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
