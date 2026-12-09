# nikke-union-tetris — Claude 작업 가이드

NIKKE 유니온 레이드 «하드 계획»(테트리스) 화면만 떼어 낸 정적 사이트. 서버 · DB 없이 브라우저 안에서 돈다.
배포 = GitHub Pages `https://bahara100.github.io/nikke-union-tetris/`.

## 🔴 상시 규칙

- **답은 항상 한국어**(진행 보고 · 최종 보고 · 질문 · 다음 단계 상자까지) · 코드 · 명령 · 식별자는 원문.
- **개인 데이터 금지** — 실제 멤버 닉네임 · openid · 기록 · 메일 주소를 코드 · 예시 · 커밋에 넣지 않는다(공개 저장소).
- **커밋 · 푸시는 사용자가 시킬 때만**(「올려」 · 「커밋해줘」) — `main` 푸시 = 바로 배포다.
- 커밋 작성자는 이 저장소 로컬 설정에 있다(⏹ 다른 저장소 설정에서 메일을 읽어 오지 말 것).

## 실행 환경

- WSL(Linux bash) · Node **v22.22.3**(`.nvmrc`) · pnpm 11 — PATH 에 `~/.nvm/versions/node/v22.22.3/bin` 을 앞에 둔다.
- `pnpm dev`(개발) · `pnpm build`(= `tsc --noEmit` + `vite build` · 합격 = 둘 다 통과) · `pnpm preview`.
- 미리보기 서버를 띄웠으면 끝날 때 내가 끈다(포트를 정해 그 프로세스만 · 사용자 다른 서버는 건드리지 않는다).
- 화면 확인 수단이 마땅치 않다 — 크롬 확장이 끊겨 있을 때가 많고, WSL 헤드리스 브라우저는 시스템 라이브러리(`libnspr4`)가 없어 안 뜬다.
  ⇒ 빌드 산출물 · 응답 확인까지 하고, 클릭 흐름은 사용자 브라우저 확인을 부탁한다(확인 못 한 것은 그렇게 말한다).

## 구조

| 자리 | 하는 일 |
|---|---|
| `src/App.tsx` | 첫 화면 자료 — 보스 다섯(속성 하나씩 · 기본 이름 「보스1」~「보스5」 · 크기 = 늘 보통) · 멤버 = 저장된 칸의 멤버 |
| `src/UnionHardPlanTab.tsx` | 화면 본체 — 🔴 nikkesite `src/app/union/UnionHardPlanTab.tsx` 와 **import 세 줄 + 이 저장소 전용 기능만** 다르다(나중에 원본 수정을 옮겨 오기 쉽게 유지) · 전용 기능: 보스 등급(`UNION-HARD-PLAN-GRADE` — 로드 = 보통 HP · 타일런트 · 헬레틱 = 큰 HP · `unionHardPlanView` 의 `HARD_PLAN_GRADES` · 고친 값 저장본 `grades`) |
| `src/actions/unionHardPlan.ts` | 본 사이트 서버 액션의 «브라우저 판» — 저장 = `localStorage` · 계산 = 웹 워커 |
| `src/actions/solveWorker.ts` | 계산 워커(계산 모듈 1단계 · 화면이 안 멈추게) |
| `src/lib/unionHardPlan.ts` | 계산 모듈(원본 그대로 + `loadHighs` 가 wasm 주소를 `highs/runtime?url` 로 넘긴다) |
| `src/lib/unionHardPlanOnePerName.ts` · `unionHardDup.ts` | 이 저장소 전용 — 같은 이름 멤버를 다른 조합으로 또 추가(`manual:<닉>#2` …) · 계산은 이름마다 한 멤버만(조합마다 계산 모듈을 돌려 가장 좋은 결과 · N 은 칸 전체 평균으로 고정 — 계산 모듈 `avgHit` 옵션) |
| `src/lib/unionHardPlanForced.ts` | 이 저장소 전용 — 「필수」 줄의 칸을 계산 전에 전부 배정 · 보스 HP 에서 빼고 나머지로 계산(`solveHardPlanOnePerName`) · 결과를 원래 HP 로 다시 잰다 · 워커 입구 |
| `src/lib/unionHardPlanSoft.ts` | 이 저장소 전용 · 워커 입구 — 목표 남은 HP 가 음수면 «가까울수록 좋게»(보스는 반드시 잡고 · Σ\|넣은 딜 − HP − 오버딜\| + N × 공격 수 최소) · 보스별 오버딜 사다리(0~목표 5칸)로 여러 판 돌려 고른다 · 0 이상이면 `solveHardPlanForced` 한 번 |
| `src/lib/unionHardPlanView.ts` · `unionHardMock.ts` · `unionElement.ts` · `utils/format.ts` | 보기 · 입력 검사 · 속성 · 억 표기(원본 그대로) |
| `src/components/ui/*` · `src/index.css` | UI 부품 · 테마 토큰(본 사이트 라이트 테마 값) |
| `public/icons/element/*.png` | 속성 아이콘(게임 이미지 · 사용자가 넣기로 정함) — 주소는 `import.meta.env.BASE_URL` 을 붙인다 |

- 브라우저 저장 키: 칸 `nikke_union_tetris_cells_v1` · 제외한 멤버 `nikke_union_tetris_excluded_v1` · 필수 멤버 `nikke_union_tetris_forced_v1`(둘 다 이 저장소 전용) · 그 밖(고른 멤버 · 포함 칸 · 결과 · 고친 HP/이름)은 원본 화면의 키 그대로.
- 출처 = nikkesite(`/home/myhomemyhome/project/nikkesite` · 별도 저장소) — 🔴 그 폴더는 고치지 않는다(다른 세션 몫). 코드는 «복사본»이라 한쪽 수정이 다른 쪽에 안 따라간다.

## 배포

`.github/workflows/pages.yml` — `main` 푸시 → pnpm 11 · `--frozen-lockfile` · `PAGES_BASE=/<저장소>/` 로 빌드 → Pages.
의존을 바꾸면 `pnpm-lock.yaml` 도 같이 커밋한다(없으면 배포가 깨진다). 푸시 뒤 Actions 실행 결과(공개 API)와 배포된 자산 응답을 확인한다.
