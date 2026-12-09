
// ESC-CLOSE (2026-07-28): 팝업이 열려 있을 때 **ESC = 취소**(그냥 닫기). 사용자 요청.
//   기존 "배경 클릭으로 닫기"와 **같은 동작·같은 가드**를 키보드로도 제공하는 게 목적이라,
//   호출부는 배경 onClick에 쓰던 식(`() => !pending && close()`)을 그대로 넘기면 된다.
//
//   ⚠️ **중첩 팝업이 있다**(솔로레이드 기록 폼 안의 니케 picker) — 리스너를 각자 달면 ESC 한 번에
//   안쪽·바깥쪽이 **같이 닫힌다**. 그래서 모듈 스택에 등록하고 **맨 위 하나만** 처리한다
//   (나중에 열린 = 더 위 = 먼저 닫힘). 리스너도 document에 **하나만** 붙인다.
import { useEffect, useRef } from "react";

/** 열려 있는 팝업들의 닫기 핸들러 — 마지막 원소가 화면 최상단 */
const stack: Array<() => void> = [];

function handleKeyDown(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  // ⚠️ 한글 입력 중(IME 조합)의 ESC는 **조합 취소**지 팝업 닫기가 아니다 — 입력하다 팝업이
  //   닫혀버리면 작성 중이던 내용이 날아간다. 레거시 브라우저 대비로 keyCode 229도 같이 본다.
  if (e.isComposing || e.keyCode === 229) return;
  // 하위 요소가 이미 처리했으면(네이티브 select 닫기 등) 건드리지 않는다.
  if (e.defaultPrevented) return;
  const top = stack[stack.length - 1];
  if (!top) return;
  e.preventDefault();
  top();
}

/**
 * `open`인 동안 ESC로 `onClose`를 호출한다.
 * @param open   팝업이 열려 있는지. false면 등록 자체를 안 한다.
 * @param onClose 닫기(=취소) 동작. 저장 중 잠금이 필요하면 `() => !pending && close()`처럼 넘긴다.
 */
export function useEscapeClose(open: boolean, onClose: () => void) {
  // 최신 핸들러를 ref로 들고 있어야 한다 — onClose는 매 렌더 새 함수라, 그걸 effect 의존성에 넣으면
  // 렌더마다 등록/해제가 반복돼 **스택 순서가 뒤집힌다**(중첩 시 엉뚱한 팝업이 닫힘).
  const ref = useRef(onClose);
  ref.current = onClose;

  useEffect(() => {
    if (!open) return;
    const entry = () => ref.current();
    stack.push(entry);
    if (stack.length === 1) document.addEventListener("keydown", handleKeyDown);
    return () => {
      const i = stack.lastIndexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      if (stack.length === 0) document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);
}
