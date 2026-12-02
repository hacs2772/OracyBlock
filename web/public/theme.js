// 내 정보에서 밝게·어둡게로 고정했으면 화면이 그려지기 전에 맞춰요 (번쩍이지 않게). 휴대폰 따라가기는 styles.css가 알아서 해요
try {
  var t = (JSON.parse(localStorage.getItem('oracy.v1') || '{}').settings || {}).theme;
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
} catch (e) { /* 저장소를 못 쓰면 휴대폰 설정대로 */ }
