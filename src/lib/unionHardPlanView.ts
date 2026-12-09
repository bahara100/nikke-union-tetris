/* 🆕 **UNION-HARD-PLAN-UI (2026-12-05 · `docs/ASK.md` 「결정 … 유니온 하드 계획」 · A-30 «1단계만 · 재계산 없음» · A-31 목표 ⓒ)** — `/union` «하드 계획» 탭의 순수 규칙 한 벌.
 *
 * 🔑 화면(`app/union/UnionHardPlanTab.tsx`) · 서버(페이지 로딩 `app/union/page.tsx` · 계산 액션 `server/actions/unionHardPlan.ts` 의 `solveUnionHardPlan`) ·
 *    회귀(`scripts/test-union-hard-plan-ui.tsx` · 액션 칸 = `scripts/test-union-hard-mock.ts` ⑤b)가 **이 함수들을 그대로** 부른다 — ⏹ 어느 쪽에도 규칙을 복제하지 말 것.
 * 🔴 의존(🔄 `UNION-HARD-PLAN-ENTERED` 2026-12-05 — 실제 import 대로) = **값** 둘: `./unionHardMock`(입력 검사 · 칸 키 · 딜 글자 → BigInt · 오류 글자) · `./utils/format`(억 표기 — 🔄 `-TRIM` 화면 값 글자는 ㉮ `hardPlanEokText` 가 끝 「억」을 뺀다 · 복사 글은 그대로) ·
 *    **타입만**: `./unionHardPlan`(`import type`) — 화면 청크에 실린다(가볍게). 🗑 ~~`./unionElement`~~ — 이 파일은 부르지 않는다(HEAD 부터 낡은 줄 · `-KEEP` 개발 발견).
 *    ⏹ `./unionHardPlan`(계산 모듈) **값** import 금지 — 동적 `import("highs")` 를 품은 모듈이 화면 청크에 딸려 온다(`import type` 만 ·
 *       가드 상수 · 1단 HP · 큰/보통 판정은 서버(페이지 · 액션)가 꺼내 넘긴다 — `UNION-HARD-PLAN-LV1-FIX` ⏸ 그대로).
 *    ⏹ `./unionBossImage`(→ `./codes` → 시뮬 큐브) · prisma · React · `server-only` 금지(보스 이름 다듬기는 부르는 쪽이 함수로 넘긴다).
 * 📐 규칙 본문 = `docs/features/union-member.md` 「하드 계획」 «화면» — 여기엔 판정과 그 사유만 둔다.
 *
 * 차례: ㉮ 보기(bigint → 글자 · 🔄 `UNION-HARD-PLAN-TRIM` 화면 값 글자 = 단위 없는 억 숫자) ㉯ 서버 로딩(보스 · 큰/보통 재료 · 멤버 줄 · 탭 자료) ㉰ 계산 요청 검사 · 크기 · 계산 입력 ㉱ 결과 읽기(여유 타 · 안 쓴 칸 · 복사 글) ㉲ 오류 글자
 *       ㉳ 딜표(🔄 `UNION-HARD-PLAN-SHEET` 2026-12-05 — 멤버 × 보스 · HP · 남은 HP · 남은 HP 글자 · 🔄 `-ENTERED` 칸 = 넣은 딜 그대로 · 🗑 ~~1단 배정 딜~~)
 *       ㉴ 고른 멤버 저장 글자(🔄 `UNION-HARD-PLAN-KEEP` 2026-12-05 — 키 · 읽기 · 쓰기 글자 · 저장소를 만지는 건 탭이다)
 *       ㉵ 미반영 칸 저장 글자 · ㉶ 「추가」 모달 이름 → 멤버(🔄 `UNION-HARD-PLAN-MODAL` 2026-12-07 — 매칭은 `unionHardMock` `hardMockMemberOf` 한 곳).
 */
import type { HardBossClass, HardBossInput, HardCellInput, HardPlanResult, NormalBossHp } from "./unionHardPlan";
import {
  checkHardMockBatch, hardMockCellKey, hardMockDamageBigInt, hardMockDamageOf, hardMockEokToWon, hardMockElementIdOf, hardMockMemberIndexOf, hardMockMemberOf, hardMockNicknameOf,
  hardMockOpenidOf, isManualOpenid, HARD_MOCK_ELEMENT_IDS, HARD_MOCK_ERROR_TEXT, HARD_MOCK_MANUAL_PREFIX,
  type HardMockCell, type HardMockCellInput, type HardMockPasteMember, type HardMockReason, type HardMockView,
} from "./unionHardMock";
import { formatKoreanBillion } from "./utils/format";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** 제어 문자(U+0000~U+001F · U+007F) — 보스 이름에 있으면 거절(`unionHardMock` 의 닉네임 · id 규칙과 같은 결). */
const CONTROL_RE = /[\u0000-\u001f\u007f]/;

/* ── ㉮ 보기 — bigint → 글자 ─────────────────────────────────────────────────────────── */

/** bigint 를 숫자 글자로 옮긴 보기 — 🔑 화면 · 서버 액션 경계는 글자로 건넌다(`HardMockView` 와 같은 규약 · `union-member.md` 「`damage`는 BigInt → props로 내릴 땐 `.toString()`」). */
export type Viewed<T> = T extends bigint ? string : T extends object ? { [K in keyof T]: Viewed<T[K]> } : T;
/** 계산 결과 보기 — `HardPlanResult` 의 bigint 칸(딜 · 누적 · HP · 누수 · 요약 · 하한)이 전부 숫자 글자다. 칸 이름 · 모양은 그대로(`proven` · `lowerBound` · `avgHit` · `objective` …). */
export type HardPlanView = Viewed<HardPlanResult>;

/** 값 → 보기 — bigint 는 10진 글자 · 배열 · 객체는 새로 만든다(원본 무변경) · 나머지는 그대로. */
export function viewedOf<T>(value: T): Viewed<T> {
  if (typeof value === "bigint") return value.toString() as Viewed<T>;
  if (Array.isArray(value)) return value.map((v: unknown) => viewedOf(v)) as unknown as Viewed<T>;
  if (isObj(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = viewedOf(v);
    return out as Viewed<T>;
  }
  return value as Viewed<T>;
}
/** 계산 결과 → 보기(액션이 돌려주기 직전에 부른다). */
export function hardPlanViewOf(result: HardPlanResult): HardPlanView {
  return viewedOf(result);
}

/** 🔄 **`UNION-HARD-PLAN-TRIM`(2026-12-05 · 사용자 *「첫번째 이미지에선 억이라는 단위는 빼줘.」*)** — 이 탭 화면의 «값 글자» 한 벌:
 *  원 숫자 글자 → 억 단위 숫자 글자(단위 없음) — 딜표 칸 · HP · 남은 HP(`hardPlanLeftText`) · 결과(요약 줄 · 보스 카드 · 「1단 배정」 · 「안 쓴 칸」)가 이것만 부른다.
 *  🔑 글자 = `formatKoreanBillion` 글자에서 끝의 「억」만 뺀 것 — 소수 둘째 자리 · 쉼표 · 백만 원 아래 버림이 그대로다
 *     (`100.00` · `1,508.41` · 0 = 글자 `"0"` → `0.00`) ⇒ 숫자는 한 글자도 안 바뀐다.
 *  🔴 `utils/format` 의 `formatKoreanBillion` 은 건드리지 않는다(사이트 공용 — 다른 화면이 「억」 붙은 글자를 쓴다) · ⏹ 탭의 자리마다 「억」 걷기(흩어진다 — 이 함수 한 곳 · 그물도 이 함수를 잰다).
 *  🔴 「억」이 남는 자리 둘(이 함수를 안 부른다) — 입력 칸 안 「억」 라벨(«100 = 100억» 을 알리는 유일한 자리 · 라벨은 떼지 않는다) ·
 *     「복사」 글(`hardPlanCopyText` — 화면 밖 공지에서 읽히는 글이라 단위가 있어야 한다). */
export function hardPlanEokText(won: string): string {
  return formatKoreanBillion(won).replace(/억$/, "");
}

/* ── ㉯ 서버 로딩 — 보스 · 큰/보통 재료 · 멤버 줄 ────────────────────────────────────────── */

/** 보스 행(그 시즌 `UnionRaidBoss` — 부르는 쪽이 보스 id 오름차순으로 준다). */
export type HardPlanBossRow = { name: string; elementId: string | null; difficulty: number | null };
/** 탭의 보스 하나(속성마다 하나 · 이름 = 다듬은 이름). */
export type HardPlanTabBoss = { elementId: string; name: string };

/** 그 시즌 보스 — 🔑 속성마다 **하드(난이도 2) 행** 하나 · 없으면 노말(1) 행 · 그다음 난이도 모름(옛 CSV) 행(항목 ② — 하드 행은 하드가 열려야 생기고 속성 · 이름 · 모델은 노말과 같다).
 *  차례 = 속성 코드 차례(`HARD_MOCK_ELEMENT_IDS` — 📐 보스 id 의 슬롯 자리 `…01x4` 의 x 와 같다 · 시즌 45~47 실측) · 같은 난이도가 둘이면 먼저 온 행.
 *  속성 없는 행은 건너뛴다(계산은 속성으로 칸을 맞춘다). `shortName` = 이름 다듬기(서버가 `formatBossName` 을 넘긴다 — 이 모듈은 `./unionBossImage` 를 안 끈다) · 다듬어 비면 원래 이름. */
export function hardPlanBossesOf(rows: readonly HardPlanBossRow[], shortName: (name: string) => string): HardPlanTabBoss[] {
  const rank = (d: number | null) => (d === 2 ? 0 : d === 1 ? 1 : 2);
  const best = new Map<string, HardPlanBossRow>();
  for (const r of rows) {
    const id = hardMockElementIdOf(r.elementId);
    if (id === null || typeof r.name !== "string") continue;
    const cur = best.get(id);
    if (!cur || rank(r.difficulty) < rank(cur.difficulty)) best.set(id, r);
  }
  return HARD_MOCK_ELEMENT_IDS.filter((id) => best.has(id)).map((id) => {
    const raw = best.get(id)!.name;
    return { elementId: id, name: shortName(raw).trim() || raw };
  });
}

/** 큰/보통 판정 재료 한 줄 — 그 시즌 **노말** 행 · 레벨 · 진행도 최대 HP(`UnionBossProgress.maxHp` — 유니온별). */
export type HardPlanNormalRow = { elementId: string | null; level: number | null; maxHp: bigint | null };
/** 보스마다 노말 HP(`classifyBossSizes` 입력) — 🔴 «같은 단계»끼리만 비교한다(`classifyBossSizes` 머리 · 부르는 쪽 몫):
 *  보스마다 그 속성 노말 행(먼저 온 것)을 집어 **레벨이 하나로 같을 때만** HP 를 싣고, 아니면 전부 `null`(판정 못 함 → 화면 토글로 받는다).
 *  HP 빠짐 · 0 이하 = `null`(⏹ 지어내지 말 것 — 하드 Lv.4 무한 보스는 `max_hp` 0 으로 온다). */
export function hardPlanNormalsOf(bosses: readonly HardPlanTabBoss[], normals: readonly HardPlanNormalRow[]): NormalBossHp[] {
  const of = new Map<string, HardPlanNormalRow>();
  for (const n of normals) {
    const id = hardMockElementIdOf(n.elementId);
    if (id !== null && !of.has(id)) of.set(id, n);
  }
  const picked = bosses.map((b) => of.get(b.elementId) ?? null);
  const levels = new Set(picked.map((n) => n?.level ?? null));
  const sameLevel = levels.size === 1 && !levels.has(null);
  return bosses.map((b, i) => {
    const n = picked[i];
    return { elementId: b.elementId, hp: sameLevel && n && n.maxHp !== null && n.maxHp > BigInt(0) ? n.maxHp : null };
  });
}

/** 기록 한 줄 — 🔑 부르는 쪽이 **최신 먼저**로 준다(시즌 내림 → 날 내림 → 적재 시각 내림). */
export type HardPlanRecordRow = { openid: string; nickname: string };
/** 입력 표 한 줄 — `nickname` = 표시 이름(최신) · `aliases` = 붙여넣기에서 이 멤버로 읽을 닉네임(최신 먼저 · 개명 전 이름 포함) · `manual` = 기록에 없는 멤버(`manual:` 줄). */
export type HardPlanRow = { openid: string; nickname: string; aliases: string[]; manual: boolean };

/** 입력 표의 줄 — 항목 ③ «멤버 = 최근 두 시즌 기록 openid · 닉네임은 최신 + `manual:` 추가 줄».
 *  ㉠ 기록 줄: openid 마다 하나 · 닉네임 = 처음 본(= 최신) 것 · 별칭 = 본 차례대로(중복 없이).
 *  ㉡ 저장된 칸의 openid 가 ㉠ 에 없으면 줄을 만든다 — `manual:` 이면 수동 줄 · 아니면 «두 시즌 밖» 기록 멤버.
 *     🔑 표가 곧 상태다 — 저장된 칸을 화면에서 감추면 지울 수도 없다(⏹ 감추기). 닉네임 = 저장된 스냅샷 · 없으면 `manual:` 몸 / openid.
 *  차례: 수동 아닌 줄(닉네임 → openid) → 수동 줄(닉네임). 🔑 글자 차례 = 코드 포인트(한글 음절은 가나다 차례다 ·
 *     ⏹ `localeCompare` — 서버 · 브라우저 ICU 가 갈리면 차례가 갈린다 · `DATE-FMT-HYDRATION` 과 같은 이유). */
export function hardPlanRowsOf(records: readonly HardPlanRecordRow[], saved: readonly Pick<HardMockView, "openid" | "nickname">[]): HardPlanRow[] {
  const byId = new Map<string, HardPlanRow>();
  for (const r of records) {
    const id = hardMockOpenidOf(r.openid);
    if (id === null || isManualOpenid(id)) continue;
    const nick = hardMockNicknameOf(r.nickname);
    const row = byId.get(id);
    if (!row) {
      byId.set(id, { openid: id, nickname: typeof nick === "string" ? nick : id, aliases: typeof nick === "string" ? [nick] : [], manual: false });
      continue;
    }
    if (typeof nick === "string" && !row.aliases.includes(nick)) row.aliases.push(nick);
  }
  for (const c of saved) {
    const id = hardMockOpenidOf(c.openid);
    if (id === null || byId.has(id)) continue;
    const manual = isManualOpenid(id);
    const nick = hardMockNicknameOf(c.nickname);
    const name = typeof nick === "string" ? nick : manual ? id.slice(HARD_MOCK_MANUAL_PREFIX.length) : id;
    byId.set(id, { openid: id, nickname: name, aliases: [name], manual });
  }
  const cmp = (a: HardPlanRow, b: HardPlanRow) =>
    a.nickname < b.nickname ? -1 : a.nickname > b.nickname ? 1 : a.openid < b.openid ? -1 : a.openid > b.openid ? 1 : 0;
  const all = [...byId.values()];
  return [...all.filter((r) => !r.manual).sort(cmp), ...all.filter((r) => r.manual).sort(cmp)];
}

/** 붙여넣기 멤버 목록(`parseHardMockPaste` 의 `members`) — 줄마다 별칭 전부 · 🔑 최신 닉네임이 먼저(그 멤버의 «이름» = 먼저 준 닉네임 — `unionHardMock` 붙여넣기 규칙). */
export function hardPlanPasteMembersOf(rows: readonly HardPlanRow[]): HardMockPasteMember[] {
  return rows.flatMap((r) => (r.aliases.length > 0 ? r.aliases : [r.nickname]).map((nickname) => ({ openid: r.openid, nickname })));
}

/** 탭 자료(서버 페이지 → 화면) — 🔴 계산 모듈 값(1단 HP · 가드 상수 · 큰/보통 판정)은 서버가 꺼내 여기 싣는다(화면은 계산 모듈 `import type` 만).
 *  `bosses[].size` = 서버 판정(`classifyBossSizes`) · 못 가르면 `null`(화면 토글로 받는다 · ⏹ 지어내지 말 것) · `stageHp` = 단계 HP(보통 · 큰 × 3 — 숫자 글자). */
export type HardPlanTabData = {
  unionId: string;
  seasonId: number;
  bosses: (HardPlanTabBoss & { size: HardBossClass | null })[];
  /** 🔄 `UNION-HARD-PLAN-STAGE`(2026-12-08 · 🗑 ~~`lv1Hp` 1단 HP~~) — 단계 HP 표(보통 · 큰 × 1~3단 · 원 숫자 글자 — 서버가 `HARD_HP` 를 꺼내 싣는다). */
  stageHp: Record<HardBossClass, string[]>;
  limits: { members: number; cells: number };
  rows: HardPlanRow[];
  saved: HardMockView[];
};

/* ── ㉰ 계산 요청 — 검사 · 크기 · 계산 입력 ─────────────────────────────────────────── */

/** 보스 이름 글자 상한(다듬은 이름 — 📐 실측 최대 7자 · 바깥 입력이라 둔다). */
export const HARD_PLAN_BOSS_NAME_MAX = 60;
/** 🔄 `UNION-HARD-PLAN-OVERKILL`(2026-12-08 · 🗑 ~~여유율 상한 % `HARD_PLAN_MARGIN_MAX`~~) — 오버딜 크기 상한(억) · 계산 모듈 `HARD_OVERKILL_MAX`(원)와 같은 값(그물이 맞댄다 — 이 파일은 계산 모듈 값을 못 부른다). */
export const HARD_PLAN_OVERKILL_MAX_EOK = 10000;

/** 계산 요청(화면 → `solveUnionHardPlan`) — 칸은 저장과 같은 모양(딜 = 콤마 글자 · 빈 값/0 = 없는 칸) · 보스 = 탭이 보이는 그 보스 + 큰/보통 토글 ·
 *  🔄 오버딜 = 원 정수 글자(앞 「-」 허용 · `-OVERKILL` — 🗑 ~~여유율 %~~).
 *  🔑 `userId` 칸은 없다 — 주인은 액션이 세션으로 정한다(실려 와도 검사가 버린다). */
export type HardPlanSolveInput = {
  unionId: string;
  seasonId: number;
  overkill: string;
  /** 🔄 `-STAGE` 보스 = 고른 단계에서 HP 가 남은 보스만(HP 0 = 빠짐) · `hp` = HP 칸 값(원 숫자 글자 · 1 이상) · `name` = 원래 이름(🔴 고친 이름은 화면 표시만) · 🗑 ~~`cls` 큰/보통~~(HP 를 직접 싣는다). */
  bosses: HardPlanRequestBoss[];
  cells: HardMockCellInput[];
};
/** 검사를 지난 요청(모르는 키는 버려졌다 · 칸 = `checkHardMockBatch` 를 지난 칸). */
export type HardPlanRequestBoss = { elementId: string; name: string; hp: string };
export type HardPlanRequest = { unionId: string; seasonId: number; overkill: string; bosses: HardPlanRequestBoss[]; cells: HardMockCell[] };
/** 거절 사유 — 입력 저장의 사유 + 계산 사유. 화면 글자는 `hardPlanFail`. */
export type HardPlanReason = HardMockReason | "bosses" | "overkill" | "limit" | "input" | "solve";
export type HardPlanCheck<T> = { ok: true; value: T } | { ok: false; reason: HardPlanReason };

/** 🆕 `-STAGE` 보스 HP 상한(억) — 계산 모듈 `MAX_HP`(1e15 원)와 같은 크기(이 파일은 계산 모듈 값을 못 부른다). */
export const HARD_PLAN_HP_MAX_EOK = 10000000;
const HP_MAX_WON = BigInt(HARD_PLAN_HP_MAX_EOK) * BigInt(100000000);
/** 🆕 `-STAGE` 요청 HP — 원 정수 글자 · 1 이상 · 상한 이하 · 앞 0 걷은 정규형 · 아니면 `null`. */
export function hardPlanHpOf(v: unknown): string | null {
  if (typeof v !== "string" || !/^\d{1,16}$/.test(v)) return null;
  const n = BigInt(v);
  return n <= BigInt(0) || n > HP_MAX_WON ? null : n.toString();
}

/** 보스 목록 — 1~5개 · 속성 다섯 중 하나 · 속성 중복 ⏹ · 이름(NFC · 앞뒤 공백 걷음 · 1~60자 · 제어 문자 ⏹) · 🔄 `-STAGE` HP(`hardPlanHpOf` · 🗑 ~~크기 `big` | `normal`~~) · 새 객체(모르는 키 버림). 아니면 `null`. */
function bossesOf(v: unknown): HardPlanRequestBoss[] | null {
  if (!Array.isArray(v) || v.length < 1 || v.length > HARD_MOCK_ELEMENT_IDS.length) return null;
  const out: HardPlanRequestBoss[] = [];
  const seen = new Set<string>();
  for (const b of Array.from(v as unknown[])) {
    if (!isObj(b)) return null;
    const elementId = hardMockElementIdOf(b.elementId);
    const name = typeof b.name === "string" ? b.name.normalize("NFC").trim() : "";
    if (elementId === null || seen.has(elementId)) return null;
    if (name === "" || name.length > HARD_PLAN_BOSS_NAME_MAX || CONTROL_RE.test(name)) return null;
    const hp = hardPlanHpOf(b.hp);
    if (hp === null) return null;
    seen.add(elementId);
    out.push({ elementId, name, hp });
  }
  return out;
}

/** 🔄 `-OVERKILL` 오버딜(원) — 원 정수 글자(앞 「-」 허용 · 앞 0 걷은 정규형 · 「-0」 = 「0」) · |값| ≤ 상한 · 아니면 `null`(⏹ 숫자 — 원은 Number 정밀도를 넘는다). */
export function hardPlanOverkillOf(v: unknown): string | null {
  if (typeof v !== "string" || !/^-?\d{1,16}$/.test(v)) return null;
  const n = BigInt(v);
  const cap = BigInt(HARD_PLAN_OVERKILL_MAX_EOK) * BigInt(100000000);
  return n > cap || n < -cap ? null : n.toString();
}
/** 🔄 `-OVERKILL` 검사를 지난 오버딜 글자 → 계산 모듈 옵션 값(bigint) — 액션이 BigInt 를 직접 짜지 않게(액션 = lib 검사 함수만 · `test-union-hard-mock` ⏹ 규칙 복제). */
export function hardPlanOverkillWonOf(v: string): bigint {
  return BigInt(v);
}
/** 화면 오버딜 칸 글자(억 · 사용자 「50 = 남은 HP −50억 내외 · −50 = +50억 내외」) → 원 정수 글자 — 빈 칸 = 「0」 · 앞 「-」 하나 · 그 뒤는 딜 칸과 «같은» 억 규칙
 *  (`hardMockEokToWon` 한 길 — 쉼표 · 소수 넷째 자리 · 글자 ⏹) · 상한 밖 · 그 밖 = `null`. */
export function hardPlanOverkillTextOf(s: string): string | null {
  const t = s.trim();
  if (t === "") return "0";
  const neg = t.startsWith("-");
  const won = hardMockEokToWon(neg ? t.slice(1) : t);
  if (won === undefined || (neg && t.slice(1).replace(/[,\s]/g, "") === "")) return null; // 「-」 뒤가 비면(쉼표 · 공백만 — 검증 2026-12-08) · 「-0」 은 0
  return hardPlanOverkillOf(`${neg ? "-" : ""}${won ?? "0"}`);
}

/** 🆕 `-STAGE` 검사를 지난 보스 → 계산 모듈 입력(보스 · 보스별 HP bigint) — 액션이 BigInt 를 직접 짜지 않게(`hardPlanOverkillWonOf` 와 같은 까닭).
 *  🔑 `cls` 는 계산 모듈이 HP 표를 찾을 때만 쓴다 — 보스별 HP 가 그 자리를 덮으니 값은 무관(「normal」 고정 · ⏹ 크기를 다시 요청에 싣기). */
export function hardPlanSolveBossesOf(bosses: readonly HardPlanRequestBoss[]): { bosses: HardBossInput[]; bossHp: Record<string, bigint> } {
  return {
    bosses: bosses.map((b) => ({ elementId: b.elementId, name: b.name, cls: "normal" as const })),
    bossHp: Object.fromEntries(bosses.map((b) => [b.elementId, BigInt(b.hp)])),
  };
}

/** 🆕 `-STAGE` HP 칸 글자(억 · 쉼표 · 소수 여덟째 자리 = 원까지) → 원 숫자 글자 — 빈 칸 = `null` · 0 = `"0"`(그 보스는 계산에서 빠진다) · 못 읽음 · 상한 밖 = `undefined`.
 *  🔑 딜 칸(`hardMockEokToWon` · 넷째 자리)보다 깊다 — 동기화 남은 HP · 단계 HP 가 원 단위라 고친 값도 원까지 받는다. */
export function hardPlanHpWonOf(text: string): string | null | undefined {
  const s = text.replace(/[,\s]/g, "");
  if (s === "") return null;
  const m = /^(\d{0,8})(?:\.(\d{0,8}))?$/.exec(s);
  if (!m || (m[1] === "" && (m[2] ?? "") === "")) return undefined;
  const won = BigInt(m[1] || "0") * BigInt(100000000) + BigInt(((m[2] ?? "") + "00000000").slice(0, 8));
  return won > HP_MAX_WON ? undefined : won.toString();
}

/** 계산 요청 검사 — 유니온 · 시즌 · 칸은 저장 묶음 검사(`checkHardMockBatch`)를 그대로 태운다(⏹ 따로 짜지 말 것) → 보스 → 오버딜. 첫 거절에서 멈춘다. */
export function checkHardPlanRequest(raw: unknown): HardPlanCheck<HardPlanRequest> {
  if (!isObj(raw)) return { ok: false, reason: "shape" };
  const batch = checkHardMockBatch({ unionId: raw.unionId, seasonId: raw.seasonId, cells: raw.cells });
  if (!batch.ok) return { ok: false, reason: batch.reason };
  const bosses = bossesOf(raw.bosses);
  if (bosses === null) return { ok: false, reason: "bosses" };
  const overkill = hardPlanOverkillOf(raw.overkill);
  if (overkill === null) return { ok: false, reason: "overkill" };
  return { ok: true, value: { ...batch.value, overkill, bosses } };
}

/** 계산 입력 크기 — 딜이 있는 칸 수 · 그 칸을 가진 멤버 수.
 *  🔑 계산 모듈 `normalize` 와 «같은 셈»이다(딜 0 · 빈 칸은 안 센다 · 보스 없는 속성 칸도 센다 · 멤버 = 딜 있는 칸이 하나라도 있는 openid) —
 *     화면(미리 막기)과 액션(계산 전 거절)이 이 함수로 `HARD_LV1_MAX_MEMBERS` · `HARD_LV1_MAX_CELLS`(서버가 넘긴다)와 비교한다.
 *     교차 칸 = `test-union-hard-plan-ui` ①(상한 경계에서 계산 모듈의 입력 오류와 맞댄다). */
export function hardPlanLoadOf(cells: readonly { openid: string; damage: unknown }[]): { members: number; cells: number } {
  const ids = new Set<string>();
  let n = 0;
  for (const c of cells) {
    if (typeof hardMockDamageOf(c.damage) !== "string") continue;
    n++;
    ids.add(c.openid);
  }
  return { members: ids.size, cells: n };
}

/** 검사를 지난 칸 → 계산 입력(`HardCellInput` — memberKey = openid · 딜 = BigInt) · 빈 칸 · 0 은 뺀다(계산 모듈도 «없는 칸»으로 본다). */
export function hardPlanCellsOf(cells: readonly HardMockCell[]): HardCellInput[] {
  const out: HardCellInput[] = [];
  for (const c of cells) {
    const damage = hardMockDamageBigInt(c.damage);
    if (typeof damage !== "bigint") continue;
    out.push({ memberKey: c.openid, nickname: c.nickname, elementId: c.elementId, damage });
  }
  return out;
}

/* ── ㉱ 결과 읽기 — 여유 타 · 안 쓴 칸 · 복사 글 ──────────────────────────────────────── */

/** 막타 «뒤» 타(여유율 > 0 일 때만 생긴다 — `spare`)의 칸 번호 — 멤버 표 · 복사 글이 같은 표시를 쓴다. */
export function hardPlanSpareCellsOf(plan: HardPlanView): Set<number> {
  const out = new Set<number>();
  for (const st of plan.stages) for (const b of st.bosses) for (const h of b.hits) if (h.spare) out.add(h.cell);
  return out;
}

/** 안 쓴 칸 한 줄 — 멤버 하나의 1단에 안 쓴 칸들(`unused`) · `used` 0 = 1단에 안 쓰인 멤버(그 멤버의 칸은 전부 여기 있다). */
export type HardPlanUnusedRow = { memberKey: string; nickname: string; used: number; left: number; cells: HardPlanView["unused"] };
/** 안 쓴 칸을 멤버로 묶는다 — 차례 = 결과 멤버 차례(= 입력 표 차례) · 안 쓴 칸이 없는 멤버는 뺀다. */
export function hardPlanUnusedOf(plan: HardPlanView): HardPlanUnusedRow[] {
  const by = new Map<string, HardPlanView["unused"]>();
  for (const u of plan.unused) {
    const list = by.get(u.memberKey) ?? [];
    list.push(u);
    by.set(u.memberKey, list);
  }
  return plan.members
    .filter((m) => by.has(m.memberKey))
    .map((m) => ({ memberKey: m.memberKey, nickname: m.nickname ?? m.memberKey, used: m.used, left: m.left, cells: by.get(m.memberKey)! }));
}

/** 「복사」 글 — 디스코드 공지용 «멤버별 할 일»(항목 ④). 🔴 값만 싣는다(⏹ 안내 문장 — 화면 규약과 같은 결).
 *  첫 줄 = `하드 1단계 · 시즌 N · 공격 K`(1단을 못 깼으면 ` · 막힘 · 모자란 딜 X` 를 덧붙인다)
 *  멤버 줄 = 1단 배정이 있는 멤버만 · 차례 = 결과 멤버 차례(= 입력 표 차례) — `닉네임 — 보스 딜[ 막타][ 여유] · …`(멤버 안 차례 = 결과 그대로: 보스 차례 → 큰 딜 먼저)
 *  끝 줄 = 1단에 안 쓰인 멤버가 있으면 `1단 없음 — A · B`. 딜 표기 = `formatKoreanBillion`(「억」 붙은 글자 · 숫자는 화면과 같다).
 *  🔴 🔄 `-TRIM` 뒤에도 「억」 그대로 — 화면 밖(디스코드 공지)에서 읽히는 글이라 단위가 있어야 한다(⏹ 「억」 빼기 · 화면 값 글자만 ㉮ `hardPlanEokText` 로 단위를 뺐다). */
export function hardPlanCopyText(plan: HardPlanView, o: { seasonId: number }): string {
  const spare = hardPlanSpareCellsOf(plan);
  const head = [`하드 1단계 · 시즌 ${o.seasonId} · 공격 ${plan.summary.attacks[0]}`];
  if (plan.blocked) head.push(`막힘 · 모자란 딜 ${formatKoreanBillion(plan.blocked.shortfall)}`);
  const lines = [head.join(" · ")];
  for (const m of plan.members) {
    const mine = m.attacks.filter((a) => a.stage === 1);
    if (mine.length === 0) continue;
    const parts = mine.map((a) => `${a.bossName} ${formatKoreanBillion(a.damage)}${a.finisher ? " 막타" : ""}${spare.has(a.cell) ? " 여유" : ""}`);
    lines.push(`${m.nickname ?? m.memberKey} — ${parts.join(" · ")}`);
  }
  const idle = plan.members.filter((m) => m.used === 0).map((m) => m.nickname ?? m.memberKey);
  if (idle.length > 0) lines.push(`1단 없음 — ${idle.join(" · ")}`);
  return lines.join("\n");
}

/* ── ㉲ 오류 글자 ───────────────────────────────────────────────────────────────────────
   화면이 그대로 보인다(빨간 한 줄) · 🔑 안내 문구가 아니라 «실패 결과»다. 입력 저장 사유는 그쪽 글자(`HARD_MOCK_ERROR_TEXT`)를 그대로 쓴다. */
export const HARD_PLAN_ERROR_TEXT: Record<Exclude<HardPlanReason, HardMockReason>, string> = {
  bosses: "보스 값이 올바르지 않습니다.",
  overkill: `목표 남은 HP는 -${HARD_PLAN_OVERKILL_MAX_EOK.toLocaleString("en-US")}~${HARD_PLAN_OVERKILL_MAX_EOK.toLocaleString("en-US")} 사이 숫자입니다.`,
  limit: "1단계 계산 입력이 상한을 넘습니다.",
  input: "계산 입력이 올바르지 않습니다.",
  solve: "계산하지 못했습니다.",
};
/** 계산 실패 = 사유 코드 + 한국어 한 줄 + (입력 오류면) 계산 모듈의 사유 목록(최대 20줄). */
export type HardPlanFail = { ok: false; reason: HardPlanReason; error: string; issues: string[] };
/** 계산 액션 결과 — 🔴 타입은 여기 산다(⏹ 액션 파일에서 export — "use server" 파일은 async 함수만). */
export type HardPlanSolveResult = { ok: true; plan: HardPlanView } | HardPlanFail;

const isMockReason = (r: HardPlanReason): r is HardMockReason => Object.prototype.hasOwnProperty.call(HARD_MOCK_ERROR_TEXT, r);
/** 실패 결과 한 벌 — 액션 · 화면(미리 막기)이 같은 글자를 쓴다. `limits` 를 주면 상한 글자에 그 수를 싣는다(상수는 서버가 넘긴다). */
export function hardPlanFail(
  reason: HardPlanReason,
  o: { issues?: readonly string[]; limits?: { members: number; cells: number } } = {},
): HardPlanFail {
  const error = reason === "limit" && o.limits
    ? `1단계 계산은 멤버 ${o.limits.members}명 · 칸 ${o.limits.cells}개까지입니다.`
    : isMockReason(reason) ? HARD_MOCK_ERROR_TEXT[reason] : HARD_PLAN_ERROR_TEXT[reason];
  return { ok: false, reason, error, issues: [...(o.issues ?? [])].slice(0, 20) };
}

/* ── ㉳ 딜표 — 멤버 × 보스 «넣은 딜» · HP · 남은 HP ─────────────────────────────────────────
   🔄 `UNION-HARD-PLAN-SHEET`(2026-12-05 · 사용자 손그림 — 저장소 밖 `~/design-archive/union-hard-plan-sheet/2-user-sketch.png`): 탭 왼쪽 위의 옛 보스 줄(큰/보통 토글 · HP)을 이 표가 대신한다.
   사용자 원문 *「상단엔 보스, 하단엔 각 보스 전체 피, 그 아래엔 남은 피는 양수로 오버된 딜은 마이너스로 표기. 좌측엔 각 멤버 이름, 그리고 각 보스별 딜량을 표기해.」*
   🔄 `UNION-HARD-PLAN-ENTERED`(2026-12-05 · 사용자 *「우측에서 멤버 체크했는데 좌측에 딜량이 들어가지않아.」* → 메인이 세 안으로 물어 **「넣은 딜 그대로」** 선택) —
      위 원문의 «딜량» = 그 멤버가 입력 표에 넣은 딜이다(🗑 ~~지금 보이는 결과의 1단 배정 딜~~ — `-SHEET` 때 메인이 묻지 않고 «배정 딜»로 읽었다) ·
      🗑 ~~배정은 결과 칸에서만 본다 — ⏹ 딜표를 결과(배정)로 되돌리기~~ → 🔄 `UNION-HARD-PLAN-ASSIGN`(2026-12-08 · 사용자 선택 「딜표에 배정 반영」): 새 결과가 있으면 탭이 `hardPlanAssignedCellsOf`(배정 칸)를,
      없거나 낡으면 넣은 딜 칸을 이 함수에 넘긴다(이 함수는 여전히 결과를 모른다 — 받은 칸만 그린다) · ⏹ 결과 카드 · 「1단 배정」 빼기.
   🔴 화면 · 그물이 이 두 함수를 그대로 부른다(⏹ 화면에서 칸 · 남은 HP · 부호 글자를 다시 짜지 말 것). */

/** 딜표 보스 한 칸 — 차례 = 탭 보스 차례(= 입력 표 열 차례) · `hp` = 그 보스 HP(원 숫자 글자 — 🔄 `-STAGE` HP 칸 값 · 🗑 ~~`lv1Hp[크기]`~~) · 없음(크기 미정 · 못 읽는 칸) = `null`. */
export type HardPlanSheetBoss = { elementId: string; hp: string | null };
/** 🔄 `-ENTERED` 딜표에 넣는 칸 하나 — 탭의 «표 → 칸» 절이 만든 칸과 같은 모양(탭은 결과가 없거나 낡으면 고른 칸 · 새 결과가 있으면 `hardPlanAssignedCellsOf` 배정 칸을 넘긴다 — 🔄 `-ASSIGN` · 남는 칸 이름은 무시) ·
 *  `won` = 억 글자를 원으로 바꾼 값(`hardMockEokToWon` 한 길 — 원 숫자 글자 · 빈 칸 · 0 = `null` · 억 글자로 못 읽음 = `undefined`). */
export type HardPlanSheetCell = { openid: string; elementId: string; won: string | null | undefined };
/** 딜표 한 벌(값 = 원 숫자 글자 · 빈 칸 = `null`) — 화면이 그대로 그린다(칸 · HP = `hardPlanEokText` · 남은 HP = `hardPlanLeftText` — 🔄 `-TRIM` 둘 다 단위 없음).
 *  `rows` = 받은 줄 «전부»(받은 차례) · `cells` · `hp` · `left` = 보스 차례. */
export type HardPlanSheet = {
  rows: { openid: string; nickname: string; cells: (string | null)[] }[];
  hp: (string | null)[];
  left: (string | null)[];
};

/** 딜표 칸 값 — 원 숫자 글자(`hardMockDamageOf` 로 다시 읽은 정규형 · 쉼표 · 앞 0 걷음) · 그 밖(빈 칸 · 0 · 원 글자로 못 읽음 · `undefined` = 잘못된 칸 · 칸 없음) = `null`.
 *  🔴 잘못된 칸을 0 으로 세지 말 것 — «0.00» 칸이 생겨 «넣었다»로 읽힌다(빈 칸이어야 한다 · 그 칸은 입력 표에서 빨간 테두리로 따로 보인다). */
const sheetCellOf = (won: string | null | undefined): string | null => (typeof won === "string" ? hardMockDamageOf(won) ?? null : null);

/** 딜표 — 줄 · 칸 · HP · 남은 HP.
 *  🔑 줄 = 받은 줄 «전부»(탭은 고른 줄만 넘긴다 — `-PICK` · 🗑 ~~입력 표의 줄 «전부»~~ · 받은 차례 그대로 · 수동 줄 · 「멤버 추가」 줄 · 칸 없는 줄 포함 — 손그림의 빈 «멤버2» 줄 · 계산 전후로 줄이 안 생기고 안 사라진다) · ⏹ 칸을 넣은 멤버만 거르기.
 *  🔄 칸 = 그 줄 · 그 보스의 **넣은 딜 그대로**(`-ENTERED` — 받은 칸의 `won` · 열은 자리가 아니라 속성으로 맞춘다) · 빈 칸 · 0 · 잘못된 칸 · 칸 없음 = `null` ·
 *     같은 칸이 둘이면 뒤 것(화면 흐름엔 없다 — 입력 표 칸은 줄 × 보스 하나씩) · 받은 줄 밖 openid · 받은 보스 밖 속성의 칸은 안 보인다.
 *     🔴 이 함수는 결과(`plan`)를 받지 않는다(받은 칸만 그린다) — 🔄 `-ASSIGN` 배정을 그릴지는 탭이 «넘기는 칸»으로 정한다 · 🗑 ~~계산 전 · 뒤 · 낡은 결과 모두 같은 값 · ⏹ 딜표가 결과를 따라 바뀌기~~ · ⏹ 고를 때마다 자동 계산.
 *  🔄 남은 HP = HP − 그 열 «보이는 칸»(받은 줄의 칸) 합 — 넘치면 음수(글자 = `hardPlanLeftText` — 앞에 `-` · 0.01 바닥) · HP 없음(크기 미정) = `null` ·
 *     🔄 `-ASSIGN` 배정 칸을 받고 쓴 멤버가 다 보이면(계산 직후 · 여유율 0) 결과 보스 값 `killed ? −leak : remaining` 과 같다 — 체크를 풀거나 여유율 > 0(여유 타)이면 갈라진다(«보이는 칸» 합이 권위). */
export function hardPlanSheetOf(
  rows: readonly Pick<HardPlanRow, "openid" | "nickname">[],
  bosses: readonly HardPlanSheetBoss[],
  cells: readonly HardPlanSheetCell[],
): HardPlanSheet {
  const typed = new Map(cells.map((c) => [hardMockCellKey(c), c.won] as const));
  const shown = rows.map((r) => ({
    openid: r.openid,
    nickname: r.nickname,
    cells: bosses.map((b) => sheetCellOf(typed.get(hardMockCellKey({ openid: r.openid, elementId: b.elementId })))),
  }));
  return {
    rows: shown,
    hp: bosses.map((b) => b.hp),
    left: bosses.map((b, j) => {
      if (b.hp === null) return null;
      let sum = BigInt(0);
      for (const r of shown) {
        const v = r.cells[j];
        if (v !== null) sum += BigInt(v);
      }
      return (BigInt(b.hp) - sum).toString();
    }),
  };
}

/** 🔄 `UNION-HARD-PLAN-ASSIGN`(2026-12-08 · 사용자 *「계산을 누르면 오른쪽에 등록된 멤버들의 딜량을 토대로 계산 … 계산에 사용한 멤버는 체크표시」* · 「딜표에 배정 반영」 선택) —
 *  계산 결과 → 딜표 칸: 1단(첫 단계) 보스마다 «배정된 타»(막타 · 여유 타 포함)의 멤버 × 보스 딜. 그 단계에 안 쓴 칸은 없다(딜표에서 빈 칸).
 *  🔑 막힌 판(1단을 못 깸)도 그 단계 배정 그대로 — 남은 HP 가 양수로 남는다. 칸 키는 멤버 × 속성이라 겹치지 않는다(한 칸 = 한 타). */
export function hardPlanAssignedCellsOf(plan: HardPlanView): HardPlanSheetCell[] {
  const st = plan.stages[0];
  if (!st) return [];
  return st.bosses.flatMap((b) => b.hits.map((h) => ({ openid: h.memberKey, elementId: h.elementId, won: h.damage })));
}
/** 🔄 `-ASSIGN` 계산에 쓴 멤버(1단 타가 하나라도 있는 멤버 · openid) — 계산 뒤 화면이 이 집합을 «고른 멤버»로 체크한다. */
export function hardPlanUsedMembersOf(plan: HardPlanView): Set<string> {
  return new Set(plan.members.filter((m) => m.used > 0).map((m) => m.memberKey));
}

/** 🆕 `UNION-HARD-PLAN-MASK`(2026-12-08 · 사용자 「멤버 이름은 마스킹 처리 해줘. 앞자리2칸만 빼고 · 2자리인경우엔 뒤에만」) — 딜표 멤버 이름 가리기:
 *  글자(코드 포인트 — 이모지 · 한글 한 글자 = 한 칸) 셋 이상 = 앞 두 글자 + 나머지 «*» · 두 글자 = 앞 한 글자 + «*» · 한 글자 = «*»(메인 판단 — 보이면 가리는 뜻이 없다) · 빈 글자 = 그대로. */
export function hardPlanMaskName(name: string): string {
  const cs = Array.from(name);
  if (cs.length === 0) return name;
  const keep = cs.length >= 3 ? 2 : cs.length - 1;
  return cs.slice(0, keep).join("") + "*".repeat(cs.length - keep);
}

/** 0.01(억 단위 — 1,000,000원) — 딜표 «남은 HP» 글자의 최소 크기(표기가 «0.00» 이 아닌 글자를 내는 가장 작은 값). */
const HARD_PLAN_SHEET_FLOOR = BigInt(1000000);
/** 딜표 «남은 HP» 글자 — 🔴 부호: 남은 피(양수) = 그대로 · 넘친 딜(음수) = 앞에 `-` · 0 = `0.00`.
 *  🔴 0 이 아닌 값은 «0.00» 으로 보이면 안 된다 — 살아 있는 보스가 «죽음»으로, 누수가 «0»으로 읽힌다(표기는 백만 원 아래를 버린다) ⇒ 크기 최소 0.01.
 *  그 밖엔 `hardPlanEokText(|값|)` 그대로 — 결과 카드의 누수 · 남은 HP 글자와 끝자리까지 같은 표기(부호만 붙는다).
 *  🔄 `-TRIM`(2026-12-05) — 크기 글자 = ㉮ `hardPlanEokText`(단위 없음 · 🗑 ~~`formatKoreanBillion` — 끝에 「억」~~) · 바닥 · 부호 규칙은 그대로.
 *  🔑 부호는 여기서 ASCII 하이픈으로 붙인다(크기만 표기 함수에 넣는다 — 로캘의 음수 표기에 기대지 않는다) · 0 은 글자 `"0"` 으로 넣는다(`formatKoreanBillion` 은 숫자 0 · `BigInt(0)` 을 거짓으로 읽어 «0억» 을 낸다 — `hardPlanEokText` 도 그 글자를 그대로 받는다). */
export function hardPlanLeftText(v: string | bigint): string {
  const n = typeof v === "bigint" ? v : BigInt(v);
  if (n === BigInt(0)) return hardPlanEokText("0");
  const neg = n < BigInt(0);
  const mag = neg ? -n : n;
  const shown = mag < HARD_PLAN_SHEET_FLOOR ? HARD_PLAN_SHEET_FLOOR : mag;
  const body = hardPlanEokText(shown.toString());
  return neg ? "-" + body : body;
}

/* ── ㉴ 고른 멤버 저장 글자 — 🔄 `UNION-HARD-PLAN-KEEP`(2026-12-05 · 사용자 「새로고침해도 유지되어야해. DB 저장말고 웹 내에 저장되게 해줘.」) ──
 *  🔴 저장처 = 브라우저 `localStorage`(⏹ DB · 스키마 — 사용자 명시) · 저장소를 읽고 쓰는 건 탭이다(복원 = 마운트 뒤 한 번 · 쓰기 = 체크박스 처리기) — 여기는 «글자»까지만(순수).
 *  🔑 키 = 여기 «한 곳»(`nikkesite_<영역>_<이름>_v<N>` 결) · 🔴 `simulator/dumpKeys` `CALC_KEYS` 에 넣지 말 것(계산기 F12 덤프 목록 — 헤드리스 덤프 `readDumpFromStorage` 에 섞인다).
 *  🔑 값 = JSON 하나 `{ unionId, seasonId, openids }` — 유니온 + 시즌 단위(모의전 칸 `UnionHardMock` 과 같은 결 · 새 시즌 = 빈 선택에서 시작 · 첫 선택이 덮어쓴다).
 *  ⚠️ 값이 한 벌 — 유니온을 둘 이상 오가면 마지막 유니온 · 시즌의 선택만 남는다(1인 사이트 · 필요해지면 «유니온 · 시즌 → 집합» 맵으로).
 *  🗑 ~~⏹ 결과(배치)까지 저장 — 요청에 없다(복원 뒤 「계산」을 다시 눌러야 결과가 보인다)~~ → 🔄 ㉸ `UNION-HARD-PLAN-RESULT-KEEP`(결과는 따로 키). */
export const HARD_PLAN_PICK_STORAGE_KEY = "nikkesite_union_hard_pick_v1";

/** 저장 글자 → 글자 목록(`field` 칸) — 🔄 `UNION-HARD-PLAN-MODAL` 두 저장본(고른 멤버 `openids` · 미반영 칸 `cells`)이 «같은» 읽기 규칙을 탄다(⏹ 사본):
 *  없음(`null`) · 깨진 JSON · 모양이 틀림(객체 아님 · 그 칸이 글자 배열 아님) · 유니온 · 시즌이 지금과 다름 = `null`(🔴 던지지 않는다). */
function storedListOf(raw: string | null, o: { unionId: string; seasonId: number }, field: "openids" | "cells"): string[] | null {
  if (raw === null) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(v)) return null;
  const ids: unknown = v[field];
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) return null;
  if (v.unionId !== o.unionId || v.seasonId !== o.seasonId) return null;
  return ids as string[];
}

/** 저장 글자 → 고른 openid 집합. 없음(`null`) · 깨진 JSON · 모양이 틀림(객체 아님 · `openids` 가 글자 배열 아님) · 유니온 · 시즌이 지금과 다름 = 빈 집합(🔴 던지지 않는다).
 *  🔴 지금 줄(`rows`)에 없는 openid 는 버린다 — 새로고침 뒤 사라진 수동 줄(저장 안 한 「멤버 추가」 줄)을 같은 이름으로 다시 더해도 «안 고른 채로» 생긴다는 `-PICK` 규칙이 산다.
 *  🔄 `-MODAL` 탭은 «보이는 줄»(저장된 칸이 있는 멤버)만 넘긴다 — 칸이 없는 멤버는 고른 집합에서 빠진다. */
export function hardPlanPickOf(
  raw: string | null,
  o: { unionId: string; seasonId: number; rows: readonly Pick<HardPlanRow, "openid">[] },
): Set<string> {
  const ids = storedListOf(raw, o, "openids") ?? [];
  const live = new Set(o.rows.map((r) => r.openid));
  return new Set(ids.filter((id) => live.has(id)));
}

/** 고른 집합 → 저장 글자(차례 = 받은 차례 · 겹침 없음). 🔑 탭은 «다음 집합»을 넘긴다(⏹ 바꾸기 전 집합). */
export function hardPlanPickText(o: { unionId: string; seasonId: number; openids: Iterable<string> }): string {
  return JSON.stringify({ unionId: o.unionId, seasonId: o.seasonId, openids: [...new Set(o.openids)] });
}

/* ── ㉵ 미반영 칸 저장 글자 — 🔄 `UNION-HARD-PLAN-MODAL`(2026-12-07 · 사용자 「각 딜량을 클릭해서 반영/미반영 할 수 있게」 + 선택 ㉡ «새로고침 뒤에도 유지») ──
 *  🔴 저장처 = 브라우저 `localStorage`(⏹ DB · 스키마) · 🔴 **새 키**(⏹ ㉴ 키 · 값 모양 바꾸기 — 옛 고른 멤버 저장본이 그대로 읽혀야 한다) · ⏹ `CALC_KEYS`.
 *  🔑 값 = `{ unionId, seasonId, cells: [미반영 칸 키(`hardMockCellKey`)…] }` — 빈 집합 = 전부 반영 = 처음(선택 ㉢ «넣을 때 칸 = 전부 반영»).
 *  읽기 = ㉴ 와 같은 규칙(`storedListOf` 한 곳) + 🔴 «저장된 칸이 아닌 키는 버린다»(지워진 칸 · 다른 시즌 칸 — 다시 넣은 칸이 미반영으로 되살아나지 않게). */
export const HARD_PLAN_OFF_STORAGE_KEY = "nikkesite_union_hard_off_v1";

/** 저장 글자 → 미반영 칸 키 집합(`keys` = 지금 저장된 칸 키 — 그 밖 키는 버린다 · 던지지 않는다). */
export function hardPlanOffOf(raw: string | null, o: { unionId: string; seasonId: number; keys: Iterable<string> }): Set<string> {
  const list = storedListOf(raw, o, "cells") ?? [];
  const saved = new Set(o.keys);
  return new Set(list.filter((key) => saved.has(key)));
}

/** 미반영 집합 → 저장 글자(차례 = 받은 차례 · 겹침 없음). 🔑 탭은 «다음 집합»을 넘긴다. */
export function hardPlanOffText(o: { unionId: string; seasonId: number; cells: Iterable<string> }): string {
  return JSON.stringify({ unionId: o.unionId, seasonId: o.seasonId, cells: [...new Set(o.cells)] });
}

/* ── ㉶ 「추가」 모달 이름 → 멤버 — 🔄 `UNION-HARD-PLAN-MODAL` ──
 *  🔴 매칭 = 붙여넣기와 «같은» 함수(`unionHardMock` `hardMockMemberOf` · 멤버 목록 = `hardPlanPasteMembersOf` — 별칭 포함) — ⏹ 여기서 이름 비교를 다시 짜기(갈라진다).
 *  그 위에 모달 규칙 둘: 빈 이름 = 잠김(오류 글자 없음 — 아직 안 쳤다) · 이미 «보이는 줄»(저장된 칸이 있는 멤버)인 멤버 = 오류(그 줄은 「수정」으로 고친다). */
export type HardPlanMemberPick =
  | { ok: true; openid: string; nickname: string; known: boolean }
  | { ok: false; reason: "empty" | "nickname" | "ambiguous" | "added"; error: string | null };
/** 이미 추가된 멤버 — 모달 안 빨간 한 줄. */
export const HARD_PLAN_ADDED_TEXT = "이미 추가된 멤버입니다.";

/** 모달 이름 칸 글자 → 멤버(`rows` = 탭 멤버 줄 전부 — 매칭 모집단 · `added` = 보이는 줄 openid). */
export function hardPlanMemberOf(name: string, o: { rows: readonly HardPlanRow[]; added: ReadonlySet<string> }): HardPlanMemberPick {
  if (hardMockNicknameOf(name) === null) return { ok: false, reason: "empty", error: null };
  const hit = hardMockMemberOf(name, hardMockMemberIndexOf(hardPlanPasteMembersOf(o.rows)));
  if (!hit.ok) {
    return hit.reason === "ambiguous"
      ? { ok: false, reason: "ambiguous", error: `「${hit.nickname}」 — 같은 닉네임 멤버가 ${hit.count}명입니다.` }
      : { ok: false, reason: "nickname", error: HARD_MOCK_ERROR_TEXT.nickname };
  }
  if (o.added.has(hit.openid)) return { ok: false, reason: "added", error: HARD_PLAN_ADDED_TEXT };
  return { ok: true, openid: hit.openid, nickname: hit.nickname, known: hit.known };
}

/* ── ㉷ 고친 이름 · HP 저장 글자 — 🆕 `UNION-HARD-PLAN-STAGE`(2026-12-08 · 사용자 「HP · 보스 이름 직접 수정」 + 선택 «브라우저에 저장») ──
 *  🔴 저장처 = 브라우저 `localStorage` 새 키(⏹ DB · ⏹ ㉴ · ㉵ 키 재사용 · ⏹ `CALC_KEYS`) · 값 = `{ unionId, seasonId, names: { 속성: 이름 }, hp: { "단계:속성": 억 글자 } }`.
 *  읽기 = 유니온 · 시즌이 다르거나 깨졌으면 빈 값 · 모르는 속성 · 단계 밖 · 못 읽는 글자(`hardPlanHpWonOf` 가 `undefined` · 빈 칸)·잘못된 이름은 버린다(던지지 않는다).
 *  🔑 고친 값이 없으면 기본값(단계 풀 HP · 원래 이름)이 보인다 — 칸을 비우고 나가면 그 고친 값이 지워진다(탭).
 *  🔄 `UNION-HARD-PLAN-BOSSCFG`(2026-12-08 · 사용자 「탭과 카드칸 사이에 보스별 순서, 속성, 이름을 설정하는 칸」 + 선택 «속성 = 표시만» · «이름 칸 = 설정 칸으로 옮김») —
 *     같은 저장본에 `order`(보스 속성 코드 차례 — 화면 열 차례) · `elements`(보스 속성 코드 → 표시 «약점» 키 — 사용자 「속성 말고 약점이라고 표기」 · 머리 색만 · 🔴 칸 · 요청 · 계산은 원래 속성 그대로)를 더 싣는다. */
/** 🆕 `-BOSSCFG` 약점 키 — 사이트 공통 속성 키(`lib/constants` `ELEMENT_COLOR` · `ELEMENT_ICON` 의 키 · 그물이 맞댄다 — 이 파일은 constants 를 안 부른다). */
export const HARD_PLAN_WEAK_KEYS: readonly string[] = ["fire", "water", "wind", "electric", "iron"];
export const HARD_PLAN_EDIT_STORAGE_KEY = "nikkesite_union_hard_edit_v1";
/** 🆕 `UNION-HARD-PLAN-GRADE`(2026-12-09 · 사용자 「보스별 로드급, 타일런트급, 헬레틱을 선택」) — 보스 등급 · HP 기본값 = 등급의 크기 줄
 *  (로드 = 보통 · 타일런트 · 헬레틱 = 큰 — 하드 1·2·3단계 998.56 / 1,497.84 / 2,924.45억 · 1,508.42 / 2,262.63 / 3,492.31억 = `HARD_HP`). 고르지 않은 보스 = 받은 크기 그대로. */
export type HardPlanGrade = "lord" | "tyrant" | "heretic";
export const HARD_PLAN_GRADES: readonly { code: HardPlanGrade; label: string; size: HardBossClass }[] = [
  { code: "lord", label: "로드", size: "normal" },
  { code: "tyrant", label: "타일런트", size: "big" },
  { code: "heretic", label: "헬레틱", size: "big" },
];
export type HardPlanEdits = {
  names: Record<string, string>; hp: Record<string, string>; order: string[]; elements: Record<string, string>; grades: Record<string, HardPlanGrade>;
};
/** 빈 고친 값. */
export const hardPlanNoEdits = (): HardPlanEdits => ({ names: {}, hp: {}, order: [], elements: {}, grades: {} });
/** 🆕 `-BOSSCFG` 화면 열 차례 — `order` 에 있는 보스가 그 차례로 먼저 · 없는 보스는 받은 차례 그대로 뒤에(⏹ 버리기 — 새 보스가 사라진다). */
export function hardPlanOrderedOf<T extends { elementId: string }>(bosses: readonly T[], order: readonly string[]): T[] {
  const rank = new Map(order.map((id, i) => [id, i] as const));
  return bosses
    .map((b, i) => ({ b, i }))
    .sort((x, y) => (rank.get(x.b.elementId) ?? order.length + x.i) - (rank.get(y.b.elementId) ?? order.length + y.i))
    .map((x) => x.b);
}
/** 🆕 `-BOSSCFG` 열 하나를 옆으로 옮긴 차례(속성 코드 목록) — 끝을 넘으면 그대로. */
export function hardPlanMovedOrder(ids: readonly string[], elementId: string, dir: -1 | 1): string[] {
  const out = [...ids];
  const i = out.indexOf(elementId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
/** HP 고친 값 키(단계 × 속성). */
export const hardPlanHpEditKey = (stage: number, elementId: string) => `${stage}:${elementId}`;
/** 고친 이름 정규형(NFC · 앞뒤 공백 걷음 · 1~60자 · 제어 문자 ⏹) · 아니면 `null`. */
export function hardPlanBossNameOf(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.normalize("NFC").trim();
  return t === "" || t.length > HARD_PLAN_BOSS_NAME_MAX || CONTROL_RE.test(t) ? null : t;
}
export function hardPlanEditsOf(raw: string | null, o: { unionId: string; seasonId: number }): HardPlanEdits {
  const out = hardPlanNoEdits();
  if (raw === null) return out;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return out;
  }
  if (!isObj(v)) return out;
  if (v.seasonId !== o.seasonId) return out;
  if (v.unionId !== o.unionId) return out;
  const known = new Set<string>(HARD_MOCK_ELEMENT_IDS);
  if (isObj(v.names)) {
    for (const [el, name] of Object.entries(v.names)) {
      const n = hardPlanBossNameOf(name);
      if (known.has(el) && n !== null) out.names[el] = n;
    }
  }
  if (isObj(v.hp)) {
    for (const [key, text] of Object.entries(v.hp)) {
      const m = /^([123]):(.+)$/.exec(key);
      if (m && known.has(m[2]) && typeof text === "string" && typeof hardPlanHpWonOf(text) === "string") out.hp[key] = text;
    }
  }
  if (Array.isArray(v.order)) out.order = [...new Set(v.order.filter((id): id is string => typeof id === "string" && known.has(id)))];
  if (isObj(v.elements)) {
    for (const [el, to] of Object.entries(v.elements)) {
      if (known.has(el) && typeof to === "string" && HARD_PLAN_WEAK_KEYS.includes(to)) out.elements[el] = to;
    }
  }
  if (isObj(v.grades)) {
    for (const [el, g] of Object.entries(v.grades)) {
      const hit = HARD_PLAN_GRADES.find((x) => x.code === g);
      if (known.has(el) && hit) out.grades[el] = hit.code;
    }
  }
  return out;
}
export function hardPlanEditsText(o: { unionId: string; seasonId: number; edits: HardPlanEdits }): string {
  return JSON.stringify({ unionId: o.unionId, seasonId: o.seasonId, names: o.edits.names, hp: o.edits.hp, order: o.edits.order, elements: o.edits.elements, grades: o.edits.grades });
}

/* ── ㉸ 계산 결과 저장 글자 — 🆕 `UNION-HARD-PLAN-RESULT-KEEP`(2026-12-08 · 사용자 「새로고침하니까 테트리스 탭의 딜량의 테두리가 사라져」) ──
 *  🗑 ~~⏹ 결과(배치)까지 저장(㉴ 머리 — 복원 뒤 「계산」을 다시 눌러야 결과가 보인다)~~ — 테두리 · 딜표 배정 · 결과 칸이 새로고침에도 산다.
 *  🔴 저장처 = 브라우저 `localStorage` 새 키(⏹ DB · ⏹ ㉴ · ㉵ · ㉷ 키 재사용 · ⏹ `CALC_KEYS`) · 값 = `{ unionId, seasonId, key, plan, stage, overkillText }`.
 *  🔑 `key` = 계산한 요청 글자 — 탭은 지금 요청 글자와 같을 때만 결과를 쓴다(낡은 결과 = 테두리 0 규칙 그대로 · 복원 뒤 칸이 바뀌었으면 안 보인다).
 *  🔑 단계 · 오버딜 글자는 탭 메모리 상태라 «결과와 함께» 저장한다 — 안 그러면 2단계 · 오버딜 50 으로 계산한 결과가 새로고침 뒤 1단계 · 0 과 어긋나 늘 낡은 결과가 된다.
 *  읽기 = 유니온 · 시즌이 다르거나 깨졌거나 모양이 틀리면 `null`(🔴 던지지 않는다 — 탭이 `stages[].bosses[].hits` 를 바로 읽는다). */
export const HARD_PLAN_RESULT_STORAGE_KEY = "nikkesite_union_hard_result_v1";
export type HardPlanStoredResult = { key: string; plan: HardPlanView; stage: 1 | 2 | 3; overkillText: string };
export function hardPlanResultOf(raw: string | null, o: { unionId: string; seasonId: number }): HardPlanStoredResult | null {
  if (raw === null) return null;
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(v)) return null;
  const { unionId, seasonId, key, plan, stage, overkillText } = v;
  if (unionId !== o.unionId || seasonId !== o.seasonId) return null;
  if (typeof key !== "string" || typeof overkillText !== "string" || (stage !== 1 && stage !== 2 && stage !== 3)) return null;
  if (!isObj(plan) || !Array.isArray(plan.members) || !Array.isArray(plan.unused) || !isObj(plan.summary) || !Array.isArray(plan.stages)) return null;
  const stagesOk = plan.stages.every((st: unknown) =>
    isObj(st) && Array.isArray(st.bosses) && st.bosses.every((b: unknown) => isObj(b) && Array.isArray(b.hits)));
  if (!stagesOk) return null;
  return { key, plan: plan as unknown as HardPlanView, stage, overkillText };
}
export function hardPlanResultText(o: { unionId: string; seasonId: number } & HardPlanStoredResult): string {
  return JSON.stringify({ unionId: o.unionId, seasonId: o.seasonId, key: o.key, plan: o.plan, stage: o.stage, overkillText: o.overkillText });
}

/* ── ㉹ 포함 칸 저장 글자 — 🆕 `UNION-HARD-PLAN-CHOOSE`(2026-12-08 · 사용자 「테두리 = 계산식에 포함 · 안 된 칸 누르면 포함 · 테두리 칸 누르면 빠짐 · 좌측 딜 클릭하면 빠지게」 + 선택 «손으로 고치기 · 미반영 없앤다») ──
 *  🔴 저장처 = 브라우저 `localStorage` 새 키(⏹ ㉵ 미반영 키 재사용 — 뜻이 거꾸로다) · 값 모양 = ㉵ 와 같은 `{ unionId, seasonId, cells }`(쓰기 = `hardPlanOffText` 그대로).
 *  읽기 = 저장본 없음 · 깨짐 · 다른 유니온 · 시즌 = `null`(«아직 손댄 적 없음» — 빈 집합과 다르다) · 저장된 칸이 아닌 키는 버린다. */
export const HARD_PLAN_CHOSEN_STORAGE_KEY = "nikkesite_union_hard_chosen_v1";
export function hardPlanChosenOf(raw: string | null, o: { unionId: string; seasonId: number; keys: Iterable<string> }): Set<string> | null {
  const list = storedListOf(raw, o, "cells");
  if (list === null) return null;
  const live = new Set(o.keys);
  return new Set(list.filter((k) => live.has(k)));
}
