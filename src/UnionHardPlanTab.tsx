
/* 🆕 **UNION-HARD-PLAN-UI (2026-12-05 · `docs/ASK.md` 「결정 … 유니온 하드 계획」 · A-30 «1단계만 · 재계산 없음» · A-31 목표 ⓒ)** — `/union` «하드 계획» 탭 본문.
 *
 * 🔑 무엇 — 멤버별 딜 표(멤버 × 보스 5 · 모의전 딜 · 🔄 아래 `-MODAL` 읽기 전용 값 + 「추가」 · 「수정」 모달) · 붙여넣기 · 딜표(🔄 아래 `-SHEET`) · 여유율 · 「계산」(1단계만) → 1단 보스 5 카드 · 멤버별 배정 · 안 쓴 칸 · 요약 한 줄 · 「복사」.
 * 🔄 **사용자 요청 반영(2026-12-05 · 실화면을 보고)** *「입력 시 485억으로 입력되게 해줘. 그리고 멤버별 딜량 입력칸은 오른쪽 왼쪽엔 보스별 체력과 계산칸을 보여줘.」*
 *    ㉮ 칸 글자 = **억 단위**(`485` = 485억 · 소수 넷째 자리까지 · 칸 안 「억」 라벨 — 🔄 `-MODAL` 입력 칸은 모달 안에) — 억 ↔ 원은 `lib/unionHardMock` `hardMockEokToWon` · `hardMockWonToEok` 한 곳 ·
 *       저장 · 계산은 «원» 그대로(액션 · 표 · 계산 모듈 무변경). 🔑 그래서 칸은 `CommaNumberInput`(숫자만 · 소수 ⏹)이 아니라 글자 그대로 두는 입력이다(항목 ③ 의 부품 지정을 이 요청이 바꿨다).
 *    ㉯ 넓은 화면(lg 이상) 두 열 — **왼쪽** = 딜표(🔄 아래 — 옛 «보스별 1단계 HP 줄 · 큰/보통» 자리) · 여유율 · 「계산」 · 결과 / **오른쪽** = 멤버별 딜 표 · 「추가」 · 「붙여넣기」(🔄 `-MODAL` · 🗑 ~~입력 표 · 저장 · 멤버 추가~~).
 *       좁은 화면은 위아래(왼쪽 내용이 위 — 문서 차례 그대로).
 * 🔄 **UNION-HARD-PLAN-SHEET(2026-12-05 · 사용자 손그림 — 저장소 밖 `~/design-archive/union-hard-plan-sheet/2-user-sketch.png`)** *「이 보스 표기를 보통/큰 표기는 없애고 상단엔 보스, 하단엔 각 보스 전체 피,
 *    그 아래엔 남은 피는 양수로 오버된 딜은 마이너스로 표기. 좌측엔 각 멤버 이름, 그리고 각 보스별 딜량을 표기해.」* — 왼쪽 위 보스 줄 → **딜표** 하나:
 *    머리 = 「멤버」 + 보스(멤버별 딜 표 열 차례 · 이름 · 🔄 `-KEEP` 약점 속성색 위 테두리 · 🗑 ~~아이콘~~ · 🗑 ~~속성색~~) · 줄 = 🔄 아래 `-PICK` — 고른 멤버만(🗑 ~~입력 표 줄 «전부»~~) ·
 *    칸 = 🔄 아래 `-ENTERED` — 그 멤버가 넣은 딜 그대로(🗑 ~~지금 보이는 결과의 1단 배정 딜 · 없으면 빈 칸~~ · 🔄 `-MODAL` 미반영 칸 = 빈 칸) ·
 *    굵은 선 아래 「HP」 · 「남은 HP」(🔄 HP − 보이는 칸 합 · 넘친 딜 = `-` · 0 이 아니면 크기 최소 0.01 · 🔄 아래 `-TRIM` 단위 없음). 규칙 = `lib/unionHardPlanView` `hardPlanSheetOf` · `hardPlanLeftText`(⏹ 여기서 다시 짜지 말 것).
 *    🔴 보통/큰 표시는 걷었다(보스 줄 토글 · 결과 카드 크기 글자 — ⏹ 되살리기) — 크기 = 서버 판정 그대로 요청에 싣는다 ·
 *       🔑 판정 못 한 보스(`size === null`)만 그 「HP」 칸에 토글이 남는다(없으면 「계산」이 영영 잠긴다 · 고른 뒤에도 바꿀 수 있게 계속 보인다) · ⏹ 판정된 보스의 크기를 바꾸는 길.
 * 🔄 **UNION-HARD-PLAN-PICK(2026-12-05 · 사용자 — `-SHEET` 화면을 보고)** *「좌측은 멤버를 무조건 다 넣지말고 오른쪽에 있는 멤버를 선택하면 해당 멤버만 들어가게 하자.」* —
 *    오른쪽 표 「멤버」 칸의 체크박스(이름까지 라벨이 감싼다 · 머리 = 전체 체크박스 · 일부만 고르면 indeterminate)로 고른 멤버만 딜표 줄(🔴 오른쪽 표 차례 · ⏹ 고른 차례) ·
 *    계산 요청 칸 · 크기 셈에 든다 — 딜표 「남은 HP」 = HP − 보이는 줄 딜 합이어야 손그림의 «남은 피» 뜻이 산다(메인 판단 · 안 고른 멤버에게 배정되면 딜표에 없는 딜이 HP 를 깎는다).
 *    🔴 처음 = 아무도 안 고름(⏹ 저장된 칸이 있는 멤버를 미리 고르기) · 붙여넣기 · 「추가」로 생긴 줄도 안 고른 채 · 탭 전환엔 산다(부모 `hidden`) ·
 *    🗑 ~~새로고침하면 풀린다(⏹ 저장 — 저장 형식 변경은 사용자 결정 몫)~~ → 🔄 아래 `-KEEP`.
 *    🔑 고른 줄 · 고른 칸은 아래 «표 → 칸» 절 한 곳에서 한 번 만든다(딜표 · 요청 · 크기 셈이 같이 읽는다 · ⏹ 따로 거르기 — 갈라진다).
 *    🗑 ~~선택과 무관 = 입력 표 줄 · 칸(전부 보이고 전부 입력) · 저장(바뀐 칸 «전부») · 잘못된 칸 검사(어느 줄이든 빨간 테두리 + 저장 · 계산 잠김)~~ — 🔄 `-MODAL` 입력이 모달로 가고 저장은 모달 · 붙여넣기 · 「삭제」가 바로 한다 ·
 *       선택과 무관한 것 = 붙여넣기 · 크기 토글 · 🔄 `-MODAL` 칸 반영 토글(안 고른 멤버 칸도 토글된다).
 * 🔄 **UNION-HARD-PLAN-KEEP(2026-12-05 · 사용자)** *「새로고침해도 유지되어야해. DB 저장말고 웹 내에 저장되게 해줘.」* — 고른 멤버를 브라우저 `localStorage` 에(⏹ DB · 스키마) ·
 *    키 · 글자 = `lib/unionHardPlanView` ㉴(`HARD_PLAN_PICK_STORAGE_KEY` 한 곳 · 🔴 ⏹ `CALC_KEYS` · 값 = `{ unionId, seasonId, openids }` — 유니온 + 시즌 단위 · 지금 «보이는» 줄에 없는 openid 는 버린다) ·
 *    🔴 복원 = 마운트 뒤 한 번(effect · ⏹ 렌더 중 읽기) · 🔴 쓰기 = 사용자가 바꿀 때만(`choosePicked` — 체크박스 · 전체 체크박스 · 🔄 `-MODAL` 「삭제」 · 저장 뒤 사라진 멤버 걷기 · ⏹ 선택을 지켜보다 쓰는 effect — 마운트 첫 빈 집합이 저장본을 지운다) ·
 *    막힌 저장소 = `console.warn` 한 줄 · 화면은 메모리 선택으로 그대로 · 결과(배치)는 저장하지 않는다(복원 뒤 「계산」을 다시 누른다) · ⚠️ 값이 한 벌(마지막 유니온 · 시즌만).
 *    같은 항목에 사용자 요청 셋 더 — 이 탭의 속성 아이콘 0(딜표 머리 · 결과 카드) · 「멤버」 열 둘(오른쪽 표 · 딜표 첫 열) 왼쪽 정렬 · 보스 색 = 약점 속성(`hexOf`).
 * 🔄 **UNION-HARD-PLAN-ENTERED(2026-12-05 · 사용자 요청 셋 + 선택 한 번)** — ㉮ *「우측에서 멤버 체크했는데 좌측에 딜량이 들어가지않아.」* → 메인이 세 안으로 물어 **「넣은 딜 그대로」**:
 *    딜표 칸 = 고른 줄 × 보스의 저장된 칸 값 그대로(원천 = 계산 요청과 «같은» 고른 칸 — 아래 «표 → 칸» 절 · 🔄 `-MODAL` 미반영 칸은 빠진다 · 🗑 ~~저장 안 한 값도 바로 · 잘못된 칸 = 빈 칸~~ — 입력은 모달에서 바로 저장된다) ·
 *    남은 HP = HP − 보이는 칸 합 · 🔴 결과와 무관(계산 전 · 뒤 · 낡은 결과 모두 같은 값) — 배정은 결과 칸(보스 카드 · 「1단 배정」 · 「안 쓴 칸」)에서만 본다 ·
 *    ⏹ 고를 때마다 자동 계산 · 🗑 ~~⏹ 계산 전후로 칸이 바뀜~~(아래 `-ASSIGN` 가 뒤집었다) · ⏹ 결과 카드 · 「1단 배정」 빼기.
 * 🔄 **UNION-HARD-PLAN-ASSIGN(2026-12-08 · 사용자)** *「계산을 누르면 오른쪽에 등록된 멤버들의 딜량을 토대로 계산을 하는거야. 계산에 사용한 멤버는 체크표시하면 돼.」* + 선택 「딜표에 배정 반영」 —
 *    계산 요청 · 크기 셈 = 등록 멤버 전부 ∧ 반영 칸(`solveCells` · 고르기와 무관 · 🗑 `-PICK` 「고른 멤버만 · 안 고르면 잠김」) · 계산 성공 = 고르기를 쓴 멤버로(`choosePicked`) ·
 *    새 결과가 있으면 딜표 칸 = 1단 배정 딜 · 남은 HP = HP − 배정 합(🗑 `-ENTERED` 「결과와 무관」) · 결과가 낡으면 넣은 딜. 위 `-PICK` · `-ENTERED` 줄의 «요청 · 결과 무관» 부분은 이 줄이 이긴다.
 * 🔄 **UNION-HARD-PLAN-HIDE(2026-12-08 · 사용자)** *「계산 결과 칸이 2개 더 생기던데 그건 표기 안해도 돼.」* → 범위 «결과 칸 통째로» — 요약 · 「복사」 · 보스 카드 · 「1단 배정」 · 「안 쓴 칸」 0 ·
 *    배정은 딜표로만(`data-hard-plan-assigned` 표지) · 이 머리 주석의 결과 칸 · 복사 얘기는 걷힌 것의 이력이다 · ⏹ 되살리기.
 * 🔄 **UNION-HARD-PLAN-NEGRED · -USEDMARK · -AUTOSOLVE(2026-12-08 · 사용자)** — 음수 「남은 HP」 빨강 · 새 결과의 배정 칸 = 테두리(왼쪽 딜표 · 오른쪽 값 칸) ·
 *    결과가 있으면 반영 클릭 = 바로 다시 계산(위 `-MODAL` 「반영을 바꾸면 결과가 걷힌다」는 자동 계산이 끝나기 전 잠깐뿐이다).
 * 🔄 **UNION-HARD-PLAN-OVERKILL(2026-12-08 · 사용자)** — 🗑 여유율 % → 「오버딜」(억 · ±) — 목표 = HP + 오버딜 · 바꾸면 다시 계산 · 이 머리 주석의 「여유율」은 옛 이름이다.
 *    ㉯ *「그리고 좌측 칸이 스크롤 생기잖아. 우측을 좀 줄여서 스크롤 안생기게 해.」* → 두 열 12 : 13 · 입력 칸(최소 폭 4.5rem · 여백 · 글자 12px — 🔄 `-MODAL` 모달 칸) ·
 *       ⏹ 왼쪽 글자 · 여백 줄이기(요청은 «오른쪽을 줄여서») · ⏹ 두 열 기준 lg → xl · ⏹ 딜표 가로 스크롤 걷기(좁은 화면은 여전히 표만 가로 스크롤).
 *    ㉰ *「멤버 이름에 따라 칸이 늘었다 줄었다 하는데 고정으로 하고 이름이 길면 뒷부분은 ....으로 표기해.」* · *「멤버별 딜쪽도 마찬가지야」* →
 *       멤버 열 둘 = 셀 «안쪽» 고정 폭 블록(딜표 72px · 오른쪽 표 88px flex — ⚠️ 셀에 폭만 주면 nowrap 글자가 열을 다시 민다) + 이름 말줄임 · 이름 요소 `title` = 전체 이름.
 *    📐 폭 숫자 = 메인 실측(브라우저 복제 표 · 핸드오프 항목) — 그물은 클래스만 잰다(⏹ jsdom 으로 폭 재기).
 * 🔄 **UNION-HARD-PLAN-TRIM(2026-12-05 · 사용자 — `-ENTERED` 실화면 캡처 둘)** *「첫번째 이미지에선 억이라는 단위는 빼줘. 두번째 이미지에선 칸 부분 빼줘.」* —
 *    ㉮ 이 탭 화면의 «값 글자»(딜표 칸 · HP · 남은 HP · 결과 요약 · 보스 카드 · 「1단 배정」 · 「안 쓴 칸」 칩 · 🔄 `-MODAL` 오른쪽 표 값 칸) = 단위 없는 억 숫자 — 한 곳 `lib/unionHardPlanView` `hardPlanEokText`
 *       (`formatKoreanBillion` 글자에서 끝 「억」만 뺀 것 — 숫자는 한 글자도 안 바뀐다 · ⏹ 자리마다 「억」 걷기 · ⏹ `formatKoreanBillion` 수정 — 사이트 공용) ·
 *       🔴 「억」이 남는 자리 둘 — 입력 칸 안 「억」 라벨(«100 = 100억» 을 알리는 유일한 자리 · 라벨은 떼지 않는다 · 🔄 `-MODAL` 모달 칸) · 「복사」 글(화면 밖 공지에서 읽힌다 — `hardPlanCopyText`) ·
 *       ⏭ 결과 칸까지 넓힌 건 메인 판단(«빼줘 = 그 탭 안의 같은 요소 전부») — 사용자가 결과엔 「억」을 원하면 그 자리만 되돌린다.
 *    ㉯ 오른쪽 표 맨 오른쪽 「칸」 열(채운 칸 수) 🗑 — 머리 · 줄 칸 · 그 수 셈을 걷었다 · 폭은 그대로(표 `w-full` — 빈 자리를 칸들이 나눠 갖는다) ·
 *       🔴 「안 쓴 칸」 표의 「칸」 열은 다른 요소다(그 멤버의 안 쓴 칸 칩 목록 = 그 표의 본문 — ⏹ 걷기).
 * 🔄 **UNION-HARD-PLAN-MODAL(2026-12-07 · 사용자)** *「하드 계획 탭에서 추가 버튼과 입력하는 모달 팝업창을 따로 만들자. 추가된 멤버는 삭제도 가능해야해. 오른쪽에 멤버별 딜쪽을 추가한 멤버만 표기되게 하자.
 *    그리고 멤버를 클릭하면 해당 멤버의 3보스별 딜량을 계산하면 되고 각 딜량을 클릭해서 반영/미반영 할 수 있게 해줘. 그리고 해당 멤버를 클릭하면 계산에서 제외도 하는 기능을 만들어줘.」*
 *    + 메인이 물은 셋(㉠ 반영 토글 자리 = 오른쪽 칸 · ㉡ 반영 = 새로고침 뒤에도 유지 · ㉢ 넣을 때 칸 = 전부 반영) —
 *    ① 오른쪽 줄 = **추가한 멤버만**(저장된 칸이 하나라도 있는 멤버 · 차례 = `rows` 그대로 · ⏹ 기록 멤버 전부) · 칸 = 읽기 전용 값(`hardPlanEokText` · 칸 없음 = 빈 칸) ·
 *       🗑 줄마다 입력 칸 · 「저장」 · 표 아래 「멤버 추가」 줄 · 바뀐 칸 셈 · 오른쪽 잘못된 칸 셈 · 머리 버튼 = 「추가」 · 「붙여넣기」.
 *    ② 멤버 클릭 = 계산 포함/제외 = `-PICK` 체크박스 그대로 — 전체 체크박스 · 복원의 기준 = «보이는 줄»(칸 없는 멤버는 고른 집합에서 빠진다).
 *    ③ 「추가」 모달(`Dialog` · 붙여넣기 팝업과 같은 결) — 이름 1 + 보스 5(억 글자 · `CELL_IN` + 「억」 라벨 · 억 → 원 = `hardMockEokToWon` 한 곳) ·
 *       🔴 이름 → 멤버 = 붙여넣기와 «같은» 매칭(`hardPlanMemberOf` → `unionHardMock` `hardMockMemberOf` · 별칭 · 동명이인 = 오류 · 모르는 이름 = `manual:` · ⏹ 사본) ·
 *       이름 칸 목록 = 아직 추가 안 한 기록 멤버 이름(값 컨트롤 · 🔄 `UNION-HARD-PLAN-NAMELIST` 2026-12-08 사용자 「select 박스가 화면 디자인하고 안어울리니 수정해」 —
 *       🗑 브라우저 `datalist`(둥근 흰 팝업 · 꾸밀 수 없다) → 사이트 결 목록(각진 테두리 · `bg-surface` · 호버 `bg-brand-soft` · 약점 목록과 같은 결) · 친 글자로 거른다 · ↑ ↓ Enter Esc) · 이미 추가된 멤버 = 모달 안 오류 한 줄 · 칸 전부 빔 · 잘못된 칸(빨간 테두리) = 「추가」 잠김 ·
 *       🔴 「추가」 = 바로 DB 저장(`saveUnionHardMocks` · 채운 칸만 · 닉네임 = 매칭 이름) → 저장본을 돌려받은 칸으로 · 모달 닫음 / 실패 = 모달 안 빨간 한 줄(입력 그대로) · 새 멤버 = 안 고른 채 · 칸 = 전부 반영.
 *    ④ 줄 끝 「수정」 · 「삭제」(작은 버튼 · 강조 없음) — 「삭제」 = 그 멤버 저장된 칸 전부 `damage: null` 한 묶음(확인 대화상자 없음 · 실패 = 오른쪽 빨간 한 줄) ·
 *       「수정」(🔑 메인 판단 — 입력 칸이 모달로 가서 값을 고칠 길이 따로 없다) = 같은 모달(이름 고정 · 저장된 값을 억 글자로 채움 · 발 「저장」) → 저장본과 다른 칸만(빈 칸 = 지우기) · 다섯 다 빔 · 바뀐 칸 0 = 잠김.
 *    ⑤ 오른쪽 값 칸 클릭 = 반영/미반영(값 있는 칸만 `button` · `aria-pressed` · 미반영 = `text-ink-muted` + 취소선 · ⏹ 새 색) — 🔴 반영은 «표 → 칸» 절 한 곳에서 거른다
 *       (계산에 드는 칸 = 고른 멤버 ∧ 반영 칸 ⇒ 딜표 칸 · 남은 HP · 계산 요청 · 크기 셈이 같은 집합 · ⏹ 따로 거르기) · 반영은 고르기와 독립.
 *    ⑥ 반영 저장 = 브라우저 `localStorage` 새 키(`HARD_PLAN_OFF_STORAGE_KEY` · 값 = 미반영 칸 키 · 읽기 = ㉵ `hardPlanOffOf` — 저장된 칸이 아닌 키는 버린다) ·
 *       🔴 복원 = 고른 멤버 복원 effect 자리(마운트 뒤 한 번) · 🔴 쓰기 = 사용자가 바꿀 때만(`chooseOff` — 칸 클릭 · 저장 뒤 사라진 칸 걷기 · ⏹ 지켜보다 쓰는 effect).
 *       🔑 저장(모달 · 붙여넣기 · 「삭제」) 뒤 걷기 = 고른 집합 · 미반영 집합에서 이제 저장본에 없는 멤버 · 칸을 뺀다 — 집합이 «바뀔 때만» 쓴다(바뀐 게 없으면 쓰기 0).
 *    ⑦ 붙여넣기 「적용」 = 붙인 칸을 바로 DB 저장(빈 셀 = 그 칸 지우기 · 실패 = 팝업 안 빨간 한 줄) · 🗑 ~~«저장은 따로» — 칸에 채우고 「저장」~~.
 *    ⑧ 왼쪽(딜표 · 여유율 · 「계산」 · 결과 · 복사) 무변경 — 원천만 ⑤ 의 칸 · 반영을 바꾸면 요청 글자가 바뀌어 결과가 걷힌다.
 *    ⏹ 반영 토글을 왼쪽 딜표에서 · 멤버당 반영 3칸 제한 · 처음 전부 미반영 · 반영 상태를 DB · 스키마에 · 저장 액션 · 계산 모듈 수정 · 화면 안내 문구. ⚠️ 오른쪽 열 폭 실측은 메인 몫.
 * 🔄 **UNION-HARD-PLAN-STAGE(2026-12-08 · 사용자)** *「좌측에서 하드는 1~3단계 선택 … 단계별 HP … 보스 남은 HP 는 유니온레이드 최신 동기화 때 맞춰 연동 … HP 와 보스 이름 직접 수정(INPUT 칸처럼)」*
 *    + 선택(남은 HP 줄 = 그대로 · 계산 목표 = HP 칸 값 · 고친 값 = 브라우저 저장) · 🔄 같은 날 사용자 *「잠시 동기화에 따른 보스피 연동은 빼자. 그냥 기본값은 보스 1~3단계 풀 HP를 넣고, 수동으로 수정해서 반영해서 쓰도록 하자.」*
 *    (🗑 동기화 진행 → 처음 단계 · HP 칸 기본값 — ⏹ 사용자 결정 없이 되살리기) —
 *    ① 머리 단계 버튼 1·2·3(처음 = 1단계 · 저장 안 함) ·
 *    ② 딜표 「HP」 칸 = 입력(억 글자 · 기본 = 그 단계 · 크기의 풀 HP(`stageHp`) · 고친 값 = 단계 × 속성마다) · 못 읽는 칸 = 빨간 테두리 + 「계산」 잠김 ·
 *       비우고 나가면 고친 값이 지워져 기본값으로 돌아간다 · 🔴 HP 0 보스는 계산 요청에서 빠진다(전부 0 = 「계산」 잠김) · 「남은 HP」 = HP 칸 − 보이는 칸 합(`hardPlanSheetOf` 그대로) ·
 *    ③ 딜표 머리 보스 이름 = 입력(표시만 · 🔴 요청 이름은 원래 이름 — 이름을 고쳐도 결과가 안 걷힌다) · 비우고 나가면 원래 이름 ·
 *    ④ 고친 HP · 이름 = 브라우저 저장(㉷ `HARD_PLAN_EDIT_STORAGE_KEY` · 복원 = 마운트 뒤 한 번 · 쓰기 = `chooseEdits` 한 곳) ·
 *    🔄 ③ 이름 칸은 아래 `-BOSSCFG` 설정 칸으로 옮겼다(딜표 머리 = 글자).
 *    ⑤ 결과가 있으면 단계 · HP 칸을 바꿀 때 다시 계산(`-AUTOSOLVE` 같은 길) · 크기 토글은 남는다(단계 HP 기본값을 고른다).
 * 🔄 **UNION-HARD-PLAN-BOSSCFG(2026-12-08 · 사용자)** *「탭과 카드칸 사이에 보스별 순서, 속성, 이름을 설정하는 칸을 만들어줘. 그리고 거기서 설정한대로 좌우측 카드칸의 보스이름쪽에 반영되도록 해.」*
 *    + 선택 둘(속성 = 표시만 · 이름 칸 = 설정 칸으로 옮김) + 같은 날 *「속성 말고 약점이라고 표기하고 select 박스엔 속성별 아이콘도 같이」* · *「시즌47 문구 제거」* —
 *    두 카드 위 «보스 설정» 칸(보스마다 ◀ ▶ 순서 · 「약점」 고르기(아이콘 + 이름 목록 — 네이티브 select 는 아이콘을 못 그려 버튼 목록) · 이름 입력) →
 *    딜표 · 오른쪽 표 · 「추가」 모달의 열 차례 · 머리 이름 · 머리 색(= 고른 약점 속성색 · 기본 = 원래 약점 `hexOf`). 🔴 칸 · 저장 · 계산 요청은 원래 속성 · 원래 이름 · 원래 차례(⏹ 표시 설정으로 결과가 걷히기 · 칸 키 바꾸기) ·
 *    저장 = 같은 브라우저 저장본(㉷ `order` · `elements` · `names`).
 * 🔄 **UNION-HARD-PLAN-NOPASTE · -MASK(2026-12-08 · 사용자)** *「우측 카드칸에서 붙여넣기 버튼은 제거해.」* — 버튼 · 팝업 · 처리기를 걷었다(파서 `parseHardMockPaste` 는 lib 에 남는다 ·
 *    이 머리 주석의 붙여넣기 얘기는 걷힌 것의 이력) · *「좌측 카드칸에서 멤버 이름은 마스킹 처리 해줘. 앞자리2칸만 빼고 · 2자리인경우엔 뒤에만」* — 딜표 이름만 `hardPlanMaskName`.
 * 🔴 규칙은 순수 모듈 두 벌이 든다 — 입력 검사 · 붙여넣기 · 이름 매칭 · 억 환산 = `lib/unionHardMock` · 탭 자료 · 계산 요청 · 결과 읽기 · 복사 글 · 저장 글자 = `lib/unionHardPlanView`(⏹ 여기서 다시 짜지 말 것).
 * 🔴 계산 모듈(`lib/unionHardPlan`)은 **`import type` 만** — 값(1단 HP · 가드 상수 · 큰/보통 판정)은 서버 페이지가 `data` 로 넘긴다(wasm 로더가 이 청크에 안 실리게 · `test-union-hard-plan-ui` ④ 가 전이 import 로 잰다).
 * 🔴 화면엔 값과 컨트롤만(⏹ 안내 문구 — 사용자 반복 기각) · 라벨은 떼지 않는다 · 색은 토큰 + 🔄 `-KEEP` 약점 속성색(보스 색 = 그 보스에 우월인 속성 · `ELEMENT_COLOR` 권위 · ⏹ 새 색 맵 · 🗑 ~~보스 자기 속성색~~) — 다크 · 라이트 둘 다 토큰이 따라온다.
 * 🔑 결과는 «그 결과를 낸 요청»과 지금 표가 같을 때만 보인다(요청 글자 대조) — 칸 · 반영 · 고르기 · 토글 · 여유율을 바꾸면 결과가 걷힌다(⏹ 낡은 배치를 복사해 공지하는 사고). 되돌리면 다시 보인다.
 * 🔑 저장 = 🔄 `-MODAL` 모달 「추가」(채운 칸) · 「수정」(바뀐 칸 · 빈 칸 = 지우기) · 「삭제」(그 멤버 칸 전부 null) · 붙여넣기 「적용」(붙인 칸) — 다 바로 · 원 단위 글자로 ·
 *    🗑 ~~저장은 «바뀐 칸만» · 계산은 표 «그대로»(저장 안 한 값도)~~ · 계산은 저장본의 고른 · 반영 칸만 보낸다.
 * 🔑 이 컴포넌트는 탭을 떠나도 «안 내린다»(부모가 `hidden` 으로 감춘다 — 결과 · 여는 중인 팝업이 탭 전환에 안 날아간다 · 부모 상태는 안 건드린다).
 * 그물 = `scripts/test-union-hard-plan-ui.tsx`(jsdom · 이 원문을 서버 액션만 가짜로 올린다 · 돌연변이).
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { saveUnionHardMocks, solveUnionHardPlan } from "@/actions/unionHardPlan";
import { Surface } from "@/components/ui/Surface";
import { Button, Segmented } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Field";
import { ELEMENT_COLOR, ELEMENT_COLOR_FALLBACK, ELEMENT_ICON } from "@/lib/constants";
import { elementKeyOf, unionElementLabel, weakElementOf } from "@/lib/unionElement";
import {
  hardMockCellKey, hardMockEokToWon, hardMockNicknameOf, hardMockWonToEok,
  type HardMockCellInput, type HardMockView,
} from "@/lib/unionHardMock";
import { hardDupIndexOf, hardDupOpenidOf } from "@/lib/unionHardDup";
import {
  hardPlanEokText, hardPlanFail, hardPlanLeftText, hardPlanLoadOf, hardPlanMemberOf, hardPlanOverkillTextOf, hardPlanOffText,
  hardPlanMaskName, hardPlanPickOf, hardPlanPickText, hardPlanRowsOf, hardPlanSheetOf,
  hardPlanAssignedCellsOf, hardPlanUsedMembersOf,
  hardPlanBossNameOf, hardPlanEditsOf, hardPlanEditsText, hardPlanHpEditKey, hardPlanHpWonOf, hardPlanMovedOrder, hardPlanNoEdits, hardPlanOrderedOf, HARD_PLAN_WEAK_KEYS, HARD_PLAN_GRADES,
  HARD_PLAN_EDIT_STORAGE_KEY, HARD_PLAN_PICK_STORAGE_KEY,
  HARD_PLAN_RESULT_STORAGE_KEY, hardPlanResultOf, hardPlanResultText, HARD_PLAN_CHOSEN_STORAGE_KEY, hardPlanChosenOf,
  type HardPlanEdits, type HardPlanGrade, type HardPlanRequestBoss, type HardPlanRow, type HardPlanSolveInput, type HardPlanTabData, type HardPlanView,
} from "@/lib/unionHardPlanView";
import type { HardBossClass } from "@/lib/unionHardPlan";

/** 액션 «호출» 자체가 던졌을 때(서버 재시작 · 연결 끊김 — 액션은 실패도 결과로 준다) — 덱편성 화면과 같은 글자. */
const CALL_FAIL_TEXT = "서버 응답을 받지 못했습니다.";
/** 칸 입력 규격 — 덱편성 · 솔로레이드 딜 칸(`IN`)과 같은 면 · 초점 · 높이 36 · 오른쪽에 「억」 라벨 자리(`pr-5`) · 테두리 색은 칸마다(정상 · 잘못).
 *  🔄 `UNION-HARD-PLAN-ENTERED` ㉯ 오른쪽을 좁혔다(사용자 「우측을 좀 줄여서 스크롤 안생기게 해」) — 최소 폭 4.5rem · 왼쪽 여백 1.5 · 라벨 자리 5 · 글자 12px · 글꼴 `font-mono` 그대로
 *     (🗑 ~~최소 폭 5.5rem · 왼쪽 2 · 라벨 자리 7 · 13px~~) · ⚠️ 한 칸 1,000억 이상(「1,234.56」 8글자)은 좁은 칸에서 글자 끝이 잘린다(값은 그대로 · 포커스하면 보인다).
 *  🔄 `UNION-HARD-PLAN-MODAL` — 칸은 「추가」 · 「수정」 모달 안에만 있다(🗑 ~~오른쪽 표 줄마다~~ · 같은 부품 그대로). */
const CELL_IN =
  "h-9 w-full min-w-[4.5rem] rounded-control border bg-surface pl-1.5 pr-5 text-right font-mono text-[12px] tabular-nums text-ink transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25";
/** 🔄 `-MODAL` ⑤ 오른쪽 값 칸(반영 토글) — 글자 버튼 · 강조 없음(호버 = 브랜드 옅은 면 — 솔로레이드 줄 버튼 결) · 반영/미반영 글자색은 칸마다(⏹ 새 색). */
const VAL_BTN =
  "w-full rounded-none border px-1 py-1 text-center text-[12px] tabular-nums transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25";
/** 🔄 `-MODAL` ④ 줄 끝 「수정」 · 「삭제」 — 솔로레이드 기록 줄 버튼 결(작은 글자 버튼 · 강조 없음 · 호버만 다르다 — 삭제 = 빨강 옅은 면). */
const ROW_BTN = "rounded-none px-1.5 py-1 text-[11px] font-semibold text-ink-soft transition-colors disabled:opacity-45";
/** 보통/큰 토글 — 🔄 `-SHEET`: 서버가 판정 못 한 보스(`size === null`)의 딜표 「HP」 칸에만 쓴다(⏹ 판정된 보스 · 결과 카드 크기 글자). */
const SIZE_OPTIONS: { code: HardBossClass; label: string }[] = [
  { code: "normal", label: "보통" },
  { code: "big", label: "큰" },
];
/** 🆕 `-STAGE` ① 단계 버튼. */
const STAGE_OPTIONS: { code: "1" | "2" | "3"; label: string }[] = [
  { code: "1", label: "1단계" },
  { code: "2", label: "2단계" },
  { code: "3", label: "3단계" },
];
/** 🆕 `-STAGE` 딜표 머리 · HP 칸 입력 — 표 글자 크기 · 가운데 정렬 · 테두리 색은 칸마다(정상 · 잘못). */
const SHEET_IN = "h-7 w-full min-w-[3.5rem] rounded-none border bg-surface px-1 text-center text-[12px] tabular-nums text-ink focus:border-brand focus:outline-none";
/** 🔄 `-PICK` 고르기 체크박스 결 — 기존 체크박스(`components/NikkeForm.tsx` 「Pilgrim」)와 같은 크기 · 모서리 · 테두리 · 강조색(⏹ 새 색).
 *  🔄 `-ENTERED` + `shrink-0` — 「멤버」 칸 고정 폭 flex 안에서 체크박스는 안 줄어든다(긴 이름이 먼저 잘린다 · 모양은 그대로). */
const PICK_BOX = "h-4 w-4 shrink-0 rounded-none border-line accent-brand";
/** 🔄 `-PICK` 체크박스 + 글자를 감싸는 라벨 — 글자를 눌러도 토글(같은 줄의 「수동」 표시와 세로 가운데 · 🔄 `-KEEP` 칸은 왼쪽 정렬 — 체크박스가 세로 한 줄에 선다).
 *  🔄 `-ENTERED` + `min-w-0` — 고정 폭 flex 안에서 라벨이 줄어들 수 있어야 그 안의 이름 말줄임이 산다(없으면 라벨이 이름 길이만큼 버텨 「수동」 · 칸 밖으로 민다). */
const PICK_LABEL = "inline-flex min-w-0 cursor-pointer items-center gap-1.5 align-middle";

/** 🔄 `UNION-HARD-PLAN-KEEP` ⑪ — 이 탭의 보스 색 = 그 보스의 **약점 속성**(= 그 보스에 우월인 니케 속성) 색(사용자 「하드계획 탭에선 보스별 색상을 약점 속성으로 표기해줘」 2026-12-05 ·
 *  ⏹ 보스 자기 속성으로 되돌리기 · 이 탭 밖(보스 탭 · 계산기 · 멤버 상세)의 색은 그대로). 짝은 기존 사슬만 잇는다 — 코드 → 보스 속성(`unionElementLabel`) →
 *  약점(`weakElementOf` · `ELEMENT_WEAK_TO` 한 곳) → 공통 키(`elementKeyOf`) → `ELEMENT_COLOR`(⏹ 새 짝 표 · 새 색 맵) · 모르는 코드 = `ELEMENT_COLOR_FALLBACK`. */
const weakKeyOf = (elementId: string) => elementKeyOf(weakElementOf(unionElementLabel(elementId)));
const hexOf = (elementId: string) => ELEMENT_COLOR[weakKeyOf(elementId)]?.hex ?? ELEMENT_COLOR_FALLBACK.hex;
/* 🆕 `-BOSSCFG` 보스의 원래 약점 키 = 위 `weakKeyOf`(`hexOf` 와 한 사슬). */
/** 🆕 `-BOSSCFG` 약점 목록 — 키 · 한글 이름(공통 키 ← 이름 사슬을 거꾸로 — ⏹ 새 이름 표) · 아이콘(`ELEMENT_ICON`). */
const WEAK_LABEL: Record<string, string> = Object.fromEntries(
  ["작열", "수냉", "풍압", "전격", "철갑"].map((label) => [elementKeyOf(label), label]),
);
/* 🔄 `UNION-HARD-PLAN-KEEP` ⑥ · 🔄 `-MODAL` ⑥ — 브라우저 저장 글자 읽기 · 쓰기(`localStorage` · 키 · 글자 규칙 = `lib/unionHardPlanView` ㉴ 고른 멤버 · ㉵ 미반영 칸).
   막힌 곳(사생활 모드 · 용량 · 저장소 접근 금지)은 `console.warn` 한 줄만 — 화면은 메모리 상태로 그대로 돈다(⏹ 안내 문구 · 빨간 줄).
   🔴 렌더 중에 부르지 말 것(서버엔 `localStorage` 가 없다 · 첫 클라이언트 렌더와 갈라져 하이드레이션 경고) — 복원 effect · 사용자 처리기에서만. */
function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    console.warn("[UNION-HARD-PLAN] 저장소 읽기 실패", key, e);
    return null;
  }
}
function writeStored(key: string, text: string): void {
  try {
    window.localStorage.setItem(key, text);
  } catch (e) {
    console.warn("[UNION-HARD-PLAN] 저장소 쓰기 실패", key, e);
  }
}

/** 🆕 `UNION-HARD-PLAN-EXCLUDE`(2026-12-09 · 사용자 「멤버별 딜에서 제외 기능」 · nikke-union-tetris 전용) — 제외한 멤버(openid) 저장 키 · 글자 모양 = ㉴ 고른 멤버와 같다(`hardPlanPickText` · `hardPlanPickOf`). */
const EXCLUDE_STORAGE_KEY = "nikke_union_tetris_excluded_v1";
/** 🆕 `UNION-HARD-PLAN-FORCED`(2026-12-09 · 사용자 「이 멤버는 무조건 포함」 + 선택 «입력한 칸 전부 사용» · «같은 이름이면 그 줄을 꼭») — 필수 멤버(openid) 저장 키 · 글자 모양 = ㉴ 와 같다. */
const FORCED_STORAGE_KEY = "nikke_union_tetris_forced_v1";

/** 🆕 `-REMAIN` 억 글자 부호 뒤집기(목표 남은 HP ↔ 오버딜) — 빈 칸 = 빈 칸 · 「-」 만 = 「-」(못 읽는 글자 그대로) · 「0」 ↔ 「-0」(둘 다 0). */
function flipSign(t: string): string {
  const s = t.trim();
  if (s === "" || s === "-") return s;
  return s.startsWith("-") ? s.slice(1) : `-${s}`;
}

type Err = { text: string; issues: string[] };
/** 🔄 `-MODAL` ③ · ④ 모달 상태 — `values` = 보스(속성 코드) → 억 글자(친 그대로) · `error` = 저장 실패 한 줄(입력을 바꾸면 걷힌다). 「수정」은 `openid` · `name` 이 고정이다. */
type Editor = { mode: "add" | "edit"; openid: string | null; name: string; values: Record<string, string>; error: string | null };

export function UnionHardPlanTab({ data }: { data: HardPlanTabData }) {
  const { unionId, seasonId, bosses: dataBosses, limits } = data;
  const [rows, setRows] = useState<HardPlanRow[]>(data.rows);
  /** 🔄 `-MODAL` 저장본(그 시즌 칸 전부 · 원) — 저장이 성공할 때마다 액션이 돌려준 칸으로 통째 바뀐다(⏹ 화면에서 칸을 고쳐 들기). */
  const [savedList, setSavedList] = useState<HardMockView[]>(data.saved);
  const [sizes, setSizes] = useState<Record<string, HardBossClass | null>>(() => Object.fromEntries(dataBosses.map((b) => [b.elementId, b.size])));
  /** 🔄 `UNION-HARD-PLAN-OVERKILL`(2026-12-08 · 🗑 ~~여유율 %~~) — 오버딜 칸 글자(억 · 앞 「-」 허용 · 처음 「0」). */
  /** 🆕 `UNION-HARD-PLAN-REMAIN`(2026-12-09 · 사용자 「오버딜 말고 남은 HP라고 표현하고 -30억 하면 -30억 정도로 계산」 + 이름 «목표 남은 HP») —
   *  칸 글자 = 목표 남은 HP(억 · −30 = 남은 HP −30억 내외) · 계산 · 저장은 그대로 «오버딜» 글자(부호만 뒤집는다 — `overkillText`) ⇒ 옛 저장 결과도 그대로 읽힌다. */
  const [remainText, setRemainText] = useState("0");
  const overkillText = flipSign(remainText);
  /** 🆕 `-STAGE` ① 고른 단계(처음 = 1단계 · 저장 안 함). */
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  /** 🆕 `-STAGE` ②③ 고친 HP(단계 × 속성 → 억 글자 · 친 그대로) · 이름(속성 → 글자) — 없으면 기본값 · 복원 = 마운트 뒤 · 쓰기 = `chooseEdits`. */
  const [edits, setEdits] = useState<HardPlanEdits>(hardPlanNoEdits);
  /** 🆕 `-BOSSCFG` 화면 열 차례(설정 칸 순서) — 🔴 칸 · 크기 · HP 는 속성 코드로 잇는다(차례와 무관) · 계산 요청 보스는 `dataBosses` 차례(⏹ 순서를 바꿔 결과가 걷히기). */
  const bosses = hardPlanOrderedOf(dataBosses, edits.order);
  /** 🆕 `-BOSSCFG` 보이는 이름(설정한 이름 · 못 쓰는 글자면 원래 이름) · 머리 색(설정한 속성의 약점 속성색 — 표시만). */
  const shownName = (b: { elementId: string; name: string }) => hardPlanBossNameOf(edits.names[b.elementId]) ?? b.name;
  const colorOf = (elementId: string) => {
    const weak = edits.elements[elementId];
    return weak ? ELEMENT_COLOR[weak]?.hex ?? hexOf(elementId) : hexOf(elementId);
  };
  /** 🆕 `-BOSSCFG` 열린 약점 목록(보스 속성 코드 · 하나만). */
  const [weakOpen, setWeakOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<"write" | "solve" | null>(null);
  /** 실패 글자 — 오른쪽 열(🔄 `-MODAL` 「삭제」 실패) · 계산 쪽은 왼쪽 열 · 모달 · 붙여넣기 실패는 그 팝업 안. */
  const [inputError, setInputError] = useState<string | null>(null);
  const [calcError, setCalcError] = useState<Err | null>(null);
  const [result, setResult] = useState<{ key: string; plan: HardPlanView } | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  /** 🔄 `-PICK` 고른 멤버(openid) — 🔴 처음(저장본 없음) = 아무도 안 고름 · 새 줄(붙여넣기 · 「추가」)도 안 고른 채 · 탭 전환엔 산다 ·
   *  🔄 `-KEEP` 새로고침에도 산다(브라우저 저장 — 아래 복원 effect · `choosePicked` · 🗑 ~~저장하지 않는다(새로고침하면 풀린다)~~). */
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set<string>());
  /** 🔄 `-MODAL` 미반영 칸(칸 키) — 처음 = 빈 집합(전부 반영) · 새로고침에도 산다(아래 복원 effect · `chooseOff`). */
  /** 🆕 `UNION-HARD-PLAN-CHOOSE` 포함 칸(칸 키 · 테두리 = 이 집합) — `null` = 아직 손댄 적도 계산한 적도 없음(그땐 고른 멤버의 값 칸 전부) ·
   *  계산 성공 = 1단 배정 칸으로 바뀐다 · 칸 클릭 = 그 칸만 넣고 뺀다(🔴 다시 계산하지 않는다 — 사용자 선택 «손으로 고치기») · 새로고침에도 산다(복원 effect · `chooseChosen`).
   *  🗑 ~~`-MODAL` ⑤ 미반영 칸(`off` · 취소선 · 계산 요청에서 빼기 · 누르면 자동 재계산)~~ — 사용자 선택 «미반영 없앤다». */
  const [chosen, setChosen] = useState<ReadonlySet<string> | null>(null);
  /** 🆕 `-EXCLUDE` 제외한 멤버(openid) — 계산 요청 · 크기 셈에서 빠진다 · 고르기 · 칸 토글이 잠긴다 · 새로고침에도 산다(복원 effect · `chooseExcluded`). */
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(() => new Set<string>());
  /** 🆕 `-FORCED` 필수 멤버(openid) — 그 줄의 칸을 계산 전에 전부 배정한다(워커 `solveHardPlanForced`) · 제외와 함께 못 켠다 · 같은 이름은 한 줄만 · 새로고침에도 산다. */
  const [forced, setForced] = useState<ReadonlySet<string>>(() => new Set<string>());
  const listId = useId();
  /** 🔄 `-MODAL` 저장 «뒤» 걷기가 읽는 지금 집합 — 저장을 기다리는 사이 사용자가 바꾼 고르기 · 반영을 옛 집합으로 덮지 않게(처리기 닫힘의 값은 누른 때의 것이다). */
  const latest = useRef({ picked, chosen });
  useEffect(() => {
    latest.current = { picked, chosen };
  });


  /* ── 표 → 칸(저장본 원 · 🔄 `-MODAL` 보이는 줄 = 추가한 멤버 · 반영) · 크기 ── */
  const keyOf = (openid: string, elementId: string) => hardMockCellKey({ openid, elementId });
  const saved = new Map(savedList.map((c) => [hardMockCellKey(c), c.damage] as const));
  /* 🔄 `-MODAL` ① 보이는 줄 = 저장된 칸이 하나라도 있는 멤버(차례 = `rows` 그대로 · ⏹ 기록 멤버 전부 — 사용자 「추가한 멤버만 표기」). */
  const shownIds = new Set(savedList.map((c) => c.openid));
  const shownRows = rows.filter((r) => shownIds.has(r.openid));
  const cells = shownRows.flatMap((r) =>
    dataBosses.map((b) => {
      const key = keyOf(r.openid, b.elementId);
      return { key, openid: r.openid, nickname: r.nickname, elementId: b.elementId, won: saved.get(key) ?? null };
    }));
  /* 🔄 `-PICK` 고른 줄 · 고른 칸 — 🔴 여기 한 곳에서 만든다(⏹ 따로 거르기 — 갈라진다) · 차례 = 오른쪽 표 차례(⏹ 고른 차례) · 🔄 `-ASSIGN` 이제 딜표만 읽는다(계산 요청 · 크기 셈 = 아래 `solveCells`).
     🔄 `-MODAL` ⑤ 반영도 «여기 한 곳» — 고른 칸 · `solveCells` 둘 다 미반영 칸을 뺀다(⏹ 딜표만 · 요청만 거르기) · 딜표 줄은 고른 멤버 그대로(칸이 다 미반영이면 빈 줄).
     🔄 `-ENTERED` 딜표 «칸» = 결과가 없거나 낡으면 이 고른 칸(넣은 딜) · 새 결과가 있으면 배정 칸(`-ASSIGN`). */
  const pickedRows = shownRows.filter((r) => picked.has(r.openid));
  const pickedCells = cells.filter((c) => picked.has(c.openid) && c.won !== null);
  /* 🆕 `-CHOOSE` 포함 칸 = 손댄 집합(저장된 값 칸만) · 없으면 고른 멤버의 값 칸 — 🔴 딜표 칸 · 남은 HP · 양쪽 테두리가 이 한 벌을 읽는다(⏹ 결과 배정을 따로 읽기 — 손으로 고친 게 안 보인다). */
  const includedCells = chosen === null ? pickedCells : cells.filter((c) => c.won !== null && chosen.has(c.key));
  const includedKeys = new Set(includedCells.map((c) => c.key));
  /* 🔄 `UNION-HARD-PLAN-ASSIGN`(2026-12-08 · 사용자 「계산을 누르면 오른쪽에 등록된 멤버들의 딜량을 토대로 계산」) — 🔴 계산 요청 · 크기 셈 = 오른쪽 «등록된 멤버 전부» ∧ 반영 칸(고르기와 무관) ·
     🗑 ~~고른 멤버 ∧ 반영 칸(`-PICK` · 아무도 안 고르면 「계산」 잠김)~~. 고르기(체크)는 이제 «계산에 쓴 멤버» 표시 + 딜표 줄이다(계산이 성공하면 쓴 멤버로 바뀐다 — `solve`). */
  /* 🆕 `-EXCLUDE` 제외한 멤버의 칸은 계산 요청 · 크기 셈에서 뺀다. */
  const solveCells = cells.filter((c) => !excluded.has(c.openid));
  const load = hardPlanLoadOf(solveCells.map((c) => ({ openid: c.openid, damage: c.won ?? null })));
  const overLimit = load.members > limits.members || load.cells > limits.cells;
  const overkill = hardPlanOverkillTextOf(overkillText);
  /* 🆕 `-STAGE` ② 보스마다 HP 칸 — 기본 = 고른 단계 · 크기의 풀 HP(`stageHp` · 크기 미정 = 빈 칸) · 고친 글자가 있으면 그 글자(`hardPlanHpWonOf` — 빈 칸 = `null` · 못 읽음 = `undefined`).
     🔴 딜표 HP · 남은 HP · 계산 요청이 이 한 벌을 읽는다(⏹ 따로 짜기). */
  /* 🆕 `UNION-HARD-PLAN-GRADE` 보스 크기 = 고른 등급의 크기(로드 = 보통 · 타일런트 · 헬레틱 = 큰) · 안 고른 보스 = 받은 크기(`sizes`). */
  const sizeOf = (elementId: string): HardBossClass | null =>
    HARD_PLAN_GRADES.find((g) => g.code === edits.grades[elementId])?.size ?? sizes[elementId] ?? null;
  const gradeOf = (elementId: string): HardPlanGrade | null =>
    edits.grades[elementId] ?? (sizes[elementId] === "normal" ? "lord" : sizes[elementId] === "big" ? "tyrant" : null);
  const hpCells = bosses.map((b) => {
    const sz = sizeOf(b.elementId);
    const fallback = sz ? data.stageHp[sz]?.[stage - 1] ?? null : null;
    const typed = edits.hp[hardPlanHpEditKey(stage, b.elementId)];
    return {
      text: typed ?? (fallback === null ? "" : hardPlanEokText(fallback)),
      won: typed === undefined ? fallback : hardPlanHpWonOf(typed),
    };
  });
  const hpReady = hpCells.every((h) => typeof h.won === "string");
  /* 🔴 HP 0 보스(0 으로 고친 보스 — 이미 잡은 보스)는 요청에서 뺀다 — 남은 보스가 없으면 계산 잠김. */
  const hpWonOf = new Map(bosses.map((b, j) => [b.elementId, hpCells[j].won] as const));
  const solveBosses: HardPlanRequestBoss[] = dataBosses.flatMap((b) => {
    const won = hpWonOf.get(b.elementId);
    return typeof won === "string" && won !== "0" ? [{ elementId: b.elementId, name: b.name, hp: won }] : [];
  });
  /* 🆕 `-FORCED` 요청에 싣는 필수 멤버 = 보이는 줄 ∧ 제외 안 한 줄(차례 = 오른쪽 표 차례 — 요청 글자가 흔들리지 않게). */
  const forcedIds = shownRows.filter((r) => forced.has(r.openid) && !excluded.has(r.openid)).map((r) => r.openid);
  const request: (HardPlanSolveInput & { forced: string[] }) | null =
    hpReady && solveBosses.length > 0 && overkill !== null
      ? {
          unionId,
          seasonId,
          overkill,
          forced: forcedIds,
          bosses: solveBosses,
          cells: solveCells
            .filter((c) => typeof c.won === "string")
            .map((c): HardMockCellInput => ({ openid: c.openid, nickname: c.nickname, elementId: c.elementId, damage: c.won ?? null })),
        }
      : null;
  const requestKey = request ? JSON.stringify(request) : null;
  const plan = result && result.key === requestKey ? result.plan : null;
  /** 🔄 `-ASSIGN` 계산 응답이 «지금» 요청 글자를 읽는다(처리기 닫힘의 값은 누른 때의 것). */
  const latestKey = useRef(requestKey);
  /** 🔄 `-AUTOSOLVE` 반영 토글이 건 «다시 계산» 표시 — 계산 중이면 끝날 때까지 들고 있다가 그 뒤 지금 요청으로 한 번 · 못 돌리는 판(칸 0 · 상한)이면 버린다. */
  const autoSolve = useRef(false);
  useEffect(() => {
    latestKey.current = requestKey;
  });
  const canSolve = busy === null && request !== null && load.cells > 0 && !overLimit;
  /** 🔄 `-PICK` 머리 전체 체크박스 상태 — 전부 = 체크 · 일부 = indeterminate · 없음 = 둘 다 아님(새 줄이 생기면 «전부»가 «일부»가 된다 — 새 줄은 안 고른 채) · 🔄 `-MODAL` 모집단 = 보이는 줄. */
  /* 🆕 `-EXCLUDE` 전체 체크 모집단 = 제외 안 한 보이는 줄. */
  const activeRows = shownRows.filter((r) => !excluded.has(r.openid));
  const allPicked = activeRows.length > 0 && activeRows.every((r) => picked.has(r.openid));
  const somePicked = pickedRows.length > 0 && !allPicked;
  /* 🔄 `-SHEET` 딜표 — HP = 크기(서버 판정 · 판정 못 한 보스는 토글)의 1단 HP · 🔄 `-PICK` 줄 = 고른 줄(위 한 곳 · 오른쪽 표 차례 · 🗑 ~~입력 표 줄 전부~~).
     🔄 `-ENTERED` 칸 = 고른 칸(위 같은 절 · 계산 요청과 같은 집합 · 🔄 `-MODAL` 반영 칸만)의 넣은 딜 그대로 · 남은 HP = HP − 보이는 칸 합 — 🔴 결과(`plan`)를 넘기지 않는다(계산 전 · 뒤 · 낡은 결과 모두 같은 값 ·
     🗑 ~~칸 = 지금 보이는 결과의 1단 배정 딜 · 낡으면 빈 칸~~ — 사용자 선택 「넣은 딜 그대로」 · 배정은 아래 결과 칸에서만). */
  /* 🔄 `-STAGE` HP = HP 칸 값(위 `hpCells` · 못 읽는 칸 · 빈 칸 = `null` — 남은 HP 도 빈 칸) · 🗑 ~~크기의 1단 HP(`lv1Hp`)~~. */
  const sheetBosses = bosses.map((b, j) => {
    const won = hpCells[j].won;
    return { elementId: b.elementId, hp: typeof won === "string" ? won : null };
  });
  /* 🔄 `-ASSIGN` 칸 = 지금 결과가 있으면(요청이 안 바뀐 결과) 그 «배정»(1단 타 · 안 쓴 칸은 빈 칸) · 없거나 낡았으면 넣은 딜 그대로(`-ENTERED` 옛 동작) ·
     남은 HP = HP − 보이는 칸 합(배정이면 배정 기준) · 🗑 ~~🔴 결과와 무관~~(사용자 선택 「딜표에 배정 반영」 2026-12-08). 줄은 여전히 고른 멤버(계산 뒤 = 쓴 멤버). */
  /* 🆕 `-CHOOSE` 칸 = 포함 칸(계산 뒤엔 배정으로 시작 · 손으로 고친 그대로) · 🗑 ~~새 결과면 배정 · 아니면 고른 칸~~. */
  const sheet = hardPlanSheetOf(pickedRows, sheetBosses, includedCells);
  /* 🔄 `UNION-HARD-PLAN-USEDMARK`(2026-12-08 · 사용자 「우측에선 계산에 사용된 딜은 테두리로 표기해줘」) — 오른쪽 값 칸 중 «새 결과»의 1단 배정 칸(딜표와 같은 원천 `hardPlanAssignedCellsOf` 한 곳)만 테두리 ·
     낡은 결과 · 결과 없음 = 테두리 0(⏹ 낡은 `result` 로 그리기) · 테두리 자리는 늘 있다(투명 — 켜고 꺼도 칸 크기가 안 바뀐다). */
  /* 🆕 `-CHOOSE` 테두리 = 포함 칸(사용자 「테두리가 있으면 계산식에 포함 · 없으면 안 된 것」) · 🗑 ~~새 결과의 배정 칸만 · 낡으면 0~~. */
  const usedKeys = includedKeys;

  /* ── 🔄 `-MODAL` ③ · ④ 모달 칸(억 글자 → 원) · 이름 → 멤버 · 잠김 ── */
  const editId = editor?.mode === "edit" ? editor.openid : null;
  const editWon = editor ? bosses.map((b) => hardMockEokToWon(editor.values[b.elementId] ?? "")) : [];
  const editBad = new Set(bosses.filter((_, j) => editWon[j] === undefined).map((b) => b.elementId));
  const editFilled = editWon.filter((w) => typeof w === "string").length;
  /* 이름 → 멤버 = 붙여넣기와 같은 매칭(`hardPlanMemberOf` · 모집단 = 멤버 줄 전부 · 이미 추가 = 보이는 줄). */
  /* 🆕 `UNION-HARD-PLAN-ONE-PER-NAME`(사용자 「동일한 이름의 멤버라도 다른 조합으로 또 딜량을 입력」) — 이미 있는 이름(이미 추가 · 같은 이름 여럿)이면
     오류 대신 새 키(`manual:<닉>#2` …)로 또 추가한다 · 계산은 같은 이름 중 하나만 쓴다(워커 `solveHardPlanOnePerName`). */
  const memberHit = editor?.mode === "add" ? hardPlanMemberOf(editor.name, { rows, added: shownIds }) : null;
  const member: typeof memberHit = (() => {
    if (!editor || !memberHit || memberHit.ok || (memberHit.reason !== "added" && memberHit.reason !== "ambiguous")) return memberHit;
    const openid = hardDupOpenidOf(editor.name, new Set(rows.map((r) => r.openid)));
    const nickname = hardMockNicknameOf(editor.name);
    return openid && typeof nickname === "string"
      ? { ok: true, openid, nickname, known: false }
      : { ok: false, reason: "added", error: "같은 이름 멤버를 더 추가할 수 없습니다(이름이 너무 길거나 조합이 9개입니다)." };
  })();
  /* 「수정」 = 저장본과 다른 칸만(빈 칸 = 지우기). */
  const editChanged = editId !== null ? bosses.filter((b, j) => (editWon[j] ?? null) !== (saved.get(keyOf(editId, b.elementId)) ?? null)) : [];
  const canSubmit = busy === null && editor !== null && editBad.size === 0 && editFilled > 0
    && (editor.mode === "add" ? member !== null && member.ok : editChanged.length > 0);
  const editorError = editor?.error ?? (member && !member.ok ? member.error : null);
  /** 이름 칸 목록 — 아직 추가 안 한 기록 멤버 이름(값 컨트롤 · 겹침 없이). */
  const addable = [...new Set(rows.filter((r) => !r.manual && !shownIds.has(r.openid)).map((r) => r.nickname))];
  /** 🆕 `-NAMELIST` 이름 목록 열림 · 키보드 자리 — 목록 = 친 글자를 품은 이름(대소문자 무시 · 빈 글자 = 전부). */
  const [nameOpen, setNameOpen] = useState(false);
  const [nameActive, setNameActive] = useState(-1);
  const nameQuery = (editor?.name ?? "").trim().toLowerCase();
  const nameOptions = editor?.mode === "add" ? addable.filter((n) => n.toLowerCase().includes(nameQuery)) : [];
  const showNames = nameOpen && nameOptions.length > 0;

  /* ── 사건 ── */

  /** 🔄 `UNION-HARD-PLAN-KEEP` ⑤ — 고른 집합 바꾸기 = 🔴 저장소 쓰기는 «사용자가 바꿀 때만»(여기 한 곳 · 줄 체크박스 · 전체 체크박스 · 🔄 `-MODAL` 저장 뒤 걷기가 부른다) ·
   *  «다음 집합»을 저장 글자로 먼저 쓰고 상태를 바꾼다(쓰기가 막히면 `writeStored` 가 경고 한 줄로 삼킨다 — 선택은 메모리로 그대로 돈다). */
  const choosePicked = (next: ReadonlySet<string>) => {
    writeStored(HARD_PLAN_PICK_STORAGE_KEY, hardPlanPickText({ unionId, seasonId, openids: next }));
    setPicked(next);
  };
  /** 🆕 `-STAGE` ④ 고친 HP · 이름 바꾸기 — 저장소 쓰기는 여기 한 곳(사용자가 바꿀 때만 · ⏹ 지켜보다 쓰는 effect) · 결과가 있으면 HP 를 바꿀 때 다시 계산(`-AUTOSOLVE`). */
  const chooseEdits = (next: HardPlanEdits, resolve: boolean) => {
    writeStored(HARD_PLAN_EDIT_STORAGE_KEY, hardPlanEditsText({ unionId, seasonId, edits: next }));
    setEdits(next);
    if (resolve && result !== null) autoSolve.current = true;
  };
  const setHpText = (elementId: string, text: string) =>
    chooseEdits({ ...edits, hp: { ...edits.hp, [hardPlanHpEditKey(stage, elementId)]: text } }, true);
  /** HP 칸을 비우고 나가면 고친 값을 지운다(기본값으로). */
  const dropEmptyHp = (elementId: string) => {
    const key = hardPlanHpEditKey(stage, elementId);
    if (edits.hp[key] === undefined || edits.hp[key].trim() !== "") return;
    const hp = { ...edits.hp };
    delete hp[key];
    chooseEdits({ ...edits, hp }, true);
  };
  const setNameText = (elementId: string, text: string) => chooseEdits({ ...edits, names: { ...edits.names, [elementId]: text } }, false);
  /** 이름 칸을 비우고(또는 못 쓰는 글자로) 나가면 원래 이름으로. */
  const dropBadName = (elementId: string) => {
    if (edits.names[elementId] === undefined || hardPlanBossNameOf(edits.names[elementId]) !== null) return;
    const names = { ...edits.names };
    delete names[elementId];
    chooseEdits({ ...edits, names }, false);
  };
  /** 🆕 `UNION-HARD-PLAN-NAMETAB`(2026-12-09 · 사용자 「이름적고 탭누르면 1~5번의 각각 이름 칸으로 순서대로」) — 탭 = 다음 보스 이름 칸 · 시프트+탭 = 앞 칸 ·
   *  차례 = 지금 화면 열 차례(DOM 차례) · 끝 칸에서 넘으면 브라우저 기본 이동(설정 칸 밖으로). */
  const focusNextBossName = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
    const all = Array.from(e.currentTarget.closest("[data-hard-plan-bosses]")?.querySelectorAll<HTMLInputElement>("[data-boss-name]") ?? []);
    const next = all[all.indexOf(e.currentTarget) + (e.shiftKey ? -1 : 1)];
    if (!next) return;
    e.preventDefault();
    next.focus();
    next.select();
  };
  /** 🆕 `-BOSSCFG` 열 옮기기 · 표시 속성 고르기(원래 속성이면 설정을 지운다). */
  const moveBoss = (elementId: string, dir: -1 | 1) =>
    chooseEdits({ ...edits, order: hardPlanMovedOrder(bosses.map((b) => b.elementId), elementId, dir) }, false);
  const setShownElement = (elementId: string, to: string) => {
    setWeakOpen(null);
    const elements = { ...edits.elements };
    if (to === weakKeyOf(elementId)) delete elements[elementId];
    else elements[elementId] = to;
    chooseEdits({ ...edits, elements }, false);
  };
  /** 🆕 `UNION-HARD-PLAN-GRADE` 등급 고르기 — 그 보스의 HP 칸 = 등급 크기의 단계 풀 HP(결과가 있으면 다시 계산).
   *  🔄 사용자 「HP를 수정했어도 보스설정에서 다시 선택하면 정해진 체력으로」 — 그 보스의 손으로 고친 HP 를 1~3단계 모두 지운다(같은 등급을 다시 눌러도). */
  const setGrade = (elementId: string, grade: HardPlanGrade) => {
    const hp = Object.fromEntries(Object.entries(edits.hp).filter(([key]) => !STAGE_OPTIONS.some((o) => key === hardPlanHpEditKey(Number(o.code), elementId))));
    chooseEdits({ ...edits, grades: { ...edits.grades, [elementId]: grade }, hp }, true);
  };
  const chooseStage = (next: 1 | 2 | 3) => {
    setStage(next);
    if (result !== null && next !== stage) autoSolve.current = true;
  };
  /** 🆕 `-CHOOSE` 포함 집합 바꾸기 — 저장소 쓰기는 여기 한 곳(칸 클릭 · 체크박스 · 계산 성공 · 저장 뒤 걷기 · ⏹ 지켜보다 쓰는 effect). */
  const chooseChosen = (next: ReadonlySet<string>) => {
    writeStored(HARD_PLAN_CHOSEN_STORAGE_KEY, hardPlanOffText({ unionId, seasonId, cells: next }));
    setChosen(next);
  };
  /** 🆕 `-CHOOSE` 칸 하나 넣기 ↔ 빼기(오른쪽 값 칸 · 왼쪽 딜표 칸) — 다시 계산하지 않는다 · 고른 멤버 = 포함 칸이 있는 멤버로 맞춘다(딜표 줄). */
  const toggleCell = (key: string) => {
    const next = new Set<string>(includedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    chooseChosen(next);
    choosePicked(new Set(cells.filter((c) => next.has(c.key)).map((c) => c.openid)));
  };
  /** 🆕 `-CHOOSE` 체크박스로 멤버를 넣고 빼면 그 멤버의 값 칸도 같이(손댄 집합이 있을 때만 — 없으면 고른 멤버가 곧 포함 칸이다). */
  const pickWithCells = (next: ReadonlySet<string>) => {
    if (chosen !== null) {
      const keep = [...includedKeys].filter((key) => next.has(cells.find((c) => c.key === key)?.openid ?? ""));
      const add = cells.filter((c) => c.won !== null && next.has(c.openid) && !picked.has(c.openid)).map((c) => c.key);
      chooseChosen(new Set([...keep, ...add]));
    }
    choosePicked(next);
  };
  /** 🔄 `-PICK` 줄 하나 고르기 · 풀기(그 줄 체크박스 — 이름을 눌러도 같다). */
  const togglePick = (openid: string) => {
    const next = new Set<string>(picked);
    if (next.has(openid)) next.delete(openid);
    else next.add(openid);
    pickWithCells(next);
  };
  /** 🔄 `-PICK` 머리 전체 체크박스 — 일부 · 없음 → 전부 · 전부 → 없음(🔄 `-MODAL` 보이는 줄). */
  const togglePickAll = () => pickWithCells(allPicked ? new Set<string>() : new Set<string>(activeRows.map((r) => r.openid)));
  /** 🆕 `-EXCLUDE` 멤버 제외 ↔ 포함 — 저장소 쓰기는 여기 한 곳 · 제외하면 그 멤버를 고르기 · 포함 칸에서도 뺀다 · 결과가 있으면 다시 계산(`-AUTOSOLVE`). */
  const toggleExclude = (openid: string) => {
    const next = new Set<string>(excluded);
    if (next.has(openid)) next.delete(openid);
    else {
      next.add(openid);
      if (picked.has(openid)) choosePicked(new Set([...picked].filter((id) => id !== openid)));
      if (chosen !== null) chooseChosen(new Set([...chosen].filter((key) => cells.find((c) => c.key === key)?.openid !== openid)));
    }
    writeStored(EXCLUDE_STORAGE_KEY, hardPlanPickText({ unionId, seasonId, openids: next }));
    setExcluded(next);
    if (next.has(openid) && forced.has(openid)) chooseForced(new Set([...forced].filter((id) => id !== openid)));
    if (result !== null) autoSolve.current = true;
  };
  /** 🆕 `-FORCED` 저장소 쓰기는 여기 한 곳. */
  const chooseForced = (next: ReadonlySet<string>) => {
    writeStored(FORCED_STORAGE_KEY, hardPlanPickText({ unionId, seasonId, openids: next }));
    setForced(next);
  };
  /** 🆕 `-FORCED` 필수 켜기 ↔ 끄기 — 켜면 제외를 풀고 같은 이름의 다른 줄 필수를 끈다 · 결과가 있으면 다시 계산. */
  const toggleForced = (r: HardPlanRow) => {
    const next = new Set<string>(forced);
    if (next.has(r.openid)) next.delete(r.openid);
    else {
      for (const o of shownRows) if (o.openid !== r.openid && o.nickname === r.nickname) next.delete(o.openid);
      next.add(r.openid);
      if (excluded.has(r.openid)) {
        const ex = new Set([...excluded].filter((id) => id !== r.openid));
        writeStored(EXCLUDE_STORAGE_KEY, hardPlanPickText({ unionId, seasonId, openids: ex }));
        setExcluded(ex);
      }
    }
    chooseForced(next);
    if (result !== null) autoSolve.current = true;
  };

  /** 🔄 `-MODAL` 저장 성공 뒤 — 저장본 = 돌려받은 칸 · 새 openid 는 줄을 끝에 더한다(수동 줄 · 안 고른 채) ·
   *  고른 집합 · 미반영 집합에서 이제 저장본에 없는 멤버 · 칸을 걷는다(바뀔 때만 쓴다 — 「삭제」 · 비운 칸 · 붙여넣기 빈 셀 · 다시 넣은 칸은 반영으로 시작). */
  const applySaved = (next: HardMockView[]) => {
    setSavedList(next);
    setRows((rs) => {
      const known = new Set(rs.map((r) => r.openid));
      const added = hardPlanRowsOf([], next).filter((r) => !known.has(r.openid));
      return added.length > 0 ? [...rs, ...added] : rs;
    });
    const liveIds = new Set(next.map((c) => c.openid));
    const liveKeys = new Set(next.map((c) => hardMockCellKey(c)));
    const now = latest.current;
    const nextPicked = [...now.picked].filter((id) => liveIds.has(id));
    if (nextPicked.length !== now.picked.size) choosePicked(new Set(nextPicked));
    if (now.chosen !== null) {
      const nextChosen = [...now.chosen].filter((key) => liveKeys.has(key));
      if (nextChosen.length !== now.chosen.size) chooseChosen(new Set(nextChosen));
    }
  };
  /** 🔄 `-MODAL` 저장 한 묶음(액션 그대로 · 한 트랜잭션) → 실패 글자 또는 `null`. */
  const writeCells = async (batch: HardMockCellInput[]): Promise<string | null> => {
    setBusy("write");
    try {
      const r = await saveUnionHardMocks({ unionId, seasonId, cells: batch });
      if (!r.ok) return r.error;
      applySaved(r.cells);
      return null;
    } catch (e) {
      console.error("[UNION-HARD-PLAN] 저장 호출 실패", e);
      return CALL_FAIL_TEXT;
    } finally {
      setBusy(null);
    }
  };

  const solve = async () => {
    if (!canSolve || !request || requestKey === null) return;
    const key = requestKey;
    setBusy("solve");
    setCalcError(null);
    try {
      const r = await solveUnionHardPlan(request);
      if (r.ok) {
        setResult({ key, plan: r.plan });
        /* 🆕 `UNION-HARD-PLAN-RESULT-KEEP` — 결과 · 그때 단계 · 오버딜 글자를 브라우저에 저장(새로고침 뒤 복원 effect · 요청 글자가 같을 때만 보인다 — ㉸). */
        writeStored(HARD_PLAN_RESULT_STORAGE_KEY, hardPlanResultText({ unionId, seasonId, key, plan: r.plan, stage, overkillText }));
        /* 🔄 `-ASSIGN` 계산에 쓴 멤버를 체크한다(쓰지 않은 멤버는 풀린다 · 저장소에도 — `choosePicked` 한 곳). */
        /* 🔑 기다리는 사이 표 · 반영 · 여유율이 바뀌어 이 결과가 이미 낡았으면 체크는 그대로 둔다(안 보이는 결과의 멤버로 체크만 바뀌는 어긋남 — 검증 2026-12-08). */
        /* 🆕 `-CHOOSE` 포함 칸 = 새 배정(손으로 고친 것은 새 계산이 덮는다). */
        if (latestKey.current === key) {
          choosePicked(hardPlanUsedMembersOf(r.plan));
          chooseChosen(new Set(hardPlanAssignedCellsOf(r.plan).map((c) => keyOf(c.openid, c.elementId))));
        }
      }
      else setCalcError({ text: r.error, issues: r.issues });
    } catch (e) {
      console.error("[UNION-HARD-PLAN] 계산 호출 실패", e);
      setCalcError({ text: CALL_FAIL_TEXT, issues: [] });
    } finally {
      setBusy(null);
    }
  };

  /* 🔄 `-AUTOSOLVE` — 반영 토글 · 🔄 오버딜 칸(사용자 「여유율을 바꾸면 테두리가 사라지네」 — `-OVERKILL` 때 같이) 뒤 렌더에서 한 번 돈다 ·
     deps 에 `overkillText`(🗑 `off` — `-CHOOSE` 미반영 걷음) — 요청 글자가 안 바뀌는 판(「50」 → 「50.0」 · 못 읽는 글자)에도 그 렌더에서 표시를 내린다(남은 표시가 뒤의 칸 저장에 계산을 거는 틈 — 검증 2026-12-08) ·
     계산 중 · 저장 중이면 끝난 뒤 한 번 · 못 돌리는 판(칸 0 · 상한 · 못 읽는 오버딜)이면 버린다 · ⏹ 칸 저장 · 크기 토글 · 고르기로 자동 계산. */
  useEffect(() => {
    if (!autoSolve.current || busy !== null) return;
    autoSolve.current = false;
    if (canSolve && result?.key !== requestKey) void solve();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, busy, overkillText, stage, edits]);

  /* 🔄 `-MODAL` ③ 「추가」 · ④ 「수정」 모달 */
  const openAdd = () => {
    setInputError(null);
    setEditor({ mode: "add", openid: null, name: "", values: {}, error: null });
    setNameOpen(false);
    setNameActive(-1);
  };
  const openEdit = (r: HardPlanRow) => {
    setInputError(null);
    setEditor({
      mode: "edit",
      openid: r.openid,
      name: r.nickname,
      error: null,
      values: Object.fromEntries(bosses.map((b) => {
        const w = saved.get(keyOf(r.openid, b.elementId));
        return [b.elementId, w === undefined ? "" : hardMockWonToEok(w)];
      })),
    });
  };
  const closeEditor = () => {
    setEditor(null);
    setNameOpen(false);
    setNameActive(-1);
  };
  const setEditorName = (name: string) => setEditor((e) => (e ? { ...e, name, error: null } : e));
  /** 🆕 `-NAMELIST` 목록에서 고르기 = 이름 칸에 그 이름 · 목록 닫음. */
  const pickName = (name: string) => {
    setEditorName(name);
    setNameOpen(false);
    setNameActive(-1);
  };
  const onNameKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (editor?.mode !== "add") return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!nameOpen) { setNameOpen(true); setNameActive(0); return; }
      const n = nameOptions.length;
      if (n === 0) return;
      setNameActive((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
    } else if (e.key === "Enter" && showNames && nameActive >= 0 && nameActive < nameOptions.length) {
      e.preventDefault();
      pickName(nameOptions[nameActive]);
    } else if (e.key === "Escape" && showNames) {
      e.preventDefault();
      e.stopPropagation();
      setNameOpen(false); // 목록만 닫는다(팝업은 그대로)
    }
  };
  const setEditorCell = (elementId: string, v: string) => setEditor((e) => (e ? { ...e, values: { ...e.values, [elementId]: v }, error: null } : e));
  const submitEditor = async () => {
    if (!editor || !canSubmit) return;
    let batch: HardMockCellInput[];
    if (editor.mode === "add") {
      if (!member || !member.ok) return;
      const m = member;
      batch = bosses.flatMap((b, j) => {
        const w = editWon[j];
        return typeof w === "string" ? [{ openid: m.openid, nickname: m.nickname, elementId: b.elementId, damage: w }] : [];
      });
    } else {
      if (editId === null) return;
      const id = editId;
      batch = editChanged.map((b) => ({ openid: id, nickname: editor.name, elementId: b.elementId, damage: editWon[bosses.indexOf(b)] ?? null }));
    }
    const err = await writeCells(batch);
    if (err === null) setEditor(null);
    else setEditor((e) => (e ? { ...e, error: err } : e));
  };

  /** 🔄 `-MODAL` ④ 「삭제」 — 그 멤버의 저장된 칸 전부를 지우기 한 묶음(확인 대화상자 없음 · 메인 판단) · 실패 = 오른쪽 빨간 한 줄. */
  const removeMember = async (r: HardPlanRow) => {
    if (busy !== null) return;
    setInputError(null);
    const batch = savedList.filter((c) => c.openid === r.openid)
      .map((c): HardMockCellInput => ({ openid: c.openid, nickname: r.nickname, elementId: c.elementId, damage: null }));
    if (batch.length === 0) return;
    const err = await writeCells(batch);
    if (err !== null) setInputError(err);
  };

  /* 🔄 `UNION-HARD-PLAN-KEEP` ④ · 🔄 `-MODAL` ⑥ — 복원 = 마운트 뒤 한 번(유니온 · 시즌이 같은 저장본만 · 고른 멤버 = 보이는 줄에 없는 openid 는 버린다 — `hardPlanPickOf` ·
     미반영 칸 = 저장된 칸이 아닌 키는 버린다 — `hardPlanOffOf`) · ⏹ 렌더 중 읽기(서버 렌더 · 첫 클라이언트 렌더가 갈라진다) · 복원 전 잠깐 빈 딜표는 감수(계산기 저장 복원과 같은 결) ·
     🔴 ⏹ 집합이 바뀔 때마다 쓰는 effect — 마운트 첫 빈 집합이 복원보다 먼저 써서 저장본을 지운다(흔한 사고 · 쓰기는 `choosePicked` · `chooseOff` 두 곳).
     마운트 한 번뿐인 까닭 — 그 뒤의 줄 · 선택 · 반영은 사용자 몫이다(다시 복원하면 방금 바꾼 것을 덮는다). */
  useEffect(() => {
    const restored = hardPlanPickOf(readStored(HARD_PLAN_PICK_STORAGE_KEY), { unionId, seasonId, rows: shownRows });
    if (restored.size > 0) setPicked(restored);
    /* 🆕 `-EXCLUDE` 제외한 멤버 복원(같은 규칙 — 보이는 줄에 없는 openid 는 버린다). */
    const restoredExcluded = hardPlanPickOf(readStored(EXCLUDE_STORAGE_KEY), { unionId, seasonId, rows: shownRows });
    if (restoredExcluded.size > 0) setExcluded(restoredExcluded);
    const restoredForced = hardPlanPickOf(readStored(FORCED_STORAGE_KEY), { unionId, seasonId, rows: shownRows });
    if (restoredForced.size > 0) setForced(restoredForced);
    /* 🆕 `-STAGE` ④ 고친 HP · 이름 복원(같은 규칙 — 유니온 · 시즌이 같은 저장본만 · 못 읽는 값은 버린다). */
    setEdits(hardPlanEditsOf(readStored(HARD_PLAN_EDIT_STORAGE_KEY), { unionId, seasonId }));
    /* 🆕 `UNION-HARD-PLAN-RESULT-KEEP` 계산 결과 복원(사용자 「새로고침하니까 … 테두리가 사라져」) — 단계 · 오버딜 글자도 그 결과의 것으로(요청 글자가 맞아야 테두리 · 배정이 보인다 · 칸이 바뀌었으면 낡은 결과 = 안 보임). */
    const restoredResult = hardPlanResultOf(readStored(HARD_PLAN_RESULT_STORAGE_KEY), { unionId, seasonId });
    if (restoredResult) {
      setStage(restoredResult.stage);
      setRemainText(flipSign(restoredResult.overkillText));
      setResult({ key: restoredResult.key, plan: restoredResult.plan });
    }
    /* 🆕 `-CHOOSE` 포함 칸 복원 — 저장본이 없고 결과만 있으면(이 판 이전 저장) 그 결과의 배정 칸. */
    const restoredChosen = hardPlanChosenOf(readStored(HARD_PLAN_CHOSEN_STORAGE_KEY), { unionId, seasonId, keys: saved.keys() });
    if (restoredChosen) setChosen(restoredChosen);
    else if (restoredResult) setChosen(new Set(hardPlanAssignedCellsOf(restoredResult.plan).map((c) => keyOf(c.openid, c.elementId))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const limitError = overLimit ? hardPlanFail("limit", { limits }).error : null;

  /* 🔑 두 열(lg 이상) — 🔄 `-ENTERED` 왼쪽 12 : 오른쪽 13(🗑 ~~5 : 7~~ — 사용자 「우측을 좀 줄여서 스크롤 안생기게 해」 · 📐 메인 실측: 본문 1120 → 표 자리 왼쪽 484 · 오른쪽 528 ·
     딜표 437~478 · 입력 표 516 — 둘 다 안 넘는다 · ⏹ 기준 lg → xl — 1152~1279 폭에서 두 열이 사라진다 · ⚠️ 🔄 `-MODAL` 오른쪽 표가 값 글자 + 줄 끝 버튼 둘로 바뀌었다 — 폭 재실측은 메인 몫) ·
     `min-w-0` 이 없으면 표의 최소 폭이 열을 밀어 가로 넘침이 생긴다 · 좁은 화면은 한 열(문서 차례 = 왼쪽 내용이 위). */
  return (
    <div className="space-y-6" data-hard-plan-root="">
      {/* 🆕 `-BOSSCFG` 보스 설정 — 보스마다 순서(◀ ▶) · 등급(`-GRADE`) · 속성(표시만) · 이름 · 차례 = 지금 열 차례(두 카드와 같다). */}
      <Surface className="p-5" data-hard-plan-bosses="">
        <h2 className="text-sm text-ink">보스 설정</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {bosses.map((b, i) => {
            const badName = edits.names[b.elementId] !== undefined && hardPlanBossNameOf(edits.names[b.elementId]) === null;
            const weakNow = edits.elements[b.elementId] ?? weakKeyOf(b.elementId);
            return (
              <div key={b.elementId} data-boss-cfg={b.elementId} className="min-w-0 border-t-2 pt-2" style={{ borderTopColor: colorOf(b.elementId) }}>
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-semibold tabular-nums text-ink-muted" data-boss-order="">{i + 1}</span>
                  <button type="button" aria-label={`${b.name} 앞으로`} data-move="-1" disabled={i === 0} onClick={() => moveBoss(b.elementId, -1)}
                    className="ml-auto rounded-none border border-line px-1.5 text-[11px] text-ink-soft hover:bg-brand-soft disabled:opacity-40">◀</button>
                  <button type="button" aria-label={`${b.name} 뒤로`} data-move="1" disabled={i === bosses.length - 1} onClick={() => moveBoss(b.elementId, 1)}
                    className="rounded-none border border-line px-1.5 text-[11px] text-ink-soft hover:bg-brand-soft disabled:opacity-40">▶</button>
                </div>
                {/* 🆕 `UNION-HARD-PLAN-GRADE` 등급 — 로드 · 타일런트 · 헬레틱(HP 기본값 = 등급 크기의 단계 풀 HP). */}
                <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  등급
                  <div role="group" aria-label={`${b.name} 등급`} data-boss-grade={gradeOf(b.elementId) ?? ""} className="flex min-w-0 flex-1 overflow-hidden border border-line">
                    {HARD_PLAN_GRADES.map((g) => {
                      const on = gradeOf(b.elementId) === g.code;
                      return (
                        <button
                          key={g.code}
                          type="button"
                          aria-pressed={on}
                          data-grade-option={g.code}
                          onClick={() => setGrade(b.elementId, g.code)}
                          className={`h-8 min-w-0 flex-1 truncate border-l border-line px-0.5 text-[11px] transition-colors first:border-l-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/40 ${on ? "bg-brand text-on-brand" : "text-ink-muted hover:bg-line-soft hover:text-ink"}`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {/* 🔄 사용자 「속성 말고 약점이라고 표기 · 속성별 아이콘도 같이」 — 아이콘 + 이름 고르기(버튼 + 목록) · 바깥으로 초점이 나가면 닫힌다. */}
                <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  약점
                  <div
                    className="relative min-w-0 flex-1"
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setWeakOpen((o) => (o === b.elementId ? null : o));
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`${b.name} 약점`}
                      aria-haspopup="listbox"
                      aria-expanded={weakOpen === b.elementId}
                      data-boss-weak={weakNow}
                      onClick={() => setWeakOpen((o) => (o === b.elementId ? null : b.elementId))}
                      className="flex h-8 w-full items-center gap-1.5 rounded-control border border-line bg-surface px-1.5 text-[12px] text-ink focus:border-brand focus:outline-none"
                    >
                      {ELEMENT_ICON[weakNow] && <img src={ELEMENT_ICON[weakNow]} alt="" className="h-4 w-4 shrink-0" />}
                      <span className="truncate">{WEAK_LABEL[weakNow] ?? ""}</span>
                      <span aria-hidden className="ml-auto text-[10px] text-ink-muted">▾</span>
                    </button>
                    {weakOpen === b.elementId && (
                      <ul role="listbox" aria-label={`${b.name} 약점`} className="absolute left-0 right-0 z-20 mt-1 border border-line bg-surface shadow-lg">
                        {HARD_PLAN_WEAK_KEYS.map((k) => (
                          <li key={k}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={k === weakNow}
                              data-weak-option={k}
                              onClick={() => setShownElement(b.elementId, k)}
                              className={`flex w-full items-center gap-1.5 px-1.5 py-1 text-left text-[12px] hover:bg-brand-soft ${k === weakNow ? "font-semibold text-ink" : "text-ink-soft"}`}
                            >
                              {ELEMENT_ICON[k] && <img src={ELEMENT_ICON[k]} alt="" className="h-4 w-4 shrink-0" />}
                              {WEAK_LABEL[k] ?? k}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
                <label className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  이름
                  <Input
                    unsized
                    aria-label={`${b.name} 이름`}
                    data-boss-name=""
                    value={edits.names[b.elementId] ?? b.name}
                    onChange={(e) => setNameText(b.elementId, e.currentTarget.value)}
                    onBlur={() => dropBadName(b.elementId)}
                    onKeyDown={focusNextBossName}
                    aria-invalid={badName}
                    className={`h-8 min-w-0 flex-1 px-1.5 text-[12px] ${badName ? "border-red-500" : ""}`}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </Surface>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,12fr)_minmax(0,13fr)] lg:items-start" data-hard-plan-layout="">
      <div className="min-w-0 space-y-6" data-hard-plan-left="">
        <Surface className="p-5">
          <div className="flex flex-wrap items-center gap-3">
            {/* 🆕 `-STAGE` ① 단계 — 처음 = 1단계 · 바꾸면 HP 칸 기본값이 그 단계 풀 HP 로(결과가 있으면 다시 계산). */}
            <Segmented<"1" | "2" | "3">
              ariaLabel="하드 단계"
              options={STAGE_OPTIONS}
              value={String(stage) as "1" | "2" | "3"}
              onChange={(code) => chooseStage(Number(code) as 1 | 2 | 3)}
            />
            <label className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              목표 남은 HP
              {/* 🔄 `-REMAIN` 목표 남은 HP 억 글자(−30 = 남은 HP −30억 내외 · 30 = +30억 내외 — 계산엔 부호를 뒤집어 오버딜로) · 🗑 ~~`-OVERKILL` 오버딜(50 = 남은 HP −50억)~~ · 「-」 를 쳐야 하니 `inputMode` 를 안 준다(모바일 숫자 자판엔 「-」 가 없다) ·
                  🔄 `-AUTOSOLVE` 결과가 있으면 바꿀 때마다 다시 계산(사용자 「여유율을 바꾸면 테두리가 사라지네」 — 낡은 결과로 걷히던 것). */}
              <Input
                unsized
                value={remainText}
                onChange={(e) => {
                  /* 🆕 사용자 「오버딜에 마이너스랑 숫자만 입력되게」(2026-12-09) — 맨 앞 「-」 하나 + 숫자만 남긴다(쉼표 · 소수점 · 글자는 버린다). */
                  const raw = e.currentTarget.value;
                  const next = (raw.trimStart().startsWith("-") ? "-" : "") + raw.replace(/\D/g, "");
                  if (next === remainText) return;
                  setRemainText(next);
                  if (result !== null) autoSolve.current = true;
                }}
                aria-invalid={overkill === null}
                className={`h-8 w-20 px-2 text-right text-[13px] tabular-nums ${overkill === null ? "border-red-500" : ""}`}
              />
              억
            </label>
            <Button size="sm" variant="primary" className="ml-auto" onClick={solve} disabled={!canSolve}>
              {busy === "solve" ? "계산 중..." : "계산"}
            </Button>
          </div>

          {(calcError || limitError) && (
            <div className="mt-3 space-y-0.5 text-sm text-red-500" data-hard-plan-calc-error="">
              {limitError && <p>{limitError}</p>}
              {calcError && <p>{calcError.text}</p>}
              {calcError?.issues.map((t, i) => (
                <p key={i} className="text-xs">{t}</p>
              ))}
            </div>
          )}

          {/* 🔄 `-SHEET` 딜표 — 머리(멤버 · 보스) · 멤버 줄(🔄 `-ENTERED` 넣은 딜 그대로 · 🗑 ~~1단 배정 딜~~ · 🔄 `-MODAL` 미반영 칸 = 빈 칸) · 굵은 선 아래 HP · 남은 HP · 넘치면 표만 가로 스크롤 · 칸 줄바꿈 ⏹ ·
              셀 가운데 정렬(유니온 표 규약) — 🔄 `-KEEP` 예외: 첫 열(머리 「멤버」 · 이름 · 「HP」 · 「남은 HP」)은 왼쪽(사용자 「딜표 멤버 이름도 좌측 정렬해줘」 — 같은 열이라 라벨도 같이) ·
              🔄 `-KEEP` 보스 머리 = 이름 + 약점 속성색 위 테두리(🗑 ~~아이콘~~ — 사용자 「여기에 속성 아이콘은 빼줘. 공간만 차지하네」 · ⏹ 되살리기) ·
              🔄 `-ENTERED` 첫 열 = 셀 «안쪽» 고정 폭 블록 72px(머리 · 이름 · 「HP」 · 「남은 HP」 — 이름 길이로 열이 안 늘고 안 준다 · 긴 이름은 말줄임 · 이름 블록 `title` = 전체 이름 ·
              ⚠️ 셀에 폭만 주면 nowrap 글자가 열을 다시 민다 · 📐 72px = 메인 실측 지금 줄의 긴 이름 57~64px 가 안 잘리는 폭) ·
              🔄 `-TRIM` 값 글자(칸 · HP · 남은 HP) = 단위 없는 억 숫자(`hardPlanEokText` · `hardPlanLeftText` — 사용자 「억이라는 단위는 빼줘」). */}
          <div className="mt-4 overflow-x-auto">
            {/* 🆕 `-SHEETFONT`(2026-12-08 · 사용자 「좌측 카드칸 폰트를 우측과 동일하게 통일 시키고 굵게」) — 글자 12px(오른쪽 값 칸 `VAL_BTN` 과 같은 크기) · 굵게(`font-semibold`) · 🗑 ~~13px · 보통~~. */}
            <table className="w-full text-[12px] font-semibold" data-hard-plan-sheet="" data-hard-plan-assigned={plan ? "" : undefined}>
              <thead className="border-b border-line text-[11px] tracking-[0.08em] text-ink-muted">
                <tr>
                  <th className="px-2 py-2 text-left font-semibold">
                    <span className="block w-[4.5rem] truncate">멤버</span>
                  </th>
                  {bosses.map((b) => (
                    <th
                      key={b.elementId}
                      data-element={b.elementId}
                      className="border-t-2 px-1.5 py-2 text-center font-semibold"
                      style={{ borderTopColor: colorOf(b.elementId) }}
                    >
                      {/* 🔄 `-BOSSCFG` 이름 = 설정 칸에서 고친 이름(🗑 `-STAGE` ③ 머리 입력 칸 — 설정 칸으로 옮김). */}
                      <span className="whitespace-nowrap text-[12px] tracking-normal text-ink">{shownName(b)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {sheet.rows.map((row) => (
                  <tr key={row.openid} data-sheet-openid={row.openid}>
                    {/* 🆕 `UNION-HARD-PLAN-MASK`(2026-12-08 · 사용자 「좌측 카드칸에서 멤버 이름은 마스킹 처리 해줘. 앞자리2칸만 빼고 · 2자리인경우엔 뒤에만」) —
                        `hardPlanMaskName` 한 곳 · 🔴 `title` 에 전체 이름을 싣지 말 것(마우스를 올리면 다 보인다) · 오른쪽 표 · 모달은 그대로. */}
                    <td className="whitespace-nowrap px-2 py-1.5 text-left font-medium text-ink">
                      <span className="block w-[4.5rem] truncate" data-sheet-name="">{hardPlanMaskName(row.nickname)}{hardDupIndexOf(row.openid, row.nickname) !== null && <span className="ml-1 text-[10px] font-normal text-ink-muted">#{hardDupIndexOf(row.openid, row.nickname)}</span>}</span>
                    </td>
                    {/* 🔄 `-USEDMARK` 왼쪽도 오른쪽과 같은 테두리(사용자 「좌측에도 사용된 딜표는 테두리 우측처럼 동일하게」) — 배정 칸(`usedKeys` 한 곳)만 `border-brand` · 그 밖 투명(자리 상시). */}
                    {row.cells.map((v, j) => {
                      const cellKey = keyOf(row.openid, bosses[j].elementId);
                      const isUsed = v !== null && usedKeys.has(cellKey);
                      /* 🆕 `-CHOOSE` 값 칸 = 버튼(누르면 포함에서 빠진다 — 사용자 「좌측에서 딜 클릭하면 빠지게」) · 빈 칸은 그대로 글자 없는 자리. */
                      return (
                        <td key={bosses[j].elementId} className="whitespace-nowrap px-0.5 py-1 text-center tabular-nums text-ink">
                          {v === null ? (
                            <span className="block border border-transparent px-1 py-0.5" />
                          ) : (
                            <button type="button" data-used={isUsed ? "" : undefined} onClick={() => toggleCell(cellKey)}
                              className={`block w-full border px-1 py-0.5 tabular-nums transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 ${isUsed ? "border-brand" : "border-transparent"}`}>
                              {hardPlanEokText(v)}
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot className="divide-y divide-line-soft border-t-2 border-line">
                <tr data-sheet-row="hp">
                  <th scope="row" className="whitespace-nowrap px-2 py-1.5 text-left text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
                    <span className="block w-[4.5rem] truncate">HP</span>
                  </th>
                  {bosses.map((b, j) => {
                    const hp = sheet.hp[j];
                    return (
                      <td key={b.elementId} className="whitespace-nowrap px-1.5 py-1.5 text-center tabular-nums text-ink">
                        {b.size === null && (
                          <Segmented<HardBossClass | "">
                            ariaLabel={`${b.name} 크기`}
                            options={SIZE_OPTIONS}
                            value={sizes[b.elementId] ?? ""}
                            onChange={(code) => {
                              if (code) setSizes((s) => ({ ...s, [b.elementId]: code }));
                            }}
                          />
                        )}
                        {/* 🆕 `-STAGE` ② HP 칸 = 입력(억 글자 · 기본 = 단계 풀 HP · 고친 글자) · 못 읽는 칸 = 빨간 테두리(「계산」 잠김) · 비우고 나가면 기본값. */}
                        <input
                          aria-label={`${b.name} HP`}
                          data-sheet-hp=""
                          data-hp-won={hp ?? undefined}
                          value={hpCells[j].text}
                          onChange={(e) => setHpText(b.elementId, e.currentTarget.value)}
                          onBlur={() => dropEmptyHp(b.elementId)}
                          aria-invalid={hpCells[j].won === undefined}
                          className={`${SHEET_IN} ${hpCells[j].won === undefined ? "border-red-500" : "border-line"}`}
                        />
                      </td>
                    );
                  })}
                </tr>
                <tr data-sheet-row="left">
                  <th scope="row" className="whitespace-nowrap px-2 py-1.5 text-left text-[11px] font-semibold tracking-[0.08em] text-ink-muted">
                    <span className="block w-[4.5rem] truncate">남은 HP</span>
                  </th>
                  {sheet.left.map((v, j) => (
                    <td key={bosses[j].elementId} className={`whitespace-nowrap px-1.5 py-1.5 text-center tabular-nums ${v !== null && v.startsWith("-") ? "text-red-500" : "text-ink"}`}>
                      {v === null ? "" : hardPlanLeftText(v)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </Surface>

        {/* 🗑 `UNION-HARD-PLAN-HIDE`(2026-12-08 · 사용자 「계산 결과 칸이 2개 더 생기던데 그건 표기 안해도 돼」 → 메인이 범위를 물어 «결과 칸 통째로») —
            요약 줄(공격 · 누수 · 평균 1타 · 최적 · 막힘) · 「복사」 · 보스 카드 다섯 · 「1단 배정」 · 「안 쓴 칸」을 걷었다. 배정은 위 딜표(`-ASSIGN`)로만 본다 · ⏹ 되살리기. */}
      </div>

      <Surface className="min-w-0 p-5" data-hard-plan-right="">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-sm text-ink">멤버별 딜</h2>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button size="sm" onClick={openAdd} disabled={busy !== null}>
              추가
            </Button>
          </div>
        </div>

        {inputError && (
          <div className="mt-3 text-sm text-red-500" data-hard-plan-input-error="">
            <p>{inputError}</p>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="border-b border-line text-[11px] tracking-[0.08em] text-ink-muted">
              <tr>
                <th className="px-2 py-2 text-left font-semibold">
                  {/* 🔄 `-PICK` 전체 체크박스(전부 = 체크 · 일부 = indeterminate — 속성이 아니라 DOM 값이라 ref 로 단다) · 라벨 「멤버」 는 둔다 ·
                      🔄 `-KEEP` 「멤버」 열(머리 · 줄)은 왼쪽 정렬 — 체크박스가 세로 한 줄에 선다(사용자 「이건 좌측 정렬해줘」 · 유니온 표 규약(가운데)의 예외 · 보스 열은 가운데 그대로 · 🗑 ~~「칸」 열~~ — `-TRIM` 걷음) ·
                      🔄 `-ENTERED` 「멤버」 칸(머리 · 줄) = 셀 «안쪽» 88px 고정 flex(사용자 「멤버별 딜쪽도 마찬가지야」 — 이름 길이로 열이 안 늘고 안 준다 · 이름만 말줄임 · 체크박스 · 「수동」 은 안 줄어든다 ·
                      📐 88px = 메인 실측 — 이름 자리 66px(88 − 체크 16 − 틈 6)에 지금 줄의 긴 이름 57~64px 가 들어간다). */}
                  <div className="flex w-[5.5rem] items-center">
                    <label className={PICK_LABEL}>
                      <input
                        type="checkbox"
                        checked={allPicked}
                        ref={(el) => {
                          if (el) el.indeterminate = somePicked;
                        }}
                        onChange={togglePickAll}
                        className={PICK_BOX}
                      />
                      멤버
                    </label>
                  </div>
                </th>
                {bosses.map((b) => (
                  <th
                    key={b.elementId}
                    data-element={b.elementId}
                    className="border-t-2 px-1.5 py-2 text-center font-semibold"
                    style={{ borderTopColor: colorOf(b.elementId) }}
                  >
                    <span className="whitespace-nowrap text-[12px] tracking-normal text-ink">{shownName(b)}</span>
                  </th>
                ))}
                {/* 🔄 `-MODAL` ④ 줄 끝 버튼 열 — 머리 글자 없음(버튼 글자가 곧 라벨). */}
                <th className="px-1 py-2" data-hard-plan-actions="" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {shownRows.map((r) => (
                <tr key={r.openid} data-openid={r.openid} data-excluded={excluded.has(r.openid) ? "" : undefined} className={excluded.has(r.openid) ? "opacity-45" : undefined}>
                  <td className="whitespace-nowrap px-2 py-1.5 text-left font-medium text-ink">
                    <div className="flex w-[5.5rem] items-center">
                      <label className={PICK_LABEL}>
                        <input type="checkbox" checked={picked.has(r.openid)} disabled={excluded.has(r.openid)} onChange={() => togglePick(r.openid)} className={PICK_BOX} />
                        <span className="min-w-0 truncate" title={r.nickname}>{r.nickname}</span>
                        {/* 🆕 `-ONE-PER-NAME` 같은 이름의 두 번째 조합부터 번호(#2 · #3 …). */}
                        {hardDupIndexOf(r.openid, r.nickname) !== null && (
                          <span className="shrink-0 text-[10px] font-normal text-ink-muted" data-dup-index="">#{hardDupIndexOf(r.openid, r.nickname)}</span>
                        )}
                      </label>
                      {/* 🗑 「수동」 표시 — 사용자 「이름 옆에 수동이라고 표기되는거 제거」(2026-12-09 · 이 사이트 멤버는 전부 수동이다). */}
                    </div>
                  </td>
                  {/* 🔄 `-MODAL` ⑤ 값 칸 = 읽기 전용 값(`hardPlanEokText`) · 값 있는 칸만 반영 토글 버튼(`aria-pressed` = 반영) · 미반영 = 흐리게 + 취소선 · 빈 칸은 버튼 아님. */}
                  {bosses.map((b) => {
                    const key = keyOf(r.openid, b.elementId);
                    const won = saved.get(key);
                    const isUsed = usedKeys.has(key);
                    return (
                      <td key={b.elementId} data-element={b.elementId} className="px-0.5 py-1.5 text-center">
                        {won !== undefined && (
                          <button
                            type="button"
                            aria-pressed={isUsed}
                            data-used={isUsed ? "" : undefined}
                            disabled={excluded.has(r.openid)}
                            onClick={() => toggleCell(key)}
                            className={`${VAL_BTN} text-ink disabled:hover:bg-transparent ${isUsed ? "border-brand" : "border-transparent"} ${excluded.has(r.openid) ? "line-through" : ""}`}
                          >
                            {hardPlanEokText(won)}
                          </button>
                        )}
                      </td>
                    );
                  })}
                  <td className="whitespace-nowrap py-1.5 pl-1 text-right">
                    {/* 🆕 `-FORCED` 필수(그 줄의 칸을 전부 먼저 배정) — 켜지면 강조색. */}
                    <button type="button" aria-pressed={forced.has(r.openid)} data-forced="" onClick={() => toggleForced(r)} disabled={busy !== null}
                      className={`${ROW_BTN} ${forced.has(r.openid) ? "bg-brand text-on-brand" : "hover:bg-brand-soft hover:text-ink"}`}>
                      필수
                    </button>
                    {/* 🆕 `-EXCLUDE` 제외 ↔ 포함(계산에서 빼기 · 지우지 않는다). */}
                    <button type="button" aria-pressed={excluded.has(r.openid)} data-exclude="" onClick={() => toggleExclude(r.openid)} disabled={busy !== null}
                      className={`${ROW_BTN} hover:bg-brand-soft hover:text-ink`}>
                      {excluded.has(r.openid) ? "포함" : "제외"}
                    </button>
                    <button type="button" onClick={() => openEdit(r)} disabled={busy !== null} className={`${ROW_BTN} hover:bg-brand-soft hover:text-ink`}>
                      수정
                    </button>
                    <button type="button" onClick={() => removeMember(r)} disabled={busy !== null} className={`${ROW_BTN} hover:bg-red-500/10 hover:text-red-500`}>
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* 🔄 `-MODAL` ③ 「추가」 · ④ 「수정」 모달 — 붙여넣기 팝업과 같은 결(`Dialog`) · 이름 1 + 보스 5(억 글자 · 「억」 라벨) · 발 = 「취소」 · 「추가」/「저장」(주 버튼) · 실패 = 안쪽 빨간 한 줄. */}
      <Dialog
        open={editor !== null}
        onClose={closeEditor}
        title={editor?.mode === "edit" ? "수정" : "추가"}
        maxW="max-w-2xl"
        footer={
          <>
            <Button size="sm" onClick={closeEditor}>
              취소
            </Button>
            <Button size="sm" variant="primary" onClick={submitEditor} disabled={!canSubmit}>
              {editor?.mode === "edit" ? "저장" : "추가"}
            </Button>
          </>
        }
      >
        {editor && (
          <>
            <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
              <label htmlFor={`${listId}-in`}>멤버</label>
              {/* 🆕 `-NAMELIST` 이름 칸 + 사이트 결 목록(🗑 `datalist`) — 열림 = 클릭 · 글자 입력 · ↑ ↓(⏹ 초점만으로 — 팝업이 열릴 때 첫 칸에 초점이 가 목록이 보스 칸을 덮는다) / 닫힘 = 고르기 · Esc · 바깥으로 초점. */}
              <div
                className="relative"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setNameOpen(false);
                }}
              >
                <Input
                  unsized
                  id={`${listId}-in`}
                  value={editor.name}
                  readOnly={editor.mode === "edit"}
                  role={editor.mode === "add" ? "combobox" : undefined}
                  aria-expanded={editor.mode === "add" ? showNames : undefined}
                  aria-controls={editor.mode === "add" ? listId : undefined}
                  aria-autocomplete={editor.mode === "add" ? "list" : undefined}
                  autoComplete="off"
                  onClick={() => { if (editor.mode === "add") setNameOpen(true); }}
                  onChange={(e) => {
                    setEditorName(e.currentTarget.value);
                    setNameOpen(true);
                    setNameActive(-1);
                  }}
                  onKeyDown={onNameKey}
                  aria-invalid={member !== null && !member.ok && member.error !== null}
                  className="h-8 w-48 px-2 text-[13px]"
                />
                {editor.mode === "add" && showNames && (
                  <ul
                    id={listId}
                    role="listbox"
                    aria-label="멤버"
                    className="absolute left-0 right-0 z-20 mt-1 max-h-56 overflow-y-auto border border-line bg-surface py-0.5 shadow-lg"
                  >
                    {nameOptions.map((n, i) => (
                      <li
                        key={n}
                        role="option"
                        aria-selected={i === nameActive}
                        tabIndex={-1}
                        data-name-option={n}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pickName(n)}
                        className={`cursor-pointer truncate px-2 py-1.5 text-[13px] font-normal text-ink hover:bg-brand-soft ${i === nameActive ? "bg-brand-soft" : ""}`}
                      >
                        {n}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2" data-editor-cells="">
              {bosses.map((b) => {
                const bad = editBad.has(b.elementId);
                return (
                  <label key={b.elementId} className="block min-w-0" data-element={b.elementId}>
                    <span className="mb-1 block truncate border-t-2 pt-1 text-center text-[12px] font-semibold text-ink" style={{ borderTopColor: colorOf(b.elementId) }}>
                      {shownName(b)}
                    </span>
                    <span className="relative block">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={editor.values[b.elementId] ?? ""}
                        onChange={(e) => setEditorCell(b.elementId, e.currentTarget.value)}
                        aria-label={b.name}
                        aria-invalid={bad}
                        className={`${CELL_IN} ${bad ? "border-red-500" : "border-line"}`}
                      />
                      <span aria-hidden className="pointer-events-none absolute inset-y-0 right-1.5 flex items-center text-[11px] text-ink-muted" data-unit="">
                        억
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {editorError && (
              <div className="mt-3 text-sm text-red-500" data-editor-error="">
                <p>{editorError}</p>
              </div>
            )}
          </>
        )}
      </Dialog>

    </div>
    </div>
  );
}
