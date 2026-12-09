
/**
 * `Dialog` — 팝업 «껍데기» 한 벌 (INDUSTRY-DIALOG-UNIFY, 2026-09-06 · 사용자 「니케 설정 팝업을 중앙으로 + 사이트 디자인에 맞게 통일」).
 *
 * 🔑 **왜 프리미티브인가**: 배경막이 **18곳**에서 각자 짜여 규격이 갈려 있었다(실측) —
 *    정렬 `items-start` **7** / `items-center` **10**(+ 드로어 1) · 스크림 `bg-black/50` 8 · `/60` 9 · `/70` 1 ·
 *    패딩 `p-4` · `p-4 py-10` · `p-4 py-16` · `backdrop-blur` 유무까지. `ui/` 에 껍데기가 «없어서» 생긴 갈라짐이다.
 *    🟢 본보기는 이미 있었다 — ESC 는 `lib/useEscapeClose` **유일본**이고 12곳이 그걸 쓴다. 껍데기도 같은 방식으로 모은다.
 *
 * 📐 **시안 규격** — 디자인 시스템 `industry.css` 의 `.dialog-backdrop` · `.dialog`:
 *    ⚠️ 그 경로를 와일드카드로 적지 말 것 — 별표+슬래시가 **이 주석을 그 자리에서 닫는다**(오늘 실제로 밟았다).
 *    `position:fixed; inset:0; display:grid; place-items:center; padding:var(--space-4)` ·
 *    스크림 `color-mix(… --color-neutral-900 50% …)` ⇒ **`bg-black/50`** · `border-radius:0` · `border:1px divider`.
 *    🔑 그 «50%» 가 우리 `/50` ↔ `/60` 동률을 갈랐다 — ⏹ 다시 `/60` 으로 되돌리지 말 것.
 *
 * 🔴 **시안을 «두 군데» 일부러 안 따랐다** — 되돌리기 전에 이 줄을 읽을 것:
 *    ㉮ 시안 `.dialog { background: transparent }` ⇒ **안 쓴다.** 사용자가 바로 앞 지시에서
 *       *「배경이 투명이라 보는데 문제가 있어」* 를 신고했다(`INDUSTRY-OVERLAY-SURFACE`). 면은 **`bg-background`** 로 둔다.
 *    ㉯ 시안 `width: min(440px, 100%)` ⇒ **`maxW` 를 인자로** 받는다. 「니케 선택」·「보스 선택」·「계산 공식」은
 *       440px 에 안 들어간다(격자·표가 통째로 뭉개진다).
 *
 * 🔴 **`overflow-hidden` 을 패널에 걸지 말 것** — `BlueprintCorners` 는 바깥 −6px 라 **네 귀가 잘린다**
 *    (`INDUSTRY-SOLORAID-BANNER` 에서 같은 함정을 이미 밟았다). 스크롤은 **본문 칸**이 든다.
 *
 * 🔴 **패널이 «스스로» 스크롤한다**(`max-h-[88vh]` + 본문 `overflow-y-auto`) — ⏹ 배경막에 스크롤을 걸지 말 것.
 *    옛 `items-start` 7곳이 배경막을 통째로 굴려서 위에 붙어 있었다. 중앙으로 옮기는 전제가 이것이다.
 *
 * 🔴 **ESC 는 여기가 든다** — 소비처에서 `useEscapeClose` 를 **또 부르지 말 것**(이중 등록이면 중첩 스택이 어긋난다).
 *
 * 🟢 **«ESC 양보» 인자는 «필요 없다» — 스택이 이미 준다** (2026-09-06 · jsdom 실측으로 확인).
 *    ⚠️ 여기에 `escYieldTo` 같은 인자를 **넣으려다 되돌렸다** — 다음 사람이 같은 길을 또 파지 않게 남긴다.
 *    🔑 안쪽에 «자기 ESC 를 가진 것»(속성 드롭다운·중첩 팝업)은 **팝업이 «뜬 뒤에» 열린다** ⇒
 *       `useEscapeClose` 의 «등록 순서» LIFO 스택이 [팝업, 안쪽] 이 되어 **안쪽이 먼저 닫힌다**.
 *       실측: 양보 인자 유무와 **결과가 같았다**(둘 다 안쪽) = 아무 일도 안 하는 API 였다.
 *    ⇒ 중첩은 **`useEscapeClose` 의 「나중에 열린 = 더 위 = 먼저 닫힘」 규약 하나로 끝난다.**
 *       ⏹ 팝업마다 「ESC 끄기/양보」 인자를 만들지 말 것 · ⏹ 소비처에 `!안쪽열림` 가드를 다시 짜지도 말 것
 *          (손으로 짠 보스 팝업의 그 가드도 **불필요**했다 — 이관하며 걷었다).
 *    🔴 회귀 `qa-dialog-esc-order` 가 그 거동을 **양방향**으로 못박는다(안쪽 먼저 · 그 다음 팝업).
 *
 * 🟢 **사용자 확정 (2026-09-06) — 「시안대로, 흐림 없이」**
 *    「지금 **8곳의 `backdrop-blur` 가 사라진다**」와 「스크림이 `/60` → `/50` 으로 옅어진다」를 **명시한 상태에서** 골랐다.
 *    ⏹ 「전엔 흐렸다」를 근거로 `backdrop-blur` 를 되살리지 말 것 — **알고 고른 것**이다.
 *    ⇒ 이사할 나머지 팝업도 **같은 규격**이다(⏹ 화면별로 흐림을 남기지 말 것).
 */

import { useId, type ReactNode } from "react";
import { BlueprintCorners } from "./Blueprint";
import { useEscapeClose } from "@/lib/useEscapeClose";

/** 🔴 런타임 클래스 조합 금지 — `z-${z}` 는 Tailwind 스캐너가 못 봐 CSS 가 아예 안 나온다. **리터럴 짝**으로 둔다. */
const Z_CLASS = { 50: "z-50", 60: "z-[60]", 100: "z-[100]" } as const;
export type DialogZ = keyof typeof Z_CLASS;

export function Dialog({
  open,
  onClose,
  title,
  titleAside,
  footer,
  children,
  z = 50,
  maxW = "max-w-md",
  bodyClassName = "px-5 py-4",
}: {
  open: boolean;
  onClose: () => void;
  /** 제목 — 꼬리표(`<span>` 부제)를 같이 넣어도 된다. */
  title: ReactNode;
  /** 제목 줄 «오른쪽» 조각(초기화 버튼 등). ⏹ 여기에 본문을 넣지 말 것. */
  titleAside?: ReactNode;
  /** 아래 띠 — 없으면 띠 자체를 안 그린다(⏹ 빈 띠를 남기지 말 것). */
  footer?: ReactNode;
  children: ReactNode;
  /** 🔑 z 사슬: 팝업 위 팝업 60 · 알림/계산식 100. ⏹ 임의의 값을 만들지 말 것. */
  z?: DialogZ;
  maxW?: string;
  bodyClassName?: string;
}) {
  /* 🔄 **`aria-labelledby` (2026-09-06 · DIALOG-UNIFY ⑤)** — 패널이 «무엇의» 대화상자인지 스크린리더에 말한다.
     🔑 옮기다 **실제로 잃었던 것**이다(`SyncResultModal` 이 갖고 있었다) ⇒ 소비처가 아니라 **여기서** 잇는다.
     ⚠️ `useId()` 라야 한다 — 리터럴 id 는 팝업이 둘 뜨면 중복이 된다(중첩 팝업이 실재한다). */
  const titleId = useId();
  useEscapeClose(open, onClose);
  if (!open) return null;
  return (
    <div
      className={`fixed inset-0 ${Z_CLASS[z]} grid place-items-center bg-black/50 p-4`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[88vh] w-full ${maxW} flex-col rounded-none border border-line bg-background shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <BlueprintCorners />
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h3 id={titleId} className="text-xl font-heading text-ink">{title}</h3>
          {titleAside}
        </div>
        {/* 🔴 `min-h-0` 이 없으면 flex 자식이 안 줄어 «패널이 스스로 스크롤»이 깨진다(내용이 화면 밖으로 넘친다). */}
        <div className={`min-h-0 flex-1 overflow-y-auto ${bodyClassName}`}>{children}</div>
        {footer && (
          <div className="flex shrink-0 justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>
        )}
      </div>
    </div>
  );
}
