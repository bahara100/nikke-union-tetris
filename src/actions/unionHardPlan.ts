/* 본 사이트(nikkesite) 서버 액션 `saveUnionHardMocks` · `solveUnionHardPlan` 의 «브라우저 판» — 화면(`UnionHardPlanTab`)이 같은 이름 · 같은 결과 모양으로 부른다.
   · 저장 = 브라우저 `localStorage`(DB 없음 · 로그인 · 유니온 주인 확인 없음 — 이 브라우저 하나가 주인이다).
   · 계산 = 웹 워커(`solveWorker.ts`) 안의 같은 계산 모듈(1단계만).
   · 검사 · 오류 글자 = 본 사이트와 같은 순수 모듈(`checkHardMockBatch` · `checkHardPlanRequest` · `hardMockFail` · `hardPlanFail`). */
import {
  checkHardMockBatch, hardMockDamageBigInt, hardMockFail, hardMockCellKey,
  type HardMockSaveResult, type HardMockView,
} from "@/lib/unionHardMock";
import { HARD_LV1_MAX_CELLS, HARD_LV1_MAX_MEMBERS } from "@/lib/unionHardPlan";
import { checkHardPlanRequest, hardPlanFail, hardPlanLoadOf, type HardPlanSolveResult } from "@/lib/unionHardPlanView";
import type { SolveJob, SolveReply } from "./solveWorker";

/** 저장 키 — 값 = `{ unionId, seasonId, cells: HardMockView[] }`(이 사이트는 유니온 · 시즌이 하나뿐이다 — `LOCAL_UNION_ID` · `LOCAL_SEASON_ID`). */
export const CELLS_STORAGE_KEY = "nikke_union_tetris_cells_v1";
export const LOCAL_UNION_ID = "local";
export const LOCAL_SEASON_ID = 1;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** 저장된 칸 읽기 — 없음 · 깨짐 · 모양이 틀린 칸은 버린다(던지지 않는다). */
export function readCells(): HardMockView[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CELLS_STORAGE_KEY);
  } catch (e) {
    console.warn("[TETRIS] 저장소 읽기 실패", e);
  }
  if (raw === null) return [];
  try {
    const v: unknown = JSON.parse(raw);
    if (!isObj(v) || !Array.isArray(v.cells)) return [];
    return v.cells.filter((c): c is HardMockView =>
      isObj(c) && typeof c.openid === "string" && (c.nickname === null || typeof c.nickname === "string")
      && typeof c.elementId === "string" && typeof c.damage === "string" && /^\d+$/.test(c.damage) && typeof c.updatedAt === "string");
  } catch {
    return [];
  }
}

function sortCells(cells: HardMockView[]): HardMockView[] {
  return [...cells].sort((a, b) => (a.openid < b.openid ? -1 : a.openid > b.openid ? 1 : a.elementId < b.elementId ? -1 : a.elementId > b.elementId ? 1 : 0));
}

export async function saveUnionHardMocks(input: unknown): Promise<HardMockSaveResult> {
  const checked = checkHardMockBatch(input);
  if (!checked.ok) return hardMockFail(checked.reason);
  const map = new Map(readCells().map((c) => [hardMockCellKey(c), c] as const));
  const now = new Date().toISOString();
  let removed = 0;
  for (const c of checked.value.cells) {
    const key = hardMockCellKey(c);
    if (c.damage === null) {
      if (map.delete(key)) removed++;
      continue;
    }
    const damage = hardMockDamageBigInt(c.damage);
    if (typeof damage !== "bigint") return hardMockFail("shape");
    const prev = map.get(key);
    map.set(key, { openid: c.openid, nickname: c.nickname ?? prev?.nickname ?? null, elementId: c.elementId, damage: damage.toString(), updatedAt: now });
  }
  const cells = sortCells([...map.values()]);
  try {
    window.localStorage.setItem(CELLS_STORAGE_KEY, JSON.stringify({ unionId: LOCAL_UNION_ID, seasonId: LOCAL_SEASON_ID, cells }));
  } catch (e) {
    console.error("[TETRIS] 저장소 쓰기 실패", e);
    return hardMockFail("db");
  }
  return { ok: true, saved: checked.value.cells.filter((c) => c.damage !== null).length, removed, cells };
}

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (r: SolveReply) => void>();
function solveWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL("./solveWorker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (ev: MessageEvent<SolveReply>) => {
      const done = waiting.get(ev.data.id);
      waiting.delete(ev.data.id);
      done?.(ev.data);
    };
    worker.onerror = (ev) => {
      console.error("[TETRIS] 계산 워커 오류", ev.message);
      for (const [id, done] of waiting) done({ id, ok: false, kind: "solve", message: ev.message });
      waiting.clear();
      worker?.terminate();
      worker = null;
    };
  }
  return worker;
}

export async function solveUnionHardPlan(input: unknown): Promise<HardPlanSolveResult> {
  const limits = { members: HARD_LV1_MAX_MEMBERS, cells: HARD_LV1_MAX_CELLS };
  const checked = checkHardPlanRequest(input);
  if (!checked.ok) return hardPlanFail(checked.reason);
  const { overkill, bosses, cells } = checked.value;
  const load = hardPlanLoadOf(cells);
  if (load.members > limits.members || load.cells > limits.cells) return hardPlanFail("limit", { limits });
  const id = nextId++;
  /* 🆕 필수 멤버(nikke-union-tetris 전용 · `UNION-HARD-PLAN-FORCED`) — 요청의 `forced`(openid 목록) 중 칸에 있는 것만 · 모양이 틀리면 무시. */
  const ids = new Set(cells.map((c) => c.openid));
  const rawForced = (input as { forced?: unknown }).forced;
  const forced = Array.isArray(rawForced) ? [...new Set(rawForced.filter((v): v is string => typeof v === "string" && ids.has(v)))] : [];
  const job: SolveJob = { id, overkill, bosses, cells, forced };
  const reply = await new Promise<SolveReply>((resolve) => {
    waiting.set(id, resolve);
    solveWorker().postMessage(job);
  });
  if (reply.ok) return { ok: true, plan: reply.plan };
  if (reply.kind === "input") return hardPlanFail("input", { issues: reply.issues });
  console.error("[TETRIS] 계산하지 못했다", reply.message);
  return hardPlanFail("solve");
}
