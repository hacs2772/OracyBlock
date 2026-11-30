// 오늘 날짜 글자 'YYYY-MM-DD' (이 기기의 시간대). 웹과 앱이 같이 쓰는 규칙 묶음이라 Intl 없이 만들어요
const pad = (n) => String(n).padStart(2, '0');
export const localDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
