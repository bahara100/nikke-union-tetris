/* nikkesite `lib/constants` 에서 이 화면이 쓰는 속성 아이콘 · 색만 옮겼다.
   아이콘 주소는 배포 경로(`/<저장소>/`)를 따라가야 해서 `BASE_URL` 을 붙인다. */
const ICON = (name: string) => `${import.meta.env.BASE_URL}icons/element/${name}.png`;
export const ELEMENT_ICON: Record<string, string> = {
  fire: ICON("fire"),
  water: ICON("water"),
  wind: ICON("wind"),
  electric: ICON("electric"),
  iron: ICON("iron"),
};
export const ELEMENT_COLOR: Record<string, { text: string; bar: string; hex: string }> = {
  fire: { text: "text-red-500", bar: "bg-red-500", hex: "#ef4444" }, // 작열
  water: { text: "text-blue-500", bar: "bg-blue-500", hex: "#3b82f6" }, // 수냉
  wind: { text: "text-green-500", bar: "bg-green-500", hex: "#22c55e" }, // 풍압
  electric: { text: "text-purple-500", bar: "bg-purple-500", hex: "#a855f7" }, // 전격
  iron: { text: "text-amber-600", bar: "bg-amber-600", hex: "#d97706" }, // 철갑
};
export const ELEMENT_COLOR_FALLBACK = { text: "text-brand", bar: "bg-brand", hex: "var(--brand)" };
