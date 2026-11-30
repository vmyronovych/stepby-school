import { useEffect, useState } from 'react';
import { pets, portraits, type Pet } from './portraits';
import { Portrait, ToolIcon } from './Portrait';

// Three layouts of the same drawing lesson, selectable in the local mockup with ?variant=.
const layouts = [
  { id: 'workshop', name: 'Майстерня' },
  { id: 'compare', name: 'До і після' },
  { id: 'overview', name: 'Усі кроки' },
] as const;
type Layout = (typeof layouts)[number]['id'];
type LinkForPreset = (preset: string) => string;

function MockupSwitcher({
  layout,
  change,
}: {
  layout: Layout;
  change: (layout: Layout) => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('input, select, textarea'))
      )
        return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        cycle(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    function cycle(direction: number) {
      const index = layouts.findIndex((item) => item.id === layout);
      change(layouts[(index + direction + layouts.length) % layouts.length].id);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [layout, change]);
  const index = layouts.findIndex((item) => item.id === layout);
  return (
    <nav className="pw-switcher" aria-label="Варіанти макета">
      <button
        type="button"
        aria-label="Попередній макет"
        onClick={() =>
          change(layouts[(index + layouts.length - 1) % layouts.length].id)
        }
      >
        ‹
      </button>
      <span>
        Макет {index + 1} / {layouts.length}
        <b>{layouts[index].name}</b>
      </span>
      <button
        type="button"
        aria-label="Наступний макет"
        onClick={() => change(layouts[(index + 1) % layouts.length].id)}
      >
        ›
      </button>
    </nav>
  );
}

function DrawingBoard({
  pet,
  step,
  guide = false,
  label,
}: {
  pet: Pet;
  step: number;
  guide?: boolean;
  label: string;
}) {
  return (
    <figure className="pw-board">
      <figcaption>{label}</figcaption>
      <Portrait pet={pet} step={step} guide={guide} />
    </figure>
  );
}

export function PaintWorkshop({
  preset,
  href,
}: {
  preset: string | null;
  href: LinkForPreset;
}) {
  const match = /^(cat|dog)(?:-([1-7]))?$/.exec(preset ?? '');
  const pet: Pet = match?.[1] === 'dog' ? 'dog' : 'cat';
  const step = Number(match?.[2] ?? 1);
  const steps = portraits[pet];
  const current = steps[step - 1];
  const localPreview =
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) ||
    location.protocol === 'file:';
  const [layout, setLayout] = useState<Layout>(() => {
    const requested = new URL(location.href).searchParams.get('variant');
    return (
      (localPreview && layouts.find((item) => item.id === requested)?.id) ||
      'workshop'
    );
  });
  const [guideFor, setGuideFor] = useState<string | null>(null);
  const guide = guideFor === pet + '-' + step;
  function changeLayout(value: Layout) {
    const url = new URL(location.href);
    url.searchParams.set('variant', value);
    if (location.protocol === 'file:') {
      location.replace(url.href);
      return;
    }
    history.replaceState(history.state, '', url);
    setLayout(value);
  }
  const stepUrl = (n: number) => href(pet + '-' + n);
  const thumbnailList = (
    <ol className="pw-thumbnails" aria-label="Кроки малювання">
      {steps.map((item, index) => (
        <li key={index}>
          <a
            href={stepUrl(index + 1)}
            aria-current={step === index + 1 ? 'step' : undefined}
            aria-label={'Крок ' + (index + 1) + '. ' + item.title}
          >
            <Portrait pet={pet} step={index + 1} />
            <span className="pw-thumb-label">
              <b>{index + 1}</b>
              {item.title}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
  const instructions = (
    <section className="pw-instruction" aria-label="Поточний крок">
      <div aria-live="polite" aria-atomic="true">
        <span className="pw-count">
          Крок {step} із {steps.length}
        </span>
        <h2>{current.title}</h2>
        <span className="pw-tool">
          <ToolIcon tool={current.tool} />
          {current.tool}
        </span>
        <p>{current.action}</p>
      </div>
      {step === 3 && (
        <button
          type="button"
          className="pw-hint"
          aria-pressed={guide}
          onClick={() => setGuideFor(guide ? null : pet + '-' + step)}
        >
          {guide ? 'Сховати пунктир' : 'Показати, що стерти'}
        </button>
      )}
      {step === 4 && (
        <details className="pw-fill-help" key={pet}>
          <summary>Фарба вийшла за край?</summary>
          <p>
            Натисни Ctrl+Z. Закрий щілину олівцем і знову клацни відерцем
            усередині контуру.
          </p>
        </details>
      )}
      <nav className="pw-actions" aria-label="Перехід між кроками">
        {step > 1 ? (
          <a href={stepUrl(step - 1)}>← Назад</a>
        ) : (
          <button type="button" disabled>
            ← Назад
          </button>
        )}
        {step < steps.length ? (
          <a className="pw-next" href={stepUrl(step + 1)}>
            Далі →
          </a>
        ) : (
          <a className="pw-next" href={stepUrl(1)}>
            До початку
          </a>
        )}
      </nav>
    </section>
  );
  return (
    <div className={'paint-workshop pw-' + layout}>
      <div className="pw-shell">
        <div className="pw-picker">
          <span>Кого малюємо?</span>
          <nav aria-label="Вибір улюбленця">
            {(['cat', 'dog'] as const).map((choice) => (
              <a
                key={choice}
                href={choice === pet ? stepUrl(step) : href(choice + '-1')}
                aria-current={choice === pet ? 'true' : undefined}
              >
                <Portrait pet={choice} step={7} />
                {pets[choice]}
              </a>
            ))}
          </nav>
        </div>
        {layout === 'workshop' && (
          <>
            <div className="pw-split">
              <DrawingBoard
                pet={pet}
                step={step}
                guide={guide}
                label="На полотні"
              />
              {instructions}
            </div>
            {thumbnailList}
          </>
        )}
        {layout === 'compare' && (
          <>
            <div className="pw-pair">
              <DrawingBoard pet={pet} step={step - 1} label="Було" />
              <DrawingBoard pet={pet} step={step} guide={guide} label="Стало" />
            </div>
            {instructions}
          </>
        )}
        {layout === 'overview' && (
          <>
            {thumbnailList}
            <div className="pw-overview-detail">
              <DrawingBoard
                pet={pet}
                step={step}
                guide={guide}
                label="Вибраний крок"
              />
              {instructions}
            </div>
          </>
        )}
      </div>
      {localPreview && <MockupSwitcher layout={layout} change={changeLayout} />}
    </div>
  );
}
