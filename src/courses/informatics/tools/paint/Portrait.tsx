import { useId } from 'react';
import { pets, portraits, type Pet, type PaintTool } from './portraits';

const head = { cx: 166, cy: 124, rx: 88, ry: 64 };
const ink = '#473932';
const paper = '#fffdf9';
const catOutline =
  'M89.79 92 L91 40 L135.9 63.86 A88 64 0 0 1 196.1 63.86 L241 40 L242.21 92 A88 64 0 1 1 89.79 92 Z';

export function Portrait({
  pet,
  step,
  guide = false,
}: {
  pet: Pet;
  step: number;
  guide?: boolean;
}) {
  const clip = useId();
  const cat = pet === 'cat';
  const joined = step >= 3;
  const fur = step >= 4 ? (cat ? '#f5b478' : '#ebc19a') : paper;
  const ears = (
    <>
      <ellipse cx="86" cy="128" rx="21" ry="51" />
      <ellipse cx="246" cy="128" rx="21" ry="51" />
    </>
  );
  return (
    <svg
      className="pw-portrait"
      viewBox="39 23 254 184"
      role="img"
      aria-label={
        step === 0
          ? 'Чисте полотно'
          : pets[pet] + ' · ' + portraits[pet][step - 1].title
      }
    >
      <defs>
        <clipPath id={clip}>{ears}</clipPath>
      </defs>
      <g
        stroke={ink}
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {step >= 1 &&
          (cat && joined ? (
            <path d={catOutline} fill={fur} />
          ) : (
            <ellipse {...head} fill={fur} />
          ))}
        {cat && step === 2 && (
          <path d="M89.79 92 L91 40 L135.9 63.86 M196.1 63.86 L241 40 L242.21 92" />
        )}
        {!cat && step >= 2 && (
          <g fill={step >= 4 ? '#a9704c' : joined ? paper : 'none'}>{ears}</g>
        )}
        {step === 3 && guide && (
          <g stroke="#bb3d55" strokeWidth="4" strokeDasharray="2.5 5">
            {cat ? (
              <path d="M89.79 92 A88 64 0 0 1 135.9 63.86 M196.1 63.86 A88 64 0 0 1 242.21 92" />
            ) : (
              <ellipse {...head} clipPath={'url(#' + clip + ')'} />
            )}
          </g>
        )}
        {step >= 5 && (
          <g fill={ink}>
            <circle cx="137" cy="116" r="4.3" />
            <circle cx="195" cy="116" r="4.3" />
            <circle cx="166" cy="135" r="5.2" />
          </g>
        )}
        {step >= 6 && (
          <path d="M166 139 V146 Q159 157 148 147 M166 146 Q173 157 184 147" />
        )}
        {cat && step >= 6 && (
          <path d="M137 141 L78 130 M137 148 L76 156 M195 141 L254 130 M195 148 L256 156" />
        )}
        {step === 7 &&
          (cat ? (
            <path
              d="M148 73 l5 11 M166 70 v13 M184 73 l-5 11"
              stroke="#aa5d36"
              strokeWidth="6"
            />
          ) : (
            <g fill="#895438" stroke="none">
              <circle cx="122" cy="140" r="3" />
              <circle cx="131" cy="148" r="3" />
              <circle cx="119" cy="153" r="3" />
            </g>
          ))}
      </g>
    </svg>
  );
}

const toolSymbols = {
  Овал: <ellipse cx="12" cy="12" rx="9" ry="6.5" />,
  Лінія: <path d="m4 20 16-16" />,
  Гумка: (
    <>
      <path d="m4 12 9-9 8 8-10 10H8l-5-5q-1-1 1-4Z" />
      <path d="m8 8 8 8M11 21h10" />
    </>
  ),
  Заливка: (
    <>
      <path d="m3 12 8-8 9 9-8 8zM6 2l8 8M3 12h16" />
      <path d="M20 16s-2 2.5-2 3.5a2 2 0 0 0 4 0c0-1-2-3.5-2-3.5Z" />
    </>
  ),
  Пензель: (
    <>
      <path d="M9 14c2-4 7-9 12-12-2 5-6 11-10 14Z" />
      <path d="M10 15c-4-1-5 2-5 4 0 1-1 2-3 2 6 3 12-1 8-6Z" />
    </>
  ),
  Олівець: (
    <>
      <path d="m3 21 1.5-6.5L17 2l5 5L9 19.5Z" />
      <path d="m14.5 4.5 5 5M4.5 14.5l4.5 5" />
    </>
  ),
};
export function ToolIcon({ tool }: { tool: PaintTool }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {toolSymbols[tool]}
    </svg>
  );
}
