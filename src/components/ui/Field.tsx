import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";

/* 폭은 각 컴포넌트가 정한다 — BASE 에 w-* 를 넣으면 호출부의 w-* 와 충돌한다
   (Tailwind 는 class 나열 순서가 아니라 CSS 생성 순서로 이김) */
/* 🔴 **`bg-surface` 를 빼지 말 것** (INDUSTRY-FILL-STRIP 예외 ㉮ · 2026-09-06).
   원본 `industry.css` 의 `.input { background: var(--color-surface) }` 이고, 파일끝 blueprint override 의
   `background: transparent` 는 **`.card, .dialog` 에만** 걸린다 — **입력칸은 면을 채우는 쪽**이다.
   🔑 선 그림 화면에선 **«면 = 넣는 곳»이 유일한 신호**다(카드가 전부 투명해졌으니 더 그렇다).
   ⚠️ 2026-09-06 면 걷기 스크립트가 **여기를 한 번 지웠다** — 가드가 `<input`·`const IN =` 을 «같은 줄»에서만 찾는데
      여긴 `const BASE =` 와 클래스 문자열이 **다른 줄**이라 빠져나갔다. 즉시 복구했다. ⏹ 다시 걷지 말 것. */
const BASE =
  "h-10 rounded-control border border-line bg-surface text-sm text-ink transition-colors placeholder:text-ink-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-50";

/* 🔄 **INDUSTRY-CALC-STAGE ④** — «시각 계약만 주고 크기는 안 내는» 모드(`unsized`).
   🔑 계산기 편성 카드의 입력은 **22~28px 조밀 격자**라 `h-10`(40px)을 씌우면 화면이 통째로 재배치된다.
      원본 `대미지 계산기.dc.html` 도 입력 12개 중 **10개가 크기를 인라인으로 덮는다**(24/26/28/30/32px 6종) —
      즉 **원본조차 «조밀 입력 클래스»를 따로 만들지 않고 `.input` 에 크기만 덮어쓴다**.
   ⏹ `size="sm"` 같은 **또 하나의 고정 크기를 만들지 말 것** — 6종이 넘는 실제 크기에 안 맞는다.
   🔴 이 모드는 `h-10`·`text-sm`·`px-*`·`w-*` 를 **안 낸다**. 호출부의 크기 클래스가 그대로 이긴다(싸울 상대가 없다).
   🟢 기본값은 그대로라 기존 호출부는 **무변경**이다. */
const UNSIZED = BASE.replace("h-10 ", "").replace("text-sm ", "");

export function Input({ className = "", unsized = false, ...rest }: InputHTMLAttributes<HTMLInputElement> & { unsized?: boolean }) {
  const base = unsized ? UNSIZED : `${BASE} w-full px-3.5`;
  return <input className={`${base} ${className}`} {...rest} />;
}

/** 좌측 아이콘이 붙는 검색용 입력 */
export function SearchInput({ className = "", ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative w-full">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
      >
        <circle cx="9" cy="9" r="6" />
        <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
      </svg>
      <input type="search" className={`${BASE} w-full bg-surface-sunken pl-10 pr-3.5 focus:bg-surface ${className}`} {...rest} />
    </div>
  );
}

/** 여러 줄 입력 — 프리미티브가 없어서 폼마다 제각각 스타일을 달고 있었다(2026-08-06 추가).
 *  ⚠️ `BASE`의 `h-10`은 **뺀다** — 고정 높이를 주면 `rows`가 무시돼 한 줄짜리가 된다.
 *    대신 `py-2.5`로 한 줄일 때의 시각 높이를 Input(40px)과 맞춘다. */
export function Textarea({ className = "", ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${BASE.replace("h-10 ", "")} w-full resize-y px-3.5 py-2.5 leading-relaxed ${className}`} {...rest} />;
}

export function Select({ className = "", unsized = false, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { unsized?: boolean }) {
  const base = unsized ? UNSIZED : `${BASE} cursor-pointer px-3`;
  return (
    <select className={`${base} ${className}`} {...rest}>
      {children}
    </select>
  );
}

export function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-ink-muted">
      {children}
    </label>
  );
}
