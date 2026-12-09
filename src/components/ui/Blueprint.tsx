// 🔄 **INDUSTRY-C-ROLLOUT ③** (2026-09-06 · 사용자 «C안» 확정) — 「Industry」 blueprint 프레임.
//
// 🔑 원본 `industry.css` 의 `.blueprint` 한 벌을 JSX 로 옮긴 것이다:
//    각진 모서리(`border-radius: 0`) + 헤어라인 1px + **등록 마크 `+` 코너 4개**(11px · 5px 오프셋 · 텍스트 55%).
// 🔴 readme 의 «Don't» 셋을 그대로 진다 — ⏹ **둥글리지 말 것** · ⏹ **면을 채우지 말 것** · ⏹ **코너 마크를 빼지 말 것**.
//    (채움은 솔리드 accent 주 버튼만 예외다 — 그건 `Button` 의 몫이지 이 프레임이 아니다.)
// 🔴 **색을 자체로 정하지 않는다** — 테두리는 `border-line`(= Industry `--color-divider`),
//    코너는 `text-ink/55`. ⏹ 여기에 hex 를 박지 말 것(다크가 나중에 오면 그 자리만 안 따라온다).
// 🟢 `--radius-surface` 가 이미 `0` 이라 «각진» 건 토큰이 해 준다 — 그래도 `rounded-none` 을 **명시**한다
//    (이 프레임은 토큰이 되돌아가도 각져야 하는 게 계약이다).
// ⏹ **`.duotone`·`.halftone` 을 여기에 엮지 말 것** — 원본도 6화면 중 2곳에서만 쓴다(전역 적용 금지).
// ⚠️ `NikkeCard` 는 **손대지 않는다**(사용자 명시) — 이 프레임을 거기에 두르지 말 것.

import type { ReactNode } from "react";

/** `+` 등록 마크 하나. 원본 `.blueprint > .corner` — 11px 정사각 안에 5px 지점에서 교차하는 십자. */
export function Corner({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  // 🔑 프레임 «밖»으로 살짝 나간다(-1.5 = 6px) — 원본이 등록 마크를 상자 경계에 걸치게 그린다.
  //    ⚠️ 그래서 부모에 `overflow-hidden` 을 주면 **마크가 잘린다**(원본도 `.blueprint.duotone { overflow: visible }` 로 되살린다).
  const at =
    pos === "tl" ? "-top-1.5 -left-1.5"
      : pos === "tr" ? "-top-1.5 -right-1.5"
        : pos === "bl" ? "-bottom-1.5 -left-1.5"
          : "-bottom-1.5 -right-1.5";
  return (
    <i aria-hidden className={`pointer-events-none absolute h-[11px] w-[11px] text-ink/55 ${at}`}>
      <span className="absolute left-[5px] top-0 h-full w-px bg-current" />
      <span className="absolute left-0 top-[5px] h-px w-full bg-current" />
    </i>
  );
}

/** 등록 마크 네 개 한 벌 — 🔑 `Surface` 와 `Blueprint` 가 **같은 것**을 그리게 하는 단일 소스.
 *  ⏹ 소비처에서 `<Corner>` 네 개를 손으로 나열하지 말 것(한 곳만 빠뜨려도 그 카드만 3개가 된다). */
export function BlueprintCorners() {
  return (
    <>
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />
    </>
  );
}

/**
 * Industry blueprint 프레임 — 각진 헤어라인 상자 + `+` 코너 마크 4개.
 *
 * 🔄 **이력 (⏹ 지우지 말 것)**
 *  · 2026-09-06 최초: *"⏹ `Surface` 를 이걸로 갈아 끼우지 말 것(40화면의 카드 바닥이 통째로 사라진다)"*
 *  · 2026-09-06 **사용자 결정으로 뒤집힘**(`SURFACE-BLUEPRINT` · «(가) 원안대로») — **`Surface` 가 선 그림이 됐다.**
 *    🔑 경고 «자체»는 여전히 사실이다 — 바닥은 정말 사라졌고, 그래서 그 뒤처리
 *       (`overflow-hidden` 충돌 · `bg-surface` 직접 사용 자리)가 그 항목의 본체가 됐다.
 *    ⏹ 「바닥이 사라진다」를 근거로 `Surface` 를 채움으로 되돌리지 말 것 — 그게 사용자가 기각한 (나)안이다.
 *
 * 🔑 지금 `Surface` 가 **이 프레임과 같은 모양**이다(둘 다 `BlueprintCorners`). 남은 쓰임새는
 *    **`Surface` 가 아닌 자리**에 프레임만 두를 때다(도표·figure·강조 구획).
 *    ⏹ `Surface` 안에 이걸 또 두르지 말 것 — 마크가 8개가 된다.
 */
export function Blueprint({
  children,
  className = "",
  corners = true,
}: {
  children: ReactNode;
  className?: string;
  /** ⏹ 기본값을 `false` 로 바꾸지 말 것 — 등록 마크가 이 프레임의 정체다. 끄는 건 «겹쳐 쓸 때»의 예외다. */
  corners?: boolean;
}) {
  return (
    <div className={`relative rounded-none border border-line bg-transparent ${className}`}>
      {corners && <BlueprintCorners />}
      {children}
    </div>
  );
}
