/* CALC-UNION-TAB ⓒ (2026-09-03) — 유니온레이드 보스 `elementId` → 계산기 「보스속성」 라벨.
 *
 * 🔑 계산기 속성 드롭다운은 **한글 라벨**(작열·수냉·풍압·철갑·전격)을 값으로 갖고,
 *    `UnionRaidBoss.elementId`는 **6자리 코드**다. 보스를 고르는 순간 `targetElement`를 채우려면 이 다리가 필요하다.
 * 🔴 ⏹ `src/app/union/*Client.tsx`의 두 switch를 여기로 «통합하지 말 것» — 별건(사용자 지시 2026-09-03).
 *    이 표는 계산기 자동 채움 **전용**이다. 회귀(`scripts/test-union-element.ts`)가 두 사본과 «값이 같다»만 대조한다.
 * 🔴 400001 = **전격** · 500001 = **철갑** — 헷갈리기 쉬운 두 칸이라 회귀가 반증으로 못박는다.
 * 🟢 모르는 코드·null → `''`(= 드롭다운의 「없음」). ⏹ 그럴듯한 기본 속성을 지어내지 말 것.
 * 🔄 CALC-UNION-BOSS-UI Ⓐ (2026-09-05 · 사용자 요청) — 아래 `ELEMENT_WEAK_TO`(보스 속성 → 약점=우월 니케 속성)도 여기 **한 곳**이다.
 */
export const UNION_ELEMENT_LABEL: Readonly<Record<string, string>> = Object.freeze({
  '100001': '작열',
  '200001': '수냉',
  '300001': '풍압',
  '400001': '전격',
  '500001': '철갑',
});

/** `elementId`(문자열·숫자·null) → 드롭다운 라벨. 모르면 `''`. */
export function unionElementLabel(id: string | number | null | undefined): string {
  if (id == null) return '';
  return UNION_ELEMENT_LABEL[String(id)] ?? '';
}

/** 🔄 CALC-UNION-BOSS-UI Ⓐ (2026-09-05 · 사용자 요청) — 보스 속성 라벨 → **약점**(= 그 보스에 우월인 니케 속성) 라벨.
 *  규칙은 CLAUDE.md 상성표(순환: 수냉→작열→풍압→철갑→전격→수냉 · «X→Y» = X가 Y에 우월) — `scripts/test-union-element.ts` ⑥이 5쌍을 대조한다.
 *  🔴 짝은 **여기 한 곳** — `SquadSimulator.tsx`의 옛 인라인 `weakMap`·드롭다운 `weak:` 두 벌을 여기로 이사했다(⏹ 세 번째 사본 금지).
 *  ⏹ 엔진 `hasElementAdvantage()`의 `weaknessMap`(영문 키)은 별개다 — 손대지 않는다(엔진 무변경).
 *  🟢 모르는 라벨·`''` → `''`(⏹ 지어내지 말 것 — 라벨은 이름만 남긴다). */
export const ELEMENT_WEAK_TO: Readonly<Record<string, string>> = Object.freeze({
  '작열': '수냉',
  '수냉': '전격',
  '풍압': '작열',
  '철갑': '풍압',
  '전격': '철갑',
});

/** 보스 속성 라벨(작열·수냉·…) → 약점 속성 라벨. 모르면 `''`. */
export function weakElementOf(bossElementLabel: string): string {
  return ELEMENT_WEAK_TO[bossElementLabel] ?? '';
}

/** 🔄 CALC-UNION-BOSS-CARDS (2026-09-05) — 6자리 코드 → **사이트 공통 속성 키**(`lib/constants`의 `ELEMENT_ICON`·`ELEMENT_COLOR` 키 · `fire/water/wind/electric/iron`).
 *  🔴 색·아이콘 자체는 `constants.ts`가 권위다 — 여기는 **키 변환만**(⏹ 카드용 색 맵을 새로 만들지 말 것).
 *  🔴 400001 = electric(전격) · 500001 = iron(철갑) — 4/5 뒤바뀜 자리(`test-union-element` ⑦ 반증). */
export const UNION_ELEMENT_KEY: Readonly<Record<string, string>> = Object.freeze({
  '100001': 'fire',
  '200001': 'water',
  '300001': 'wind',
  '400001': 'electric',
  '500001': 'iron',
});

/** 한글 라벨(작열·수냉·풍압·전격·철갑) → 공통 속성 키. `UNION_ELEMENT_LABEL`과 왕복 항등(⑦이 잰다). */
export const ELEMENT_KEY_OF_LABEL: Readonly<Record<string, string>> = Object.freeze({
  '작열': 'fire',
  '수냉': 'water',
  '풍압': 'wind',
  '전격': 'electric',
  '철갑': 'iron',
});

/** 한글 라벨 → 공통 속성 키. 모르면 `''`(호출부가 배지를 안 그린다). */
export function elementKeyOf(label: string): string {
  return ELEMENT_KEY_OF_LABEL[label] ?? '';
}

/* 🔄 **SIM-ELEM-EN (2026-09-07 · 사용자 지시 「영문으로 싹 다 전환해」)** — «화면 표기 ↔ 엔진 표기» 경계.
 *
 *  🔴 **엔진 표기는 영문 Capitalize**다(`NikkeEntity.hasElementAdvantage` 의 `weaknessMap`). 화면은 계속 한글이다.
 *  ⏹ **새 표를 만든 게 아니다** — 위 `ELEMENT_KEY_OF_LABEL`(검증된 왕복 · `test-union-element ⑦`)을 대문자화한 것뿐이다.
 *     ⏹ 여기에 매핑을 다시 적지 말 것(사본이 생기면 한쪽만 늙는다).
 *  🔑 **경계는 «둘»이다** — 계산기(`SquadSimulator`)와 **헤드리스**(`sim-headless` · 골든이 그 길로 돈다).
 *     둘 다 `logNormalAttacksFor`·`disabledBursts` 를 엔진 표기로 바꾸는 **바로 그 자리**에서 같이 바꾼다.
 *  🟢 `''`(미선택)은 `''` 그대로 — 정상이다(⏹ 지어내지 말 것). */
export function engineElementOf(label: string | null | undefined): string {
  const key = ELEMENT_KEY_OF_LABEL[String(label ?? '')] ?? '';
  return key ? key.charAt(0).toUpperCase() + key.slice(1) : '';
}
