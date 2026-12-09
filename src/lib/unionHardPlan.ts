/* 🆕 **UNION-HARD-PLAN-SOLVER (2026-12-04 · 사용자 요청 · 메인 등록)** — 유니온 레이드 «하드» 단계별 배치 최적화(순수 계산 모듈).
 *
 * 🔑 무엇 — 멤버 × 속성 «모의전 딜» 칸을 하드 1~3단 보스(속성마다 한 보스 × 단계 3)에 배치한다.
 *    한 칸 = 한 번(어느 단계에 써도 같은 딜) · 멤버당 공격 수 상한(기본 3) · 칸은 «자기 속성» 보스에만 ·
 *    1순위 = 누수(막타 초과분) 최소 · 2순위 = 4단(무한 체력 보스) 딜 최대(사전식).
 *    사용자 결정 원문 = `docs/ASK.md` 「결정 … 유니온 하드 계획」 · 🔴 규칙 본문 = `docs/features/union-member.md` 「하드 계획」(여기엔 «왜 이 모양인가»만).
 * 🔴 순수 — DB · fetch · `server-only` 없음(그물 `scripts/test-union-hard-plan.ts` 와 서버 액션이 같은 함수를 돈다).
 *    ⏹ 여기에 `import "server-only"` 를 붙이지 말 것(그물이 못 불러 목적이 깨진다).
 * 🔴 `highs` 불러오기는 이 파일의 `loadHighs()` **한 곳**이다 — ⏹ 다른 파일에서 `highs` 를 import 하지 말 것(그물 ⑧ 소스 가드).
 *    🔑 동적 `import()` 로 부른다 — 이 모듈의 타입 · 상수만 쓰는 쪽(화면)이 wasm 로더를 정적으로 끌고 가지 않게.
 *    🔄 Next 번들 안의 wasm 경로 — `UNION-HARD-PLAN-UI`(2026-12-05)가 닫았다: Next 서버는 `highs` 를 번들하지 않는다(`next.config.ts` `serverExternalPackages: ["highs"]`).
 *       📐 번들하면 패키지의 `new URL("highs.wasm", import.meta.url)` 이 자산 주소로 바뀌어 Node `readFileSync` 가 `ENOENT` 였다(dev 서버 실측 · tsx 는 번들을 안 타서 못 본다 ·
 *          지키는 칸 = `test-union-hard-plan-ui` ⑤) — ⏹ 그 설정을 지우지 말 것.
 *
 * 📐 **왜 «정수계획 하나»로 끝나지 않나 — 실측(2026-12-04 · 합성 32명 × 5속성 · 시드 5개)**
 *    항목 ③ 의 모형(x[칸,단계] · y[칸])을 그대로 HiGHS 에 주면 누수 하한이 LP 완화에서 늘 0 이라(분수 칸으로 정확히 덮는다)
 *    분기한정이 가지를 못 친다 — 20초 시간 상한에서 누수 **120~170억**(휴리스틱 노력 0.5 · 초과량 변수 · 정수 스케일 변형도 131~597억).
 *    같은 판을 아래 `search` 길로 돌리면 누수 **0.58~1.42억** · 0.6~4.7초(4단 예약 포함 · 시간은 판마다 흔들린다)다.
 *    ⇒ 길이 둘이다(`solver.path`):
 *      · `exact`  — 변수가 적으면(`EXACT_GATE_VARS`) 항목 ③ 모형을 HiGHS 로 사전식 세 번(누수 → 2순위 → 2순위 묶고 누수) · 셋 다 «최적 증명»일 때만 쓴다.
 *      · `search` — 그 밖(실데이터 규모): 덮개 = 정확 부분합 국소 재풀이(보스 하나 · 같은 속성 둘 · 속성 사이 맞바꿈) + 빠듯한 속성 덩어리는 HiGHS(이진 ~60개 — 정수계획이 잘 푸는 크기) ·
 *                   「깰 수 있나」 증명 · 막힌 단계 딜 · 4단 상한 = HiGHS · 4단 예약 = 큰 칸부터 하나씩 시도(누수 동률 폭 안에서만 받는다).
 *    ⏹ `search` 결과를 «최적»이라 부르지 말 것 — 증명 여부는 `solver.proven`(옛 `leakProven`) · `solver.secondProven` 이 말한다.
 *
 * 🔑 **정밀도**(항목 ③ ⚠️) — 입력 · 출력 딜은 `bigint` · 계산 안쪽은 JS `number` 정수(딜 ≤ `MAX_DAMAGE` 로 묶어 합이 2^53 안 → 정확) ·
 *    HiGHS 계수 = **억 단위 소수**(`LP_UNIT` — 계수 100~3,500 · 정규화가 쉬운 크기) · HiGHS 해는 마지막에 **bigint 로 다시 검산**한다(`verifyPlan` — 어긋나면 던진다).
 * 🔑 **「같은 누수」의 폭** = `HARD_LEAK_TIE`(1억) — 누수 차이가 이만큼 이하면 동률로 보고 4단 딜로 가른다(모의전 딜 한 칸의 측정 흔들림보다 훨씬 작다).
 *    ⚠️ 그래서 2순위가 «누수를 1억까지만» 양보한다 — 4단 딜을 크게 늘리는 대신 누수를 수억 더 쓰는 판은 고르지 않는다(사용자 우선순위 그대로 · 실측 영향은 아카이브 §UNION-HARD-PLAN-SOLVER).
 *
 * 🔄 **UNION-HARD-PLAN-LV1 (2026-12-04 · 사용자 범위 축소 *「하드 1단계만 해」* · ASK A-30)** — 🔴 **기본 호출 길 = 1단계 모드**(`levels` 기본 `[1]` · 화면이 쓰는 길).
 *    1단 보스 5곳만 덮는다 · 목표 = 누수 최소 «하나»(4단 · 2순위 · 동률 폭 없음 — 그 옵션을 주면 입력 오류) · 출력 = 1단 보스 · 멤버별 배정 · 안 쓴 칸(2단 이후는 사용자가 손으로 짠다).
 *    📐 증명 — HiGHS 혼자선 1단계도 증명 못 한다(실측 2026-12-04 · 합성 40명 × 5속성 꽉 · 멤버당 3: 노드 10만 · 20~33초에 누수 하한 0 그대로 · 해 2.5~4.0억 ↔ 보스별 정확 하한 합 0.08~0.20억).
 *       ⇒ 보스마다 «정확 부분합»(반으로 나눠 맞추기 · 칸을 버리지 않는다 · 반쪽 ≤ 2^20)으로 하한을 내고, 보스 사이를 묶는 건 멤버 공격 상한뿐이라
 *          «보스별 최소 + 창» 안의 덮개만 모아 조합 탐색으로 맞춘다 — 하한에 닿거나 창이 «완전»하면 증명된 최적(`solver.path = "exact"`) · 아니면 `proven = false`(⏹ 증명 안 된 걸 최적이라 부르지 말 것).
 *       🔄 LV1-FIX — 그 «최소 · 하한 · 창»은 이제 누수가 아니라 환산 비용(초과 + N × 칸 수)으로 잰다(아래 LV1-FIX 절).
 *    🔑 시간 상한은 **호출 전체**(`LV1_SAFETY_SEC`) — 안쪽 HiGHS 호출은 «남은 시간»만 받는다(⏹ 호출마다 30초가 쌓이던 꼴 — 1~3단 길 최악 35.4초).
 *    🔴 존치 — 1~3단 + 4단 길(`levels: [1, 2, 3]`)은 화면 · 호출에서 안 쓴다(되돌릴 여지 · 사용자 결정 없이 지우지 말 것).
 *       ⚠️ 그 길의 그물 구멍 둘(㉮ `HARD_LEAK_TIE` · ㉯ `tryReserve`)은 안 메웠다 — `union-member.md` 「알려진 구멍」(되살릴 때 먼저 메운다).
 *
 * 🔄 **UNION-HARD-PLAN-LV1-FIX (2026-12-04 · ASK A-31 답 *「ⓒ로 해」*)** — 🔴 1단계 모드 목표 = **환산 목표 V = 누수 + N × 공격 수 최소**(N = 평균 1타 딜 = 그 호출 입력 칸 딜 평균 · `avgHitOf`) ·
 *    같은 V 면 공격 수 적은 쪽(→ 누수 적은 쪽 — V · 공격 수가 같으면 누수도 같다 = 사전식 (V, 공격 수)).
 *    🔑 왜 — 1단계에서 아낀 공격 하나는 2단계 이후에 1타 딜만큼의 값이다(사용자 설명 · A-31): 공격 하나를 아끼려고 그보다 큰 누수를 쓰는 판은 거르고, 그보다 작은 누수로 아낄 수 있으면 아낀다.
 *    🔑 증명 길은 그대로 «보스별 정확 하한 + 창 분기한정»이다 — 비용 = 초과 + N × 칸 수가 보스마다 따로 더해지고(합 = V − 여유율 몫) 보스 사이는 멤버 상한뿐이라서다.
 *       비용이 합만으로 정렬되지 않아(칸 수가 따로 든다) 반쪽을 «칸 수별 합 오름차순»으로 갈라 칸 수 짝마다 두 포인터로 센다(`lv1Boss`).
 *       탐색 길(`solveSearch` 를 1단으로)도 같은 비용으로 다듬는다(`ctx.atkW` — 1~3단 길은 0 이라 옛 식 · 옛 코드 길 그대로).
 *    🔑 «호출 전체» 시간 상한이 탐색 길 패스 «안쪽»(보스 하나 · 맞바꿈 후보 하나 · 칸 수 한 단)까지 본다 — 옛 판은 패스 «사이»만 봐서 80명 400칸 판에 상한 0.3초를 줘도 9.2초였다(검증 2026-12-04).
 *    🔑 입력 크기 가드(1단계 모드) = `HARD_LV1_MAX_MEMBERS` · `HARD_LV1_MAX_CELLS` — 넘으면 입력 오류(화면 · 액션이 같은 상수를 쓴다).
 */

import type { Highs } from "highs";
import highsWasmUrl from "highs/runtime?url";
import { UNION_ELEMENT_LABEL } from "./unionElement";

// ───────────────────────── 공개 상수 · 타입 ─────────────────────────

/** 하드 보스 속성 코드 다섯 — 권위는 `unionElement.UNION_ELEMENT_LABEL`(⏹ 여기에 코드를 다시 적지 말 것). */
export const HARD_ELEMENT_IDS: readonly string[] = Object.freeze(Object.keys(UNION_ELEMENT_LABEL));

export type HardBossClass = "big" | "normal";
export type HardHpRow = readonly [bigint, bigint, bigint];
export type HardHpTable = { readonly normal: HardHpRow; readonly big: HardHpRow };

/** 하드 1~3단 보스 HP(보통 · 큰).
 *  📐 출처 = 시즌 44~46 하드 «클리어된 단계의 딜 합» — 막타가 남은 HP 로 잘려 기록되므로 합 = HP 다
 *     (메인 실측 2026-12-04 · 시즌 45 3단 «스냅샷 maxHp − currentHp = 3단 딜 합» diff 0 × 5 · 시즌 44~46 동일 ·
 *      개발 재확인: 시즌 46 단계 × 보스 딜 합 15칸이 이 여섯 값과 정확히 같다).
 *  🔑 4단은 무한 체력(게임이 `max_hp` 0 · `current_hp` = 누적 딜로 준다 — `union-member.md` 「하드 Lv.4」).
 *  ⏹ 시즌이 바뀌어 값이 달라지면 여기를 고치고 출처 줄을 새로 쓸 것(그물 ① 이 이 여섯 리터럴을 «스펙»으로 대조한다). */
export const HARD_HP: HardHpTable = Object.freeze({
  normal: Object.freeze([BigInt("99856279200"), BigInt("149784418800"), BigInt("292445295750")] as const),
  big: Object.freeze([BigInt("150841813600"), BigInt("226262720400"), BigInt("349230901500")] as const),
});

/** 「같은 누수」로 보는 폭(딜 단위) — 1억. 이 폭 안에서는 2순위(4단 · 막힌 단계 딜)가 고른다.
 *  ⚠️ 1~3단 길(`levels: [1, 2, 3]`) 전용 — 1단계 모드는 안 쓴다. 그물 구멍 ㉮: 이 값을 0 으로 바꿔도 그물이 초록이다
 *     (검증 에이전트 2026-12-04 · `union-member.md` 「알려진 구멍」 — 그 길을 되살릴 때 먼저 메운다). */
export const HARD_LEAK_TIE: bigint = BigInt("100000000");

/** 계산할 단계 — 🔴 기본 `[1]`(1단계만 · 사용자 2026-12-04 · 화면이 쓰는 길) · `[1, 2, 3]` = 존치한 1~3단 + 4단 길. 그 밖 = 입력 오류. */
export type HardPlanLevels = readonly [1] | readonly [1, 2, 3];
/** 기본 단계 범위 = 1단계만(`UNION-HARD-PLAN-LV1`). */
export const HARD_DEFAULT_LEVELS: readonly [1] = Object.freeze([1] as const);

/** 칸 하나 딜 상한 = 10만억(1e13) — 넘으면 입력 오류(두 길 공통).
 *  🔑 저장 모듈 `unionHardMock.HARD_MOCK_DAMAGE_MAX` 와 «같은 값»이어야 한다(저장은 됐는데 계산이 거절하는 칸이 없게) — 그물 `test-union-hard-plan` ⑮ 가 둘 다 불러 대조한다(`UNION-HARD-PLAN-LV1-FIX` ⑥).
 *  🔴 올리지 말 것 — 칸 400개를 다 더해도(누수 + N × 공격 수까지) 2^53 안이라야 안쪽 `number` 정수 연산이 정확하다(아래 `MAX_DAMAGE` · `MAX_CELLS`). */
export const HARD_PLAN_DAMAGE_MAX: bigint = BigInt("10000000000000");
/** 1단계 모드 입력 상한 — 멤버 수(딜 0 = 없는 칸만 가진 멤버는 안 센다). 넘으면 입력 오류. 🔑 화면 · 액션이 이 상수를 쓴다(`UNION-HARD-PLAN-LV1-FIX` ③).
 *  📐 근거: 정원 32(시즌 42~46 기록 실측) · 입력 표 줄 = 최근 두 시즌 기록 멤버(36 실측 · `-STORE`) + `manual:` 줄 — 표에 뜨는 줄이 거절되지 않게 2.5배 여유를 뒀고,
 *     80 = 그물 · 검증이 잰 가장 큰 판(80명 × 5속성 = 400칸 · 호출 전체 시간 상한이 지킨다)이다.
 *  ⚠️ 41명부터는 멤버당 속성 칸이 하나여도 보스당 칸이 40을 넘을 수 있어 증명 길 밖이다(`lv1-exact-skip` → 탐색 길 · 증명 없음 · 시간 상한까지 돈다). */
export const HARD_LV1_MAX_MEMBERS = 80;
/** 1단계 모드 입력 상한 — 칸 수(딜 0 = 없는 칸은 안 센다 · 보스 없는 속성 칸도 센다). 넘으면 입력 오류. 🔑 화면 · 액션이 이 상수를 쓴다.
 *  📐 = 멤버 상한 × 속성 5(저장 표 키 = 멤버 · 속성 하나) · 🔴 `MAX_CELLS`(정밀도 한계 400)를 넘기지 말 것. */
export const HARD_LV1_MAX_CELLS = 400;
/** 1단계 모드 «호출 전체» 시간 상한(`timeLimitSec`)을 넘긴 뒤 끝나기까지의 여유(초) — 진행 중인 한 단위(덮개 계산 하나 · 맞바꿈 후보 하나 · HiGHS 한 번의 시간 확인 간격) + 검산 · 결과 만들기.
 *  🔑 호출 하나의 벽시계 ≤ 상한 + 이것(이미 불러온 `highs` 기준 — 처음 한 번 불러오기는 따로 든다) · 그물 ⑬ 이 400칸 판(멤버 80 × 5속성)에서 잰다.
 *  📐 실측 = `union-member.md` 「1단계 모드」 시간 줄(같은 머신의 다른 일에 흔들린다 — 그래서 넉넉히). */
export const HARD_LV1_FINISH_SEC = 0.5;

/** 칸 하나 — `damage` 0 은 «없는 칸»(무시) · 음수는 입력 오류. 같은 멤버 · 같은 속성 칸이 여럿이어도 된다(각각 한 번씩). */
export type HardCellInput = { memberKey: string; nickname?: string | null; elementId: string; damage: bigint };
/** 보스 — 속성마다 하나(1~5개 · 화면은 늘 5). `cls` 는 `classifyBossSizes` 결과(+ 사용자 토글). */
export type HardBossInput = { elementId: string; name: string; cls: HardBossClass };
export type HardPlanOptions = {
  /** 계산할 단계(기본 `[1]` — 1단계만 · 화면이 쓰는 길). `[1, 2, 3]` = 존치한 1~3단 + 4단 길(화면은 안 쓴다). */
  levels?: HardPlanLevels;
  /** 4단(무한 체력) 보스의 속성 — 없으면 4단 계획을 안 짠다(기본 `null`). 🔴 1단계 모드엔 4단이 없다(주면 입력 오류). */
  lv4ElementId?: string | null;
  /** 여유율 % — 단계 보스를 «HP × (1 + 여유율)» 로 덮는다(기본 0 · 0~100 · 0.01% 단위로 반올림). 누수는 늘 HP 기준으로 잰다. */
  marginPct?: number;
  /** 🆕 `UNION-HARD-PLAN-OVERKILL`(2026-12-08 · 사용자 「오버딜 50 = 남은 HP −50억 내외 · −50 = +50억 내외」) — 목표에 «원»을 더한다(기본 0 · 음수 = HP 아래까지만 —
   *  그 보스는 안 죽는 게 정상이다 — `killed` false · 남은 HP 양수) · 목표 = max(1, HP × (1 + 여유율) + 오버딜) · |오버딜| ≤ `HARD_OVERKILL_MAX` · 누수는 늘 HP 기준(여유율과 같다). */
  overkill?: bigint;
  /** 🆕 `UNION-HARD-PLAN-STAGE`(2026-12-08 · 사용자 「하드 1~3단계 선택 · 단계별 HP · 동기화 남은 HP · HP 직접 수정」) — 보스별 HP(원 · 속성 코드 → HP) ·
   *  🔴 1단계 모드 전용(1~3단 길에 주면 입력 오류) · 준 보스는 HP 표(`hpTable[cls]`) 대신 이 값을 목표의 HP 로 쓴다(화면이 고른 단계의 HP · 남은 HP · 사용자가 고친 값) ·
   *  키 = 보스 속성(보스에 없는 키 = 입력 오류) · 값 1 이상 · `MAX_HP` 이하 bigint · 안 준 보스는 표 그대로. */
  bossHp?: Readonly<Record<string, bigint>>;
  /** 멤버당 하드 공격 수 상한(기본 3 · 1~10). 4단 공격도 센다. */
  attemptsPerMember?: number;
  /** HP 표 덮어쓰기(그물 · 실험용 — 기본 `HARD_HP`). */
  hpTable?: HardHpTable;
  /** 「같은 누수」 폭 덮어쓰기(기본 `HARD_LEAK_TIE`). 🔴 1단계 모드는 동률 폭을 안 쓴다(주면 입력 오류). */
  leakTie?: bigint;
  /** 풀이 길 강제(그물용 — 기본 `auto`). `exact` 는 증명에 실패하면 던진다.
   *  1단계 모드: `auto` = 증명을 시도하고 못 하면 탐색 길 해(`proven = false`) · `exact` = 증명 못 하면 던진다 · `search` = 증명 없이 탐색 길만. */
  path?: "auto" | "exact" | "search";
  /** 1단계 모드 «호출 전체» 안전 시간(초 · 기본 `LV1_SAFETY_SEC` · 0.01~60) — 넘으면 그때까지의 최선(`solver.timeLimited`). 1~3단 길엔 없다(주면 입력 오류).
   *  🔑 안쪽 고리(보스 하나 · 맞바꿈 후보 하나 · 칸 수 한 단 · HiGHS 남은 시간)까지 본다 — 넘긴 뒤엔 진행 중인 한 단위 + 검산 · 결과 만들기만 돈다(`HARD_LV1_FINISH_SEC`). */
  timeLimitSec?: number;
  /** 🆕 `UNION-HARD-PLAN-ONE-PER-NAME`(2026-12-09 · nikke-union-tetris 전용) — N(평균 1타 딜) 덮어쓰기(1단계 모드만 · 1 이상 bigint).
   *  같은 이름 멤버 중 하나만 고르는 조합 계산(`unionHardPlanOnePerName`)이 조합마다 «같은 N» 으로 재야 환산 목표 V 를 서로 맞댈 수 있다. 안 주면 이 호출 입력의 칸 평균. */
  avgHit?: bigint;
};

export type HardPlanHit = {
  /** 입력 배열의 칸 번호. */
  cell: number;
  memberKey: string;
  nickname: string | null;
  elementId: string;
  damage: bigint;
  /** 이 보스에서 이 타까지의 누적(큰 딜 먼저 순서 — 아래 `orderHits`). */
  cumulative: bigint;
  /** 누적이 처음 HP 에 닿는 타 = 막타. 4단 · 안 죽는 보스엔 없다. */
  finisher: boolean;
  /** 막타 «뒤» 타 — 여유율 > 0 일 때만 생긴다(모의전대로면 필요 없고, 실전 딜이 모자랄 때 메운다). */
  spare: boolean;
};
export type HardPlanBoss = {
  stage: 1 | 2 | 3;
  elementId: string;
  name: string;
  cls: HardBossClass;
  hp: bigint;
  /** 덮는 목표 = HP × (1 + 여유율) 올림. */
  target: bigint;
  hits: HardPlanHit[];
  total: bigint;
  killed: boolean;
  /** 막타 초과분 = total − hp(죽인 보스만 · 아니면 0). */
  leak: bigint;
  /** 남은 HP(안 죽은 보스만 · 아니면 0). */
  remaining: bigint;
};
export type HardPlanStage = {
  stage: 1 | 2 | 3;
  /** 5보스(입력 보스 전부)가 목표까지 덮였나. */
  cleared: boolean;
  bosses: HardPlanBoss[];
  attacks: number;
  leak: bigint;
  /** 보스별 min(total, hp) 합 = 그 단계에 실제로 들어가는 딜. */
  damage: bigint;
};
export type HardPlanLv4 = { elementId: string; name: string; hits: HardPlanHit[]; total: bigint };
export type HardPlanMemberAttack = { stage: 1 | 2 | 3 | 4; elementId: string; bossName: string; cell: number; damage: bigint; finisher: boolean };
export type HardPlanMember = { memberKey: string; nickname: string | null; attacks: HardPlanMemberAttack[]; used: number; left: number };
export type HardPlanUnused = { cell: number; memberKey: string; nickname: string | null; elementId: string; damage: bigint };
export type HardClearProof = "exact" | "constructed" | "mip" | "relaxation" | "unknown" | "none";
export type HardPlanResult = {
  /** 이 계획의 단계 범위(입력 `levels` 그대로 — 기본 `[1]`). */
  levels: HardPlanLevels;
  /** 목표 단계를 다 깼나(1단계 모드 = 1단 · `[1, 2, 3]` = 1~3단). */
  cleared: boolean;
  /** 못 깰 때 — 막힌 단계 · 모자란 딜(그 단계 보스 남은 HP 합) · 보스별 남은 HP. ⏹ 조용한 빈 결과 금지. */
  blocked: null | { stage: 1 | 2 | 3; shortfall: bigint; bosses: { elementId: string; name: string; remaining: bigint }[] };
  /** 깬 단계 + (막혔으면) 막힌 단계 하나. 1단계 모드면 늘 1단 하나다(🔑 그 단계에 안 쓴 멤버 · 칸 = `members[].used === 0` · `unused`). */
  stages: HardPlanStage[];
  lv4: HardPlanLv4 | null;
  members: HardPlanMember[];
  unused: HardPlanUnused[];
  summary: {
    attacks: [number, number, number, number]; totalAttacks: number; leak: bigint; lv4Damage: bigint; blockedDamage: bigint;
    /** N = 평균 1타 딜(입력 칸 딜 평균 · 빈 칸 · 0 제외 · 반올림 — `avgHitOf`) — 1단계 모드만(1~3단 길 · 칸 없음 = `null`). */
    avgHit: bigint | null;
    /** 환산 목표 V = 누수 + N × 1단 공격 수 — 1단계 모드에서 1단을 깼을 때만(못 깸 · 1~3단 길 = `null`). 🔑 1단계 계획은 이 값이 가장 작은 것(같으면 공격 수 적은 쪽)이다. */
    objective: bigint | null;
  };
  solver: {
    /** `exact` = 증명된 길(1~3단: HiGHS 전체 모형 · 1단계 모드: 보스별 정확 부분합 + 조합 탐색) · `search` = 증명 없는 탐색 길. */
    path: "exact" | "search";
    /** 1순위 목표의 하한 — 1~3단 길: 누수(`search` 는 0) · 1단계 모드: 환산 목표 V(보스별 정확 최소 비용 합 — 멤버 상한을 푼 완화 · 정확 풀이를 못 하면 «보스마다 최소 공격 수 × N» · 못 깨면 0).
     *  🔄 LV1-FIX — 옛 이름 `leakLowerBound`(1단계 모드 목표가 누수 하나에서 환산 목표로 바뀌어 이름을 걷었다). */
    lowerBound: bigint;
    /** 1순위 목표가 증명됐나 — 1~3단 길: 누수가 하한 + 동률 폭 안 · 1단계 모드: 1단을 깼고 (V → 공격 수) 사전식 최적이 증명됐다(동률 폭 없이 «정확히» · 못 깨면 거짓 — 그때 증명은 `secondProven` · `clearProof`).
     *  🔄 LV1-FIX — 옛 이름 `leakProven`. ⏹ 증명 안 된 걸 «최적»으로 표시하지 말 것. */
    proven: boolean;
    /** 2순위(4단 · 막힌 단계 딜)가 최적으로 증명됐나. 1단계 모드: 1단을 깼으면 참(2순위 없음) · 못 깼으면 1단 실효 딜 최대가 증명됐나. */
    secondProven: boolean;
    /** 4단 딜 상한(`search` 길 · 누수 무관 · 속성 합 완화 — 어떤 계획도 이 위로 못 간다). `exact` 길(2순위가 이미 증명됨) · 4단이 없는 판은 `null`. */
    secondUpperBound: bigint | null;
    /** 「몇 단계까지 깰 수 있나」의 근거(1단계 모드: 깼으면 `exact` = 증명된 최적 · 못 깼는데 `exact` = 보스 하나가 혼자서도 못 덮인다). */
    clearProof: HardClearProof;
    /** 안전 시간 상한에 걸린 풀이가 있었나(그 판은 결정적이지 않을 수 있다 · 1단계 모드는 «호출 전체» 상한). */
    timeLimited: boolean;
    notes: string[];
  };
};

/** 입력 오류 — `issues` 에 사람이 읽을 사유(한 줄씩). */
export class HardPlanInputError extends Error {
  readonly issues: string[];
  constructor(issues: string[]) {
    super(`하드 계획 입력 오류 ${issues.length}건 — ${issues.slice(0, 3).join(" · ")}`);
    this.name = "HardPlanInputError";
    this.issues = issues;
  }
}

// ───────────────────────── 큰/보통 판정 · 목표 ─────────────────────────

export type NormalBossHp = { elementId: string; hp: bigint | null };

/** 하드 보스 «큰/보통» = 그 시즌 **노말** 보스 HP 상위 둘이 큰(시즌 45 · 46 하드 실측과 일치 · 시즌 47 = 마더웨일 · 모더니아).
 *  🔑 비교는 «같은 단계»의 노말 HP 끼리여야 한다(부르는 쪽 몫 · 실측은 노말 10단 15.7억 vs 11.2억).
 *  🟢 못 가르면 `null`(HP 빠짐 · 보스 셋 미만 · 2위 = 3위 동률) — ⏹ 지어내지 말 것(화면이 토글로 받는다).
 *  🔑 `overrides` 가 이긴다 · 판정이 `null` 이어도 덮어쓰기가 보스 전부를 덮으면 그 값을 돌려준다.
 *  🔄 2026-12-05 `UNION-HARD-PLAN-SHEET` — 화면은 이 인자를 안 넘긴다(`page.tsx` = `classifyBossSizes(normals)`) · 사용자 토글은 판정 못 한(`null`) 보스에만 탭(`UnionHardPlanTab`)이 받고 판정된 크기는 덮지 않는다(⏹ 보통/큰 표시 — 사용자 기각). */
export function classifyBossSizes(
  normals: readonly NormalBossHp[],
  overrides?: Readonly<Record<string, HardBossClass>>,
): Record<string, HardBossClass> | null {
  const ids = normals.map((n) => n.elementId);
  if (new Set(ids).size !== ids.length) return null;
  let base: Record<string, HardBossClass> | null = null;
  if (normals.length >= 3 && normals.every((n) => n.hp != null)) {
    const sorted = [...normals].sort((x, y) => (x.hp! > y.hp! ? -1 : x.hp! < y.hp! ? 1 : x.elementId < y.elementId ? -1 : 1));
    if (sorted[1].hp! !== sorted[2].hp!) {
      base = {};
      sorted.forEach((n, i) => { base![n.elementId] = i < 2 ? "big" : "normal"; });
    }
  }
  const ov = overrides ?? {};
  if (!base) {
    if (ids.length > 0 && ids.every((id) => ov[id] === "big" || ov[id] === "normal")) {
      const out: Record<string, HardBossClass> = {};
      for (const id of ids) out[id] = ov[id];
      return out;
    }
    return null;
  }
  for (const id of ids) if (ov[id] === "big" || ov[id] === "normal") base[id] = ov[id];
  return base;
}

/** 덮는 목표 = HP × (1 + 여유율%) **올림**(0.01% 단위 · 정수 연산) + 🆕 오버딜(원 · `-OVERKILL` — 바닥 1원: 목표 0 이하는 «칸 없이 덮인다»가 되어 배정이 비므로). */
export function hardTargetOf(hp: bigint, marginPct: number, overkill: bigint = BigInt(0)): bigint {
  const den = BigInt(10000);
  const num = hp * (den + BigInt(Math.round(marginPct * 100)));
  const t = (num + den - BigInt(1)) / den + overkill;
  return t < BigInt(1) ? BigInt(1) : t;
}
/** 🆕 `-OVERKILL` 오버딜 크기 상한(원) — 10,000억(화면 칸 상한과 같다 · 1단 HP 의 열 배 남짓 · Number 정밀도 안). */
export const HARD_OVERKILL_MAX = BigInt("1000000000000");

// ───────────────────────── HiGHS 불러오기(한 곳) ─────────────────────────

let highsPromise: Promise<Highs> | null = null;

/** 🔴 `highs` 를 부르는 **유일한** 자리(항목 ⑥) — 비동기 · 한 번만 띄우고 다시 쓴다(실패하면 다음 호출이 다시 시도).
 *  🔑 tsx(CJS 변환 — `default` = `module.exports` 함수)와 ESM(`default` = 로더) 두 모양을 다 받는다. */
export function loadHighs(): Promise<Highs> {
  if (!highsPromise) {
    const p = import("highs").then((mod) => {
      const loader = (mod as unknown as { default?: unknown }).default ?? mod;
      if (typeof loader !== "function") throw new Error("highs 로더를 찾지 못했다");
      /* nikke-union-tetris — 브라우저(웹 워커)에서 돈다: wasm 주소를 Vite 가 낸 자산 주소로 넘긴다(`highs/runtime?url`). */
      return (loader as (o: { locateFile: () => string }) => Promise<Highs>)({ locateFile: () => highsWasmUrl });
    });
    highsPromise = p;
    p.catch(() => { if (highsPromise === p) highsPromise = null; });
  }
  return highsPromise;
}

// ───────────────────────── 안쪽 상수 ─────────────────────────

/** 딜 한 칸 상한(10만억 = 공개 `HARD_PLAN_DAMAGE_MAX`) — 칸 400개를 다 더해도 2^53 안이라 `number` 정수 연산이 정확하다.
 *  📐 1단계 환산 목표도 안이다: 보스별 초과 합 ≤ 칸 합 ≤ 4e15 · N × 공격 수 ≤ 1e13 × 400 = 4e15 ⇒ 합 ≤ 8e15 < 2^53(≈ 9.007e15) — 여유율 몫은 bigint 로 따로 더한다(`buildResult`). */
const MAX_DAMAGE = Number(HARD_PLAN_DAMAGE_MAX);
const MAX_CELLS = 400;
const MAX_HP = 1e15;
/** HiGHS 계수 단위 = 억. */
const LP_UNIT = 1e8;
/** `exact` 길로 가는 변수 수 상한(`auto`) — 넘으면 `search`. 📐 실측(합성 16판): 변수 110 이하 0.6초 안 · 174 = 2.6초 → 120 에서 끊는다. */
const EXACT_GATE_VARS = 120;
/** HiGHS 일 상한 — 🔑 노드 수(결정적)로 묶고 시간은 «안전망»으로만(시간에 걸리면 `timeLimited`). */
const EXACT_MAX_NODES = 100000;
/** p3 에서 2순위를 묶는 여유(딜 100) — 실수 계수 허용 오차 안쪽. */
const SECOND_EPS = 100;
const FEAS_MAX_NODES = 20000;
const AUX_MAX_NODES = 20000;
const SAFETY_TIME_SEC = 30;
/** 정확 부분합 한 번에 넣는 칸 상한(반쪽 2^15) — 넘으면 큰 칸부터 남긴다. */
const MITM_MAX_ITEMS = 30;
const MITM_MAX_HALF = 16;
const LNS_MAX_PASSES = 8;
const PAIR_CANDIDATES = 24;
/** 같은 속성 두 보스의 초과 합이 이보다 작으면 묶음 재풀이를 건너뛴다(0.01억 — 시간 절약 · 결정적). */
const PAIR_SKIP_OVER = 1e6;
/** 속성 덩어리 재풀이(HiGHS) — 그 속성 누수가 이보다 클 때만(1억) · 노드 상한 · 0.01억 간격에서 멈춘다 · 최대 라운드.
 *  📐 노드 5,000(속성 사이 맞바꿈 없던 판)은 빠듯한 합성 판 하나에 8~11초였다 → 1,000 으로 줄였다(맞바꿈과 함께 1.7~1.8초 · 누수는 그물 ⑦ 래칫이 잰다).
 *     ⚠️ 1,000 vs 5,000 을 «같은 조건»에서 대 본 적은 없다 — 줄인 근거는 시간뿐이다. */
const BLOCK_MIN_OVER = 1e8;
const BLOCK_MAX_NODES = 1000;
const BLOCK_ABS_GAP = 0.01;
const BLOCK_ROUNDS = 3;
/** 속성 사이 맞바꿈은 그 (보스, 단계) 누수가 이보다 클 때만(1억). */
const CROSS_MIN_OVER = 1e8;

// 1단계 모드(UNION-HARD-PLAN-LV1) — 아래 「1단계 모드」 절.
/** 보스 하나를 «정확히» 푸는 반쪽 칸 상한 — 반쪽 2^20(합 배열 8MB · 실측 40칸 보스 하나 ≈ 0.1초). 넘으면 하한 없이 탐색 길(그 판은 누수 0 일 때만 증명). */
const LV1_EXACT_MAX_HALF = 20;
/** 첫 증명 창(딜 단위 · 1억) — 보스마다 «정확 최소 초과 + 창» 안의 덮개를 모은다. 그 안에서 못 맞추면 탐색 길 해까지 창을 한 번 넓힌다. ⚠️ 동률 폭이 아니다(답을 고르는 데 안 쓴다 — 증명 범위일 뿐). */
const LV1_WINDOW = 1e8;
/** 창 하나에 담는 덮개 수 상한(보스마다) — 넘으면 창을 줄인다(완전한 범위만 증명에 쓴다). */
const LV1_LIST_CAP = 4096;
/** 조합 탐색 노드 상한(결정적) — 넘으면 «증명 못 함». */
const LV1_DFS_NODES = 500000;
/** 1단계 모드 «호출 전체» 안전 시간(초 · 불러오기 포함 · 옵션 `timeLimitSec` 로 덮어쓴다) — 안쪽 HiGHS 는 남은 시간만 받고, 증명 · 국소 재풀이 고리도 이 시각을 본다. 걸리면 `solver.timeLimited`.
 *  📐 실측 최악 ≈ 0.7초(2026-12-04 · 합성 계열 — 40명 꽉 · 상한 1 · 약한 멤버 · 80명 400칸 · `union-member.md` 「1단계 모드」) ⇒ 10초는 «안전망»이다(정상 입력에선 안 걸려 결정성이 지켜진다 · 그물 래칫은 호출 하나 CPU ≤ 3초). */
const LV1_SAFETY_SEC = 10;

// ───────────────────────── 정규화 ─────────────────────────

type NCell = { i: number; m: number; b: number; d: number; dBig: bigint };
type NMember = { key: string; nickname: string | null; cells: number[] };
type NBoss = {
  elementId: string; name: string; cls: HardBossClass; hp: bigint[]; target: bigint[]; hpN: number[]; tN: number[]; cells: number[];
  /** 단계마다 «최소 공격 수» 하한 — 그 보스 칸을 큰 것부터 몇 개 더해야 목표에 닿나(멤버 상한 무시 · 못 닿으면 Infinity). 1단계 모드 환산 비용의 하한 · 문턱에 쓴다. */
  cMin: number[];
};
type Ctx = {
  input: readonly HardCellInput[];
  cells: NCell[];
  members: NMember[];
  bosses: NBoss[];
  A: number;
  /** 4단 보스 번호(없으면 −1). */
  lv4: number;
  marginPct: number;
  tie: bigint;
  tieN: number;
  /** 목표 단계 수 — 1 = 1단계 모드(기본) · 3 = 존치한 1~3단 길. */
  K: 1 | 3;
  /** «호출 전체» 마감 시각(ms) — 1단계 모드만 · `null` = 옛 동작(HiGHS 호출마다 `SAFETY_TIME_SEC`). */
  deadline: number | null;
  /** 마감에 걸려 어느 고리든 멈췄나(`pastDeadline` 이 남긴다 → 결과 `solver.timeLimited`). */
  timedOut: boolean;
  /** 공격 1회의 값(딜 단위 · `number` 정수) — 1단계 모드 = N(평균 1타 딜 · A-31) · 1~3단 길 = 0(목표 = 누수 그대로 — 아래 공유 함수들이 0 이면 옛 식 · 옛 코드 길을 탄다). */
  atkW: number;
  /** N(bigint) — 결과 요약용(1~3단 길 · 칸 없음 = `null`). */
  avgHit: bigint | null;
  /** 반쪽 버퍼(`poolFor` — 1단계 모드 덮개 계산이 이 호출 안에서 다시 쓴다 · 처음엔 `null`). */
  pool: Pool | null;
};

/** 1단계 모드 «호출 전체» 마감을 넘었나 — 넘었으면 `ctx.timedOut` 에 남긴다(🔑 표시는 여기 한 곳 — 안쪽 고리가 조용히 멈추고 `timeLimited` 가 빠지던 구멍을 막는다).
 *  1~3단 길은 deadline 없음 → 늘 거짓(옛 동작). */
function pastDeadline(ctx: Ctx): boolean {
  if (ctx.deadline === null || Date.now() <= ctx.deadline) return false;
  ctx.timedOut = true;
  return true;
}

/** 평균 1타 딜 N = 칸 딜 평균 — 🔑 A-31: «입력한 모의전 딜 전체 평균(빈 칸 · 0 제외 · 계산할 때마다 그 입력에서)».
 *  bigint 산술 · 🔑 나눗셈 = **반올림**(나머지 × 2 ≥ 칸 수면 올림 = 0.5 는 올림) — 양의 정수라 (합 × 2 + n) ÷ (2n) 버림과 같다. 칸이 없으면 `null`.
 *  📐 딜 단위 1 의 차이라 목표 크기(억 ~ 천억)에선 버림 · 반올림이 답을 가르는 일이 사실상 없다 — 그래도 규칙은 하나로 둔다(화면 요약이 같은 값을 싣는다). */
function avgHitOf(cells: readonly NCell[]): bigint | null {
  if (!cells.length) return null;
  let sum = BigInt(0);
  for (const c of cells) sum += c.dBig;
  const n = BigInt(cells.length);
  return (sum * BigInt(2) + n) / (n * BigInt(2));
}

/** 목표 T 에 닿는 최소 칸 수(멤버 상한 무시 — 큰 칸부터) · 못 닿으면 Infinity. */
function minCountOf(ctx: Ctx, cells: readonly number[], T: number): number {
  if (T <= 0) return 0;
  const ds = cells.map((c) => ctx.cells[c].d).sort((x, y) => y - x);
  let s = 0;
  for (let i = 0; i < ds.length; i++) { s += ds[i]; if (s >= T) return i + 1; }
  return Infinity;
}

function normalize(cellsIn: readonly HardCellInput[], bossesIn: readonly HardBossInput[], opt: HardPlanOptions): Ctx {
  const issues: string[] = [];
  const known = new Set(HARD_ELEMENT_IDS);
  if (!Array.isArray(cellsIn)) issues.push("칸 목록이 배열이 아니다");
  if (!Array.isArray(bossesIn) || bossesIn.length < 1 || bossesIn.length > 5) issues.push(`보스는 1~5개여야 한다(받음 ${Array.isArray(bossesIn) ? bossesIn.length : "?"})`);
  const A = opt.attemptsPerMember ?? 3;
  if (!Number.isInteger(A) || A < 1 || A > 10) issues.push(`멤버당 공격 수는 1~10 정수(받음 ${A})`);
  const marginPct = opt.marginPct ?? 0;
  if (typeof marginPct !== "number" || !Number.isFinite(marginPct) || marginPct < 0 || marginPct > 100) issues.push(`여유율은 0~100(받음 ${marginPct})`);
  const overkill: unknown = opt.overkill ?? BigInt(0);
  if (typeof overkill !== "bigint" || overkill > HARD_OVERKILL_MAX || overkill < -HARD_OVERKILL_MAX) issues.push(`오버딜은 ±${HARD_OVERKILL_MAX}원 안의 bigint(받음 ${String(overkill)})`);
  const lv: unknown = opt.levels ?? HARD_DEFAULT_LEVELS; // 런타임 값으로 검사(JSON · JS 호출도 온다)
  const K: 1 | 3 | 0 = !Array.isArray(lv) ? 0
    : lv.length === 1 && lv[0] === 1 ? 1
      : lv.length === 3 && lv[0] === 1 && lv[1] === 2 && lv[2] === 3 ? 3 : 0;
  if (K === 0) issues.push(`단계 범위는 [1] 또는 [1, 2, 3](받음 ${JSON.stringify(lv)})`);
  if (K === 1) {
    // 🔴 1단계 모드는 4단 · 2순위 · 동률 폭을 안 쓴다(사용자 2026-12-04) — 주면 조용히 버리지 말고 막는다.
    if (opt.lv4ElementId != null) issues.push("1단계 모드엔 4단이 없다 — lv4ElementId 를 주지 말 것");
    if (opt.leakTie !== undefined) issues.push("1단계 모드는 동률 폭을 안 쓴다 — leakTie 를 주지 말 것");
    const tl = opt.timeLimitSec;
    if (tl !== undefined && (typeof tl !== "number" || !Number.isFinite(tl) || tl < 0.01 || tl > 60)) issues.push(`시간 상한은 0.01~60초(받음 ${tl})`);
  } else if (K === 3 && opt.timeLimitSec !== undefined) issues.push("1~3단 길엔 호출 전체 시간 상한이 없다 — timeLimitSec 를 주지 말 것");
  if (opt.avgHit !== undefined) {
    if (K !== 1) issues.push("N 덮어쓰기는 1단계 모드 전용 — avgHit 를 주지 말 것");
    else if (typeof opt.avgHit !== "bigint" || opt.avgHit < BigInt(1) || Number(opt.avgHit) > MAX_DAMAGE) issues.push(`N 덮어쓰기는 1~${MAX_DAMAGE} bigint(받음 ${String(opt.avgHit)})`);
  }
  const tie = K === 1 ? BigInt(0) : opt.leakTie ?? HARD_LEAK_TIE;
  if (typeof tie !== "bigint" || tie < BigInt(0) || Number(tie) > MAX_HP) issues.push("동률 폭이 범위 밖");
  const table = opt.hpTable ?? HARD_HP;
  for (const cls of ["normal", "big"] as const) {
    const row = table?.[cls];
    if (!row || row.length !== 3 || row.some((v) => typeof v !== "bigint" || v <= BigInt(0) || Number(v) > MAX_HP)) issues.push(`HP 표 ${cls} 가 잘못됐다`);
  }
  const bosses: NBoss[] = [];
  const bossOfEl = new Map<string, number>();
  if (Array.isArray(bossesIn)) {
    bossesIn.forEach((B, k) => {
      if (!B || !known.has(B.elementId)) { issues.push(`보스 ${k}: 모르는 속성 ${B?.elementId}`); return; }
      if (bossOfEl.has(B.elementId)) { issues.push(`보스 ${k}: 속성 ${B.elementId} 중복`); return; }
      if (B.cls !== "big" && B.cls !== "normal") { issues.push(`보스 ${k}: 크기 ${String(B.cls)}`); return; }
      if (typeof B.name !== "string") { issues.push(`보스 ${k}: 이름`); return; }
      bossOfEl.set(B.elementId, bosses.length);
      bosses.push({ elementId: B.elementId, name: B.name, cls: B.cls, hp: [], target: [], hpN: [], tN: [], cells: [], cMin: [] });
    });
  }
  const lv4El = opt.lv4ElementId ?? null;
  if (lv4El !== null && !bossOfEl.has(lv4El)) issues.push(`4단 속성 ${lv4El} 이 보스에 없다`);
  /* 🆕 `-STAGE` 보스별 HP — 1단계 모드만 · 보스 속성 키만 · 1 이상 · MAX_HP 이하(⏹ 조용히 버리기). */
  const bossHpIn: unknown = opt.bossHp;
  const bossHp = new Map<string, bigint>();
  if (bossHpIn !== undefined) {
    if (K !== 1) issues.push("보스별 HP 는 1단계 모드 전용 — 1~3단 길엔 주지 말 것");
    else if (bossHpIn === null || typeof bossHpIn !== "object" || Array.isArray(bossHpIn)) issues.push("보스별 HP 는 속성 → bigint 객체");
    else {
      for (const [el, v] of Object.entries(bossHpIn as Record<string, unknown>)) {
        if (!bossOfEl.has(el)) { issues.push(`보스별 HP: 보스에 없는 속성 ${el}`); continue; }
        if (typeof v !== "bigint" || v <= BigInt(0) || Number(v) > MAX_HP) { issues.push(`보스별 HP: ${el} 값 ${String(v)}`); continue; }
        bossHp.set(el, v);
      }
    }
  }
  if (issues.length) throw new HardPlanInputError(issues);
  for (const B of bosses) {
    for (let s = 0; s < 3; s++) {
      const hp = bossHp.get(B.elementId) ?? table[B.cls][s];
      const t = hardTargetOf(hp, marginPct, overkill as bigint);
      B.hp.push(hp); B.target.push(t); B.hpN.push(Number(hp)); B.tN.push(Number(t));
    }
  }
  const cells: NCell[] = [];
  const members: NMember[] = [];
  const memberOf = new Map<string, number>();
  cellsIn.forEach((c, i) => {
    if (!c || typeof c.memberKey !== "string" || c.memberKey.length === 0) { issues.push(`칸 ${i}: 멤버 키`); return; }
    if (!known.has(c.elementId)) { issues.push(`칸 ${i}: 모르는 속성 ${c.elementId}`); return; }
    if (typeof c.damage !== "bigint") { issues.push(`칸 ${i}: 딜이 bigint 가 아니다`); return; }
    if (c.damage < BigInt(0)) { issues.push(`칸 ${i}: 음수 딜`); return; }
    if (Number(c.damage) > MAX_DAMAGE) { issues.push(`칸 ${i}: 딜이 상한(${MAX_DAMAGE}) 초과`); return; }
    if (c.damage === BigInt(0)) return; // 없는 칸
    let m = memberOf.get(c.memberKey);
    if (m === undefined) { m = members.length; memberOf.set(c.memberKey, m); members.push({ key: c.memberKey, nickname: null, cells: [] }); }
    const nick = typeof c.nickname === "string" && c.nickname.trim() ? c.nickname : null;
    if (members[m].nickname === null && nick) members[m].nickname = nick;
    const b = bossOfEl.get(c.elementId) ?? -1;
    const idx = cells.length;
    cells.push({ i, m, b, d: Number(c.damage), dBig: c.damage });
    members[m].cells.push(idx);
    if (b >= 0) bosses[b].cells.push(idx);
  });
  // 🔑 입력 크기 가드(LV1-FIX ③) — 1단계 모드는 멤버 · 칸 상한(공개 상수 · 화면 · 액션이 같은 값) · 1~3단 길은 옛 칸 상한 그대로(정밀도 한계).
  const cellCap = K === 1 ? HARD_LV1_MAX_CELLS : MAX_CELLS;
  if (cells.length > cellCap) issues.push(`칸이 ${cellCap}개를 넘는다(${cells.length})`);
  if (K === 1 && members.length > HARD_LV1_MAX_MEMBERS) issues.push(`1단계 모드 멤버는 ${HARD_LV1_MAX_MEMBERS}명까지다(받음 ${members.length})`);
  if (issues.length) throw new HardPlanInputError(issues);
  const ctx: Ctx = {
    input: cellsIn, cells, members, bosses, A, lv4: lv4El === null ? -1 : bossOfEl.get(lv4El)!, marginPct, tie, tieN: Number(tie),
    K: K === 1 ? 1 : 3, deadline: null, timedOut: false, atkW: 0, avgHit: null, pool: null,
  };
  if (ctx.K === 1) {
    // 🔑 1단계 모드 환산 목표(A-31) — N = 입력 칸 딜 평균(이 호출 입력에서 · 빈 칸 · 0 제외) · 안쪽 비용의 «공격 1회 값».
    ctx.avgHit = opt.avgHit ?? avgHitOf(cells);
    ctx.atkW = ctx.avgHit === null ? 0 : Number(ctx.avgHit);
  }
  for (const B of bosses) for (let s = 0; s < 3; s++) B.cMin.push(minCountOf(ctx, B.cells, B.tN[s]));
  return ctx;
}

// ───────────────────────── 상태 ─────────────────────────

/** 칸마다 «어디에 썼나» — −1 안 씀 · 0~2 = 단계 인덱스(보스는 칸의 속성이 정한다 · 막힌 단계도 여기) · 3 = 4단. */
type State = { st: Int8Array; used: Int32Array; sum: Float64Array };
const NONE = -1;
const LV4 = 3;

function freshState(ctx: Ctx): State {
  return { st: new Int8Array(ctx.cells.length).fill(NONE), used: new Int32Array(ctx.members.length), sum: new Float64Array(ctx.bosses.length * 3) };
}
function cloneState(S: State): State {
  return { st: S.st.slice(), used: S.used.slice(), sum: S.sum.slice() };
}
function take(ctx: Ctx, S: State, c: number, s: number) {
  const cell = ctx.cells[c];
  S.st[c] = s; S.used[cell.m]++;
  if (s < 3) S.sum[cell.b * 3 + s] += cell.d;
}
function drop(ctx: Ctx, S: State, c: number) {
  const cell = ctx.cells[c]; const s = S.st[c];
  if (s === NONE) return;
  if (s < 3) S.sum[cell.b * 3 + s] -= cell.d;
  S.st[c] = NONE; S.used[cell.m]--;
}
function hitsOf(ctx: Ctx, S: State, b: number, s: number): number[] {
  const out: number[] = [];
  for (const c of ctx.bosses[b].cells) if (S.st[c] === s) out.push(c);
  return out;
}
/** 덮을 (보스, 단계) — 목표 큰 순(같으면 보스 · 단계 순 · 결정적). */
function stageBossOrder(ctx: Ctx, k: number): [number, number][] {
  const out: [number, number][] = [];
  for (let s = 0; s < k; s++) for (let b = 0; b < ctx.bosses.length; b++) out.push([b, s]);
  return out.sort((x, y) => ctx.bosses[y[0]].tN[y[1]] - ctx.bosses[x[0]].tN[x[1]] || x[1] - y[1] || x[0] - y[0]);
}
function covered(ctx: Ctx, S: State, k: number): boolean {
  for (let s = 0; s < k; s++) for (let b = 0; b < ctx.bosses.length; b++) if (S.sum[b * 3 + s] < ctx.bosses[b].tN[s]) return false;
  return true;
}
/** 깬 단계의 누수 합(HP 기준) — 덮였다는 전제. */
function leakOf(ctx: Ctx, S: State, k: number): number {
  let L = 0;
  for (let s = 0; s < k; s++) for (let b = 0; b < ctx.bosses.length; b++) L += S.sum[b * 3 + s] - ctx.bosses[b].hpN[s];
  return L;
}
function lv4Value(ctx: Ctx, S: State): number {
  let v = 0;
  for (let c = 0; c < ctx.cells.length; c++) if (S.st[c] === LV4) v += ctx.cells[c].d;
  return v;
}
/** 2순위 값 — k = 3 이면 4단 딜 · k < 3 이면 막힌 단계 실효 딜(보스별 min(합, HP)). */
function secondOf(ctx: Ctx, S: State, k: number): number {
  if (k === 3) return lv4Value(ctx, S);
  let v = 0;
  for (let b = 0; b < ctx.bosses.length; b++) v += Math.min(S.sum[b * 3 + k], ctx.bosses[b].hpN[k]);
  return v;
}
/** 4단 채우기 — 안 쓴 4단 속성 칸을 큰 딜부터, 멤버에게 남은 공격이 있으면 넣는다(2순위를 «깎지» 않는 단조 단계). */
function fillLv4(ctx: Ctx, S: State) {
  if (ctx.lv4 < 0) return;
  const cand = ctx.bosses[ctx.lv4].cells.filter((c) => S.st[c] === NONE).sort((x, y) => ctx.cells[y].d - ctx.cells[x].d || x - y);
  for (const c of cand) if (S.used[ctx.cells[c].m] < ctx.A) take(ctx, S, c, LV4);
}

// ───────────────────────── 정확 부분합(MITM) ─────────────────────────

type Cover = { over: number; pick: number[] };

function popcount(x: number): number {
  let n = 0;
  while (x) { x &= x - 1; n++; }
  return n;
}

/** 반쪽의 모든 부분합 + «멤버 남은 공격»을 지키는 마스크 목록. */
function enumHalf(ctx: Ctx, h: number[], slotOf: (m: number) => number): { sums: Float64Array; masks: number[] } {
  const n = h.length; const N = 1 << n;
  const sums = new Float64Array(N);
  for (let mask = 1; mask < N; mask++) {
    const low = mask & -mask;
    sums[mask] = sums[mask ^ low] + ctx.cells[h[31 - Math.clz32(low)]].d;
  }
  const cnt = new Map<number, number>();
  for (const c of h) cnt.set(ctx.cells[c].m, (cnt.get(ctx.cells[c].m) ?? 0) + 1);
  const tight: { bits: number; cap: number }[] = [];
  for (const [m, k] of cnt) {
    const cap = slotOf(m);
    if (k > cap) { let bits = 0; h.forEach((c, j) => { if (ctx.cells[c].m === m) bits |= 1 << j; }); tight.push({ bits, cap }); }
  }
  const masks: number[] = [];
  for (let mask = 0; mask < N; mask++) {
    let ok = true;
    for (const t of tight) if (popcount(mask & t.bits) > t.cap) { ok = false; break; }
    if (ok) masks.push(mask);
  }
  return { sums, masks };
}

/** 목표 T 이상인 부분합 중 초과가 작은 것 최대 K개(A 마스크마다 하나 — 후보가 서로 다르다).
 *  🔑 같은 멤버 칸은 «한 반쪽»에 몰아 넣는다 — 반쪽 안에서 남은 공격을 지키면 합쳐도 넘지 않는다.
 *  🔑 결정적 — 동률은 (초과 → 칸 수 → 마스크)로 끊는다. 칸이 `MITM_MAX_ITEMS` 를 넘으면 큰 칸부터 남긴다(적은 공격으로 덮는 쪽). */
function bestCovers(ctx: Ctx, pool: number[], slotOf: (m: number) => number, T: number, K: number): Cover[] {
  // 🔄 LV1-FIX — 1단계 모드(atkW > 0)는 «초과 + N × 칸 수» 최소 하나(아래 `bestCoverW` · 부르는 자리는 늘 K = 1 — 묶음 재풀이(K > 1)는 1~3단 길에만 있다).
  //    1~3단 길(atkW = 0)은 이 줄을 지나 옛 코드 그대로다(⏹ 이 분기 아래를 고쳐 1~3단 답을 바꾸지 말 것).
  if (ctx.atkW > 0) return bestCoverW(ctx, pool, slotOf, T);
  let items = pool;
  if (items.length > MITM_MAX_ITEMS) items = [...items].sort((x, y) => ctx.cells[y].d - ctx.cells[x].d || x - y).slice(0, MITM_MAX_ITEMS);
  let total = 0;
  for (const c of items) total += ctx.cells[c].d;
  if (total < T) return [];
  const byMember = new Map<number, number[]>();
  for (const c of items) { const m = ctx.cells[c].m; const g = byMember.get(m); if (g) g.push(c); else byMember.set(m, [c]); }
  const groups = [...byMember.values()].sort((x, y) => y.length - x.length || x[0] - y[0]);
  const HA: number[] = []; const HB: number[] = [];
  for (const g of groups) (HA.length <= HB.length ? HA : HB).push(...g);
  // 한 멤버 칸이 몰려 반쪽이 너무 커지면 그 반쪽의 작은 칸부터 덜어 낸다(결정적).
  for (const h of [HA, HB]) while (h.length > MITM_MAX_HALF) {
    let k = 0;
    for (let j = 1; j < h.length; j++) if (ctx.cells[h[j]].d < ctx.cells[h[k]].d || (ctx.cells[h[j]].d === ctx.cells[h[k]].d && h[j] > h[k])) k = j;
    h.splice(k, 1);
  }
  const ea = enumHalf(ctx, HA, slotOf); const eb = enumHalf(ctx, HB, slotOf);
  const bm = eb.masks.slice().sort((x, y) => eb.sums[x] - eb.sums[y] || popcount(x) - popcount(y) || x - y);
  const bs = Float64Array.from(bm, (x) => eb.sums[x]);
  const out: { over: number; ma: number; mb: number; n: number }[] = [];
  for (const ma of ea.masks) {
    const need = T - ea.sums[ma];
    let lo = 0, hi = bs.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (bs[mid] >= need) hi = mid; else lo = mid + 1; }
    if (lo >= bs.length) continue;
    out.push({ over: ea.sums[ma] + bs[lo] - T, ma, mb: bm[lo], n: popcount(ma) + popcount(bm[lo]) });
  }
  out.sort((x, y) => x.over - y.over || x.n - y.n || x.ma - y.ma || x.mb - y.mb);
  return out.slice(0, K).map((o) => {
    const pick: number[] = [];
    HA.forEach((c, j) => { if (o.ma >> j & 1) pick.push(c); });
    HB.forEach((c, j) => { if (o.mb >> j & 1) pick.push(c); });
    return { over: o.over, pick: pick.sort((x, y) => x - y) };
  });
}

/** 1단계 모드 덮개(구성 · 국소 재풀이 · 맞바꿈이 부른다 — `bestCovers` 의 atkW > 0 갈래) — 비용 = 초과 + W × 칸 수(W = `ctx.atkW`)가 가장 작은 «하나».
 *  🔑 칸 고르기 · 반쪽 · 자르기 · 멤버 남은 공격은 `bestCovers` 와 같다(큰 칸 30 · 같은 멤버는 한 반쪽 · 반쪽 16).
 *     다른 건 «비용»이 합만으로 정렬되지 않는다는 것(칸 수가 따로 든다) ⇒ 반쪽을 «칸 수별 합 오름차순»으로 갈라(`sortedHalf` · `bucketHalf`)
 *     칸 수 합 c 를 하한(`minCountOf`)부터 키우며 (a 칸, c − a 칸) 짝마다 두 포인터로 최소 초과를 찾는다 · W × c 가 지금 최선 이상이면 멈춘다(초과 ≥ 0).
 *  🔑 결정적 — (비용 → 칸 수 → 먼저 찾은 것). 반환 `over` 는 «초과»(비용 아님 — 부르는 쪽이 + W × 칸 수). */
function bestCoverW(ctx: Ctx, pool: number[], slotOf: (m: number) => number, T: number): Cover[] {
  let items = pool;
  if (items.length > MITM_MAX_ITEMS) items = [...items].sort((x, y) => ctx.cells[y].d - ctx.cells[x].d || x - y).slice(0, MITM_MAX_ITEMS);
  let total = 0;
  for (const c of items) total += ctx.cells[c].d;
  if (total < T) return [];
  const byMember = new Map<number, number[]>();
  for (const c of items) { const m = ctx.cells[c].m; const g = byMember.get(m); if (g) g.push(c); else byMember.set(m, [c]); }
  const groups = [...byMember.values()].sort((x, y) => y.length - x.length || x[0] - y[0]);
  const HA: number[] = []; const HB: number[] = [];
  for (const g of groups) (HA.length <= HB.length ? HA : HB).push(...g);
  for (const h of [HA, HB]) while (h.length > MITM_MAX_HALF) {
    let k = 0;
    for (let j = 1; j < h.length; j++) if (ctx.cells[h[j]].d < ctx.cells[h[k]].d || (ctx.cells[h[j]].d === ctx.cells[h[k]].d && h[j] > h[k])) k = j;
    h.splice(k, 1);
  }
  const W = ctx.atkW;
  const cLo = minCountOf(ctx, [...HA, ...HB], T);
  if (cLo === Infinity) return [];
  const A = bucketHalf(ctx, sortedHalf(ctx, HA, slotOf), HA.length, 0);
  const B = bucketHalf(ctx, sortedHalf(ctx, HB, slotOf), HB.length, 1);
  let best = Infinity; let bestOver = 0; let bi = -1; let bq = -1;
  for (let c = cLo; c <= HA.length + HB.length && W * c < best; c++) {
    for (let a = Math.max(0, c - HB.length); a <= Math.min(c, HA.length); a++) {
      const r = minOverPair(A, a, B, c - a, T);
      if (r.i >= 0 && r.over + W * c < best) { best = r.over + W * c; bestOver = r.over; bi = r.i; bq = r.q; }
    }
  }
  if (bi < 0) return [];
  const pick: number[] = [];
  HA.forEach((c, bit) => { if ((A.m[bi] >>> bit) & 1) pick.push(c); });
  HB.forEach((c, bit) => { if ((B.m[bq] >>> bit) & 1) pick.push(c); });
  return [{ over: bestOver, pick: pick.sort((x, y) => x - y) }];
}

/** (보스, 단계)에 넣을 수 있는 칸 — 안 쓴 칸 · 멤버에게 공격이 남은 칸. */
function poolOf(ctx: Ctx, S: State, b: number): number[] {
  const out: number[] = [];
  for (const c of ctx.bosses[b].cells) if (S.st[c] === NONE && S.used[ctx.cells[c].m] < ctx.A) out.push(c);
  return out;
}
const slotsIn = (ctx: Ctx, S: State) => (m: number) => ctx.A - S.used[m];

/** 처음 덮개 — 목표 큰 (보스, 단계)부터 정확 부분합 하나씩. 못 덮으면 false(상태는 반쯤 찬 채 — 부르는 쪽이 버린다). */
function construct(ctx: Ctx, S: State, k: number): boolean {
  for (const [b, s] of stageBossOrder(ctx, k)) {
    if (S.sum[b * 3 + s] >= ctx.bosses[b].tN[s]) continue;
    for (const c of hitsOf(ctx, S, b, s)) drop(ctx, S, c);
    const r = bestCovers(ctx, poolOf(ctx, S, b), slotsIn(ctx, S), ctx.bosses[b].tN[s], 1);
    if (!r.length) return false;
    for (const c of r[0].pick) take(ctx, S, c, s);
  }
  return true;
}

/** 모자란 (보스, 단계)만 다시 덮는다(4단 예약 시도용). */
function repair(ctx: Ctx, S: State, k: number): boolean {
  return construct(ctx, S, k);
}

/** (비용, 칸 수) 사전식 «엄격히 작다» — 1단계 모드 환산 목표(A-31: 같으면 공격 수 적은 쪽). */
const lessCN = (c1: number, n1: number, c2: number, n2: number) => c1 < c2 || (c1 === c2 && n1 < n2);

/** 국소 재풀이 — ① 보스 하나씩 정확 부분합 ② 같은 속성 두 보스 묶음(앞 보스 후보 K개 × 뒤 보스 최선). 엄격히 줄 때만 받는다(순환 없음 · 결정적).
 *  🔄 LV1-FIX — 1단계 모드(atkW > 0)는 «비용 = 초과 + N × 칸 수 → 칸 수» 사전식으로 받는다 · 1~3단 길(atkW = 0)은 옛 식(초과) 그대로.
 *     «호출 전체» 마감을 패스 사이뿐 아니라 보스 하나마다 본다(옛 판은 패스 하나가 수 초 — 검증 2026-12-04 · 그 자리에선 상태가 늘 온전하다). */
function improve(ctx: Ctx, S: State, k: number, passes: number) {
  const order = stageBossOrder(ctx, k);
  const W = ctx.atkW;
  const overOf = (b: number, s: number) => S.sum[b * 3 + s] - ctx.bosses[b].tN[s];
  for (let p = 0; p < passes; p++) {
    if (pastDeadline(ctx)) break; // 1단계 모드 호출 전체 상한(1~3단 길은 deadline 없음 — 옛 동작) · 상태는 패스 사이라 늘 온전하다
    let changed = false;
    for (const [b, s] of order) {
      if (pastDeadline(ctx)) return; // 🔄 LV1-FIX ② — 보스 하나 단위(빼기 «전»이라 상태가 온전하다)
      const old = hitsOf(ctx, S, b, s); const o0 = overOf(b, s);
      for (const c of old) drop(ctx, S, c);
      const r = bestCovers(ctx, poolOf(ctx, S, b), slotsIn(ctx, S), ctx.bosses[b].tN[s], 1);
      const better = r.length > 0 && (W > 0
        ? lessCN(r[0].over + W * r[0].pick.length, r[0].pick.length, o0 + W * old.length, old.length)
        : r[0].over < o0);
      if (better) { for (const c of r[0].pick) take(ctx, S, c, s); changed = true; }
      else for (const c of old) take(ctx, S, c, s);
    }
    for (let b = 0; b < ctx.bosses.length; b++) {
      for (let s1 = 0; s1 < k; s1++) for (let s2 = 0; s2 < k; s2++) {
        if (s1 === s2) continue;
        const o0 = overOf(b, s1) + overOf(b, s2);
        if (o0 < PAIR_SKIP_OVER) continue;
        const old1 = hitsOf(ctx, S, b, s1); const old2 = hitsOf(ctx, S, b, s2);
        for (const c of old1) drop(ctx, S, c);
        for (const c of old2) drop(ctx, S, c);
        const c1 = bestCovers(ctx, poolOf(ctx, S, b), slotsIn(ctx, S), ctx.bosses[b].tN[s1], PAIR_CANDIDATES);
        let best: { tot: number; p1: number[]; p2: number[] } | null = null;
        for (const cand of c1) {
          if (best && cand.over >= best.tot) break;
          for (const c of cand.pick) take(ctx, S, c, s1);
          const c2 = bestCovers(ctx, poolOf(ctx, S, b), slotsIn(ctx, S), ctx.bosses[b].tN[s2], 1);
          if (c2.length && (!best || cand.over + c2[0].over < best.tot)) best = { tot: cand.over + c2[0].over, p1: cand.pick, p2: c2[0].pick };
          for (const c of cand.pick) drop(ctx, S, c);
        }
        if (best && best.tot < o0) {
          for (const c of best.p1) take(ctx, S, c, s1);
          for (const c of best.p2) take(ctx, S, c, s2);
          changed = true;
        } else {
          for (const c of old1) take(ctx, S, c, s1);
          for (const c of old2) take(ctx, S, c, s2);
        }
      }
    }
    if (crossMove(ctx, S, k, order)) changed = true;
    if (!changed) break;
  }
}

/** ③ 속성 사이 맞바꿈 — 누수 큰 (보스, 단계)에, 공격이 다 찬 멤버의 «안 쓴» 칸을 넣으려고 그 멤버의 다른 속성 타 하나를 뺀다
 *  (뺀 보스는 그 멤버 없이 다시 덮는다). 두 보스 초과 합이 엄격히 줄면 받는다 · 가장 많이 주는 수 하나만(결정적).
 *  📐 왜: 보스 하나 · 같은 속성 둘 재풀이는 «멤버 공격 3회» 결합을 못 넘는다 — 빠듯한 속성에 필요한 칸의 주인이 다른 속성에서 공격을 다 쓴 판.
 *  🔄 LV1-FIX — 1단계 모드(atkW > 0)는 «초과 + N × 타 수» 비용으로 재고, 문턱은 «비용 − N × 최소 공격 수 하한»(초과가 작아도 공격을 줄일 여지가 있으면 본다) ·
 *     1~3단 길(atkW = 0)은 옛 식 그대로 · «호출 전체» 마감을 후보 하나(복제 + 덮개 둘)마다 본다 — 📐 옛 판은 이 고리 하나가 80명 400칸 판에서 수 초였다(검증 2026-12-04 · 상한 0.3초에 9.2초). */
function crossMove(ctx: Ctx, S: State, k: number, order: [number, number][]): boolean {
  let changed = false;
  const W = ctx.atkW;
  const overOf = (X: State, b: number, s: number) => X.sum[b * 3 + s] - ctx.bosses[b].tN[s];
  /** 비용 — 1~3단 길(W = 0)은 초과 그대로(옛 식 · 타 수를 안 센다) · 1단계 모드는 + W × 그 (보스, 단계) 타 수. */
  const costOf = W > 0 ? (X: State, b: number, s: number) => overOf(X, b, s) + W * hitsOf(ctx, X, b, s).length : overOf;
  for (const [b, s] of order) {
    if (pastDeadline(ctx)) return changed;
    const o0 = costOf(S, b, s);
    if ((W > 0 ? o0 - W * ctx.bosses[b].cMin[s] : o0) < CROSS_MIN_OVER) continue;
    let best: { gain: number; T: State } | null = null;
    scan: for (const c of ctx.bosses[b].cells) {
      if (S.st[c] !== NONE) continue;
      const m = ctx.cells[c].m;
      if (S.used[m] < ctx.A) continue;
      for (const h of ctx.members[m].cells) {
        const sh = S.st[h];
        const bh = ctx.cells[h].b;
        if (sh === NONE || sh >= k || bh === b) continue;
        if (pastDeadline(ctx)) break scan; // 🔄 LV1-FIX ② — 후보 하나 단위 · 그때까지 찾은 최선은 아래에서 받는다(복제본이라 온전하다)
        const T = cloneState(S);
        const before = o0 + costOf(T, bh, sh);
        for (const x of hitsOf(ctx, T, bh, sh)) drop(ctx, T, x);
        const r1 = bestCovers(ctx, poolOf(ctx, T, bh).filter((x) => ctx.cells[x].m !== m), slotsIn(ctx, T), ctx.bosses[bh].tN[sh], 1);
        if (!r1.length) continue;
        for (const x of r1[0].pick) take(ctx, T, x, sh);
        for (const x of hitsOf(ctx, T, b, s)) drop(ctx, T, x);
        const r2 = bestCovers(ctx, poolOf(ctx, T, b), slotsIn(ctx, T), ctx.bosses[b].tN[s], 1);
        if (!r2.length) continue;
        for (const x of r2[0].pick) take(ctx, T, x, s);
        const gain = before - (costOf(T, bh, sh) + costOf(T, b, s));
        if (gain > 0 && (!best || gain > best.gain)) best = { gain, T };
      }
    }
    if (best) { S.st.set(best.T.st); S.used.set(best.T.used); S.sum.set(best.T.sum); changed = true; }
  }
  return changed;
}

/** 속성 한 덩어리 재풀이(HiGHS) — 한 속성의 1~k단 타를 다 풀고, 그 속성 칸만으로 «세 단계 동시» 최소 누수를 푼다(다른 속성 배치 · 멤버 남은 공격은 고정).
 *  📐 왜: 칸이 빠듯한 속성(예: 20칸 중 19칸을 써야 하는 큰 보스)에선 «어느 칸을 빼고 셋으로 어떻게 나누나»가 누수를 정하는데,
 *     보스 하나 · 둘 묶음 재풀이로는 세 단계 동시 분할에 못 닿는다(합성 실측: 144.5억 — 같은 판 HiGHS 전체 모형 60초 = 74.6억).
 *     한 속성 덩어리는 이진 변수 ~60개라 HiGHS 가 노드 상한 안에서 잘 푼다 — 정수계획이 «잘 하는 크기»로 잘라 맡긴다.
 *  🔑 결정적 — 노드 상한 · 현재 배치를 시작해로 준다 · 엄격히 줄 때만 받는다 · 받은 뒤 bigint 가 아닌 정수 합으로 다시 덮였는지 본다(허용 오차 방어).
 *  🔄 LV1-FIX — 1단계 모드(atkW > 0)는 목적 = Σ (딜 + N) · x(= 초과 + N × 칸 수 + 목표) · 받기 · 문턱 · 차례도 그 비용으로 · 1~3단 길(atkW = 0)은 옛 식 그대로. */
function improveBlocks(ctx: Ctx, H: Highs, S: State, k: number, flags: { timeLimited: boolean }) {
  const W = ctx.atkW;
  const overOfB = (b: number) => { let o = 0; for (let s = 0; s < k; s++) o += S.sum[b * 3 + s] - ctx.bosses[b].tN[s]; return o; };
  /** 비용 — 1~3단 길(W = 0)은 초과 그대로(옛 식) · 1단계 모드는 + W × 그 보스 타 수. */
  const costOfB = W > 0 ? (b: number) => { let n = 0; for (let s = 0; s < k; s++) n += hitsOf(ctx, S, b, s).length; return overOfB(b) + W * n; } : overOfB;
  /** 더 줄 여지 — 1~3단 길(W = 0)은 초과(옛 문턱) · 1단계 모드는 비용 − W × 최소 공격 수 하한. */
  const slackOfB = W > 0 ? (b: number) => { let lo = 0; for (let s = 0; s < k; s++) lo += ctx.bosses[b].cMin[s]; return costOfB(b) - W * lo; } : overOfB;
  for (let round = 0; round < BLOCK_ROUNDS; round++) {
    let changed = false;
    const order = ctx.bosses.map((_, b) => b).sort((x, y) => slackOfB(y) - slackOfB(x) || x - y);
    for (const b of order) {
      const o0 = costOfB(b);
      if (slackOfB(b) <= BLOCK_MIN_OVER) continue;
      if (pastDeadline(ctx)) { flags.timeLimited = true; return; } // 1단계 모드 호출 전체 상한(1~3단 길은 deadline 없음 — 옛 동작)
      const old: [number, number][] = [];
      for (let s = 0; s < k; s++) for (const c of hitsOf(ctx, S, b, s)) old.push([c, s]);
      for (const [c] of old) drop(ctx, S, c);
      const pool = poolOf(ctx, S, b);
      const rows: LpRow[] = []; const binaries: string[] = []; const obj: [number, string][] = [];
      for (const c of pool) {
        const vs: string[] = [];
        for (let s = 0; s < k; s++) { const v = xName(c, s); vs.push(v); binaries.push(v); obj.push([W > 0 ? (ctx.cells[c].d + W) / LP_UNIT : wOf(ctx, c), v]); }
        if (vs.length >= 2) rows.push({ name: `o${c}`, terms: vs.map((v) => [1, v] as [number, string]), op: "<=", rhs: 1 });
      }
      const byM = new Map<number, number[]>();
      for (const c of pool) { const m = ctx.cells[c].m; const g = byM.get(m); if (g) g.push(c); else byM.set(m, [c]); }
      for (const [m, cs] of byM) {
        const left = ctx.A - S.used[m];
        if (cs.length * k > left) rows.push({ name: `m${m}`, terms: cs.flatMap((c) => Array.from({ length: k }, (_, s) => [1, xName(c, s)] as [number, string])), op: "<=", rhs: left });
      }
      for (let s = 0; s < k; s++) rows.push({ name: `c${s}`, terms: pool.map((c) => [wOf(ctx, c), xName(c, s)] as [number, string]), op: ">=", rhs: ctx.bosses[b].tN[s] / LP_UNIT });
      const start = new Map<string, number>();
      for (const v of binaries) start.set(v, 0);
      for (const [c, s] of old) start.set(xName(c, s), 1);
      const r = runModel(ctx, H, { sense: "Minimize", obj, rows, binaries, bounded: [] }, binaries,
        { mip_rel_gap: 0, mip_abs_gap: BLOCK_ABS_GAP, mip_max_nodes: BLOCK_MAX_NODES }, start);
      flags.timeLimited ||= r.timeLimited;
      let applied = false;
      if (r.feasible) {
        const pick: [number, number][] = [];
        for (const c of pool) for (let s = 0; s < k; s++) if ((r.values.get(xName(c, s)) ?? 0) > 0.5) pick.push([c, s]);
        for (const [c, s] of pick) take(ctx, S, c, s);
        let ok = true;
        for (let s = 0; s < k; s++) if (S.sum[b * 3 + s] < ctx.bosses[b].tN[s]) ok = false;
        if (ok && costOfB(b) < o0) { applied = true; changed = true; }
        else for (const [c] of pick) drop(ctx, S, c);
      }
      if (!applied) for (const [c, s] of old) take(ctx, S, c, s);
    }
    if (!changed) break;
    improve(ctx, S, k, LNS_MAX_PASSES);
  }
}

/** 최소 덮개로 다듬기 — 빼도 목표가 남는 타를 «가장 큰 것부터» 뺀다(누수만 준다 · 공격이 풀린다). 막힌 단계는 HP 기준. */
function prune(ctx: Ctx, S: State, k: number) {
  const stages = k < ctx.K ? k + 1 : ctx.K;
  for (let s = 0; s < stages; s++) for (let b = 0; b < ctx.bosses.length; b++) {
    const need = s < k ? ctx.bosses[b].tN[s] : ctx.bosses[b].hpN[s];
    if (S.sum[b * 3 + s] < need) continue;
    for (;;) {
      const hits = hitsOf(ctx, S, b, s).sort((x, y) => ctx.cells[y].d - ctx.cells[x].d || x - y);
      const rm = hits.find((c) => S.sum[b * 3 + s] - ctx.cells[c].d >= need);
      if (rm === undefined) break;
      drop(ctx, S, rm);
    }
  }
}

// ───────────────────────── HiGHS 모형 ─────────────────────────

const fmt = (v: number) => {
  const t = v.toFixed(8);
  return t.indexOf(".") >= 0 ? t.replace(/0+$/, "").replace(/\.$/, "") : t;
};
const wOf = (ctx: Ctx, c: number) => ctx.cells[c].d / LP_UNIT;

type LpRow = { name: string; terms: [number, string][]; op: "<=" | ">=" | "="; rhs: number };
type LpSpec = { sense: "Minimize" | "Maximize"; obj: [number, string][]; rows: LpRow[]; binaries: string[]; bounded: [string, number, number][] };

function lpText(spec: LpSpec): string {
  const expr = (terms: [number, string][]) => terms
    .filter(([a]) => a !== 0)
    .map(([a, v], j) => (a < 0 ? `- ${fmt(-a)} ${v}` : `${j === 0 ? "" : "+ "}${fmt(a)} ${v}`))
    .join(" ");
  const L: string[] = [spec.sense, ` obj: ${expr(spec.obj)}`, "Subject To"];
  for (const r of spec.rows) L.push(` ${r.name}: ${expr(r.terms)} ${r.op} ${fmt(r.rhs)}`);
  if (spec.bounded.length) { L.push("Bounds"); for (const [v, lo, hi] of spec.bounded) L.push(` ${fmt(lo)} <= ${v} <= ${fmt(hi)}`); }
  if (spec.binaries.length) { L.push("Binary"); L.push(" " + spec.binaries.join(" ")); }
  L.push("End");
  return L.join("\n");
}

const xName = (c: number, s: number) => `x${c}_${s}`;
const yName = (c: number) => `y${c}`;
const zName = (c: number) => `z${c}`;
const eName = (b: number) => `e${b}`;
const uName = (c: number) => `u${c}`;

type ModelKind = { kind: "p1" | "relax" } | { kind: "p2"; cap: number | null } | { kind: "p3"; cap: number; secondMin: number };

/** 항목 ③ 모형 — `p1`(누수 최소) · `relax`(같은 덮개의 LP 완화 — 「못 깬다」 증명용) · `p2`(누수 상한 아래 2순위 최대) ·
 *  `p3`(2순위를 최댓값에 묶고 누수 다시 최소 — 「같은 누수」 폭 안에서 2순위가 같은 계획이 여럿이면 누수가 작은 쪽).
 *  🔑 k = 깨려는 단계 수. k < 3 이면 2순위 = 막힌 단계(k+1) «실효 딜»(보스별 min(합, HP)) · k = 3 이면 4단 딜.
 *  ⚠️ 칸이 하나도 없는 보스가 덮개 줄에 있으면 LP 글이 깨진다 — 부르기 전에 `emptyCoverBoss` 로 거른다. */
function buildModel(ctx: Ctx, k: number, mk: ModelKind): { spec: LpSpec; names: string[] } {
  const usable = ctx.cells.map((_, c) => c).filter((c) => ctx.cells[c].b >= 0);
  const varsOf = new Map<number, string[]>();
  const binaries: string[] = [];
  const bounded: [string, number, number][] = [];
  const add = (c: number, v: string) => { const l = varsOf.get(c); if (l) l.push(v); else varsOf.set(c, [v]); };
  const objX: [number, string][] = [];
  for (const c of usable) for (let s = 0; s < k; s++) {
    const v = xName(c, s); add(c, v); objX.push([wOf(ctx, c), v]);
    if (mk.kind === "relax") bounded.push([v, 0, 1]); else binaries.push(v);
  }
  const rows: LpRow[] = [];
  let obj: [number, string][] = objX;
  let sense: LpSpec["sense"] = "Minimize";
  if (mk.kind === "p2" || mk.kind === "p3") {
    const second: [number, string][] = [];
    if (k === 3) {
      if (ctx.lv4 >= 0) for (const c of ctx.bosses[ctx.lv4].cells) { const v = yName(c); add(c, v); binaries.push(v); second.push([wOf(ctx, c), v]); }
    } else {
      for (let b = 0; b < ctx.bosses.length; b++) {
        const cs = ctx.bosses[b].cells;
        if (!cs.length) continue;
        const terms: [number, string][] = [[1, eName(b)]];
        for (const c of cs) { const v = zName(c); add(c, v); binaries.push(v); terms.push([-wOf(ctx, c), v]); }
        bounded.push([eName(b), 0, ctx.bosses[b].hpN[k] / LP_UNIT]);
        second.push([1, eName(b)]);
        rows.push({ name: `p${b}`, terms, op: "<=", rhs: 0 });
      }
    }
    if (mk.cap !== null && objX.length) rows.push({ name: "leak", terms: objX, op: "<=", rhs: mk.cap });
    if (mk.kind === "p2") { sense = "Maximize"; obj = second; }
    else if (second.length) rows.push({ name: "sec", terms: second, op: ">=", rhs: mk.secondMin });
  }
  for (const c of usable) {
    const vs = varsOf.get(c) ?? [];
    if (vs.length >= 2) rows.push({ name: `o${c}`, terms: vs.map((v) => [1, v] as [number, string]), op: "<=", rhs: 1 });
  }
  ctx.members.forEach((M, m) => {
    const vs: string[] = [];
    for (const c of M.cells) for (const v of varsOf.get(c) ?? []) vs.push(v);
    if (vs.length > ctx.A) rows.push({ name: `m${m}`, terms: vs.map((v) => [1, v] as [number, string]), op: "<=", rhs: ctx.A });
  });
  for (let s = 0; s < k; s++) for (let b = 0; b < ctx.bosses.length; b++) {
    rows.push({ name: `c${b}_${s}`, terms: ctx.bosses[b].cells.map((c) => [wOf(ctx, c), xName(c, s)] as [number, string]), op: ">=", rhs: ctx.bosses[b].tN[s] / LP_UNIT });
  }
  const names = [...binaries, ...bounded.map(([v]) => v)];
  if (!obj.length && names.length) obj = [[0, names[0]]];
  return { spec: { sense, obj, rows, binaries, bounded }, names };
}
function emptyCoverBoss(ctx: Ctx, k: number): boolean {
  return k > 0 && ctx.bosses.some((B) => B.cells.length === 0);
}

type Run = { status: number; feasible: boolean; values: Map<string, number>; dualBound: number | null; timeLimited: boolean };

/** 🔑 시간 상한 — `ctx.deadline` 이 없으면(1~3단 길) 호출마다 `SAFETY_TIME_SEC`(옛 동작 그대로) · 있으면(1단계 모드) «남은 시간»만 준다(호출 전체 상한). */
function runModel(ctx: Ctx, H: Highs, spec: LpSpec, names: string[], options: Record<string, number | boolean | string>, start?: Map<string, number>): Run {
  const limit = ctx.deadline === null ? SAFETY_TIME_SEC : Math.max(0.01, Math.min(SAFETY_TIME_SEC, (ctx.deadline - Date.now()) / 1000));
  return H.withModel({ format: "lp", data: lpText(spec) }, (model) => {
    model.options.set({ output_flag: false, time_limit: limit, ...options });
    if (start && start.size) {
      const idx: number[] = []; const val: number[] = [];
      for (const [n, v] of start) { idx.push(model.getColByName(n)); val.push(v); }
      model.setSolution({ indices: idx, values: val });
    }
    model.run();
    const status = model.getModelStatus();
    let feasible = false;
    try { feasible = Number(model.info.get("primal_solution_status")) === 2; } catch { feasible = false; }
    const values = new Map<string, number>();
    if (feasible) {
      const col = model.getSolution().colValue;
      for (const n of names) values.set(n, col[model.getColByName(n)]);
    }
    let dualBound: number | null = null;
    try { const d = Number(model.info.get("mip_dual_bound")); dualBound = Number.isFinite(d) ? d : null; } catch { dualBound = null; }
    return { status, feasible, values, dualBound, timeLimited: status === H.constants.modelStatus.timeLimit };
  });
}

/** HiGHS 해 → 상태(값 0.5 초과 = 씀). */
function stateFromRun(ctx: Ctx, r: Run, k: number): State {
  const S = freshState(ctx);
  for (let c = 0; c < ctx.cells.length; c++) {
    if (ctx.cells[c].b < 0) continue;
    for (let s = 0; s < k; s++) if ((r.values.get(xName(c, s)) ?? 0) > 0.5) take(ctx, S, c, s);
    if ((r.values.get(yName(c)) ?? 0) > 0.5) take(ctx, S, c, LV4);
    if ((r.values.get(zName(c)) ?? 0) > 0.5) take(ctx, S, c, k);
  }
  return S;
}
function startFrom(ctx: Ctx, S: State, k: number, names: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const n of names) m.set(n, 0);
  for (let c = 0; c < ctx.cells.length; c++) {
    const s = S.st[c];
    if (s >= 0 && s < k) m.set(xName(c, s), 1);
  }
  return m;
}

// ───────────────────────── 길 ① exact ─────────────────────────

type Outcome = {
  S: State; k: number; path: "exact" | "search";
  /** 1순위 하한 — 1~3단 길: 누수(딜 단위 · 옛 `leakLB`) · 1단계 모드: 보스별 «초과 + N × 칸 수» 합의 하한(여유율 몫 «빼고» · 정확한 정수 — `buildResult` 가 bigint 여유율 몫을 더한다) · `null` = 못 구함(0 으로 낸다). */
  lb: number | null;
  /** 1순위 증명 — 1~3단 길: 옛 `leakProven`(`buildResult` 가 동률 폭을 더 본다) · 1단계 모드: (V → 공격 수) 사전식 최적이 증명됐다(그대로 낸다). */
  proven: boolean; secondProven: boolean; secondUB: number | null;
  clearProof: HardClearProof; timeLimited: boolean; notes: string[];
};

function modelVarCount(ctx: Ctx): number {
  let n = 0;
  for (const B of ctx.bosses) n += B.cells.length * 3;
  if (ctx.lv4 >= 0) n += ctx.bosses[ctx.lv4].cells.length;
  return n;
}

/** 항목 ③ 모형을 사전식으로 두 번 — 둘 다 «최적 증명»이면 결과 · 아니면 `null`(부르는 쪽이 `search` 로). */
function solveExact(ctx: Ctx, H: Highs): Outcome | null {
  const notes: string[] = [];
  let timeLimited = false;
  const opts = { mip_rel_gap: 0, mip_abs_gap: 1e-6, mip_max_nodes: EXACT_MAX_NODES };
  const OPT = H.constants.modelStatus.optimal;
  let k = 3; let S1: State | null = null;
  for (; k >= 1; k--) {
    if (emptyCoverBoss(ctx, k)) continue;
    const { spec, names } = buildModel(ctx, k, { kind: "p1" });
    const r = runModel(ctx, H, spec, names, opts);
    timeLimited ||= r.timeLimited;
    if (r.status === OPT && r.feasible) { S1 = stateFromRun(ctx, r, k); break; }
    if (isInfeasible(H, r.status)) continue;
    notes.push(`exact-p1-k${k}-status${r.status}`);
    return null;
  }
  if (!S1) S1 = freshState(ctx);
  if (k > 0 && !covered(ctx, S1, k)) { notes.push("exact-p1-tolerance"); return null; }
  const L1 = leakOf(ctx, S1, k);
  let S = S1;
  let secondProven = true;
  const needSecond = k < 3 || ctx.lv4 >= 0;
  if (needSecond) {
    const hpSum = (() => { let t = 0; for (let s = 0; s < k; s++) for (const B of ctx.bosses) t += B.hpN[s]; return t; })();
    const cap = k > 0 ? (hpSum + L1 + ctx.tieN) / LP_UNIT : null;
    const { spec, names } = buildModel(ctx, k, { kind: "p2", cap });
    if (names.length) {
      const r = runModel(ctx, H, spec, names, opts, startFrom(ctx, S1, k, names));
      timeLimited ||= r.timeLimited;
      if (r.status !== OPT || !r.feasible) { notes.push(`exact-p2-status${r.status}`); return null; }
      const S2 = stateFromRun(ctx, r, k);
      if (k > 0 && (!covered(ctx, S2, k) || leakOf(ctx, S2, k) > L1 + ctx.tieN)) { notes.push("exact-p2-tolerance"); return null; }
      S = S2;
      // p3 — 2순위를 최댓값(− 100딜)에 묶고 누수를 다시 최소로. 실패해도 p2 해는 증명된 채 남는다(메모만).
      if (k > 0 && cap !== null) {
        const best2 = secondOf(ctx, S2, k);
        const m3 = buildModel(ctx, k, { kind: "p3", cap, secondMin: (best2 - SECOND_EPS) / LP_UNIT });
        const r3 = runModel(ctx, H, m3.spec, m3.names, opts, r.values);
        timeLimited ||= r3.timeLimited;
        if (r3.status === OPT && r3.feasible) {
          const S3 = stateFromRun(ctx, r3, k);
          if (covered(ctx, S3, k) && leakOf(ctx, S3, k) <= leakOf(ctx, S2, k) && secondOf(ctx, S3, k) >= best2 - SECOND_EPS) S = S3;
          else notes.push("exact-p3-tolerance");
        } else notes.push(`exact-p3-status${r3.status}`);
      }
    }
  }
  return {
    S, k, path: "exact", lb: L1, proven: true, secondProven,
    secondUB: null, clearProof: "exact", timeLimited, notes,
  };
}

// ───────────────────────── 길 ② search ─────────────────────────

/** HiGHS 가 «불가»를 말했나 — 이진 변수뿐이라 «무한»은 없다 ⇒ `unboundedOrInfeasible` 도 불가다. */
const isInfeasible = (H: Highs, status: number) =>
  status === H.constants.modelStatus.infeasible || status === H.constants.modelStatus.unboundedOrInfeasible;

/** 「k 단계까지 깰 수 있나」 — ① LP 완화가 불가면 «못 깬다» 증명 ② 정확 부분합 구성 ③ HiGHS 실현 가능해(첫 해에서 멈춤).
 *  🔑 `proof` 의 뜻 — k = 목표 단계 수(`ctx.K` — 1~3단 길 3 · 1단계 모드 1)면 «어떻게 찾았나»(`constructed` · `mip`) · 그보다 작으면 «k+1 단계를 왜 못 깨나»(`relaxation` · `mip`).
 *  🔴 ③ 이 상한에 걸려 해도 증명도 없으면 «모른다» — 한 단계 낮춰 계속하되 `unknown` 을 남긴다(⏹ 조용히 «못 깬다»로 쓰지 말 것). */
function findClearable(ctx: Ctx, H: Highs, notes: string[]): { S: State; k: number; proof: HardClearProof; timeLimited: boolean } {
  let unknownSeen = false; let timeLimited = false; let reason: HardClearProof = "none";
  const OPT = H.constants.modelStatus.optimal;
  const why = () => (unknownSeen ? "unknown" : reason);
  for (let k = ctx.K; k >= 1; k--) {
    if (emptyCoverBoss(ctx, k)) { reason = "relaxation"; continue; }
    const rel = buildModel(ctx, k, { kind: "relax" });
    const rr = runModel(ctx, H, rel.spec, [], {});
    timeLimited ||= rr.timeLimited;
    if (isInfeasible(H, rr.status)) { reason = "relaxation"; continue; }
    const S = freshState(ctx);
    if (construct(ctx, S, k)) return { S, k, proof: k === ctx.K ? "constructed" : why(), timeLimited };
    const fm = buildModel(ctx, k, { kind: "p1" });
    const r = runModel(ctx, H, fm.spec, fm.names, { mip_max_nodes: FEAS_MAX_NODES, mip_max_improving_sols: 1 });
    timeLimited ||= r.timeLimited;
    if (r.feasible) {
      const S2 = stateFromRun(ctx, r, k);
      if (covered(ctx, S2, k)) return { S: S2, k, proof: k === ctx.K ? "mip" : why(), timeLimited };
    }
    if (isInfeasible(H, r.status)) { reason = "mip"; continue; }
    if (rr.status !== OPT) notes.push(`relax-k${k}-status${rr.status}`);
    notes.push(`clear-k${k}-unknown`);
    unknownSeen = true;
  }
  return { S: freshState(ctx), k: 0, proof: why(), timeLimited };
}

/** 4단 예약 한 칸 시도 — 그 칸을 1~3단에서 빼 4단에 고정하고(멤버 공격이 넘치면 그 멤버의 다른 타 하나를 뺀다 · 셋 다 재봐 누수가 적은 쪽),
 *  모자란 보스를 다시 덮고 국소 재풀이. 못 덮으면 `null`.
 *  ⚠️ 1~3단 길 전용(1단계 모드는 안 탄다) · 그물 구멍 ㉯: 이 함수를 꺼도(늘 `null`) 그물이 초록이다
 *     (검증 에이전트 2026-12-04 · `union-member.md` 「알려진 구멍」 — 그 길을 되살릴 때 먼저 메운다). */
function tryReserve(ctx: Ctx, base: State, c: number): State | null {
  const S = cloneState(base);
  const m = ctx.cells[c].m;
  if (S.st[c] !== NONE) drop(ctx, S, c);
  take(ctx, S, c, LV4);
  let best: State | null = null;
  if (S.used[m] <= ctx.A) {
    if (repair(ctx, S, 3)) best = S;
  } else {
    let bestLeak = Infinity;
    for (const h of ctx.members[m].cells) {
      if (h === c || S.st[h] === NONE || S.st[h] === LV4) continue;
      const T = cloneState(S);
      drop(ctx, T, h);
      if (!repair(ctx, T, 3)) continue;
      const lk = leakOf(ctx, T, 3);
      if (lk < bestLeak) { bestLeak = lk; best = T; }
    }
  }
  if (!best) return null;
  improve(ctx, best, 3, LNS_MAX_PASSES);
  return covered(ctx, best, 3) ? best : null;
}

function solveSearch(ctx: Ctx, H: Highs): Outcome {
  const notes: string[] = [];
  const OPT = H.constants.modelStatus.optimal;
  const found = findClearable(ctx, H, notes);
  let { S, k } = found;
  const flags = { timeLimited: found.timeLimited };
  if (k > 0) { improve(ctx, S, k, LNS_MAX_PASSES); improveBlocks(ctx, H, S, k, flags); }
  let secondProven = false;
  let secondUB: number | null = null;
  if (k === ctx.K && ctx.lv4 >= 0) {
    // 2순위 — 4단 예약을 큰 칸부터 하나씩 시도(누수 ≤ 최소 누수 + 동률 폭일 때만 받는다 · 결정적).
    const evaluated: { S: State; leak: number; val: number }[] = [];
    const valueOf = (X: State) => { const F = cloneState(X); fillLv4(ctx, F); return lv4Value(ctx, F); };
    let L1 = leakOf(ctx, S, 3);
    let best = S; let bestVal = valueOf(S);
    evaluated.push({ S, leak: L1, val: bestVal });
    const cand = [...ctx.bosses[ctx.lv4].cells].sort((x, y) => ctx.cells[y].d - ctx.cells[x].d || x - y);
    for (const c of cand) {
      const F = cloneState(best); fillLv4(ctx, F);
      if (F.st[c] === LV4 || best.st[c] === LV4) continue;
      const T = tryReserve(ctx, best, c);
      if (!T) continue;
      const lk = leakOf(ctx, T, 3); const v = valueOf(T);
      evaluated.push({ S: T, leak: lk, val: v });
      if (lk < L1) L1 = lk;
      if (lk <= L1 + ctx.tieN && v > bestVal) { best = T; bestVal = v; }
    }
    // 최소 누수가 나중에 줄었을 수 있다 — 마지막 L1 로 다시 고른다(값 큰 순 → 누수 작은 순 → 먼저 본 순).
    let pick = evaluated[0];
    for (const e of evaluated) {
      if (e.leak > L1 + ctx.tieN) continue;
      if (pick.leak > L1 + ctx.tieN || e.val > pick.val || (e.val === pick.val && e.leak < pick.leak)) pick = e;
    }
    S = pick.S;
    // 상한 — 속성 합 완화(누수 무관). 어떤 계획의 4단 딜도 이 값을 못 넘는다.
    const ub = buildMacro(ctx);
    const r = runModel(ctx, H, ub.spec, ub.names, { mip_rel_gap: 1e-4, mip_max_nodes: AUX_MAX_NODES });
    flags.timeLimited ||= r.timeLimited;
    if (r.dualBound !== null) secondUB = Math.ceil(r.dualBound * LP_UNIT - 1e-6);
    else notes.push(`ub-status${r.status}`);
  } else if (k < ctx.K) {
    // 막힌 단계 — 깬 단계 «남는 칸»을 그 단계 보스에 넣어 실효 딜 최대(항목 ④ 원문 그대로 · HiGHS).
    // 🔑 «남는 칸» 문제 안에서의 최적이다(깬 단계 배치와 «함께» 푼 최적은 아니다 — 그건 `exact` 길).
    for (;;) {
      const pm = buildPartial(ctx, S, k);
      secondProven = true;
      if (pm) {
        const r = runModel(ctx, H, pm.spec, pm.names, { mip_rel_gap: 0, mip_abs_gap: 1e-6, mip_max_nodes: AUX_MAX_NODES });
        flags.timeLimited ||= r.timeLimited;
        if (r.feasible) {
          for (const c of pm.cells) if ((r.values.get(zName(c)) ?? 0) > 0.5) take(ctx, S, c, k);
          secondProven = r.status === OPT;
        } else { secondProven = false; notes.push(`partial-status${r.status}`); }
      }
      // 막힌 단계가 «남는 칸»만으로 다 덮였다면(= 「깰 수 있나」가 `unknown` 인 판에서만 가능) 한 단계 올려 다시 다듬고 다음 단계로.
      if (k < ctx.K && covered(ctx, S, k + 1)) {
        notes.push(`partial-cleared-k${k + 1}`);
        k += 1;
        improve(ctx, S, k, LNS_MAX_PASSES);
        improveBlocks(ctx, H, S, k, flags);
        if (k < ctx.K) continue;
      }
      break;
    }
  } else {
    secondProven = true; // 4단 없음 — 2순위가 비었다
  }
  return {
    S, k, path: "search", lb: 0, proven: false, secondProven, secondUB,
    clearProof: found.proof, timeLimited: flags.timeLimited, notes,
  };
}

/** 4단 상한 모형 — u[칸](1~3단에 씀) · y[4단 칸] · 속성마다 Σ딜·u ≥ 그 속성 세 단계 목표 합 · 멤버 공격 · 한 칸 한 번 · 최대 Σ딜·y. */
function buildMacro(ctx: Ctx): { spec: LpSpec; names: string[] } {
  const rows: LpRow[] = []; const binaries: string[] = []; const obj: [number, string][] = [];
  const usable = ctx.cells.map((_, c) => c).filter((c) => ctx.cells[c].b >= 0);
  for (const c of usable) binaries.push(uName(c));
  for (const c of ctx.bosses[ctx.lv4].cells) { binaries.push(yName(c)); obj.push([wOf(ctx, c), yName(c)]); rows.push({ name: `o${c}`, terms: [[1, uName(c)], [1, yName(c)]], op: "<=", rhs: 1 }); }
  ctx.members.forEach((M, m) => {
    const t: [number, string][] = [];
    for (const c of M.cells) { if (ctx.cells[c].b < 0) continue; t.push([1, uName(c)]); if (ctx.cells[c].b === ctx.lv4) t.push([1, yName(c)]); }
    if (t.length > ctx.A) rows.push({ name: `m${m}`, terms: t, op: "<=", rhs: ctx.A });
  });
  ctx.bosses.forEach((B, b) => {
    rows.push({ name: `e${b}`, terms: B.cells.map((c) => [wOf(ctx, c), uName(c)] as [number, string]), op: ">=", rhs: (B.tN[0] + B.tN[1] + B.tN[2]) / LP_UNIT });
  });
  return { spec: { sense: "Maximize", obj: obj.length ? obj : [[0, binaries[0]]], rows, binaries, bounded: [] }, names: binaries };
}

/** 막힌 단계 모형 — 남은 칸 z · 보스별 실효 딜 e ≤ min(Σ딜·z, HP) · 멤버 남은 공격. 넣을 칸이 없으면 `null`. */
function buildPartial(ctx: Ctx, S: State, k: number): { spec: LpSpec; names: string[]; cells: number[] } | null {
  const rows: LpRow[] = []; const binaries: string[] = []; const bounded: [string, number, number][] = []; const obj: [number, string][] = [];
  const cells: number[] = [];
  ctx.bosses.forEach((B, b) => {
    const cs = B.cells.filter((c) => S.st[c] === NONE && S.used[ctx.cells[c].m] < ctx.A);
    if (!cs.length) return;
    const t: [number, string][] = [[1, eName(b)]];
    for (const c of cs) { binaries.push(zName(c)); t.push([-wOf(ctx, c), zName(c)]); cells.push(c); }
    rows.push({ name: `p${b}`, terms: t, op: "<=", rhs: 0 });
    bounded.push([eName(b), 0, B.hpN[k] / LP_UNIT]);
    obj.push([1, eName(b)]);
  });
  if (!cells.length) return null;
  ctx.members.forEach((M, m) => {
    const t = M.cells.filter((c) => cells.includes(c)).map((c) => [1, zName(c)] as [number, string]);
    const left = ctx.A - S.used[m];
    if (t.length > left) rows.push({ name: `m${m}`, terms: t, op: "<=", rhs: left });
  });
  return { spec: { sense: "Maximize", obj, rows, binaries, bounded }, names: binaries, cells };
}

// ───────────────────────── 1단계 모드(기본 길 · UNION-HARD-PLAN-LV1 → LV1-FIX) ─────────────────────────
/* 🔑 왜 이 모양인가 — 1단만 풀면 보스마다 «자기 속성 칸»만 쓰니 보스끼리 칸을 다투지 않고, 보스 사이를 묶는 건 «멤버 공격 상한» 하나뿐이다.
 *    🔄 LV1-FIX(A-31) — 목표 V = 누수 + N × 공격 수 = Σ 보스(초과 + N × 칸 수) + 여유율 몫(상수) ⇒ 보스마다 «비용 = 초과(목표 기준) + N × 칸 수»가 따로 더해진다.
 *       동률 = 공격 수 적은 쪽 ⇒ 순서는 (비용 합, 칸 수 합) 사전식이다(누수는 그 둘이 같으면 같다 — «→ 누수 적은 쪽»은 저절로 지켜진다).
 *    ① 보스마다 «정확 최소 비용»과 그 최소를 내는 가장 적은 칸 수(반으로 나눠 맞추기 · 칸을 버리지 않는다) — 멤버 상한을 푼 완화라 그 합 (LB, LBn) 이 «증명된 사전식 하한»이다.
 *    ② 보스마다 «최소 + 창» 안의 덮개를 «전부» 모으고(너무 많으면 창을 줄여 «완전한 범위»를 적는다) 조합 탐색(분기한정 · 멤버 상한 · 사전식)으로 맞춘다.
 *    🔑 증명 — 찾은 조합이 (LB, LBn) 이거나, 탐색이 끝까지 돌았고 (비용 합 − LB) ≤ 모든 창의 완전한 범위면 최적이다
 *       (그만큼 좋은 계획은 보스마다 비용이 «자기 최소 + (합 − LB)» 를 못 넘으니 전부 창 안에 있고, 탐색이 그걸 사전식으로 다 봤다).
 *    ③ 첫 창(`LV1_WINDOW`)에서 증명이 안 되면 탐색 길(`solveSearch` 를 1단으로 좁힌 것 · 같은 비용) 해를 상한으로 받아 창을 그 상한까지 한 번 넓힌다.
 *    🔑 비용은 합만으로 정렬되지 않는다(칸 수가 따로 든다) ⇒ 반쪽을 «칸 수별 합 오름차순»으로 갈라(`bucketHalf`) 칸 수 짝 (a, c − a)마다 두 포인터 —
 *       칸 수 합 c 는 하한(`cMin`)부터 «N × c < 지금 최선»인 동안만 본다(초과 ≥ 0) · 실규모(보스당 3~5타)에선 작은 칸 수 묶음만 훑는다.
 *    📐 HiGHS 혼자 같은 1단 모형을 풀면(실측 40명 × 5속성 꽉 · 누수 목표 때) 노드 10만 · 20~33초에 하한이 0 에서 안 움직인다 — 분수 칸이 목표를 정확히 덮어서다(1~3단 길 머리 주석과 같은 뿌리).
 *    ⏹ 이 길의 «증명»을 동률 폭으로 느슨하게 하지 말 것 — 1단계 모드는 동률 폭이 없다(`proven` 은 정확히). */

/** 덮개 하나 — `cost` = 초과(목표 기준) + N × 칸 수 · `n` = 칸 수. */
type L1Cover = { cost: number; n: number; cells: number[] };
/** 보스 하나 — `best` = 정확 최소 비용(Infinity = 혼자서도 못 덮는다) · `bestN` = 그 최소를 내는 가장 적은 칸 수 · `list` = (비용 → 칸 수) 오름차순 덮개 ·
 *  `complete` = 이 목록이 «비용 ≤ best + complete» 덮개를 «전부» 담는다(−1 = 최소 동률조차 다 못 담았다). */
type L1Boss = { best: number; bestN: number; list: L1Cover[]; complete: number };
/** 보스 전부 — (`LB`, `LBn`) = 보스별 (최소 비용, 그 칸 수)의 합 = 사전식 하한 · `bests` · `bestNs` = 보스별 값(조합 탐색의 «남은 보스» 하한) ·
 *  `C` = 완전한 범위의 최소 · `uncoverable` = 혼자서도 못 덮는 보스 번호(−1 = 없음). */
type L1Exact = { LB: number; LBn: number; bests: number[]; bestNs: number[]; lists: L1Cover[][]; C: number; uncoverable: number };
/** (비용 합, 칸 수 합) — 1단계 모드 사전식 값. */
type Val = { cost: number; n: number };

/** 덮개 순서(결정적) — 비용 → 칸 수 → 칸 번호 사전순. */
const cmpCover = (x: L1Cover, y: L1Cover) => {
  if (x.cost !== y.cost) return x.cost - y.cost;
  if (x.cells.length !== y.cells.length) return x.cells.length - y.cells.length;
  for (let i = 0; i < x.cells.length; i++) if (x.cells[i] !== y.cells[i]) return x.cells[i] - y.cells[i];
  return 0;
};

/** 반쪽 — 부분합 오름차순 · 마스크 · 칸 수(마스크의 1 개수). */
type Half = { v: Float64Array; m: Uint32Array; p: Uint8Array };
/** 반쪽 버퍼 — 한 호출(`solveHardPlan`) 안에서 다시 쓴다(`ctx.pool` · 호출이 끝나면 함께 버려진다).
 *  📐 왜: 반쪽 2^20(보스당 40칸)이나 맞바꿈 후보 하나마다 2^16 짜리 배열을 새로 만들면, 큰 판에서 GC 가 CPU 시간을 벽시계의 두 배까지 먹었다(2026-12-04 실측 · 약한 멤버 판).
 *  🔴 `sortedHalf` 결과는 «합치기 버퍼»를 가리킨다 — 다음 `sortedHalf` 전에 `bucketHalf` 로 옮길 것(그 순서를 지키는 두 자리 = `lv1Boss` · `bestCoverW`) ·
 *     `bucketHalf` 결과는 자리(0 = A 반쪽 · 1 = B 반쪽)마다 한 벌이라 그 덮개 계산 안에서만 쓴다(⏹ 결과를 붙잡아 두지 말 것 — 다음 계산이 덮어쓴다). */
type Pool = { n: number; cv: Float64Array; tv: Float64Array; cm: Uint32Array; tm: Uint32Array; cp: Uint8Array; tp: Uint8Array; bv: Float64Array[]; bm: Uint32Array[] };
function poolFor(ctx: Ctx, N: number): Pool {
  if (!ctx.pool || ctx.pool.n < N) {
    ctx.pool = {
      n: N, cv: new Float64Array(N), tv: new Float64Array(N), cm: new Uint32Array(N), tm: new Uint32Array(N), cp: new Uint8Array(N), tp: new Uint8Array(N),
      bv: [new Float64Array(N), new Float64Array(N)], bm: [new Uint32Array(N), new Uint32Array(N)],
    };
  }
  return ctx.pool;
}
/** 반쪽의 부분합 전부를 «오름차순 + 마스크 + 칸 수»로 — 칸을 하나씩 더해 두 줄을 합친다(2^n 에 선형 · 비교 함수 정렬 없음 · 같은 합은 먼저 있던 쪽이 앞 = 결정적).
 *  🔑 반쪽 안에서 멤버 상한(`capOf` — 1단계 증명은 `ctx.A` · 탐색 길 덮개는 그 멤버의 «남은» 공격)을 넘는 마스크는 걸러 낸다(거른 뒤에도 오름차순 그대로) —
 *     같은 멤버 칸은 한 반쪽에 몰아 넣어서 «반쪽 안 상한 = 보스 안 상한»이다.
 *  📐 합은 정수 딜이라 더하는 순서와 무관하게 `number` 로 정확하다. 첫 칸 = 빈 마스크(합 0). 🔴 결과는 `ctx.pool` 버퍼다(위 `Pool` 주석). */
function sortedHalf(ctx: Ctx, h: number[], capOf: (m: number) => number): Half {
  const N = 1 << h.length;
  const P = poolFor(ctx, N);
  let cv = P.cv; let cm = P.cm; let cp = P.cp;
  let tv = P.tv; let tm = P.tm; let tp = P.tp;
  cv[0] = 0; cm[0] = 0; cp[0] = 0;
  let len = 1;
  h.forEach((c, bit) => {
    const x = ctx.cells[c].d; const bb = 1 << bit;
    let i = 0, j = 0, k = 0;
    while (i < len && j < len) {
      const p = cv[i]; const q = cv[j] + x;
      if (p <= q) { tv[k] = p; tm[k] = cm[i]; tp[k++] = cp[i++]; } else { tv[k] = q; tm[k] = cm[j] | bb; tp[k++] = cp[j++] + 1; }
    }
    while (i < len) { tv[k] = cv[i]; tm[k] = cm[i]; tp[k++] = cp[i++]; }
    while (j < len) { tv[k] = cv[j] + x; tm[k] = cm[j] | bb; tp[k++] = cp[j++] + 1; }
    [cv, tv] = [tv, cv]; [cm, tm] = [tm, cm]; [cp, tp] = [tp, cp];
    len *= 2;
  });
  const cnt = new Map<number, number>();
  for (const c of h) cnt.set(ctx.cells[c].m, (cnt.get(ctx.cells[c].m) ?? 0) + 1);
  const tight: { bits: number; cap: number }[] = [];
  for (const [m, n] of cnt) {
    const cap = capOf(m);
    if (n <= cap) continue;
    let bits = 0;
    h.forEach((c, j) => { if (ctx.cells[c].m === m) bits |= 1 << j; });
    tight.push({ bits, cap });
  }
  if (!tight.length) return { v: cv.subarray(0, len), m: cm.subarray(0, len), p: cp.subarray(0, len) };
  let k = 0;
  for (let i = 0; i < len; i++) if (tight.every((t) => popcount(cm[i] & t.bits) <= t.cap)) { cv[k] = cv[i]; cm[k] = cm[i]; cp[k++] = cp[i]; }
  return { v: cv.subarray(0, k), m: cm.subarray(0, k), p: cp.subarray(0, k) };
}

/** 칸 수별로 가른 반쪽 — 칸 수 a 의 자리 = [at[a], at[a + 1]) · 각 자리 안은 합 오름차순(안정 계수 정렬 — 원래 차례 그대로라 결정적).
 *  🔴 `v` · `m` 은 `ctx.pool` 의 자리 버퍼(`slot` 0 = A · 1 = B)다 — 그 덮개 계산 안에서만 쓴다. */
type Buckets = { v: Float64Array; m: Uint32Array; at: Int32Array };
function bucketHalf(ctx: Ctx, H: Half, bits: number, slot: 0 | 1): Buckets {
  const n = H.v.length;
  const at = new Int32Array(bits + 2);
  for (let i = 0; i < n; i++) at[H.p[i] + 1]++;
  for (let a = 0; a <= bits; a++) at[a + 1] += at[a];
  const pos = at.slice(0, bits + 1);
  const P = poolFor(ctx, n);
  const v = P.bv[slot]; const m = P.bm[slot];
  for (let i = 0; i < n; i++) { const q = pos[H.p[i]]++; v[q] = H.v[i]; m[q] = H.m[i]; }
  return { v, m, at };
}

/** 칸 수 짝 (a, b) — 합 ≥ T 인 짝 중 초과가 가장 작은 것(`i` · `q` = 자리 · 없으면 `i` = −1 · 같은 초과는 먼저 본 짝).
 *  A 오름차순이면 «T − A 이상 첫 B» 자리는 줄기만 한다(두 포인터 · 자리 크기에 선형). */
function minOverPair(A: Buckets, a: number, B: Buckets, b: number, T: number): { over: number; i: number; q: number } {
  const a0 = A.at[a], a1 = A.at[a + 1], b0 = B.at[b], b1 = B.at[b + 1];
  let over = Infinity, bi = -1, bq = -1;
  if (a0 === a1 || b0 === b1) return { over, i: bi, q: bq };
  for (let i = a0, q = b1; i < a1; i++) {
    const s = A.v[i];
    while (q > b0 && B.v[q - 1] >= T - s) q--;
    if (q < b1) { const o = s + B.v[q] - T; if (o < over) { over = o; bi = i; bq = q; } }
    if (q === b0) break; // B 의 가장 작은 짝으로도 닿는다 — 뒤 A 는 초과만 커진다
  }
  return { over, i: bi, q: bq };
}

/** 보스 하나 정확 풀이(1단) — 반으로 나눠 맞추기. 🔑 칸을 버리지 않는다(정확 — `bestCovers` 의 30칸 자르기와 다르다) · 같은 멤버 칸은 한 반쪽 ·
 *  반쪽이 `LV1_EXACT_MAX_HALF` 를 넘으면 `"skip"`(증명 없이 탐색 길) · «호출 전체» 마감에 걸리면 `"time"`(칸 수 한 단마다 본다).
 *  🔑 칸 수 짝마다 두 자리가 «합 오름차순»이라 «합이 [T, U] 안인 짝»을 두 포인터로 센다(정확한 수) — U = T + best + w − N × c(비용 ≤ best + w ⇔ 합 ≤ U).
 *     📐 옛 판(B 만 정렬 · A 마스크마다 이분 탐색 · 조기 종료 수로 창 줄이기)은 약한 멤버 판(중앙 60억)에서 창 줄이기가 19번 돌아 7.7초였다(2026-12-04 실측). */
function lv1Boss(ctx: Ctx, b: number, window: number): L1Boss | "skip" | "time" {
  const Bo = ctx.bosses[b]; const T = Bo.tN[0]; const W = ctx.atkW;
  const byMember = new Map<number, number[]>();
  for (const c of Bo.cells) { const m = ctx.cells[c].m; const g = byMember.get(m); if (g) g.push(c); else byMember.set(m, [c]); }
  const groups = [...byMember.values()].sort((x, y) => y.length - x.length || x[0] - y[0]);
  const HA: number[] = []; const HB: number[] = [];
  for (const g of groups) (HA.length <= HB.length ? HA : HB).push(...g);
  if (HA.length > LV1_EXACT_MAX_HALF || HB.length > LV1_EXACT_MAX_HALF) return "skip";
  const cLo = Bo.cMin[0];
  if (cLo === Infinity) return { best: Infinity, bestN: Infinity, list: [], complete: -1 };
  const A = bucketHalf(ctx, sortedHalf(ctx, HA, () => ctx.A), HA.length, 0);
  const B = bucketHalf(ctx, sortedHalf(ctx, HB, () => ctx.A), HB.length, 1);
  const nA = HA.length, nB = HB.length;
  const aLo = (c: number) => Math.max(0, c - nB);
  const aHi = (c: number) => Math.min(c, nA);
  // ① 정확 최소 비용 — 칸 수 c 를 키우며(같은 비용이면 먼저 본 = 적은 칸 수가 남는다) · N × c 가 최선 이상이면 멈춘다(초과 ≥ 0).
  let best = Infinity, bestN = Infinity;
  for (let c = cLo; c <= nA + nB && W * c < best; c++) {
    if (pastDeadline(ctx)) return "time";
    for (let a = aLo(c); a <= aHi(c); a++) {
      const r = minOverPair(A, a, B, c - a, T);
      if (r.i >= 0 && r.over + W * c < best) { best = r.over + W * c; bestN = c; }
    }
  }
  if (best === Infinity) return { best, bestN, list: [], complete: -1 };
  // ② 창 — «비용 ≤ best + w» 덮개 수(정확)를 세고 상한을 넘으면 창을 줄인다(w 는 정수로 엄격히 줄어 0 에서 멈춘다).
  //    🔑 합 상한 U 가 2^53 을 넘지 않게 w 를 자른다(넘으면 비교가 몇 딜씩 어긋날 수 있다 — 자른 값이 곧 «완전한 범위»라 정직하다 · 실데이터는 한참 밑).
  const wMax = Math.max(0, Number.MAX_SAFE_INTEGER - T - best);
  /** 짝 (a, c − a)에서 합이 [T, U] 안인 것들 — `each` 가 거짓을 돌려주면 멈춘다(꺼내기 상한). 돌려주는 값 = 계속하나. */
  const scan = (c: number, U: number, each: (i: number, lo: number, hi: number) => boolean): boolean => {
    for (let a = aLo(c); a <= aHi(c); a++) {
      const a0 = A.at[a], a1 = A.at[a + 1], b0 = B.at[c - a], b1 = B.at[c - a + 1];
      if (a0 === a1 || b0 === b1) continue;
      for (let i = a0, lo = b1, hi = b1; i < a1; i++) {
        const s = A.v[i];
        if (s + B.v[b0] > U) break;
        while (lo > b0 && B.v[lo - 1] >= T - s) lo--;
        while (hi > b0 && B.v[hi - 1] > U - s) hi--;
        if (hi > lo && !each(i, lo, hi)) return false;
      }
    }
    return true;
  };
  const count = (w: number): number => {
    let n = 0;
    for (let c = cLo; c <= nA + nB && W * c <= best + w; c++) {
      if (pastDeadline(ctx)) return -1;
      scan(c, T + best + w - W * c, (_i, lo, hi) => { n += hi - lo; return true; });
    }
    return n;
  };
  let w = Math.min(Math.max(0, Math.floor(window)), wMax);
  let n = count(w);
  if (n < 0) return "time";
  while (n > LV1_LIST_CAP && w > 0) {
    w = Math.floor((w * LV1_LIST_CAP) / n / 2);
    n = count(w);
    if (n < 0) return "time";
  }
  const complete = n > LV1_LIST_CAP ? -1 : w;
  // ③ 덮개 꺼내기 — 같은 두 포인터로(넘치는 판은 상한까지만 — 그 목록은 «완전»이 아니다 · w = 0 이라 전부 최소 동률이고 칸 수 적은 것부터 담긴다).
  const list: L1Cover[] = [];
  for (let c = cLo; c <= nA + nB && W * c <= best + w; c++) {
    if (pastDeadline(ctx)) return "time";
    const more = scan(c, T + best + w - W * c, (i, lo, hi) => {
      for (let q = lo; q < hi; q++) {
        const cells: number[] = [];
        HA.forEach((x, bit) => { if ((A.m[i] >>> bit) & 1) cells.push(x); });
        HB.forEach((x, bit) => { if ((B.m[q] >>> bit) & 1) cells.push(x); });
        list.push({ cost: A.v[i] + B.v[q] - T + W * c, n: c, cells: cells.sort((x, y) => x - y) });
        if (list.length >= LV1_LIST_CAP) return false;
      }
      return true;
    });
    if (!more) break;
  }
  list.sort(cmpCover);
  return { best, bestN, list, complete };
}

/** 보스 전부 — 사전식 하한 · 창 목록. 보스 하나라도 정확 풀이가 안 되면(반쪽 초과 · 시간) `null`(그 판은 증명 없이 탐색 길). */
function lv1Exact(ctx: Ctx, window: number, flags: { timeLimited: boolean }, notes: string[]): L1Exact | null {
  let LB = 0; let LBn = 0; let C = Infinity;
  const lists: L1Cover[][] = []; const bests: number[] = []; const bestNs: number[] = [];
  for (let b = 0; b < ctx.bosses.length; b++) {
    if (pastDeadline(ctx)) { flags.timeLimited = true; notes.push("lv1-exact-time"); return null; }
    const r = lv1Boss(ctx, b, window);
    if (r === "skip") { notes.push(`lv1-exact-skip-b${b}`); return null; }
    if (r === "time") { flags.timeLimited = true; notes.push("lv1-exact-time"); return null; }
    if (r.best === Infinity) { notes.push(`lv1-uncoverable-b${b}`); return { LB: Infinity, LBn: Infinity, bests: [], bestNs: [], lists: [], C: -1, uncoverable: b }; }
    LB += r.best; LBn += r.bestN; C = Math.min(C, r.complete); lists.push(r.list); bests.push(r.best); bestNs.push(r.bestN);
  }
  return { LB, LBn, bests, bestNs, lists, C, uncoverable: -1 };
}

/** 보스마다 덮개 하나씩 — 멤버 공격 상한을 지키며 (비용 합 → 칸 수 합) 사전식 최소(분기한정 · 결정적 · 노드 상한 `LV1_DFS_NODES`). `bound` 보다 «엄격히» 작은 조합만 찾는다.
 *  🔑 보스 순서 = 목록 짧은 순(같으면 보스 번호) · 목록이 (비용 → 칸 수) 오름차순이라 «남은 보스 (최소 비용, 그 칸 수) 합»으로 자른다 —
 *     비용 하한이 지금 최선과 «같으면» 남은 보스가 전부 최소 비용을 써야 하니 칸 수 하한도 맞물린다(그때만 칸 수로 자른다). `complete` = 노드 · 시간 상한 없이 끝까지 봤다. */
function lv1Combine(ctx: Ctx, ex: L1Exact, bound: Val, flags: { timeLimited: boolean }): { pick: L1Cover[] | null; val: Val; complete: boolean } {
  const lists = ex.lists; const n = lists.length;
  const order = lists.map((_, b) => b).sort((x, y) => lists[x].length - lists[y].length || x - y);
  const restC: number[] = new Array(n + 1).fill(0); const restN: number[] = new Array(n + 1).fill(0);
  for (let i = n - 1; i >= 0; i--) { restC[i] = restC[i + 1] + ex.bests[order[i]]; restN[i] = restN[i + 1] + ex.bestNs[order[i]]; }
  const used = new Int32Array(ctx.members.length);
  const cur: L1Cover[] = new Array(n);
  let bestC = bound.cost; let bestN = bound.n; let pick: L1Cover[] | null = null; let nodes = 0; let stop = false;
  const dfs = (i: number, pc: number, pn: number): void => {
    if (i === n) {
      if (!lessCN(pc, pn, bestC, bestN)) return;
      bestC = pc; bestN = pn;
      const p: L1Cover[] = new Array(n);
      order.forEach((b, j) => { p[b] = cur[j]; });
      pick = p;
      return;
    }
    for (const cov of lists[order[i]]) {
      const lc = pc + cov.cost + restC[i + 1];
      if (lc > bestC) break;
      if (lc === bestC && pn + cov.n + restN[i + 1] >= bestN) break; // 뒤 덮개는 (비용, 칸 수)가 같거나 크다 — 더 못 줄인다
      if (++nodes > LV1_DFS_NODES) { stop = true; return; }
      if ((nodes & 4095) === 0 && pastDeadline(ctx)) { stop = true; flags.timeLimited = true; return; }
      let fits = true;
      for (const c of cov.cells) if (++used[ctx.cells[c].m] > ctx.A) fits = false;
      if (fits) { cur[i] = cov; dfs(i + 1, pc + cov.cost, pn + cov.n); }
      for (const c of cov.cells) used[ctx.cells[c].m]--;
      if (stop) return;
    }
  };
  dfs(0, 0, 0);
  return { pick, val: { cost: bestC, n: bestN }, complete: !stop };
}

/** 1단계 모드 풀이 — 증명(보스별 정확 부분합 + 조합 탐색 · 환산 비용) → 못 하면 탐색 길(1단으로 좁힌 `solveSearch` · 같은 비용) 해 · 창을 그 해까지 넓혀 한 번 더.
 *  🔴 `exact` 강제면 증명 못 할 때 던진다 · `search` 강제면 증명을 시도하지 않는다(그물이 탐색 길을 따로 잰다 — 그때 내보내는 하한은 «보스마다 최소 공격 수 × N»).
 *  🔑 못 깨면(1단 막힘) 탐색 길의 «막힌 단계»(1단 실효 딜 최대 · HiGHS) 그대로 — 보스 하나가 혼자서도 못 덮이면 그 근거는 `exact` · 환산 목표 · 증명 표시는 없다(`proven = false`). */
function solveLevel1(ctx: Ctx, H: Highs, mode: "auto" | "exact" | "search"): Outcome {
  const notes: string[] = [];
  const flags = { timeLimited: false };
  const nB = ctx.bosses.length; const W = ctx.atkW;
  /** 계획의 (비용 합, 칸 수) — 비용 = 초과(목표 기준) + N × 칸 수 · 환산 목표 V = 비용 합 + 여유율 몫(상수 — `buildResult` 가 bigint 로 더한다). */
  const valOf = (S: State): Val => {
    let o = 0; let n = 0;
    for (let b = 0; b < nB; b++) o += S.sum[b * 3] - ctx.bosses[b].tN[0];
    for (let c = 0; c < ctx.cells.length; c++) if (S.st[c] === 0) n++;
    return { cost: o + W * n, n };
  };
  const better = (x: Val, y: Val) => lessCN(x.cost, x.n, y.cost, y.n);
  const fromPick = (pick: L1Cover[]) => { const S = freshState(ctx); for (const cov of pick) for (const c of cov.cells) take(ctx, S, c, 0); prune(ctx, S, 1); return S; };
  const ex = mode === "search" ? null : lv1Exact(ctx, LV1_WINDOW, flags, notes);
  const exOk = ex !== null && ex.uncoverable < 0;
  /** 내보낼 하한 — 정확 풀이가 있으면 LB · 없으면 «보스마다 최소 공격 수 × N»(초과 ≥ 0 · 멤버 상한 무시 — 약하지만 참 · 하한 «표시»에만 쓴다).
   *  🔑 증명(`atLB`)은 정확 풀이의 (LB, LBn) 으로만 한다 — 탐색 길만 돈 판(`search` 강제 · `lv1-exact-skip` · 시간)은 옛 판처럼 «증명 없음»이다. */
  let trivCost = 0;
  for (const B of ctx.bosses) trivCost += W * B.cMin[0];
  const atLB = (v: Val) => ex !== null && exOk && v.cost === ex.LB && v.n === ex.LBn;
  let inc: State | null = null; let incV: Val = { cost: Infinity, n: Infinity }; let proven = false; let firstComplete = false;
  if (ex && exOk) {
    const r = lv1Combine(ctx, ex, incV, flags);
    firstComplete = r.complete;
    if (!r.complete) notes.push("lv1-combine-stopped");
    if (r.pick) {
      inc = fromPick(r.pick); incV = valOf(inc);
      proven = atLB(incV) || (r.complete && incV.cost - ex.LB <= ex.C);
    }
  }
  let base: Outcome | null = null;
  if (!proven) {
    base = solveSearch(ctx, H);
    flags.timeLimited ||= base.timeLimited;
    notes.push(...base.notes);
    if (base.k === 1) {
      prune(ctx, base.S, 1);
      const v = valOf(base.S);
      if (better(v, incV)) { inc = base.S; incV = v; }
    }
    if (inc) {
      proven = atLB(incV) || (ex !== null && exOk && firstComplete && incV.cost - ex.LB <= ex.C);
      // 🔑 둘째 창이 «가망 없는» 판은 건너뛴다 — 첫 창(1억)에서 이미 목록이 넘친 보스가 있으면(C < 1억) 그 보스는 1억 이상 어떤 창에서도 넘친다(덮개 수는 창에 단조) ⇒
      //    필요한 범위(지금 해 − 하한)가 1억 이상이면 증명이 불가능하다(약한 멤버 판에서 0.3~0.5초를 아낀다 · 증명을 잃지 않는다).
      const hopeless = ex !== null && exOk && ex.C < LV1_WINDOW && incV.cost - ex.LB >= LV1_WINDOW;
      if (hopeless) notes.push("lv1-window-2-skip");
      if (!proven && !hopeless && ex && exOk && incV.cost - ex.LB > ex.C && !pastDeadline(ctx)) {
        // 창을 상한(지금 해)까지 넓혀 한 번 더 — 그 창이 완전하고 탐색이 끝까지 돌면 증명이다.
        notes.push("lv1-window-2");
        const ex2 = lv1Exact(ctx, incV.cost - ex.LB, flags, notes);
        if (ex2 && ex2.uncoverable < 0) {
          const r2 = lv1Combine(ctx, ex2, incV, flags);
          if (!r2.complete) notes.push("lv1-combine-stopped");
          if (r2.pick) { const S2 = fromPick(r2.pick); const v2 = valOf(S2); if (better(v2, incV)) { inc = S2; incV = v2; } }
          proven = atLB(incV) || (r2.complete && incV.cost - ex.LB <= ex2.C);
        }
      }
    }
  }
  if (inc) {
    if (mode === "exact" && !proven) throw new Error("하드 계획 1단계 길이 최적을 증명하지 못했다");
    return {
      S: inc, k: 1, path: proven ? "exact" : "search",
      lb: proven ? incV.cost : ex && exOk ? ex.LB : trivCost,
      proven, secondProven: true, secondUB: null,
      clearProof: proven ? "exact" : base && base.k === 1 ? base.clearProof : "constructed",
      timeLimited: flags.timeLimited || ctx.timedOut, notes,
    };
  }
  // 1단을 못 깬다 — 탐색 길의 «막힌 단계» 그대로(환산 목표 · 그 증명은 없다).
  if (!base) base = solveSearch(ctx, H);
  const proof: HardClearProof = ex && ex.uncoverable >= 0 ? "exact" : base.clearProof;
  if (mode === "exact" && (proof === "unknown" || !base.secondProven)) throw new Error("하드 계획 1단계 길이 «못 깬다»를 증명하지 못했다");
  return { ...base, lb: null, proven: false, clearProof: proof, timeLimited: flags.timeLimited || base.timeLimited || ctx.timedOut, notes };
}

// ───────────────────────── 검산 · 결과 ─────────────────────────

/** 🔴 내보내기 직전 bigint 검산 — 어긋나면 던진다(⏹ 틀린 계획을 조용히 돌려주지 말 것). */
function verifyPlan(ctx: Ctx, S: State, k: number) {
  const bad: string[] = [];
  const used = new Int32Array(ctx.members.length);
  const sums = new Map<string, bigint>();
  ctx.cells.forEach((cell, c) => {
    const s = S.st[c];
    if (s === NONE) return;
    used[cell.m]++;
    if (cell.b < 0) { bad.push(`칸 ${cell.i}: 보스 없는 속성을 썼다`); return; }
    if (s === LV4) { if (k !== ctx.K || cell.b !== ctx.lv4) bad.push(`칸 ${cell.i}: 4단 자격 없음`); return; }
    if (!(s < k || (k < ctx.K && s === k))) { bad.push(`칸 ${cell.i}: 닿지 못한 단계 ${s + 1}`); return; }
    const key = `${cell.b}:${s}`;
    sums.set(key, (sums.get(key) ?? BigInt(0)) + cell.dBig);
  });
  used.forEach((u, m) => { if (u > ctx.A) bad.push(`멤버 ${ctx.members[m].key}: 공격 ${u} > ${ctx.A}`); });
  for (let s = 0; s < k; s++) ctx.bosses.forEach((B, b) => {
    if ((sums.get(`${b}:${s}`) ?? BigInt(0)) < B.target[s]) bad.push(`${s + 1}단 ${B.name}: 목표 미달`);
  });
  if (bad.length) throw new Error(`하드 계획 내부 검산 실패 — ${bad.slice(0, 5).join(" · ")}`);
}

const cmpBig = (x: bigint, y: bigint) => (x > y ? -1 : x < y ? 1 : 0);

/** 막타 고르는 규칙 — 🔑 **큰 딜 먼저, 막타 = 누적이 처음 HP 에 닿는 타**(동률은 멤버 키 → 칸 번호).
 *  📐 왜: 최소 덮개라 누수(= 합 − HP)는 순서와 무관하고, 여유율 0 이면 누구든 «마지막»이 막타가 된다(그 앞 누적 < HP).
 *     큰 딜을 앞에 두면 막타가 그 묶음의 가장 작은 칸이 되고, 실전 딜이 모자랄 때 남은 HP 가 가장 작은 상태에서 메운다.
 *  🔑 여유율 > 0 이면 누적이 HP 에 «먼저» 닿을 수 있다 — 그 뒤 타는 `spare`(모의전대로면 필요 없는 보험). */
function orderHits(ctx: Ctx, cells: number[], hp: bigint | null): HardPlanHit[] {
  const sorted = [...cells].sort((x, y) => cmpBig(ctx.cells[x].dBig, ctx.cells[y].dBig)
    || (ctx.members[ctx.cells[x].m].key < ctx.members[ctx.cells[y].m].key ? -1 : ctx.members[ctx.cells[x].m].key > ctx.members[ctx.cells[y].m].key ? 1 : 0)
    || ctx.cells[x].i - ctx.cells[y].i);
  let cum = BigInt(0); let done = false;
  return sorted.map((c) => {
    const cell = ctx.cells[c]; const M = ctx.members[cell.m];
    cum += cell.dBig;
    const finisher = hp !== null && !done && cum >= hp;
    const spare = hp !== null && done;
    if (finisher) done = true;
    return { cell: cell.i, memberKey: M.key, nickname: M.nickname, elementId: ctx.input[cell.i].elementId, damage: cell.dBig, cumulative: cum, finisher, spare };
  });
}

function buildResult(ctx: Ctx, o: Outcome): HardPlanResult {
  const { S, k } = o;
  const stages: HardPlanStage[] = [];
  const stageCount = k < ctx.K ? k + 1 : ctx.K;
  const attacks: [number, number, number, number] = [0, 0, 0, 0];
  let leakSum = BigInt(0);
  let blockedDamage = BigInt(0);
  const finisherCells = new Set<number>();
  for (let s = 0; s < stageCount; s++) {
    const bosses: HardPlanBoss[] = ctx.bosses.map((B, b) => {
      const hits = orderHits(ctx, hitsOf(ctx, S, b, s), B.hp[s]);
      for (const h of hits) if (h.finisher) finisherCells.add(h.cell);
      const total = hits.reduce((t, h) => t + h.damage, BigInt(0));
      const killed = total >= B.hp[s];
      return {
        stage: (s + 1) as 1 | 2 | 3, elementId: B.elementId, name: B.name, cls: B.cls, hp: B.hp[s], target: B.target[s],
        hits, total, killed, leak: killed ? total - B.hp[s] : BigInt(0), remaining: killed ? BigInt(0) : B.hp[s] - total,
      };
    });
    const cleared = s < k;
    const n = bosses.reduce((t, x) => t + x.hits.length, 0);
    attacks[s] = n;
    const leak = cleared ? bosses.reduce((t, x) => t + x.leak, BigInt(0)) : BigInt(0);
    const damage = bosses.reduce((t, x) => t + (x.killed ? x.hp : x.total), BigInt(0));
    if (cleared) leakSum += leak; else blockedDamage = damage;
    stages.push({ stage: (s + 1) as 1 | 2 | 3, cleared, bosses, attacks: n, leak, damage });
  }
  let lv4: HardPlanLv4 | null = null;
  if (k === ctx.K && ctx.lv4 >= 0) {
    const B = ctx.bosses[ctx.lv4];
    const hits = orderHits(ctx, B.cells.filter((c) => S.st[c] === LV4), null);
    lv4 = { elementId: B.elementId, name: B.name, hits, total: hits.reduce((t, h) => t + h.damage, BigInt(0)) };
    attacks[3] = hits.length;
  }
  const members: HardPlanMember[] = ctx.members.map((M) => {
    const list: HardPlanMemberAttack[] = [];
    for (const c of M.cells) {
      const s = S.st[c];
      if (s === NONE) continue;
      const cell = ctx.cells[c]; const B = ctx.bosses[cell.b];
      list.push({ stage: (s === LV4 ? 4 : s + 1) as 1 | 2 | 3 | 4, elementId: B.elementId, bossName: B.name, cell: cell.i, damage: cell.dBig, finisher: finisherCells.has(cell.i) });
    }
    list.sort((x, y) => x.stage - y.stage || ctx.bosses.findIndex((B) => B.elementId === x.elementId) - ctx.bosses.findIndex((B) => B.elementId === y.elementId) || cmpBig(x.damage, y.damage) || x.cell - y.cell);
    return { memberKey: M.key, nickname: M.nickname, attacks: list, used: list.length, left: ctx.A - list.length };
  });
  const unused: HardPlanUnused[] = [];
  ctx.cells.forEach((cell, c) => {
    if (S.st[c] !== NONE) return;
    const M = ctx.members[cell.m];
    unused.push({ cell: cell.i, memberKey: M.key, nickname: M.nickname, elementId: ctx.input[cell.i].elementId, damage: cell.dBig });
  });
  const blockedStage = k < ctx.K ? stages[k] : null;
  const blocked = blockedStage
    ? {
      stage: blockedStage.stage,
      shortfall: blockedStage.bosses.reduce((t, x) => t + x.remaining, BigInt(0)),
      bosses: blockedStage.bosses.filter((x) => !x.killed).map((x) => ({ elementId: x.elementId, name: x.name, remaining: x.remaining })),
    }
    : null;
  const lv4Damage = lv4 ? lv4.total : BigInt(0);
  // 1순위 하한 · 증명 — 1~3단 길: 옛 식(누수 · 동률 폭) · 1단계 모드: 환산 목표(안쪽 하한 = 여유율 몫을 뺀 정수 → 여유율 몫은 bigint 로 더한다 · 증명 표시는 그대로).
  let lowerBound: bigint; let proven: boolean;
  if (ctx.K === 1) {
    let marginBig = BigInt(0);
    for (const B of ctx.bosses) marginBig += B.target[0] - B.hp[0];
    lowerBound = o.lb === null ? BigInt(0) : BigInt(Math.floor(o.lb)) + marginBig;
    proven = o.proven;
  } else {
    lowerBound = BigInt(Math.max(0, Math.floor(o.lb ?? 0)));
    proven = o.proven || leakSum - lowerBound <= ctx.tie;
  }
  const avgHit = ctx.K === 1 ? ctx.avgHit : null;
  const objective = ctx.K === 1 && k === ctx.K && avgHit !== null ? leakSum + avgHit * BigInt(attacks[0]) : null;
  return {
    levels: ctx.K === 1 ? [1] : [1, 2, 3],
    cleared: k === ctx.K,
    blocked,
    stages,
    lv4,
    members,
    unused,
    summary: { attacks, totalAttacks: attacks[0] + attacks[1] + attacks[2] + attacks[3], leak: leakSum, lv4Damage, blockedDamage, avgHit, objective },
    solver: {
      path: o.path,
      lowerBound,
      proven,
      secondProven: o.secondProven,
      secondUpperBound: o.secondUB === null ? null : (BigInt(o.secondUB) > lv4Damage ? BigInt(o.secondUB) : lv4Damage),
      clearProof: o.clearProof,
      timeLimited: o.timeLimited,
      notes: o.notes,
    },
  };
}

// ───────────────────────── 입구 ─────────────────────────

/** 하드 계획 풀이 — 🔴 같은 입력(같은 순서) → 같은 답(HiGHS 는 노드 상한 · 조합 탐색은 노드 상한으로 묶었다 · 시간 상한은 안전망 — 걸리면 `solver.timeLimited`).
 *  🔴 기본 = 1단계 모드(`levels` 기본 `[1]` · UNION-HARD-PLAN-LV1) — 「1단계 모드」 절 · 목표 = 환산 목표 V(LV1-FIX · A-31) · 시간 상한은 «호출 전체»(`LV1_SAFETY_SEC` · 불러오기 포함 · 안쪽 고리까지).
 *  🔑 1~3단 길(`levels: [1, 2, 3]` · 존치): `exact` 길이 증명에 실패하면 `auto` 는 `search` 로 간다(`path: "exact"` 강제면 던진다). */
export async function solveHardPlan(
  cells: readonly HardCellInput[],
  bosses: readonly HardBossInput[],
  options: HardPlanOptions = {},
): Promise<HardPlanResult> {
  const t0 = Date.now();
  const ctx = normalize(cells, bosses, options);
  if (ctx.K === 1) ctx.deadline = t0 + (options.timeLimitSec ?? LV1_SAFETY_SEC) * 1000;
  const H = await loadHighs();
  const path = options.path ?? "auto";
  let o: Outcome | null = null;
  const gateNotes: string[] = [];
  if (ctx.K === 1) {
    o = solveLevel1(ctx, H, path);
  } else {
    if (path === "exact" || (path === "auto" && modelVarCount(ctx) <= EXACT_GATE_VARS)) {
      o = solveExact(ctx, H);
      if (!o && path === "exact") throw new Error("하드 계획 exact 길이 최적을 증명하지 못했다");
      if (!o) gateNotes.push("exact-fallback");
    }
    if (!o) o = solveSearch(ctx, H);
  }
  o.notes = [...gateNotes, ...o.notes];
  if (ctx.timedOut) o.timeLimited = true; // 어느 고리든 마감에 멈춘 판 — 표시는 `pastDeadline` 한 곳에서 모인다(1~3단 길은 늘 거짓)
  prune(ctx, o.S, o.k);
  if (o.k === ctx.K) fillLv4(ctx, o.S);
  verifyPlan(ctx, o.S, o.k);
  return buildResult(ctx, o);
}
