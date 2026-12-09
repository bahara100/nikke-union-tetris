/* 🆕 **UNION-HARD-PLAN-SOFT (2026-12-09 · 사용자 · nikke-union-tetris 전용 — nikkesite 에는 없다)**
 *  *「해당되는 조건이 없으면 0쪽에 가깝게 맞춰줘야 하는 거 아니야?」* → 규칙(사용자 승인):
 *    ① 보스는 반드시 잡는다(남은 HP ≤ 0) · ② 「목표 남은 HP」(음수)에 가까울수록 좋다 · ③ 공격 하나 = 평균 1타 딜 N 만큼의 값(지금과 같다).
 *    점수 = Σ 보스 |넣은 딜 − HP − 목표 오버딜| + N × 공격 수 — 작을수록 좋다(1단을 못 깨는 판은 비교하지 않는다).
 *  🔑 목표 남은 HP 가 0 이상(오버딜 ≤ 0)이면 옛 길 그대로(`solveHardPlanForced` 한 번) — 일부러 HP 를 남기는 판은 «그 값까지만»이 맞다.
 *  🔑 왜 계산 모듈을 안 고치나 — 1단계 모드의 정확 탐색은 «목표 이상 · 가장 적게 넘침»(초과 + N × 칸 수) 모양에 맞춰 짜여 있어 «목표와의 차이» 로 바꾸면 핵심 탐색을 새로 짜야 한다.
 *    ⇒ 보스마다 오버딜(0 ~ 목표)을 달리 준 계산을 여러 번 돌려 위 점수로 고른다(보스별 목표 = 보스별 HP 에 오버딜을 더해 넘기고 결과는 원래 HP 로 다시 잰다).
 *    ㉮ 고른 비율 사다리(목표 × 4/4 · 3/4 · 2/4 · 1/4 · 0) 다섯 판 · ㉯ 가장 좋은 판에서 보스 하나씩 사다리 값을 바꿔 보며 나아지면 받는다(한 바퀴 · 시간 예산 안).
 *    ⚠️ 모든 조합을 다 따지는 정확 최적이 아니다(`solver.proven` = false) — 경계에서 공격이 하나 느는 «낭떠러지»는 사다리의 낮은 판이 잡는다. */
import { HARD_HP, hardTargetOf, type HardBossInput, type HardCellInput, type HardPlanOptions, type HardPlanResult } from "./unionHardPlan";
import { solveHardPlanForced } from "./unionHardPlanForced";

const ZERO = BigInt(0);
/** 사다리 칸 수(목표 × k / STEPS · k = STEPS … 0). */
const STEPS = 4;
/** 전체 시간 예산(ms) — 넘으면 다듬기를 멈추고 그때까지의 최선. */
const BUDGET_MS = 25000;
/** 한 판의 계산 시간 상한(초 · 같은 이름 조합이 있으면 그 안에서 또 나눈다). */
const RUN_SEC = 4;

const abs = (v: bigint) => (v < ZERO ? -v : v);

/** 보스별 HP 를 원래 HP 로 되돌려 다시 잰다(막타 · 여유 타 · 누수 · 남은 HP · 목표 · 단계 · 요약). */
function remeasure(r: HardPlanResult, hpOf: (el: string) => bigint, overkill: bigint): HardPlanResult {
  const finishers = new Set<number>();
  const bosses = r.stages[0].bosses.map((b) => {
    const hp = hpOf(b.elementId);
    let done = false;
    const hits = b.hits.map((h) => {
      const finisher = !done && h.cumulative >= hp;
      const spare = done;
      if (finisher) { done = true; finishers.add(h.cell); }
      return { ...h, finisher, spare };
    });
    const killed = b.total >= hp;
    return { ...b, hp, target: hardTargetOf(hp, 0, overkill), hits, killed, leak: killed ? b.total - hp : ZERO, remaining: killed ? ZERO : hp - b.total };
  });
  const cleared = r.cleared;
  const leak = cleared ? bosses.reduce((t, b) => t + b.leak, ZERO) : ZERO;
  const damage = bosses.reduce((t, b) => t + (b.killed ? b.hp : b.total), ZERO);
  const n = r.stages[0].attacks;
  const N = r.summary.avgHit;
  return {
    ...r,
    blocked: cleared ? null : {
      stage: 1,
      shortfall: bosses.reduce((t, b) => t + b.remaining, ZERO),
      bosses: bosses.filter((b) => !b.killed).map((b) => ({ elementId: b.elementId, name: b.name, remaining: b.remaining })),
    },
    stages: [{ ...r.stages[0], bosses, leak, damage }],
    members: r.members.map((m) => ({ ...m, attacks: m.attacks.map((a) => ({ ...a, finisher: finishers.has(a.cell) })) })),
    summary: { ...r.summary, leak, blockedDamage: cleared ? ZERO : damage, objective: cleared && N !== null ? leak + N * BigInt(n) : null },
  };
}

/** 점수(작을수록 좋다) — 1단을 못 깼거나 못 잡은 보스가 있으면 `null`. */
function scoreOf(r: HardPlanResult, overkill: bigint): bigint | null {
  if (!r.cleared || r.stages[0].bosses.some((b) => !b.killed)) return null;
  const dev = r.stages[0].bosses.reduce((t, b) => t + abs(b.total - b.hp - overkill), ZERO);
  return dev + (r.summary.avgHit ?? ZERO) * BigInt(r.stages[0].attacks);
}

/** 목표 남은 HP 에 «가깝게» 맞추는 하드 계획(1단계 모드) — 오버딜 ≤ 0 이면 `solveHardPlanForced` 그대로. */
export async function solveHardPlanSoft(
  cells: readonly HardCellInput[],
  bosses: readonly HardBossInput[],
  options: HardPlanOptions,
  forced: ReadonlySet<string>,
): Promise<HardPlanResult> {
  const overkill = options.overkill ?? ZERO;
  if (overkill <= ZERO) return solveHardPlanForced(cells, bosses, options, forced);

  const t0 = Date.now();
  const hpOf = (el: string) => options.bossHp?.[el] ?? HARD_HP[bosses.find((b) => b.elementId === el)!.cls][0];
  const ladder = Array.from({ length: STEPS + 1 }, (_, i) => (overkill * BigInt(STEPS - i)) / BigInt(STEPS)); // 목표 → 0
  const cache = new Map<string, { r: HardPlanResult; score: bigint | null }>();
  /** 보스마다 사다리 칸 번호(0 = 목표 그대로 · STEPS = 0) → 계산 · 다시 잰 결과 · 점수. */
  const run = async (steps: readonly number[]) => {
    const key = steps.join(",");
    const hit = cache.get(key);
    if (hit) return hit;
    const bossHp: Record<string, bigint> = {};
    bosses.forEach((b, j) => { bossHp[b.elementId] = hpOf(b.elementId) + ladder[steps[j]]; });
    const raw = await solveHardPlanForced(cells, bosses, { ...options, bossHp, overkill: ZERO, timeLimitSec: RUN_SEC }, forced);
    const r = remeasure(raw, hpOf, overkill);
    const out = { r, score: scoreOf(r, overkill) };
    cache.set(key, out);
    return out;
  };
  const better = (a: bigint | null, b: bigint | null) => a !== null && (b === null || a < b);

  // ㉮ 고른 비율 사다리.
  let bestSteps = bosses.map(() => 0);
  let best = await run(bestSteps);
  for (let k = 1; k <= STEPS; k++) {
    const steps = bosses.map(() => k);
    const c = await run(steps);
    if (better(c.score, best.score)) { best = c; bestSteps = steps; }
  }
  // 하나도 못 깨면(오버딜 0 으로도 못 깬다) 옛 길 결과(목표 그대로 · 막힌 단계 표시)를 돌려준다.
  if (best.score === null) return solveHardPlanForced(cells, bosses, options, forced);

  // ㉯ 보스 하나씩 사다리 값을 바꿔 본다(한 바퀴 · 예산 안).
  let timeLimited = false;
  for (let j = 0; j < bosses.length; j++) {
    for (let k = 0; k <= STEPS; k++) {
      if (k === bestSteps[j]) continue;
      if (Date.now() - t0 > BUDGET_MS) { timeLimited = true; break; }
      const steps = bestSteps.map((s, i) => (i === j ? k : s));
      const c = await run(steps);
      if (better(c.score, best.score)) { best = c; bestSteps = steps; }
    }
  }
  const r = best.r;
  return {
    ...r,
    solver: {
      ...r.solver, proven: false, timeLimited: r.solver.timeLimited || timeLimited,
      notes: [`soft:${bestSteps.map((s) => STEPS - s).join("")}/${STEPS}:${cache.size}`, ...r.solver.notes],
    },
  };
}
