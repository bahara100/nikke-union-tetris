/* 🆕 **UNION-HARD-PLAN-FORCED (2026-12-09 · 사용자 · nikke-union-tetris 전용 — nikkesite 에는 없다)**
 *  *「이 멤버는 무조건 포함으로 하는 것도 있었으면 해」* + 선택 «입력한 칸 전부 사용» · «같은 이름이면 그 줄(조합)을 꼭».
 *
 * 🔑 무엇 — 「필수」 멤버(줄)의 딜 칸을 «계산 전에» 그 속성 보스에 전부 배정하고, 보스 HP 에서 그만큼 뺀 뒤 나머지 멤버로 계산한다(`solveHardPlanOnePerName`).
 *    · 같은 이름의 다른 줄(조합)은 안 쓴다(필수 줄이 그 사람의 조합이다) · 같은 이름 줄 둘을 다 필수로 하면 입력 오류.
 *    · 필수 줄의 칸이 공격 상한(기본 3)보다 많으면 입력 오류(다 쓸 수 없다).
 *    · 필수 딜만으로 목표(HP + 오버딜)를 넘긴 보스는 계산에서 뺀다(그 속성의 다른 칸 = 안 쓴 칸).
 *    · 계산에 안 드는 보스(HP 0 으로 뺀 보스)의 속성 칸은 필수여도 쓸 곳이 없다 — 세지도 배정하지도 않는다.
 *    ⚠️ 필수 딜이 HP 는 넘었는데 목표(HP + 양의 오버딜)는 못 넘긴 보스는 남은 HP 를 1원으로 잡는다(계산 모듈의 보스 HP 하한) — 목표가 «1원 − (HP − 필수 딜)»만큼 커진다(드문 경우).
 * 🔑 결과 — 필수 타와 계산 타를 보스마다 합쳐 «큰 딜 먼저» 차례로 다시 세우고(누적 · 막타 · 누수 · 남은 HP · 요약을 원래 HP 로 다시 잰다) 칸 번호는 받은 칸 배열 번호다.
 *    환산 목표 V = 누수 + N × 공격 수(N = 받은 칸 전부 평균 — 필수 칸 포함) · 증명 표시는 «필수 배정을 고정한 나머지»의 증명이다. */
import {
  HARD_HP, HardPlanInputError, hardTargetOf,
  type HardBossInput, type HardCellInput, type HardPlanBoss, type HardPlanHit, type HardPlanMember, type HardPlanOptions, type HardPlanResult, type HardPlanUnused,
} from "./unionHardPlan";
import { solveHardPlanOnePerName } from "./unionHardPlanOnePerName";

const ZERO = BigInt(0);
const nameOf = (c: HardCellInput) => (typeof c.nickname === "string" && c.nickname.trim() ? c.nickname.normalize("NFC").trim() : c.memberKey);
const nickOf = (c: HardCellInput) => (typeof c.nickname === "string" && c.nickname.trim() ? c.nickname : null);

function avgHitOf(cells: readonly HardCellInput[]): bigint | undefined {
  const ds = cells.map((c) => c.damage).filter((d) => d > ZERO);
  if (!ds.length) return undefined;
  const sum = ds.reduce((a, d) => a + d, ZERO);
  const n = BigInt(ds.length);
  return (sum * BigInt(2) + n) / (n * BigInt(2));
}

type Hit = { cell: number; memberKey: string; nickname: string | null; elementId: string; damage: bigint };

/** 필수 멤버를 먼저 배정하는 하드 계획(1단계 모드) — 필수가 없으면 `solveHardPlanOnePerName` 그대로. */
export async function solveHardPlanForced(
  cells: readonly HardCellInput[],
  bosses: readonly HardBossInput[],
  options: HardPlanOptions,
  forced: ReadonlySet<string>,
): Promise<HardPlanResult> {
  const live = new Set(cells.filter((c) => c.damage > ZERO).map((c) => c.memberKey));
  const must = new Set([...forced].filter((k) => live.has(k)));
  if (must.size === 0) return solveHardPlanOnePerName(cells, bosses, options);

  const A = options.attemptsPerMember ?? 3;
  const bossEls = new Set(bosses.map((b) => b.elementId));
  const avgHit = options.avgHit ?? avgHitOf(cells);
  const issues: string[] = [];

  // ① 필수 줄의 이름 — 같은 이름 줄 둘을 다 필수로 하면 오류 · 같은 이름의 다른 줄은 뺀다.
  const mustName = new Map<string, string>();
  for (const c of cells) {
    if (!must.has(c.memberKey)) continue;
    const n = nameOf(c);
    const prev = mustName.get(n);
    if (prev !== undefined && prev !== c.memberKey) issues.push(`「${n}」 — 같은 이름 조합은 하나만 필수로 할 수 있습니다.`);
    mustName.set(n, c.memberKey);
  }
  // ② 필수 칸(계산에 드는 보스 속성 · 딜 > 0) · 공격 상한 검사.
  const forcedHits = new Map<string, Hit[]>(bosses.map((b) => [b.elementId, []]));
  const forcedCount = new Map<string, number>();
  cells.forEach((c, i) => {
    if (!must.has(c.memberKey) || c.damage <= ZERO || !bossEls.has(c.elementId)) return;
    forcedHits.get(c.elementId)!.push({ cell: i, memberKey: c.memberKey, nickname: nickOf(c), elementId: c.elementId, damage: c.damage });
    forcedCount.set(c.memberKey, (forcedCount.get(c.memberKey) ?? 0) + 1);
  });
  for (const [key, n] of forcedCount) {
    if (n > A) issues.push(`「${nameOf(cells.find((c) => c.memberKey === key)!)}」 — 필수 멤버의 칸이 ${n}개라 ${A}번 공격 안에 다 쓸 수 없습니다.`);
  }
  if (issues.length) throw new HardPlanInputError([...new Set(issues)]);

  // ③ 보스마다 원래 HP · 목표 · 필수 딜 → 남은 보스(계산) · 끝난 보스(필수만으로 목표 이상).
  const overkill = options.overkill ?? ZERO;
  const margin = options.marginPct ?? 0;
  const hpOf = (b: HardBossInput) => options.bossHp?.[b.elementId] ?? HARD_HP[b.cls][0];
  const restBosses: HardBossInput[] = [];
  const restHp: Record<string, bigint> = {};
  const doneEls = new Set<string>();
  for (const b of bosses) {
    const hp = hpOf(b);
    const f = forcedHits.get(b.elementId)!.reduce((t, h) => t + h.damage, ZERO);
    if (hardTargetOf(hp, margin, overkill) - f <= ZERO) { doneEls.add(b.elementId); continue; }
    restBosses.push(b);
    restHp[b.elementId] = hp - f >= BigInt(1) ? hp - f : BigInt(1);
  }

  // ④ 나머지 칸 = 필수 줄 · 필수 줄과 같은 이름의 다른 줄 · 끝난 보스 속성 칸을 뺀 것(끝난 보스 속성 칸은 안 쓴 칸으로).
  const dropped = (c: HardCellInput) => !must.has(c.memberKey) && mustName.has(nameOf(c));
  const orig: number[] = [];
  const rest: HardCellInput[] = [];
  const doneUnused: Hit[] = [];
  cells.forEach((c, i) => {
    if (must.has(c.memberKey) || dropped(c) || c.damage <= ZERO) return;
    if (doneEls.has(c.elementId)) { doneUnused.push({ cell: i, memberKey: c.memberKey, nickname: nickOf(c), elementId: c.elementId, damage: c.damage }); return; }
    orig.push(i);
    rest.push(c);
  });
  const r = restBosses.length > 0
    ? await solveHardPlanOnePerName(rest, restBosses, { ...options, bossHp: restHp, avgHit })
    : null;
  const to = (c: number) => orig[c] ?? c;

  // ⑤ 보스마다 필수 타 + 계산 타 → 큰 딜 먼저 · 원래 HP 로 다시 잰다.
  const solvedHits = new Map<string, Hit[]>();
  for (const b of r?.stages[0]?.bosses ?? []) {
    solvedHits.set(b.elementId, b.hits.map((h) => ({ cell: to(h.cell), memberKey: h.memberKey, nickname: h.nickname, elementId: h.elementId, damage: h.damage })));
  }
  const finisherCells = new Set<number>();
  const stageBosses: HardPlanBoss[] = bosses.map((b) => {
    const hp = hpOf(b);
    const merged = [...forcedHits.get(b.elementId)!, ...(solvedHits.get(b.elementId) ?? [])]
      .sort((x, y) => (x.damage > y.damage ? -1 : x.damage < y.damage ? 1 : x.memberKey < y.memberKey ? -1 : x.memberKey > y.memberKey ? 1 : x.cell - y.cell));
    let cum = ZERO; let done = false;
    const hits: HardPlanHit[] = merged.map((h) => {
      cum += h.damage;
      const finisher = !done && cum >= hp;
      const spare = done;
      if (finisher) { done = true; finisherCells.add(h.cell); }
      return { ...h, cumulative: cum, finisher, spare };
    });
    const total = cum;
    const killed = total >= hp;
    return {
      stage: 1, elementId: b.elementId, name: b.name, cls: b.cls, hp, target: hardTargetOf(hp, margin, overkill),
      hits, total, killed, leak: killed ? total - hp : ZERO, remaining: killed ? ZERO : hp - total,
    };
  });
  const cleared = r ? r.cleared : true;
  const n = stageBosses.reduce((t, b) => t + b.hits.length, 0);
  const leak = cleared ? stageBosses.reduce((t, b) => t + b.leak, ZERO) : ZERO;
  const damage = stageBosses.reduce((t, b) => t + (b.killed ? b.hp : b.total), ZERO);

  // ⑥ 멤버 · 안 쓴 칸.
  const attacksOf = new Map<string, HardPlanMember["attacks"]>();
  for (const b of stageBosses) {
    for (const h of b.hits) {
      const list = attacksOf.get(h.memberKey) ?? [];
      list.push({ stage: 1, elementId: b.elementId, bossName: b.name, cell: h.cell, damage: h.damage, finisher: finisherCells.has(h.cell) });
      attacksOf.set(h.memberKey, list);
    }
  }
  const bossIdx = (el: string) => bosses.findIndex((b) => b.elementId === el);
  const memberKeys = [...must, ...(r?.members.map((m) => m.memberKey) ?? []), ...doneUnused.map((u) => u.memberKey)];
  const nickByKey = new Map(cells.map((c) => [c.memberKey, nickOf(c)] as const));
  const members: HardPlanMember[] = [...new Set(memberKeys)].map((key) => {
    const list = (attacksOf.get(key) ?? []).sort((x, y) => bossIdx(x.elementId) - bossIdx(y.elementId) || (x.damage > y.damage ? -1 : x.damage < y.damage ? 1 : 0) || x.cell - y.cell);
    return { memberKey: key, nickname: nickByKey.get(key) ?? null, attacks: list, used: list.length, left: A - list.length };
  });
  const unused: HardPlanUnused[] = [
    ...(r?.unused.map((u) => ({ ...u, cell: to(u.cell) })) ?? []),
    ...doneUnused,
  ].sort((x, y) => x.cell - y.cell);

  const blocked = cleared
    ? null
    : {
      stage: 1 as const,
      shortfall: stageBosses.reduce((t, b) => t + b.remaining, ZERO),
      bosses: stageBosses.filter((b) => !b.killed).map((b) => ({ elementId: b.elementId, name: b.name, remaining: b.remaining })),
    };
  const N = avgHit ?? null;
  const forcedN = [...forcedCount.values()].reduce((t, x) => t + x, 0);
  return {
    levels: [1],
    cleared,
    blocked,
    stages: [{ stage: 1, cleared, bosses: stageBosses, attacks: n, leak, damage }],
    lv4: null,
    members,
    unused,
    summary: {
      attacks: [n, 0, 0, 0], totalAttacks: n, leak, lv4Damage: ZERO, blockedDamage: cleared ? ZERO : damage,
      avgHit: N, objective: cleared && N !== null ? leak + N * BigInt(n) : null,
    },
    solver: r
      ? { ...r.solver, lowerBound: r.solver.lowerBound + (N ?? ZERO) * BigInt(forcedN), notes: [`forced:${must.size}`, ...r.solver.notes] }
      : { path: "exact", lowerBound: ZERO, proven: true, secondProven: true, secondUpperBound: null, clearProof: "exact", timeLimited: false, notes: [`forced:${must.size}`, "forced-only"] },
  };
}
