/* 🆕 **UNION-HARD-PLAN-ONE-PER-NAME (2026-12-09 · 사용자 · nikke-union-tetris 전용 — nikkesite 에는 없다)**
 *  *「동일한 이름의 멤버라도 다른 조합으로 또 딜량을 입력할 수 있게 · 계산할 땐 동일한 이름의 멤버의 것은 그 중 하나만 써야 해」*
 *
 * 🔑 무엇 — 같은 닉네임 멤버(= 같은 사람의 다른 조합 · openid 는 `manual:<닉>#2` 처럼 따로)가 있으면 «이름마다 한 멤버만» 고른 조합을 전부 만들어
 *    조합마다 계산 모듈(`solveHardPlan` · 1단계 모드)을 돌리고 가장 좋은 결과 하나를 돌려준다. 같은 이름이 없으면 계산 모듈을 그대로 한 번 부른다.
 * 🔑 왜 계산 모듈 안에 제약을 안 넣나 — 1단계 모드는 «보스별 정확 부분합 + 조합 탐색 + 탐색 길 다듬기»라 멤버 사이 배타 제약을 넣으려면 길 셋을 다 고쳐야 한다.
 *    조합 수가 작다(같은 이름 멤버는 보통 한두 명 × 조합 둘)는 전제로 바깥에서 나눠 푼다 · 조합 수 상한 = `ONE_PER_NAME_MAX_COMBOS`.
 * 🔑 비교 — 조합마다 N(평균 1타 딜)이 달라지면 환산 목표 V 를 맞댈 수 없어서 N = «입력 칸 전부» 평균으로 고정해 넘긴다(`avgHit` 옵션).
 *    순서 = 1단을 깼나 → (깼으면) V 작은 쪽 → 공격 수 적은 쪽 → 누수 적은 쪽 / (못 깼으면) 모자란 딜 작은 쪽 · 같으면 앞 조합(결정적).
 * 🔴 결과의 칸 번호(`cell`)는 «받은 칸 배열» 번호로 되돌린다(조합마다 칸을 걸러 번호가 바뀐다). 빠진 조합의 칸은 결과(배정 · 안 쓴 칸)에 안 나온다. */
import {
  HardPlanInputError, solveHardPlan,
  type HardBossInput, type HardCellInput, type HardPlanOptions, type HardPlanResult,
} from "./unionHardPlan";

/** 조합 수 상한 — 넘으면 입력 오류(계산 시간이 조합 수만큼 는다). */
export const ONE_PER_NAME_MAX_COMBOS = 64;
/** 조합 계산 전체 시간 예산(초) — 조합마다 예산 ÷ 조합 수(최소 `MIN_SEC` · 최대 계산 모듈 기본 10초). */
const TOTAL_SEC = 20;
const MIN_SEC = 0.3;
const MAX_SEC = 10;

const nameOf = (c: HardCellInput) => (typeof c.nickname === "string" && c.nickname.trim() ? c.nickname.normalize("NFC").trim() : c.memberKey);

/** 같은 이름 묶음 — 멤버가 둘 이상인 이름만(멤버 차례 = 칸에 처음 나온 차례). */
export function sameNameGroupsOf(cells: readonly HardCellInput[]): string[][] {
  const by = new Map<string, string[]>();
  for (const c of cells) {
    if (c.damage <= BigInt(0)) continue;
    const list = by.get(nameOf(c)) ?? [];
    if (!list.includes(c.memberKey)) list.push(c.memberKey);
    by.set(nameOf(c), list);
  }
  return [...by.values()].filter((l) => l.length > 1);
}

/** 평균 1타 딜(칸 전부 · 0 제외 · 반올림 — 계산 모듈 `avgHitOf` 와 같은 식). */
function avgHitOf(cells: readonly HardCellInput[]): bigint | undefined {
  const ds = cells.map((c) => c.damage).filter((d) => d > BigInt(0));
  if (!ds.length) return undefined;
  const sum = ds.reduce((a, d) => a + d, BigInt(0));
  const n = BigInt(ds.length);
  return (sum * BigInt(2) + n) / (n * BigInt(2));
}

/** a 가 b 보다 나은가. */
function better(a: HardPlanResult, b: HardPlanResult): boolean {
  if (a.cleared !== b.cleared) return a.cleared;
  if (a.cleared) {
    const va = a.summary.objective ?? BigInt(0);
    const vb = b.summary.objective ?? BigInt(0);
    if (va !== vb) return va < vb;
    if (a.summary.totalAttacks !== b.summary.totalAttacks) return a.summary.totalAttacks < b.summary.totalAttacks;
    return a.summary.leak < b.summary.leak;
  }
  return (a.blocked?.shortfall ?? BigInt(0)) < (b.blocked?.shortfall ?? BigInt(0));
}

/** 결과의 칸 번호를 받은 칸 배열 번호로 되돌린다. */
function remapCells(r: HardPlanResult, orig: readonly number[]): HardPlanResult {
  const to = (c: number) => orig[c] ?? c;
  return {
    ...r,
    stages: r.stages.map((st) => ({ ...st, bosses: st.bosses.map((b) => ({ ...b, hits: b.hits.map((h) => ({ ...h, cell: to(h.cell) })) })) })),
    lv4: r.lv4 ? { ...r.lv4, hits: r.lv4.hits.map((h) => ({ ...h, cell: to(h.cell) })) } : null,
    members: r.members.map((m) => ({ ...m, attacks: m.attacks.map((a) => ({ ...a, cell: to(a.cell) })) })),
    unused: r.unused.map((u) => ({ ...u, cell: to(u.cell) })),
  };
}

/** 같은 이름 멤버는 하나만 쓰는 하드 계획 — 같은 이름이 없으면 `solveHardPlan` 그대로. */
export async function solveHardPlanOnePerName(
  cells: readonly HardCellInput[],
  bosses: readonly HardBossInput[],
  options: HardPlanOptions = {},
): Promise<HardPlanResult> {
  const groups = sameNameGroupsOf(cells);
  if (groups.length === 0) return solveHardPlan(cells, bosses, options);
  const combos = groups.reduce((n, g) => n * g.length, 1);
  if (combos > ONE_PER_NAME_MAX_COMBOS) {
    throw new HardPlanInputError([`같은 이름 멤버 조합이 ${combos}가지라 계산할 수 없습니다(${ONE_PER_NAME_MAX_COMBOS}가지까지 — 같은 이름 멤버를 줄여 주세요).`]);
  }
  const avgHit = options.avgHit ?? avgHitOf(cells);
  const timeLimitSec = Math.min(MAX_SEC, Math.max(MIN_SEC, (options.timeLimitSec ?? TOTAL_SEC) / combos));
  let best: HardPlanResult | null = null;
  let allProven = true;
  let anyTimeLimited = false;
  for (let k = 0; k < combos; k++) {
    // k 를 섞인 진법으로 풀어 묶음마다 남길 멤버 하나를 고른다.
    const drop = new Set<string>();
    let rest = k;
    for (const g of groups) {
      const keep = rest % g.length;
      rest = Math.floor(rest / g.length);
      g.forEach((m, i) => { if (i !== keep) drop.add(m); });
    }
    const orig: number[] = [];
    const sub: HardCellInput[] = [];
    cells.forEach((c, i) => {
      if (drop.has(c.memberKey)) return;
      orig.push(i);
      sub.push(c);
    });
    const r = remapCells(await solveHardPlan(sub, bosses, { ...options, avgHit, timeLimitSec }), orig);
    allProven &&= r.solver.proven;
    anyTimeLimited ||= r.solver.timeLimited;
    if (best === null || better(r, best)) best = r;
  }
  const out = best!;
  return {
    ...out,
    solver: { ...out.solver, proven: out.solver.proven && allProven, timeLimited: anyTimeLimited, notes: [`one-per-name:${combos}`, ...out.solver.notes] },
  };
}
