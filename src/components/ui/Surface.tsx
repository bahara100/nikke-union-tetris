import type { HTMLAttributes, ReactNode } from "react";
import { BlueprintCorners } from "./Blueprint";

/* 🔄 **SURFACE-BLUEPRINT** (2026-09-06 · 사용자 결정 «(가) 원안대로») — 카드가 **선 그림**이 됐다.
 *
 * 🔑 **왜 뒤집혔나**: `INDUSTRY-C-ROLLOUT` 로 토큰만 갈았더니 사용자가 *"거의 **각진 디자인과 색상만** 반영된거같네.
 *    난 C안을 얘기했는데 왜야?"* 라고 했다. 진단해 보니 ①폰트·②토큰·③프리미티브는 됐는데 **④ 확산이 0건**이었다 —
 *    「확산 = 확인일 뿐」으로 읽은 게 오독이었다.
 * 🔴 **C의 정체는 «각짐 + 스틸»이 아니다** — readme 의 «Don't»: *"do not give cards or figures a surface fill —
 *    they are line drawings"*. `bg-surface` 로 면을 채우고 있는 한 **각지고 색만 바뀐 현행 카드**가 남는다.
 *
 * 그래서 이 컴포넌트가 이제:
 *   · 면을 **안 채운다**(`bg-transparent` — 지면이 그대로 비친다)
 *   · **그림자를 안 쓴다**(Industry 는 상승을 그림자가 아니라 헤어라인으로 낸다)
 *   · **`+` 등록 마크 4개**를 두른다
 *   · 각져 있다(`rounded-none` 명시 — `--radius-surface: 0` 에 더해 계약으로 못박는다)
 *
 * 🔴 **되돌리는 길** = 이 파일 한 줄(`SURFACE_CLS`)이다. 옛 값은 바로 아래 주석에 있다.
 * ⏹ 화면마다 `bg-surface` 를 다시 붙여 «채움»을 되살리지 말 것 — 그러면 반은 선 그림 반은 채움으로 섞인다
 *    (사용자가 (나)안을 기각한 이유가 그것이다).
 * 🟢 **`bg-surface` 토큰 자체는 남긴다** — 중첩 카드 «안쪽» 면·입력칸 바닥처럼 **채움이 정보인 자리**가 실재한다.
 *    ⏹ 282곳을 일괄 치환하지 말 것.
 */
// 옛 값(2026-07-25~2026-09-06): `rounded-surface border border-line bg-surface shadow-sm`
const SURFACE_CLS = "relative rounded-none border border-line bg-transparent";

/**
 * 카드/패널 공통 표면 — **선 그림 프레임**.
 *
 * @param corners 등록 마크를 그릴지. 🔴 기본 `true` 가 규격이다.
 *   ⏹ 「잘려서 안 예쁘다」로 끄지 말 것 — 잘리는 원인은 **부모의 `overflow-hidden`** 이고, 고칠 곳은 그쪽이다
 *      (원본도 `.blueprint.duotone { overflow: visible }` 로 되살린다).
 *   🔑 정당한 `false` = 프레임을 **겹쳐 쓸 때**(바깥 카드가 이미 마크를 갖고 있어 안쪽까지 그리면 8개가 된다).
 */
export function Surface({
  className = "",
  corners = true,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { corners?: boolean }) {
  return (
    <div className={`${SURFACE_CLS} ${className}`} {...rest}>
      {corners && <BlueprintCorners />}
      {children}
    </div>
  );
}

/**
 * 페이지 최상단 제목 블록.
 *
 * 🔄 **INDUSTRY-HEADER-BAR ㉮** (2026-09-06 · 사용자 «원본대로 걷기 — 짝까지») — 머리 구성이 원본으로 갔다:
 *   **kicker(10px · 0.1em · 대문자 · accent-700) + 36px 제목 + 13px 부제**.
 *   🔴 **`rounded-full bg-brand` 세로 바를 걷었다** — 원본 Industry 시안엔 그 장식이 **없고**,
 *      각진 선 그림 화면에서 **유일하게 둥근 것**으로 남아 문법이 어긋났다. ⏹ 되살리지 말 것.
 *      ⚠️ 옛 주석이 *"h2 여러 곳과 짝이라 여기만 빼면 어긋난다"* 고 못박고 있었다 — **맞는 말이었고**,
 *         그래서 사용자가 **«짝까지»** 로 정했다(손수 그린 바 14파일은 ㉯). ⏹ 여기만 되돌리지 말 것.
 *   🔑 **한 곳이 15화면을 움직인다** — 그게 이 컴포넌트를 공용화해 둔 값어치다.
 *
 * @param kicker 화면 분류 라벨(영문). 🔴 **사용자 결정 2026-09-06** — 「영문이냐 한글이냐」를 먼저 묻고,
 *   *"화면 15곳에 영문 라벨이 새로 는다"* 는 결과와 이 저장소의 **「화면엔 값과 컨트롤만」** 규칙까지 보여 준 상태에서
 *   **원본 쪽(영문)** 을 골랐다. 🔑 **규칙을 알고 내린 예외**다 —
 *   ⏹ 나중에 「안내 문구 금지에 어긋난다」며 조용히 걷지 말 것.
 *   ⏹ `admin/layout` 처럼 **껍데기 제목**엔 달지 않는다(사용자: *"개별 화면에만"* · 달면 그 안 화면과 두 겹이 된다).
 */
export function PageHeader({
  kicker,
  title,
  titleSuffix,
  description,
  aside,
}: {
  kicker?: string;
  title: string;
  /** 🔄 **가산 prop (2026-09-06 · `INDUSTRY-CALC-HEADER`)** — 제목 «옆»에 붙는 조각(계산기 `Beta` 딱지).
   *  🔴 ⏹ `title` 을 `ReactNode` 로 넓히지 말 것 — **15화면의 타입이 한꺼번에 흔들린다.**
   *     `ui/Field` 의 `unsized` 와 같은 모양이다: **안 주면 기존 마크업이 바이트-동일**(회귀가 실제로 렌더해 잰다).
   *  ⏹ `aside` 에 넣지 말 것 — 거긴 우측 슬롯(계산기의 「계산 공식 보기」)이고 이건 **제목의 일부**다. */
  titleSuffix?: ReactNode;
  description?: string;
  aside?: ReactNode;
}) {
  /* 🔄 **INDUSTRY-HEADER-ASIDE-CENTER ②③ (2026-09-06 · 사용자 「기록 추가 버튼을 위아래 가운데 · 다른 메뉴들도 상단 카드에서 버튼 위치 다 동일하게」)** —
     `items-end` → **`items-center`**. 🔑 이 한 줄이 `PageHeader` 소비처 **16화면**(`aside` 쓰는 9곳)을 한꺼번에 맞춘다 —
     ⏹ 화면마다 손으로 정렬을 박지 말 것(그러면 다음 지시에서 또 갈린다).
     ⚠️ **`items-end` 는 우연이 아니었다** — 버튼 «밑변»이 `description` 밑변과 맞아 있었다.
        가운데로 오면 `description` 이 있는 화면에서 버튼이 **위로 올라간다**. 🟢 그게 요청된 모양이다 — ⏹ 「전이 나았다」로 되돌리지 말 것.
     🔴 `flex-wrap` 은 **유지**한다(좁은 화면에서 버튼이 아래로 내려가는 동작 그대로).
     🔴 **⏹ 이 설명을 `return (` «뒤»로 옮기지 말 것** — 거긴 JSX 자식이 아니라 «표현식» 자리라
        중괄호가 객체로 읽혀 통째로 깨진다(TS1005·TS1128). 오늘 이 계열로 여섯 번째다. */
  return (
    <Surface className="flex flex-wrap items-center justify-between gap-4 p-6">
      <div>
        {/* 📐 원본 `.card-kicker`: `font-size:10px · letter-spacing:0.1em · text-transform:uppercase · color:accent`.
            🔴 색만 **accent-700**(`brand-hover`)을 쓴다 — 기본 accent 는 지면 대비 **3.71 로 AA 미달**이고
               readme 자신이 *"아이콘·큰 글자·크롬 전용"* 이라 못박는다. 10px 본문 크기엔 accent-700(5.78)이 규격이다.
               ⏹ `text-brand` 로 바꾸지 말 것(그 순간 이 줄만 AA 아래로 떨어진다). */}
        {kicker && (
          <p className="mb-1 text-[10px] uppercase tracking-[0.1em] text-brand-hover">{kicker}</p>
        )}
        <h1 className="text-4xl tracking-tight text-ink">{title}{titleSuffix}</h1>
        {description && <p className="mt-1.5 text-[13px] text-ink-muted">{description}</p>}
      </div>
      {aside && <div className="text-sm text-ink-muted">{aside}</div>}
    </Surface>
  );
}
