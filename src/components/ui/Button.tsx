import type { ButtonHTMLAttributes } from "react";
import { BlueprintCorners } from "./Blueprint";

/* 🔄 **BTN-SEG-INDUSTRY** (2026-09-06 · 사용자 *"솔로레이드 메뉴의 버튼과 탭쪽도 보내준 디자인에 맞춰서"*)
 *
 * 🔴 **규격 정정 — `industry.css` 끝의 blueprint override 가 앞의 값을 «덮는다»**:
 *      `.card, .btn, .input, .tag, .seg, .dialog { border-radius: 0; }`
 *      `.btn { border: 1px solid var(--color-divider); }`
 *      `.btn-primary { border-color: var(--color-accent); }`  `.btn-ghost { border-color: transparent; }`
 *    ⇒ 버튼은 **각진다**(radius 0). 앞부분 `.btn { border-radius: var(--radius-md) }`(4px)만 읽으면 틀린다 —
 *      그 파일은 **뒤가 이긴다**. ⏹ 4px 로 되돌리지 말 것.
 *
 * 📐 원본 `.btn`: `font-family: var(--font-heading)`(Barlow Condensed) · weight 600 · **14px** · line-height 1.2 ·
 *    `padding: 6.8px 12.24px` · 기본 테두리 1px divider · `:disabled { opacity: .45 }`
 *    `.btn-primary { background: accent; color: var(--color-bg) }` — **면을 채우는 유일한 물건**이다
 *    (hover accent-600 · active accent-700) · `.btn-ghost { color: accent; padding-inline: 3.4px }`
 *
 * ⚠️ **높이는 우리 것을 지킨다**(sm 32 · md 40) — 원본 계산 높이는 ~30.6px 인데,
 *    우리에겐 *"팝업 버튼 높이 6종 → 2종"*·*"Field 규격 40px"* 이라는 **이미 정리한 규약**이 있다
 *    (`/design` §4·§(팝업) 참조). 30.6px 로 바꾸면 입력칸(40px)과 나란히 선 줄이 다시 어긋난다.
 *    ⏹ 높이를 원본 수치로 맞추려 들지 말 것 — 바뀐 건 서체·모서리·색·테두리다.
 * ⚠️ hover 를 `brand-hover`(= accent-700) 하나로 쓴다 — 원본은 hover 600 / active 700 **두 단계**지만
 *    우리 토큰엔 600 자리가 없다. ⏭ 필요해지면 `--brand-active` 를 따로 열 것(⏹ `brand-hover` 를 600 으로
 *    내리지 말 것 — 그 값은 «본문 크기 강조»(대비 5.78)로도 쓰인다).
 */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

const SIZE: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-[13px]",
  md: "h-10 gap-2 px-4 text-sm",
};

const VARIANT: Record<ButtonVariant, string> = {
  // 🔴 **주 버튼만 면을 채운다** — 선 그림 화면에서 «누를 것»을 가리키는 유일한 신호다(⏹ 다른 variant 를 채우지 말 것).
  primary: "border border-brand bg-brand text-on-brand hover:bg-brand-hover",
  // 🔑 원본 `.btn-secondary` = 테두리 divider + hover 는 «잉크 7%». 우리 토큰엔 그 알파가 없어 `line-soft` 로 대신한다.
  secondary: "border border-line bg-transparent text-ink hover:bg-line-soft",
  // 🔴 원본 `.btn-ghost` 는 **글자가 accent** 다(회색이 아니다) · 테두리 없음.
  ghost: "border border-transparent bg-transparent text-brand hover:bg-brand-soft",
  // ⏹ danger 는 Industry 에 대응물이 없다 — 우리 관습을 남기되 **면을 걷어** 선 그림과 섞이지 않게 했다.
  danger:
    "border border-red-300 bg-transparent text-red-600 hover:bg-red-500/10 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** blueprint 등록 마크(`+` 4개)를 두른다. 🔑 원본이 **주 버튼**에 그렇게 쓴다(「＋ 기록 추가」).
   *  ⏹ 모든 버튼에 켜지 말 것 — 마크가 흔해지면 «강조»라는 뜻을 잃는다. */
  frame?: boolean;
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  frame = false,
  children,
  ...rest
}: Props) {
  /* 🔴 `rounded-none` 을 **명시**한다 — `--radius-control` 이 0 이라 사실 중복이지만,
     토큰이 다시 움직여도 버튼은 각져야 하는 게 이 항목의 계약이다(`Surface` 와 같은 처방). */
  const cls =
    "relative inline-flex shrink-0 items-center justify-center rounded-none font-heading font-semibold leading-[1.2] " +
    "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 " +
    `disabled:pointer-events-none disabled:opacity-45 ${SIZE[size]} ${VARIANT[variant]} ${className}`;
  return (
    <button type={type} className={cls} {...rest}>
      {frame && <BlueprintCorners />}
      {children}
    </button>
  );
}

/* ── 세그먼트 컨트롤 (원본 `.seg` / `.seg-opt`) ────────────────────────────────
   📐 `.seg` = 바깥 테두리 1px divider · radius 0(override) · `overflow: hidden`
      `.seg-opt` = `padding: 7px 12px` · `font-size: 13px`
      `.seg-opt + .seg-opt { border-left: 1px solid divider }` — **칸 사이 선**이 이 컨트롤의 정체다
      선택 칸만 `background: accent; color: var(--color-bg)`
   🔴 ⏹ 칸마다 라운드·간격을 주지 말 것(옛 «알약 묶음»으로 되돌아간다) — 붙어 있고 선으로만 갈린다.
   🔑 **라벨·값은 호출부가 정한다** — ⏹ 여기에 「전체/한국/글로벌」을 박지 말 것(권위는 공통코드 `SERVER`). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className = "",
  ariaLabel,
}: {
  options: { code: T; label: string }[];
  value: T;
  onChange: (code: T) => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className={`inline-flex overflow-hidden rounded-none border border-line ${className}`}>
      {options.map((o) => {
        const on = o.code === value;
        return (
          <button
            key={o.code}
            type="button"
            onClick={() => onChange(o.code)}
            aria-pressed={on}
            className={
              "inline-flex items-center gap-1.5 px-3 py-[7px] text-[13px] transition-colors " +
              "border-l border-line first:border-l-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40 " +
              (on ? "bg-brand text-on-brand" : "text-ink-muted hover:bg-line-soft hover:text-ink")
            }
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
