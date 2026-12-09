/* 계산 워커 — 풀이(동기 wasm · 최악 ≈ 2초)가 화면을 멈추지 않게 따로 돈다.
   본 사이트의 서버 액션 `solveUnionHardPlan` 의 «계산» 부분과 같은 호출(1단계만 · `HARD_DEFAULT_LEVELS`).
   🔄 같은 이름 멤버는 하나만 쓴다(`solveHardPlanOnePerName` — 이 저장소 전용 · 같은 이름이 없으면 원래 계산 그대로).
   🔄 필수 멤버 칸은 먼저 배정한다(`solveHardPlanForced` — 필수가 없으면 위 길 그대로). */
import { HARD_DEFAULT_LEVELS, HardPlanInputError } from "@/lib/unionHardPlan";
import { solveHardPlanForced } from "@/lib/unionHardPlanForced";
import { hardPlanCellsOf, hardPlanOverkillWonOf, hardPlanSolveBossesOf, hardPlanViewOf, type HardPlanRequestBoss } from "@/lib/unionHardPlanView";
import type { HardMockCell } from "@/lib/unionHardMock";

export type SolveJob = { id: number; overkill: string; bosses: HardPlanRequestBoss[]; cells: HardMockCell[]; forced: string[] };
export type SolveReply =
  | { id: number; ok: true; plan: ReturnType<typeof hardPlanViewOf> }
  | { id: number; ok: false; kind: "input"; issues: string[] }
  | { id: number; ok: false; kind: "solve"; message: string };

self.onmessage = async (ev: MessageEvent<SolveJob>) => {
  const { id, overkill, bosses, cells, forced } = ev.data;
  try {
    const solveBosses = hardPlanSolveBossesOf(bosses);
    const plan = await solveHardPlanForced(hardPlanCellsOf(cells), solveBosses.bosses, {
      levels: HARD_DEFAULT_LEVELS, overkill: hardPlanOverkillWonOf(overkill), bossHp: solveBosses.bossHp,
    }, new Set(forced));
    (self as unknown as Worker).postMessage({ id, ok: true, plan: hardPlanViewOf(plan) } satisfies SolveReply);
  } catch (e) {
    const reply: SolveReply = e instanceof HardPlanInputError
      ? { id, ok: false, kind: "input", issues: e.issues }
      : { id, ok: false, kind: "solve", message: e instanceof Error ? e.message : String(e) };
    (self as unknown as Worker).postMessage(reply);
  }
};
