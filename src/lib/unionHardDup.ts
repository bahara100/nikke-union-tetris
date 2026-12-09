/* 🆕 **UNION-HARD-PLAN-ONE-PER-NAME (2026-12-09 · 사용자 · nikke-union-tetris 전용)** — 같은 이름 멤버를 «다른 조합»으로 또 추가하기.
 *  🔑 openid = `manual:<닉>` · 두 번째부터 `manual:<닉>#2` · `#3` … (저장 · 칸 키 · 계산 멤버 키가 따로 선다) · 닉네임은 같은 글자로 저장한다
 *     (계산은 닉네임이 같은 멤버 중 하나만 쓴다 — `unionHardPlanOnePerName`).
 *  🔴 이 파일은 계산 모듈(`unionHardPlan` — wasm 로더)을 부르지 않는다(화면 청크에 실린다). */
import { HARD_MOCK_MANUAL_PREFIX, hardMockNicknameOf, hardMockOpenidOf, isManualOpenid } from "./unionHardMock";

/** 같은 이름 멤버 상한(한 이름에 조합 몇 개까지). */
export const HARD_DUP_MAX = 9;

/** 이 이름으로 새로 쓸 openid — 아직 없는 첫 키(`manual:<닉>` → `#2` → `#3` …) · 이름이 잘못됐거나 길어 키를 못 만들거나 상한이면 `null`. */
export function hardDupOpenidOf(name: string, taken: ReadonlySet<string>): string | null {
  const nick = hardMockNicknameOf(name);
  if (typeof nick !== "string") return null;
  for (let n = 1; n <= HARD_DUP_MAX; n++) {
    const id = HARD_MOCK_MANUAL_PREFIX + (n === 1 ? nick : `${nick}#${n}`);
    if (hardMockOpenidOf(id) !== id) return null;
    if (!taken.has(id)) return id;
  }
  return null;
}

/** 줄 표시용 조합 번호 — `manual:<닉>#n`(닉네임이 `<닉>`)이면 n · 아니면 `null`. */
export function hardDupIndexOf(openid: string, nickname: string): number | null {
  if (!isManualOpenid(openid)) return null;
  const body = openid.slice(HARD_MOCK_MANUAL_PREFIX.length);
  if (!body.startsWith(`${nickname}#`)) return null;
  const n = Number(body.slice(nickname.length + 1));
  return Number.isInteger(n) && n >= 2 ? n : null;
}
