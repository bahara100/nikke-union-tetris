# nikke-union-tetris

NIKKE 유니온 레이드 «하드 계획»(테트리스) 화면만 떼어 낸 정적 사이트.
서버 · DB 없이 브라우저 안에서 돈다(계산 = `highs` wasm · 저장 = 브라우저 `localStorage`).

## 실행

```bash
pnpm install
pnpm dev
```

## 배포

`main` 에 푸시하면 `.github/workflows/pages.yml` 이 빌드해 GitHub Pages 에 올린다.
저장소 Settings → Pages → Source 를 **GitHub Actions** 로 한 번 맞춰 둘 것.

## 출처

nikkesite 의 `src/app/union/UnionHardPlanTab.tsx` 와 계산 모듈(`lib/unionHardPlan*` · `lib/unionHardMock`)에서 옮긴다.
🔴 실제 멤버 닉네임 · 기록 같은 개인 데이터는 이 저장소에 넣지 않는다.
