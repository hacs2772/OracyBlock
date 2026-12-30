import './lib/install.js'; // 안드로이드 크롬의 설치 창은 화면이 뜨기 전에 와서 일찍 받아 둬요 (concept 11-154)
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/do-hyeon';
import './styles.css';
import App from './App.jsx';
import Crash from './components/Crash.jsx';
import { watchErrors } from './lib/errors.js';
import { catchSource } from './lib/source.js';
import { ready } from './lib/boot.js';

watchErrors();
catchSource();
// 소개 웹이 아니면(다시 온 사람) 홈·대화 화면을 기다리지 않게 바로 받기 시작해요
if (window.location.pathname !== '/about') {
  import('./pages/Home.jsx').catch(() => {}); // 못 받으면 열 때 다시 받아요
  import('./pages/Talk.jsx').catch(() => {});
}

const show = () => createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Crash>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Crash>
  </React.StrictMode>,
);
// 번호를 잊은 브라우저가 첫 화면을 열면: 전에 쓰던 번호인지 물어본 답을 기다려요 (보통 0.2초, 길어도 2초, concept 11-147).
// 쌓던 사람에게 소개 페이지부터 다시 보여 주지 않게. 다른 화면은 바로 떠요
if (ready && window.location.pathname === '/') {
  let shown = false;
  const go = () => {
    if (shown) return;
    shown = true;
    show();
  };
  setTimeout(go, 2000);
  ready.then((found) => {
    if (shown && found && window.location.pathname === '/about') window.location.replace('/'); // 답이 늦었으면 홈으로
    go();
  });
} else show();

// 휴대폰 홈 화면에 추가하면 앱처럼 + 인터넷이 약해도 열리게 (public/sw.js, concept 11-27)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
