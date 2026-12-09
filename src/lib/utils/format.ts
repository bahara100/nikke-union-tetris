/* 🔑 포매터는 한 번만 만든다 — `toLocaleString(locale, 옵션)` 은 부를 때마다 Intl.NumberFormat 을 새로 세운다(같은 결과 · 호출당 ~ms).
   2026-12-08 실측: 「하드 계획」 화면 그물 한 판 144초 중 18초가 여기였다. 로캘은 그대로 `undefined`(런타임 기본) — 표기는 같다. */
let billionFmt: Intl.NumberFormat | null = null;

export const formatKoreanBillion = (val: string | bigint | number | null) => {
  if (!val) return "0억";
  const strVal = val.toString().split('.')[0];
  const num = BigInt(strVal);
  const uk = Number(num / BigInt(1000000)) / 100;
  billionFmt ??= new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${billionFmt.format(uk)}억`;
};
