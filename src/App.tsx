/* 첫 화면 자료 — 본 사이트는 서버 페이지가 유니온 기록 · 보스 정의 DB 로 짓는다(`loadHardPlan`).
   여기는 DB 가 없으니: 보스 = 다섯 속성 하나씩(이름 = 속성 이름 · 보스 설정 칸에서 고친다) ·
   크기 = 늘 보통(사용자 「보통/큰 토글을 빼줘」 — 크기가 정해진 보스엔 탭이 토글을 안 그린다 · HP 칸 기본 = 단계별 보통 HP · 큰 보스는 HP 칸을 직접 고친다) ·
   멤버 줄 = 저장된 칸의 멤버뿐(모두 「추가」로 넣은 수동 멤버) · 유니온 · 시즌 = 고정 하나. */
import { useState } from "react";
import { UnionHardPlanTab } from "./UnionHardPlanTab";
import { HARD_HP, HARD_LV1_MAX_CELLS, HARD_LV1_MAX_MEMBERS } from "@/lib/unionHardPlan";
import { hardPlanRowsOf, type HardPlanTabData } from "@/lib/unionHardPlanView";
import { HARD_MOCK_ELEMENT_IDS } from "@/lib/unionHardMock";
import { UNION_ELEMENT_LABEL } from "@/lib/unionElement";
import { LOCAL_SEASON_ID, LOCAL_UNION_ID, readCells } from "@/actions/unionHardPlan";

function initialData(): HardPlanTabData {
  const saved = readCells();
  return {
    unionId: LOCAL_UNION_ID,
    seasonId: LOCAL_SEASON_ID,
    bosses: HARD_MOCK_ELEMENT_IDS.map((elementId) => ({ elementId, name: UNION_ELEMENT_LABEL[elementId] ?? elementId, size: "normal" as const })),
    stageHp: { normal: HARD_HP.normal.map((v) => v.toString()), big: HARD_HP.big.map((v) => v.toString()) },
    limits: { members: HARD_LV1_MAX_MEMBERS, cells: HARD_LV1_MAX_CELLS },
    rows: hardPlanRowsOf([], saved),
    saved,
  };
}

export function App() {
  const [data] = useState(initialData);
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6">
      <h1 className="mb-4 text-xl text-ink">테트리스</h1>
      <UnionHardPlanTab data={data} />
    </main>
  );
}
