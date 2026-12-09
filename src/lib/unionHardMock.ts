/* 🔄 **UNION-HARD-PLAN-STORE (2026-12-04 · `docs/ASK.md` 「결정 … 유니온 하드 계획」 · 표 `UnionHardMock` = ASK A-29)** — 하드 계획 «입력»(멤버 × 속성 모의전 딜)의 순수 규칙 한 벌.
 *
 * 🔑 서버 액션(`server/actions/unionHardPlan.ts`) · 화면(`UNION-HARD-PLAN-UI` — 입력 표 · 붙여넣기) · 회귀(`scripts/test-union-hard-mock.ts`)가
 *    **이 함수들을 그대로** 부른다 — ⏹ 어느 쪽에도 규칙을 복제하지 말 것(선례 = `lib/deckPlan.ts` ↔ `server/actions/deckPlan.ts`).
 *    붙여넣기는 화면이 이 모듈로 파싱해 «칸 묶음»으로 보내고, 서버는 같은 묶음 검사(`checkHardMockBatch`)를 다시 태운다.
 * 🔴 의존은 `./unionElement` 하나(속성 코드 권위 `UNION_ELEMENT_LABEL` — ⏹ 여기에 코드를 다시 적지 말 것).
 *    ⏹ `server-only` · prisma · React 금지(화면 · 스크립트가 import 한다) ·
 *    ⏹ `./unionHardPlan` 값 import 금지(계산 모듈이 화면 청크에 딸려 온다 — 필요하면 `import type` 만).
 * 📐 규칙 본문 = `docs/features/union-member.md` 「하드 계획」 «입력 저장»(키 · 주인 · 지우기 · 붙여넣기 형식) — 여기엔 판정과 그 사유만 둔다.
 *
 * 차례: ㉮ 상수 · 타입 ㉯ 값 하나씩(시즌 · 유니온 · 속성 · 딜 · 닉네임 · openid) ㉰ 묶음 검사(쓰기 전) ㉱ 읽기 · 보기 · 딜 → BigInt ㉲ 붙여넣기 파싱 ㉳ 오류 글자.
 */
import { UNION_ELEMENT_LABEL } from "./unionElement";

/* ── ㉮ 상수 · 타입 ─────────────────────────────────────────────────────────────── */

/** 속성 코드 다섯(`100001` 작열 … `500001` 철갑) — 권위 = `unionElement.UNION_ELEMENT_LABEL`(계산 모듈의 `HARD_ELEMENT_IDS` 와 같은 출처). */
export const HARD_MOCK_ELEMENT_IDS: readonly string[] = Object.freeze(Object.keys(UNION_ELEMENT_LABEL));
/** 기록에 없는 멤버의 openid 앞머리 — `manual:<닉네임>`(스키마 `UnionHardMock.openid` 주석 · 붙여넣기의 «모르는 닉네임»이 이 모양 후보가 된다). */
export const HARD_MOCK_MANUAL_PREFIX = "manual:";
/** 딜 한 칸 상한 = 10만억(1e13).
 *  🔑 계산 모듈의 칸 상한(`unionHardPlan` 의 공개 `HARD_PLAN_DAMAGE_MAX` — 넘으면 `HardPlanInputError` · 두 값의 교차 칸 = `test-union-hard-plan` ⑮ · 🔄 2026-12-04 `UNION-HARD-PLAN-LV1-FIX` 가 공개로 바꿨다)과 같은 값이다 — «저장은 됐는데 계산이 거절하는 칸»이 생기지 않게.
 *     ⚠️ 그쪽을 바꾸면 여기도(값 import 는 안 한다 — 화면 청크 · 위 머리 주석). 📐 실측 최대 한 타 ≈ 640억(2026-12-04 · 기록 1,544행) — 150배 여유. */
export const HARD_MOCK_DAMAGE_MAX: bigint = BigInt("10000000000000");
/** 닉네임 최대 글자(NFC · 앞뒤 공백을 걷은 뒤 · UTF-16 단위) — 📐 실측 최대 8자(2026-12-04 · 기록 1,544행) · 덱편성 이름 상한(40)과 같은 셈. */
export const HARD_MOCK_NICKNAME_MAX = 40;
/** 한 번에 쓰는 칸 수 상한 = 멤버 100 × 속성 5 — 📐 정원 32 · 최근 두 시즌 기록 멤버 36(2026-12-04 실측). 붙여넣기 결과도 이 수를 넘으면 거절한다. */
export const HARD_MOCK_BATCH_MAX = 500;
/** 붙여넣기 글자 수 상한(바깥 입력 — 표 한 장은 수천 자다). */
export const HARD_MOCK_PASTE_CHARS_MAX = 200000;
/** 붙여넣기 문제 목록에 싣는 최대 건수(넘는 건 `more` 로 센다). */
export const HARD_MOCK_PASTE_ISSUES_MAX = 50;

/** id 글자(유니온 · openid) 길이 상한 — 서버 액션은 누구나 부를 수 있어 바깥 입력으로 다룬다(`deckPlan` 의 `MAX_ID_LEN` 과 같은 사유). */
const MAX_ID_LEN = 100;
/** DB `Int`(int4) 상한 — 시즌 번호가 넘으면 조회가 던진다(검사에서 먼저 거른다). */
const INT4_MAX = 2147483647;
/** 딜 칸 글자 상한(콤마 · 공백 포함) — 정규식 · BigInt 전에 거른다. */
const DAMAGE_TEXT_MAX = 64;
/** 상한의 자릿수 — 앞 0 을 걷은 숫자 글자가 이보다 길면 BigInt 없이 거절한다. */
const DAMAGE_DIGITS_MAX = HARD_MOCK_DAMAGE_MAX.toString().length;
/** 제어 문자(U+0000~U+001F · U+007F) — 닉네임 · id 에 있으면 거절(덱편성 `DECK-PLAN-UI ④㉢` 선례 — NUL 이 pg 22021 로 떨어진다). */
const CONTROL_RE = /[\u0000-\u001f\u007f]/;

/** 칸 하나(바깥 입력 모양 — 화면 · 붙여넣기가 만든다). 딜 = 콤마 글자 · 빈 값/0 = 그 칸 삭제. */
export type HardMockCellInput = { openid: string; nickname?: string | null; elementId: string; damage: string | null };
/** 검사를 지난 칸. `damage` = 양의 정수 숫자 글자(앞 0 없음) · `null` = 그 칸 삭제 · `nickname` = `null` 이면 «안 바꾼다»(새 행이면 비워 둔다).
 *  🔑 `userId` · `unionId` 칸이 없다 — 주인은 액션이 세션으로 정한다(⏹ 클라이언트 값 · IDOR). */
export type HardMockCell = { openid: string; nickname: string | null; elementId: string; damage: string | null };
/** 검사를 지난 저장 묶음 — 유니온 · 시즌 하나에 칸 여럿. 🔴 `unionId` 는 «모양»만 맞다 — 주인은 액션이 세션 조건으로 다시 찾는다. */
export type HardMockBatch = { unionId: string; seasonId: number; cells: HardMockCell[] };

/** 거절 사유 — 코드로 둔다(회귀가 «다른 이유로 거절된 초록»을 가른다 · `deckPlan` 선례) · 화면 글자는 `HARD_MOCK_ERROR_TEXT`. */
export type HardMockReason =
  /* 입력 검사(순수) */
  | "shape" | "unionId" | "season" | "cells" | "openid" | "nickname" | "element" | "damage" | "duplicate"
  /* 액션 */
  | "session" | "union" | "unknownMember" | "db";
export type HardMockCheck<T> = { ok: true; value: T } | { ok: false; reason: HardMockReason };
/** 액션 실패 = 사유 코드 + 화면에 그대로 보이는 한국어 한 줄. */
export type HardMockFail = { ok: false; reason: HardMockReason; error: string };

/** DB 행(목록의 `select` 모양). */
export type HardMockRow = { openid: string; nickname: string | null; elementId: string; damage: bigint; updatedAt: Date };
/** 칸 하나(보기) — 딜 = 숫자 글자(BigInt 를 글자로 · 화면 · 서버 액션 경계는 글자로 건넌다) · `updatedAt` = ISO 글자. */
export type HardMockView = { openid: string; nickname: string | null; elementId: string; damage: string; updatedAt: string };

/* 액션 결과 — 🔴 타입은 여기 산다(⏹ 액션 파일에서 export — "use server" 파일은 async 함수만). */
/** 그 유니온 · 시즌의 칸 전부(openid → 속성 차례). */
export type HardMockListResult = { ok: true; cells: HardMockView[] } | HardMockFail;
/** `saved` = 쓴(만들거나 덮은) 칸 수 · `removed` = 실제로 지운 행 수 · `cells` = 저장 «뒤» 그 시즌 칸 전부(화면이 다시 부르지 않는다). */
export type HardMockSaveResult = { ok: true; saved: number; removed: number; cells: HardMockView[] } | HardMockFail;

/* ── ㉯ 값 하나씩 ───────────────────────────────────────────────────────────────── */

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const yes = <T>(value: T): HardMockCheck<T> => ({ ok: true, value });
const no = <T>(reason: HardMockReason): HardMockCheck<T> => ({ ok: false, reason });

/** 시즌 번호 — 양의 정수(DB int4 안) · 아니면 `null`. 목록 액션도 이 함수로 거른다. */
export function hardMockSeasonIdOf(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= INT4_MAX ? v : null;
}

/** 유니온 id — 1~100자 · 제어 문자 · 앞뒤 공백 없음 · 아니면 `null`. 🔴 «주인»은 여기서 못 본다 — 액션이 세션 조건으로 다시 찾는다. */
export function hardMockUnionIdOf(v: unknown): string | null {
  return typeof v === "string" && v.length >= 1 && v.length <= MAX_ID_LEN && !CONTROL_RE.test(v) && v === v.trim() ? v : null;
}

/** 속성 코드 — 다섯 중 하나(글자) · 아니면 `null`(숫자 `100001` · 앞뒤 공백 포함 — ⏹ 접어 주지 않는다). */
export function hardMockElementIdOf(v: unknown): string | null {
  return typeof v === "string" && HARD_MOCK_ELEMENT_IDS.includes(v) ? v : null;
}

/** 딜 칸 → 양의 정수 숫자 글자(앞 0 없음) · 빈 값(`null` · `undefined` · 콤마/공백만 · 0) → `null`(= 그 칸 삭제) ·
 *  잘못된 값(숫자 아닌 글자 · 음수 · 소수 · 상한 초과 · 글자가 아닌 값) → `undefined`.
 *  🔑 걷는 식은 솔로레이드 · 덱편성과 같다(콤마 · 공백 — `CommaNumberInput` 계약) · ⏹ 숫자 타입은 안 받는다(BigInt 자릿수 — 글자로 건넌다).
 *  🔴 0 = «없는 칸» — 항목 ② «빈 값/0 → 그 칸 삭제» · 계산 모듈도 딜 0 을 없는 칸으로 본다. */
export function hardMockDamageOf(v: unknown): string | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string" || v.length > DAMAGE_TEXT_MAX) return undefined;
  const s = v.replace(/[,\s]/g, "");
  if (s === "") return null;
  if (!/^\d+$/.test(s)) return undefined;
  const t = s.replace(/^0+/, "");
  if (t === "") return null;
  if (t.length > DAMAGE_DIGITS_MAX) return undefined;
  if (BigInt(t) > HARD_MOCK_DAMAGE_MAX) return undefined;
  return t;
}

/** 닉네임 → NFC · 앞뒤 공백을 걷은 글자 · 빈 값(`null` · `undefined` · 공백만) → `null` · 잘못된 값(41자 이상 · 제어 문자 · 글자가 아닌 값) → `undefined`.
 *  🔑 NFC — 붙여넣은 글이 NFD(조합형)로 와도 기록 닉네임과 맞는다(한글 닉네임 비교 · `manual:` 키가 갈리지 않게). */
export function hardMockNicknameOf(v: unknown): string | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string") return undefined;
  const s = v.normalize("NFC").trim();
  if (s === "") return null;
  if (s.length > HARD_MOCK_NICKNAME_MAX || CONTROL_RE.test(s)) return undefined;
  return s;
}

/** `manual:` 줄인가(기록에 없는 멤버). */
export function isManualOpenid(openid: string): boolean {
  return openid.startsWith(HARD_MOCK_MANUAL_PREFIX);
}

/** 닉네임 → `manual:<닉네임>`(닉네임 규칙을 지난 글자 그대로) · 닉네임이 비었거나 잘못이면 `null`.
 *  🔑 같은 닉네임은 늘 같은 키 — 같은 표를 다시 붙여도 `manual:` 줄이 불어나지 않는다. */
export function manualOpenidOf(nickname: unknown): string | null {
  const nick = hardMockNicknameOf(nickname);
  return typeof nick === "string" ? HARD_MOCK_MANUAL_PREFIX + nick : null;
}

/** 멤버 openid — «기록 openid»(숫자 · `csv_user_<닉>` — 📐 2026-12-04 실측 두 모양뿐) 또는 `manual:<닉네임>` · 아니면 `null`.
 *  🔑 모양만 본다(1~100자 · 제어 문자 · 앞뒤 공백 없음) — 기록 openid 가 «그 유니온 기록에 있나»는 액션이 DB 로 묻는다(⏹ 숫자 모양을 여기서 강제 — 게임이 모양을 바꾸면 저장이 막힌다).
 *  🔴 `manual:` 이면 몸이 닉네임 규칙을 «이미 지난 글자»여야 한다(빈 몸 · 앞뒤 공백 · NFD · 41자 이상 = 거절 — `manualOpenidOf` 가 만든 키만). */
export function hardMockOpenidOf(v: unknown): string | null {
  if (typeof v !== "string" || v.length < 1 || v.length > MAX_ID_LEN || CONTROL_RE.test(v) || v !== v.trim()) return null;
  if (!isManualOpenid(v)) return v;
  const body = v.slice(HARD_MOCK_MANUAL_PREFIX.length);
  return hardMockNicknameOf(body) === body ? v : null;
}

/* ── ㉰ 묶음 검사 ─────────────────────────────────────────────────────────────────
   서버 액션이 **쓰기 전에** 태운다(화면도 보내기 전에 같은 함수를 부를 수 있다).
   🔴 칸 객체를 **새로 만든다** — 모르는 키(클라이언트가 실어 보낸 `userId` · `unionId` · 이미지 경로 …)는 여기서 버려진다(⏹ 통과 없이 저장).
   🔴 한 묶음에 같은 (openid · 속성) 칸이 둘이면 거절 — 어느 값이 이기는지가 순서에 달린다(⏹ 마지막 값 우선으로 접기).
   🔑 거절은 사유 코드를 돌려준다(던지지 않는다) · 첫 거절에서 멈춘다. */

function hardMockCellOf(v: unknown): HardMockCheck<HardMockCell> {
  if (!isObj(v)) return no("shape");
  const openid = hardMockOpenidOf(v.openid);
  if (openid === null) return no("openid");
  const nickname = hardMockNicknameOf(v.nickname);
  if (nickname === undefined) return no("nickname");
  const elementId = hardMockElementIdOf(v.elementId);
  if (elementId === null) return no("element");
  const damage = hardMockDamageOf(v.damage);
  if (damage === undefined) return no("damage");
  return yes({ openid, nickname, elementId, damage });
}

/** 칸 키 — (openid · 속성). 유니온 · 시즌은 묶음에 하나라 뺀다. */
export function hardMockCellKey(c: { openid: string; elementId: string }): string {
  return JSON.stringify([c.openid, c.elementId]);
}

/** 저장 묶음 검사 — `{ unionId, seasonId, cells: [{ openid, nickname?, elementId, damage }] }`(칸 1~500). */
export function checkHardMockBatch(raw: unknown): HardMockCheck<HardMockBatch> {
  if (!isObj(raw)) return no("shape");
  const unionId = hardMockUnionIdOf(raw.unionId);
  if (unionId === null) return no("unionId");
  const seasonId = hardMockSeasonIdOf(raw.seasonId);
  if (seasonId === null) return no("season");
  const list = raw.cells;
  if (!Array.isArray(list) || list.length < 1 || list.length > HARD_MOCK_BATCH_MAX) return no("cells");
  const cells: HardMockCell[] = [];
  const seen = new Set<string>();
  for (const v of Array.from(list)) {
    const c = hardMockCellOf(v);
    if (!c.ok) return no(c.reason);
    const key = hardMockCellKey(c.value);
    if (seen.has(key)) return no("duplicate");
    seen.add(key);
    cells.push(c.value);
  }
  return yes({ unionId, seasonId, cells });
}

/* ── ㉱ 읽기 · 보기 · 딜 → BigInt ──────────────────────────────────────────────────── */

/** DB 행 → 보기(딜 = 글자). */
export function hardMockViewOf(row: HardMockRow): HardMockView {
  return { openid: row.openid, nickname: row.nickname, elementId: row.elementId, damage: row.damage.toString(), updatedAt: row.updatedAt.toISOString() };
}

/** 딜 글자(콤마 허용) → BigInt · 빈 값/0 → `null` · 잘못된 값 → `undefined` — 규칙은 `hardMockDamageOf` 그대로(⏹ 따로 짜지 말 것).
 *  액션의 쓰기 · 화면의 계산 입력(`HardCellInput.damage: bigint`)이 이걸로 바꾼다. 🔑 Number 로 접지 않는다(자릿수). */
export function hardMockDamageBigInt(v: unknown): bigint | null | undefined {
  const d = hardMockDamageOf(v);
  return typeof d === "string" ? BigInt(d) : d;
}

/* ── ㉱b 억 단위(화면 칸 · 붙여넣기 셀) ───────────────────────────────────────────────────
   🆕 **UNION-HARD-PLAN-UI 사용자 요청(2026-12-05)** *「입력 시 485억으로 입력되게 해줘」* — 화면 칸 · 붙여넣기 셀의 글자는 «억» 단위다
   (`485` = 485억 = 48,500,000,000 · `485.3` = 48,530,000,000 · 소수는 넷째 자리 = 만 원까지 · 쉼표 · 공백 허용).
   🔴 저장 · 계산 단위는 그대로 «원» 정수 글자다(`hardMockDamageOf` · 묶음 검사 · 표 `UnionHardMock.damage` · 계산 모듈 무변경) —
      억 ↔ 원은 아래 두 함수 «한 곳»(⏹ 화면 · 붙여넣기에서 따로 곱하기 · 나누기).
   🔑 억 → 원은 바꾼 원 글자를 `hardMockDamageOf` 에 «다시» 태운다 — 0 · 빈 값 = 그 칸 지우기 · 상한 1e13 원(= 100,000억) · 자릿수가 원 규칙 그대로 한 벌이다.
   🔑 왕복 — 만 원 단위 값 w(0 < w ≤ 상한)는 `hardMockEokToWon(hardMockWonToEok(w)) === w`(그물 `test-union-hard-mock` ③b). */
/** 억 글자의 소수 자리 상한(넷째 자리 = 만 원). */
export const HARD_MOCK_EOK_DECIMALS = 4;
const EOK = BigInt(100000000);
/** 소수 넷째 자리 한 칸 = 만 원(1e8 ÷ 1e4). */
const EOK_STEP = BigInt(10000);

/** 억 글자(쉼표 · 공백 허용 · 소수 넷째 자리까지) → 원 정수 글자(앞 0 없음) · 빈 값(`null` · `undefined` · 공백 · 쉼표만 · 0) → `null`(= 그 칸 지우기) ·
 *  잘못된 값(숫자 아닌 글자 · 음수 · 지수 · 소수 다섯째 자리 이상 · 상한 초과 · 글자가 아닌 값) → `undefined`.
 *  🔑 `485.` · `.5` 는 받는다(치는 중간 모양 · 빈 소수 = 0) · `.` 혼자는 잘못. */
export function hardMockEokToWon(v: unknown): string | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string" || v.length > DAMAGE_TEXT_MAX) return undefined;
  const s = v.replace(/[,\s]/g, "");
  if (s === "") return null;
  const m = /^(\d*)(?:\.(\d*))?$/.exec(s);
  if (!m || (m[1] === "" && (m[2] ?? "") === "")) return undefined;
  const frac = m[2] ?? "";
  if (frac.length > HARD_MOCK_EOK_DECIMALS) return undefined;
  const int = m[1].replace(/^0+/, "");
  if (int.length > DAMAGE_DIGITS_MAX) return undefined;   // BigInt 전에 거른다(상한은 아래 원 규칙이 다시 본다)
  const won = BigInt(int || "0") * EOK + BigInt((frac + "0000").slice(0, HARD_MOCK_EOK_DECIMALS)) * EOK_STEP;
  return hardMockDamageOf(won.toString());
}

/** 원 정수(숫자 글자 · bigint) → 억 글자 — 정수부 쉼표 · 소수는 남는 자리까지(뒤 0 걷음).
 *  🔴 만 원 단위가 아니면 넷째 자리를 «넘어» 그대로 적는다(⏹ 반올림해 값을 잃기) — 그 칸은 화면 검사(`hardMockEokToWon`)에서 잘못된 칸으로 뜬다.
 *  숫자 글자가 아니거나 음수면 `""`. */
export function hardMockWonToEok(v: string | bigint): string {
  let w: bigint;
  if (typeof v === "bigint") w = v;
  else if (typeof v === "string" && /^\d+$/.test(v)) w = BigInt(v);
  else return "";
  if (w < BigInt(0)) return "";
  const int = (w / EOK).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = (w % EOK).toString().padStart(8, "0").replace(/0+$/, "");
  return frac ? `${int}.${frac}` : int;
}

/* ── ㉲ 붙여넣기 파싱 ─────────────────────────────────────────────────────────────────
   형식(항목 ④) — 스프레드시트에서 복사한 표(열 = 탭 · 줄 = 줄바꿈 · CRLF 도 받는다):
     첫 비지 않은 줄 = 머리 — 닉네임 열 하나 + 속성 열(속성 이름 다섯 · 그 시즌 보스 이름 · 보스 짧은 이름 = 「 [코드명]」 앞) · 열 차례 자유 · 속성 열은 1~5개.
       닉네임 열 = 속성이 아닌 머리 «하나»(글자 무관) · 그런 머리가 없으면 첫 빈 머리 칸(표 왼쪽 위 빈 칸) · 둘 이상이면 `닉네임` 류 이름표가 하나일 때만.
       🔄 예외(`UNION-HARD-PLAN-UI` ⑧㉯) — 그 «하나»가 이름표가 아니고 값이 전부 딜(또는 빈 칸)인데 빈 머리 열에 딜로 못 읽는 글자(닉네임)가 있으면
          = 왼쪽 위가 빈 표의 «오타 보스 머리» → 빈 머리 열이 닉네임 열 · 그 머리는 «모르는 머리» 문제(줄마다 「머리 없는 열」 대신 그 한 줄).
     그 아래 줄 = 멤버 한 줄 — 셀 쉼표 · 공백 · 통째 큰따옴표 허용 · 빈 셀 = 그 칸 «없음»(저장하면 지운다 — 항목 ② · 0 도 같다) · 빈 줄은 건너뛴다.
       🔄 셀 딜 = «억» 단위 글자(`UNION-HARD-PLAN-UI` 사용자 요청 2026-12-05 · 화면 칸과 같다 · `hardMockEokToWon`) — 결과 칸의 딜은 «원» 정수 글자(저장 묶음 그대로).
   🔴 모르는 닉네임은 `manual:` 후보로 돌려준다(`manual` · 칸도 그 키로) — ⏹ 조용히 버리지 말 것(항목 ④).
   🔴 읽을 수 없는 것은 전부 «문제»로 돌려준다(줄 번호 · 사유 코드 · 한 줄 글자) — 하나라도 있으면 칸을 하나도 안 준다(⏹ 반쯤 읽힌 표):
      모르는 머리 · 같은 속성 열 둘 · 닉네임 열 없음 · 속성 열 없음 · 머리 없는 열의 값 · 빈 닉네임 · 동명이인(같은 닉네임 멤버 둘 이상 — ⏹ 첫째 고르기) ·
      같은 멤버 줄 둘 · 잘못된 딜 · 칸 수 상한 초과.
   🔑 멤버 목록은 부르는 쪽이 준다(최근 기록 openid + 닉네임 · 저장된 `manual:` 줄) — 같은 openid 가 닉네임 둘(개명 전후)을 가져도 된다
      (그 멤버의 «이름» = 그 openid 로 먼저 준 닉네임 — 칸 · 줄의 닉네임이 그것이다 · 부르는 쪽이 최신을 앞에 둔다).
      닉네임 비교 = `hardMockNicknameOf`(NFC · 앞뒤 공백) 결과끼리 «그대로»(대소문자 구분 · 📐 실측 닉네임에 공백 · 탭 · 쉼표 0). */

/** 붙여넣기에 주는 멤버 하나. */
export type HardMockPasteMember = { openid: string; nickname: string };
/** 붙여넣기에 주는 보스 하나(그 시즌 `UnionRaidBoss` 행 — 노말 · 하드 둘 다 줘도 된다 · 속성 없는 행은 건너뛴다). */
export type HardMockPasteBoss = { name: string; elementId: string | null };
export type HardMockPasteReason =
  | "empty" | "tooLong" | "unknownHeader" | "duplicateColumn" | "nicknameColumn" | "noElementColumn"
  | "stray" | "nickname" | "ambiguous" | "duplicateMember" | "damage" | "tooMany";
/** 문제 하나 — `line` = 붙여넣은 글의 줄 번호(1부터 · 빈 줄 포함) · 줄과 무관하면 `null`. */
export type HardMockPasteIssue = { line: number | null; reason: HardMockPasteReason; detail: string };
/** 읽은 멤버 줄 — `known` = 멤버 목록에서 찾았다(아니면 `manual:` 후보). */
export type HardMockPasteRow = { line: number; openid: string; nickname: string; known: boolean };
export type HardMockPasteResult =
  | { ok: true; elementIds: string[]; rows: HardMockPasteRow[]; manual: HardMockPasteRow[]; cells: HardMockCell[] }
  | { ok: false; issues: HardMockPasteIssue[]; more: number };

/** 머리 · 이름 비교 키 — NFC · 앞뒤 공백 걷기 · 가운데 공백 하나로 · 소문자. */
function headKey(s: string): string {
  return s.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
}
/** 닉네임 열 머리로 읽는 이름표(키). 🔑 이 밖의 글자도 «속성이 아닌 머리가 하나뿐»이면 닉네임 열이다 — 이름표는 그런 머리가 둘 이상일 때만 가른다. */
const NICK_HEADS: ReadonlySet<string> = new Set(["닉네임", "닉", "이름", "멤버", "nickname", "nick", "name", "member"]);
/** 셀 글자 — 앞뒤 공백 걷기 · 통째로 큰따옴표면 벗긴다(스프레드시트 복사 · `""` → `"`). */
function cellText(s: string): string {
  const t = s.trim();
  return t.length >= 2 && t.startsWith('"') && t.endsWith('"') ? t.slice(1, -1).replace(/""/g, '"').trim() : t;
}
const splitRow = (line: string): string[] => line.split("\t").map(cellText);
const clip = (s: string): string => (s.length > 20 ? `${s.slice(0, 20)}…` : s);
const elementLabel = (id: string): string => UNION_ELEMENT_LABEL[id] ?? id;
const DAMAGE_CAP_TEXT = HARD_MOCK_DAMAGE_MAX.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** 붙여넣기 셀 상한의 억 글자(100,000) — 셀은 억 단위다(㉱b). */
const EOK_CAP_TEXT = hardMockWonToEok(HARD_MOCK_DAMAGE_MAX);

/** 머리 글자 → 속성 코드 집합(속성 이름 다섯 · 보스 이름 · 보스 짧은 이름). 한 키가 둘 이상의 속성에 걸리면 그 머리는 못 쓴다(문제로 돌려준다). */
function headAliases(bosses: readonly HardMockPasteBoss[]): Map<string, Set<string>> {
  const m = new Map<string, Set<string>>();
  const add = (name: string, id: string) => {
    const k = headKey(name);
    if (k === "") return;
    const s = m.get(k) ?? new Set<string>();
    s.add(id);
    m.set(k, s);
  };
  for (const id of HARD_MOCK_ELEMENT_IDS) add(UNION_ELEMENT_LABEL[id], id);
  for (const b of Array.isArray(bosses) ? bosses : []) {
    const id = hardMockElementIdOf(b?.elementId);
    if (id === null || typeof b.name !== "string") continue;
    add(b.name, id);
    add(b.name.replace(/\s*\[[^\]]*\]\s*$/, ""), id);
  }
  return m;
}

/* ── ㉲b 이름 → 멤버 — 🔄 `UNION-HARD-PLAN-MODAL`(2026-12-07) 붙여넣기 닉네임 열 · 하드 계획 「추가」 모달 이름 칸이 «같은» 매칭을 부른다 ──
   🔴 매칭 한 곳(⏹ 사본 — 갈라진다 · 붙여넣기 안에만 있던 매칭을 뽑았다 · 규칙 · 오류 글자는 그대로):
      닉네임 = `hardMockNicknameOf`(NFC · 앞뒤 공백) 결과끼리 «그대로» · 별칭 = 부르는 쪽이 같은 openid 로 여러 닉네임을 준다(최신 먼저) ·
      같은 닉네임 openid 둘 이상 = `ambiguous`(⏹ 첫째 고르기) · 모르는 이름 = `manual:<이름>` 후보(`known` = false) ·
      아는 멤버의 이름 = 그 openid 로 «먼저 준» 닉네임(개명 전 이름으로 찾아도 최신 이름). */

/** 멤버 목록 색인(닉네임 → openid 들 · openid → 이름) — 한 번 만들어 여러 이름에 쓴다. */
export type HardMockMemberIndex = { owners: ReadonlyMap<string, ReadonlySet<string>>; nameOf: ReadonlyMap<string, string> };
/** 이름 하나 매칭 결과 — 실패 사유: `nickname` = 비었거나 닉네임 규칙 밖(41자 이상 · 제어 문자) · `ambiguous` = 동명이인(`count` 명) · `key` = 멤버 키를 못 만듦(닿지 않는다 · 타입 좁히기). */
export type HardMockMemberMatch =
  | { ok: true; openid: string; nickname: string; known: boolean }
  | { ok: false; reason: "nickname" | "ambiguous" | "key"; nickname: string | null; count: number };

/** 멤버 목록 → 색인(그 openid 로 먼저 준 닉네임이 이름 — 부르는 쪽이 최신을 앞에 둔다 · 모양이 틀린 줄은 건너뛴다). */
export function hardMockMemberIndexOf(members: readonly HardMockPasteMember[]): HardMockMemberIndex {
  const owners = new Map<string, Set<string>>();
  const nameOf = new Map<string, string>();
  for (const m of Array.isArray(members) ? members : []) {
    const nick = hardMockNicknameOf(m?.nickname);
    const id = hardMockOpenidOf(m?.openid);
    if (typeof nick !== "string" || id === null) continue;
    const s = owners.get(nick) ?? new Set<string>();
    s.add(id);
    owners.set(nick, s);
    if (!nameOf.has(id)) nameOf.set(id, nick);
  }
  return { owners, nameOf };
}

/** 이름 하나 → 멤버(위 규칙 · 던지지 않는다). */
export function hardMockMemberOf(raw: unknown, index: HardMockMemberIndex): HardMockMemberMatch {
  const nick = hardMockNicknameOf(raw);
  if (typeof nick !== "string") return { ok: false, reason: "nickname", nickname: null, count: 0 };
  const { owners, nameOf } = index;
  const found = [...(owners.get(nick) ?? [])];
  if (found.length > 1) {
    return { ok: false, reason: "ambiguous", nickname: nick, count: found.length };
  }
  const openid = found.length === 1 ? found[0] : manualOpenidOf(nick);
  if (openid === null) return { ok: false, reason: "key", nickname: nick, count: 0 };
  /* 🔑 아는 멤버면 이름 = 그 멤버 이름(개명 전 닉네임으로 붙여도 스냅샷은 최신 이름 — 저장의 `nickname` 이 옛 이름으로 덮이지 않게) · 후보면 붙인 닉네임. */
  const name = found.length === 1 ? nameOf.get(openid) ?? nick : nick;
  return { ok: true, openid, nickname: name, known: found.length === 1 };
}

/** 붙여넣은 표 → 칸 묶음(검사를 지난 칸 · 그대로 저장 묶음에 실을 수 있다) 또는 문제 목록. */
export function parseHardMockPaste(
  text: unknown,
  ctx: { members: readonly HardMockPasteMember[]; bosses: readonly HardMockPasteBoss[] },
): HardMockPasteResult {
  const issues: HardMockPasteIssue[] = [];
  const issue = (line: number | null, reason: HardMockPasteReason, detail: string) => { issues.push({ line, reason, detail }); };
  const failed = (): HardMockPasteResult => ({
    ok: false, issues: issues.slice(0, HARD_MOCK_PASTE_ISSUES_MAX), more: Math.max(0, issues.length - HARD_MOCK_PASTE_ISSUES_MAX),
  });
  if (typeof text !== "string" || text.trim() === "") {
    issue(null, "empty", "붙여넣은 표가 없습니다.");
    return failed();
  }
  if (text.length > HARD_MOCK_PASTE_CHARS_MAX) {
    issue(null, "tooLong", `표는 ${HARD_MOCK_PASTE_CHARS_MAX}자까지 붙여넣을 수 있습니다.`);
    return failed();
  }
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const h = lines.findIndex((l) => l.trim() !== "");
  const headLine = h + 1;
  const head = splitRow(lines[h]);

  /* 머리 — 열마다 속성(속성 이름 · 보스 이름) / 빈 칸 / 그 밖 글자 */
  const aliases = headAliases(ctx.bosses);
  const elCols: { col: number; elementId: string }[] = [];
  const textCols: { col: number; text: string }[] = [];
  const blankCols: number[] = [];
  head.forEach((t, col) => {
    if (t === "") { blankCols.push(col); return; }
    const ids = aliases.get(headKey(t));
    if (ids && ids.size === 1) elCols.push({ col, elementId: [...ids][0] });
    else if (ids) issue(headLine, "unknownHeader", `「${clip(t)}」 — 속성이 둘 이상인 이름입니다.`);
    else textCols.push({ col, text: t });
  });
  let nickCol: number | null = null;
  const unknownHeads: string[] = [];
  /* 🔄 **UNION-HARD-PLAN-UI ⑧㉯ (2026-12-05 · `-STORE` 검증 메모)** — 왼쪽 위 머리가 비고(그 열이 닉네임) 보스 열 머리 «하나»가 오타인 표:
     옛 판은 그 오타 머리를 «속성 아닌 머리 하나 = 닉네임 열»로 집어, 진짜 닉네임 열(빈 머리)이 줄마다 「머리가 없는 열」 문제로 줄줄이 떴다(거절은 맞았다 · 글자가 엉뚱한 열을 가리켰다).
     🔑 그 모양 = 속성 아닌 머리가 하나 · 그 머리가 `닉네임` 류 이름표가 아니다 · 빈 머리 열에 «딜로 못 읽는 글자»(닉네임)가 있다 · 그 머리 열의 값은 전부 딜로 읽힌다(또는 비었다)
        ⇒ 빈 머리 열을 닉네임 열로 보고 그 머리를 «모르는 머리» 문제로 돌려준다(줄 문제 없이 그 한 줄 — 아래 머리 문제에서 멈춘다).
     🟢 빈 머리 열이 번호(딜로 읽히는 글자)뿐이면 옛 판 그대로다 — 머리 없는 번호 열 + 이름표 아닌 닉네임 머리 표는 «머리 없는 열» 문제가 맞는 글자다. */
  const dataCells = lines.slice(h + 1).filter((l) => l.trim() !== "").map(splitRow);
  const valuesOf = (col: number) => dataCells.map((cs) => cs[col] ?? "").filter((v) => v !== "");
  /* 🔑 «딜로 읽히나» = 셀 규칙 그대로(억 단위 — `hardMockEokToWon` · 아래 줄 읽기와 같은 함수 · ⏹ 원 규칙으로 따로 재기 — `485.3` 이 딜이 아니게 된다). */
  const typoHead = textCols.length === 1 && !NICK_HEADS.has(headKey(textCols[0].text))
    && valuesOf(textCols[0].col).every((v) => hardMockEokToWon(v) !== undefined)
    ? blankCols.find((col) => valuesOf(col).some((v) => hardMockEokToWon(v) === undefined))
    : undefined;
  if (typoHead !== undefined) {
    nickCol = typoHead;
    unknownHeads.push(textCols[0].text);
  } else if (textCols.length === 1) nickCol = textCols[0].col;
  else if (textCols.length === 0) nickCol = blankCols.length > 0 ? blankCols[0] : null;
  else {
    const labeled = textCols.filter((c) => NICK_HEADS.has(headKey(c.text)));
    if (labeled.length === 1) nickCol = labeled[0].col;
    for (const c of textCols) if (c.col !== nickCol) unknownHeads.push(c.text);
  }
  for (const t of unknownHeads) issue(headLine, "unknownHeader", `「${clip(t)}」 — 속성 · 보스 이름이 아닙니다.`);
  if (nickCol === null) issue(headLine, "nicknameColumn", "닉네임 열을 찾지 못했습니다.");
  const firstColOf = new Map<string, number>();
  for (const c of elCols) {
    const prev = firstColOf.get(c.elementId);
    if (prev !== undefined) issue(headLine, "duplicateColumn", `${elementLabel(c.elementId)} 열이 둘입니다(${prev + 1} · ${c.col + 1}번째 열).`);
    else firstColOf.set(c.elementId, c.col);
  }
  if (elCols.length === 0) issue(headLine, "noElementColumn", "속성 · 보스 이름 열이 없습니다.");
  if (nickCol === null || issues.length > 0) return failed();
  const nc: number = nickCol;

  /* 멤버 목록 — 닉네임 → openid 들 · openid → 이름(🔄 `-MODAL` 색인 · 매칭 = 위 ㉲b 한 곳 — 모달이 같은 함수를 부른다) */
  const members = hardMockMemberIndexOf(ctx.members);

  /* 멤버 줄 */
  const elColOf = new Set(elCols.map((c) => c.col));
  const rows: HardMockPasteRow[] = [];
  const cells: HardMockCell[] = [];
  const lineOf = new Map<string, number>();
  for (let i = h + 1; i < lines.length; i++) {
    if (lines[i].trim() === "") continue;
    const line = i + 1;
    const cs = splitRow(lines[i]);
    cs.forEach((v, col) => {
      if (v !== "" && col !== nc && !elColOf.has(col)) issue(line, "stray", `${col + 1}번째 열 「${clip(v)}」 — 머리가 없는 열입니다.`);
    });
    const raw = cs[nc] ?? "";
    const values = elCols.map((c) => ({ elementId: c.elementId, v: cs[c.col] ?? "" }));
    if (raw === "") {
      if (values.some((x) => x.v !== "")) issue(line, "nickname", "닉네임이 비었습니다.");
      continue;
    }
    const hit = hardMockMemberOf(raw, members);
    if (!hit.ok) {
      if (hit.reason === "ambiguous") issue(line, "ambiguous", `「${hit.nickname}」 — 같은 닉네임 멤버가 ${hit.count}명입니다.`);
      // `key` 는 닿지 않는다(닉네임 규칙을 이미 지났다 · 타입 좁히기) — 그래도 닿으면 문제로 돌려준다(⏹ 조용히 건너뛰기).
      else if (hit.reason === "key") issue(line, "nickname", `「${clip(hit.nickname ?? raw)}」 — 멤버 키를 만들 수 없습니다.`);
      else issue(line, "nickname", `「${clip(raw)}」 — 닉네임은 ${HARD_MOCK_NICKNAME_MAX}자까지입니다(제어 문자 없이).`);
      continue;
    }
    const { openid, nickname: name } = hit;
    const prev = lineOf.get(openid);
    if (prev !== undefined) {
      issue(line, "duplicateMember", `「${hardMockNicknameOf(raw)}」 — ${prev}번째 줄과 같은 멤버입니다.`);
      continue;
    }
    lineOf.set(openid, line);
    rows.push({ line, openid, nickname: name, known: hit.known });
    for (const x of values) {
      const d = hardMockEokToWon(x.v);
      if (d === undefined) {
        issue(line, "damage", `${elementLabel(x.elementId)} 「${clip(x.v)}」 — 딜은 억 단위 숫자(소수 ${HARD_MOCK_EOK_DECIMALS}자리까지) ${EOK_CAP_TEXT}억까지입니다.`);
        continue;
      }
      cells.push({ openid, nickname: name, elementId: x.elementId, damage: d });
    }
  }
  if (rows.length === 0 && issues.length === 0) issue(null, "empty", "멤버 줄이 없습니다.");
  if (cells.length > HARD_MOCK_BATCH_MAX) issue(null, "tooMany", `칸이 ${cells.length}개입니다 — 한 번에 ${HARD_MOCK_BATCH_MAX}개까지.`);
  if (issues.length > 0) return failed();
  return { ok: true, elementIds: elCols.map((c) => c.elementId), rows, manual: rows.filter((r) => !r.known), cells };
}

/* ── ㉳ 오류 글자 ──────────────────────────────────────────────────────────────────────
   화면이 그대로 보인다(빨간 한 줄) · 사유마다 한 줄 · 🔑 안내 문구가 아니라 «실패 결과»다. */
export const HARD_MOCK_ERROR_TEXT: Record<HardMockReason, string> = {
  shape: "저장 형식이 올바르지 않습니다.",
  unionId: "유니온 값이 올바르지 않습니다.",
  season: "시즌이 올바르지 않습니다.",
  cells: `칸은 한 번에 1~${HARD_MOCK_BATCH_MAX}개까지 저장합니다.`,
  openid: "멤버 값이 올바르지 않습니다.",
  nickname: `닉네임은 ${HARD_MOCK_NICKNAME_MAX}자까지입니다.`,
  element: "속성 값이 올바르지 않습니다.",
  damage: `딜은 숫자만 ${DAMAGE_CAP_TEXT}까지 입력하세요.`,
  duplicate: "같은 멤버 · 속성 칸이 두 번 들어 있습니다.",
  session: "로그인이 필요합니다.",
  union: "유니온을 찾을 수 없습니다.",
  unknownMember: "유니온 기록에 없는 멤버가 들어 있습니다.",
  db: "DB 오류로 처리하지 못했습니다.",
};

/** 실패 결과 한 벌 — 사유 코드 + 글자. 액션의 모든 실패가 이걸 지난다(⏹ 액션에서 글자를 따로 짓지 말 것). */
export function hardMockFail(reason: HardMockReason): HardMockFail {
  return { ok: false, reason, error: HARD_MOCK_ERROR_TEXT[reason] };
}
