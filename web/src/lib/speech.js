// 소리: 브라우저에 들어 있는 음성 합성(듣기)·음성 인식(말하기)·효과음. 모두 무료예요.
import { store } from './store.js';
import { faceVoice, voiceSex } from './voices.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
export const canSpeak = !!synth && typeof window.SpeechSynthesisUtterance === 'function';

const SPEED = { slow: 0.75, normal: 1, fast: 1.15 };

/**
 * 목소리 고르기 (concept 11-24): 휴대폰·브라우저마다 일본어 목소리가 달라요. 자연스러운 것부터 점수를 매겨요.
 * 신경망(Natural·Online) > 구글 > 향상된(Enhanced·Premium) > 기본 이름 있는 목소리 > 그 밖. 장난 목소리(Eddy·Grandma 등)는 빼요
 */
const NOVELTY = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|kathy)\b/i;
export function voiceScore(v) {
  const n = `${v.name} ${v.voiceURI}`;
  if (NOVELTY.test(v.name)) return -100;
  let s = 0;
  if (/natural|online|neural|wavenet/i.test(n)) s += 100;
  if (/google/i.test(n)) s += 80;
  if (/enhanced|premium|향상|고품질/i.test(n)) s += 70;
  if (/kyoko|o-?ren|hattori|nanami|keita|haruka|ayumi|ichiro|sayaka|mizuki|takumi/i.test(n)) s += 40;
  if (/ja-jp-x-/i.test(n)) s += 30; // 안드로이드 기기 안 목소리
  if (/^ja[-_]jp$/i.test(v.lang)) s += 5;
  if (v.localService) s += 3; // 인터넷 없이도 나요
  return s;
}
const listeners = new Set();
/** 목소리 목록이 늦게 오는 브라우저(아이폰·크롬)를 위해 바뀌면 알려 줘요 */
export const onVoices = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

let voices = [];
function loadVoices() {
  if (!canSpeak) return;
  voices = synth.getVoices().filter((v) => /^ja([-_]|$)/i.test(v.lang));
}
// 목록이 바뀌었다고 브라우저가 알려 줄 때만 화면에 알려요 (일본어 목소리가 없는 기기에서 끝없이 다시 부르지 않게)
const changed = () => {
  loadVoices();
  listeners.forEach((fn) => fn());
};
if (canSpeak) {
  loadVoices();
  try {
    synth.addEventListener('voiceschanged', changed);
  } catch {
    synth.onvoiceschanged = changed;
  }
}
/** 일본어 목소리, 좋은 것부터 */
export function jaVoices() {
  if (!voices.length) loadVoices();
  return [...voices].filter((v) => voiceScore(v) > -100).sort((a, b) => voiceScore(b) - voiceScore(a));
}
/** 화면에 보일 이름과 꼬리표: "Nanami" · 자연스러움 */
export function voiceInfo(v) {
  const n = `${v.name} ${v.voiceURI}`;
  let name = v.name.replace(/^(microsoft|google|apple)\s+/i, '').replace(/\s+[-–]\s.*$/, '').replace(/\s*\(.*$/, '').trim() || v.name;
  if (/google/i.test(v.name) && !/[a-z]/i.test(name)) name = '구글';
  else if (!/[a-z]/i.test(name)) name = '기기 목소리'; // "日本語 日本" 같은 이름
  let tag = /natural|online|neural|wavenet/i.test(n) ? '자연스러움' : /enhanced|premium|향상|고품질/i.test(n) ? '고음질' : '';
  if (tag === '자연스러움') name = name.replace(/\s*online$/i, '');
  return { name, tag, online: !v.localService };
}
// 인터넷 목소리가 한 번 실패하면 한동안 기기 안 목소리로 바로 읽어요 (매번 실패하고 다시 읽으면 늦으니까). 인터넷이 돌아오면 다시
let onlineBad = false;
if (typeof window !== 'undefined') window.addEventListener('online', () => { onlineBad = false; });
function pickVoice() {
  const list = jaVoices().filter((v) => !onlineBad || v.localService);
  const want = store.s.settings.voice;
  return (want && list.find((v) => v.voiceURI === want)) || list[0] || null;
}
/** 아이폰인데 고음질 목소리가 없으면, 받는 방법을 알려 줘요 */
export const iosNeedsBetterVoice = () =>
  typeof navigator !== 'undefined' && /iP(hone|ad|od)/.test(navigator.userAgent) && !jaVoices().some((v) => voiceScore(v) >= 70);
export const hasJaVoice = () => {
  if (!voices.length) loadVoices();
  return voices.length > 0;
};

let unlocked = false;
/** 아이폰은 첫 소리를 손가락으로 누른 순간에 내야 해요. 첫 탭에 조용히 한 번 열어 둬요 */
export function unlock() {
  if (unlocked || !canSpeak) return;
  unlocked = true;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    u.lang = 'ja-JP';
    synth.speak(u);
  } catch {
    /* 무시 */
  }
  ac();
}

/**
 * 휴대폰 음성이 한자를 잘못 읽기 쉬운 말은 읽기 전에 가나로 바꿔요 (화면 글자는 그대로).
 * 예: 一人 → ひとり (いちにん X), 三日 → みっか, 一杯 → いっぱい, 行った → いった (おこなった X).
 * 대사 정확도 검사(scripts/check-reading)에서 찾은 것들. 긴 말부터 바꿔요
 */
export const READ_AS = {
  八十: 'はちじゅう', 八本: 'はっぽん', 宝物: 'たからもの', いちご味: 'いちごあじ', 市で見つけた: 'いちでみつけた', さっき船から: 'さっきふねから', 何だと思う: 'なんだとおもう', 何でしょう: 'なんでしょう', // 맞혀 보라고 할 때 (concept 11-156)
  机の下: 'つくえのした', この下: 'このした', ビルの下: 'ビルのした', // 어디에 있나 귀 (concept 11-158)
  百回: 'ひゃっかい', // 농담할 때 (concept 11-157)
  '三杯': 'さんばい', '四人': 'よにん', // 세는 말 귀 (concept 11-151)
  一人旅: 'ひとりたび', 一人っ子: 'ひとりっこ', 一人: 'ひとり', 三日: 'みっか', 五日: 'いつか', 何日: 'なんにち',
  開いてます: 'あいてます', 誤作動: 'ごさどう', 一杯: 'いっぱい', 三十分: 'さんじゅっぷん', 十分: 'じゅっぷん', 七時: 'しちじ', 九時: 'くじ', 神輿: 'みこし', どこか行ってた: 'どこかいってた', 何時: 'なんじ', 十一時: 'じゅういちじ',
  一回: 'いっかい', 二回目: 'にかいめ', 三回目: 'さんかいめ', 何回: 'なんかい', 何泊: 'なんぱく', 三泊: 'さんぱく', 三年目: 'さんねんめ', 何年目: 'なんねんめ',
  行った: 'いった', 行って: 'いって', 行く: 'いく', 行き: 'いき', 来たん: 'きたん', 来た: 'きた', 寄って: 'よって',
  この辺: 'このへん', 鶏肉: 'とりにく', かわいい盛り: 'かわいいざかり', 日本: 'にほん', 辛い: 'からい', 辛味噌: 'からみそ', 上手く: 'うまく', 上手: 'じょうず',
  今日: 'きょう', 明日: 'あした', 昨日: 'きのう', 今朝: 'けさ', 辛さ: 'からさ', 次の方: 'つぎのかた', 三階: 'さんがい', 再来週: 'さらいしゅう', 今晩: 'こんばん', 一緒: 'いっしょ', 一曲: 'いっきょく', 一枚: 'いちまい', 一番: 'いちばん', 一日: 'いちにち',
  飲み会: 'のみかい', 唐揚げ: 'からあげ', 日本通: 'にほんつう', 八ツ橋: 'やつはし', 二週間: 'にしゅうかん', 六個: 'ろっこ', 千円: 'せんえん', 夕日: 'ゆうひ', 端っこ: 'はしっこ', 日持ち: 'ひもち', 小袋: 'こぶくろ', 何味: 'なにあじ', 自分用: 'じぶんよう', 宿に戻: 'やどにもど', 新宿: 'しんじゅく', 原宿: 'はらじゅく', 上の神社: 'うえのじんじゃ', 体が: 'からだが', 一気に: 'いっきに', 来なよ: 'きなよ', し直そ: 'しなおそ', 夜中: 'よなか', 入れます: 'はいれます', もう入れる: 'もうはいれる', 宿に忘: 'やどにわす', もう入った: 'もうはいった', 'はい、入りました': 'はい、はいりました', 一回入ります: 'いっかいはいります', 水風呂まで入ると: 'みずぶろまではいると', たこ飯: 'たこめし', 外気浴: 'がいきよく', 毎月: 'まいつき', 一軒: 'いっけん', 良い一日: 'よいいちにち', 何ですか: 'なんですか', 何階: 'なんかい', 八階: 'はちかい', 五階: 'ごかい', 一口: 'ひとくち', 家でも: 'いえでも', 作り方: 'つくりかた', 空いてる: 'すいてる', 釜山: 'プサン', 替え玉: 'かえだま', 硬め: 'かため', 癖に: 'くせに', 屋台: 'やたい', 日本酒: 'にほんしゅ', 二百年: 'にひゃくねん', 今は紅葉: 'いまはこうよう', 辛口: 'からくち', 甘口: 'あまくち', 下にラーメン: 'したにラーメン', 蔵は: 'くらは', 交互: 'こうご', 時計回り: 'とけいまわり', この後: 'このあと', 一本: 'いっぽん', この辺の方: 'このへんのかた', 地元の方: 'じもとのかた', 小降り: 'こぶり', 気に入られた: 'きにいられた', 十歳: 'じゅっさい', 下の駅: 'したのえき', 下りは: 'くだりは', 牛の舌: 'うしのした', 韓国の方: 'かんこくのかた', 一匹: 'いっぴき', 着方: 'きかた', やり方: 'やりかた', 仕方: 'しかた', 一時: 'いちじ', 五時: 'ごじ', 六時: 'ろくじ', 八時: 'はちじ', 三百年: 'さんびゃくねん', 二回: 'にかい', 何回目: 'なんかいめ', 二次会: 'にじかい', 三次会: 'さんじかい', 就活: 'しゅうかつ', 前髪: 'まえがみ', 方: 'ほう',
  // 새 대화 8개 (concept 11-59): 一時間·十分上手·そういう方는 위의 짧은 고정(一時·十分·方)보다 먼저 맞춰요
  一時間: 'いちじかん', 十分上手: 'じゅうぶんじょうず', そういう方: 'そういうかた', 柄: 'がら', 桜色: 'さくらいろ', 夕方: 'ゆうがた', 何て: 'なんて', 雪像: 'せつぞう',
  // 계절 대화 10개 (concept 11-62)
  八百円: 'はっぴゃくえん', 海鮮丼: 'かいせんどん', イクラ丼: 'イクラどん', 二人で: 'ふたりで', 牛串: 'ぎゅうくし',
  市場: 'いちば', 一切れ: 'ひときれ', 二十歳: 'はたち', 二十八歳: 'にじゅうはっさい', 土が: 'つちが', ここの土: 'ここのつち',
  朝掘り: 'あさぼり', お米: 'おこめ',
  一袋: 'ひとふくろ', 一粒: 'ひとつぶ', 八千円: 'はっせんえん', 三千円: 'さんぜんえん', 冷麺: 'れいめん',
  // 12월 연말 대화 (concept 11-130)
  一分: 'いっぷん', 百八回: 'ひゃくはちかい',
  // 1·2월 겨울 대화 (concept 11-131)
  回転寿司: 'かいてんずし', 獲れた: 'とれた', 港町: 'みなとまち', 開かない: 'あかない', この辺に: 'このへんに', 三日で: 'みっかで',
  男湯: 'おとこゆ', 女湯: 'おんなゆ', かけ湯: 'かけゆ', 入ってください: 'はいってください', 入れ墨: 'いれずみ', ある方は: 'あるかたは', 貴重品: 'きちょうひん', お茶を入れ: 'おちゃをいれ', 両方: 'りょうほう', 二人: 'ふたり', 一泊: 'いっぱく', 予約の方: 'よやくのかた', 朝も入れ: 'あさもはいれ', 雲の下: 'くものした',
  一個: 'いっこ', 雪は降り: 'ゆきはふり', 巻き寿司: 'まきずし', 梅干し: 'うめぼし',
  // 곤란할 때 (concept 11-139)
  ごはんの後: 'ごはんのあと', 何号室: 'なんごうしつ', 三百二号室: 'さんびゃくにごうしつ',
  辛くても: 'からくても', 空いた: 'あいた', 週三: 'しゅうさん', // 신칸센 긴 대화 · 미안할 때 (concept 11-149)
  四日: 'よっか', 一週間: 'いっしゅうかん', 何名様: 'なんめいさま', // 일본에 내리자마자 (concept 11-140)
  描いて: 'かいて', 三線: 'さんしん', 弾ける: 'ひける', // 오키나와 (concept 11-140)
  描き: 'かき', 描く: 'かく', 来られ: 'こられ', 角のコンビニ: 'かどのコンビニ', 二名様: 'にめいさま', お二人: 'おふたり', お泊まりの方: 'おとまりのかた', // 좋아하는 것 · 전화 (concept 11-141)
  雪が降り: 'ゆきがふり', 三匹: 'さんびき', 五時間: 'ごじかん', 約束: 'やくそく', // 음성 메시지 (concept 11-148)
  四時: 'よじ', 何の魚: 'なんのさかな', 新潟: 'にいがた', // 휴대폰 사진 보여 줄 때 (concept 11-148)
  年に二回: 'ねんににかい', 三十個: 'さんじゅっこ', 二千円: 'にせんえん', 一階: 'いっかい', 描いた: 'かいた', まで降ります: 'までふります', だけ開きます: 'だけあきます', // 물어보는 대화 · 못 들은 데만 되묻기 (concept 11-150)
  // 사흘 동안 같은 사람 (concept 11-117)
  辛かった: 'からかった', 辛すぎ: 'からすぎ', 去年行った: 'きょねんいった', 入ろう: 'はいろう',
  昨夜: 'ゆうべ', 夕食: 'ゆうしょく', 六時半: 'ろくじはん', 山菜: 'さんさい', 裏の山: 'うらのやま', 三日間: 'みっかかん', 三本: 'さんぼん', 何色: 'なにいろ', 一日中: 'いちにちじゅう', お腹: 'おなか', 常連: 'じょうれん', 晩ごはん: 'ばんごはん', 夜ごはん: 'よるごはん', 朝市: 'あさいち', 家で: 'いえで', 辛さ: 'からさ', 嵐山: 'あらしやま', 伏見稲荷: 'ふしみいなり', 地元: 'じもと',
};
const READ_KEYS = Object.keys(READ_AS).sort((a, b) => b.length - a.length);
export const toReading = (text) => READ_KEYS.reduce((t, k) => (t.includes(k) ? t.split(k).join(READ_AS[k]) : t), String(text || ''));

let seq = 0;
let loud = 1;
/** 말소리 크기 0~1 (자기 전 5분에서 점점 작게, concept 11-161). 다 쓰면 1로 돌려 둬요 */
export const setLoud = (v) => { loud = Math.max(0, Math.min(1, v)); };
let startedAt = 0;
let now = { text: '', rate: 1, at: 0, end: 0, ok: false };
/** 지금(또는 마지막으로) 읽는 말 { text, rate, at: 시작한 때, end: 끝난 때, ok: 끝까지 읽었는지 } (소리 따라 칠하기, concept 11-160) */
export const speechNow = () => now;
/** 마지막으로 읽기 시작한 때 (performance.now, 들리면 탁이 누른 때를 셈해요) */
export const speechStartedAt = () => startedAt;
/** 일본어를 읽어요. rate는 1이 보통 (설정의 빠르기를 곱해요). pitch는 목소리 높이 (얼굴마다 목소리) */
export function speak(text, rate = 1, voice = null, retried = false, pitch = 1) {
  if (!canSpeak || !text) return Promise.resolve(false);
  const my = ++seq;
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(toReading(text));
    u.lang = 'ja-JP';
    const v = voice || pickVoice();
    if (v) u.voice = v;
    u.rate = Math.max(0.5, Math.min(1.6, rate * (SPEED[store.s.settings.speed] || 1)));
    if (loud !== 1) u.volume = loud;
    if (pitch !== 1) u.pitch = Math.max(0.5, Math.min(1.5, pitch));
    const mine = { text, rate: u.rate, at: 0, end: 0, ok: false };
    now = mine;
    let done = false;
    const fin = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      mine.end = performance.now();
      mine.ok = ok && my === seq;
      resolve(ok && my === seq);
    };
    u.onstart = () => { if (my === seq) startedAt = mine.at = performance.now(); };
    u.onend = () => fin(true);
    u.onerror = (e) => {
      // 인터넷이 필요한 목소리(구글 등)가 실패하면 기기 안 목소리로 한 번 더
      const local = !retried && v && !v.localService && e?.error !== 'interrupted' && e?.error !== 'canceled' && jaVoices().find((x) => x.localService);
      if (local && my === seq && !done) {
        done = true;
        onlineBad = true;
        clearTimeout(guard);
        speak(text, rate, local, true, pitch).then(resolve);
        return;
      }
      fin(false);
    };
    const guard = setTimeout(() => fin(true), 1800 + (text.length * 300) / u.rate);
    synth.speak(u);
    if (synth.paused) synth.resume();
  });
}
/**
 * 얼굴마다 목소리 (concept 11-123): 상대 말은 그 얼굴의 높이 · 빠르기로. 일본어 목소리가 남녀 둘 다 있으면 나눠요
 * 설정이 "한 목소리"면 보통 speak와 같아요
 */
export function voiceFor(sex) {
  const base = pickVoice();
  const sexOf = (v) => voiceSex(`${v.name} ${v.voiceURI}`);
  // 지금 목소리의 남녀를 모르면 그대로 (고른 목소리를 함부로 바꾸지 않게)
  if (!sex || !base || sexOf(base) === sex || sexOf(base) === '') return base;
  const other = jaVoices().filter((v) => (!onlineBad || v.localService) && sexOf(v) === sex);
  return other.find((v) => v.localService) || other[0] || base;
}
export function speakAs(text, rate = 1, face = null) {
  const fv = faceVoice(face, store.s.settings.faceVoice);
  return speak(text, rate * fv.rate, fv.sex ? voiceFor(fv.sex) : null, false, fv.pitch);
}
/** 한국어 목소리 (소리로 듣기의 뜻, concept 11-89). 기기 안 목소리를 먼저 */
function koVoice() {
  const list = synth.getVoices().filter((v) => /^ko([-_]|$)/i.test(v.lang));
  return list.find((v) => v.localService) || list[0] || null;
}
/** 한국어를 읽어요 (뜻). 한국어 목소리가 없는 기기는 기본 목소리가 ko-KR로 읽어요 */
export function speakKo(text, rate = 1) {
  if (!canSpeak || !text) return Promise.resolve(false);
  const my = ++seq;
  synth.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    const v = koVoice();
    if (v) u.voice = v;
    u.rate = Math.max(0.5, Math.min(1.6, rate));
    if (loud !== 1) u.volume = loud;
    let done = false;
    const fin = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      resolve(ok && my === seq);
    };
    u.onend = () => fin(true);
    u.onerror = () => fin(false);
    const guard = setTimeout(() => fin(true), 1500 + (text.length * 260) / u.rate);
    synth.speak(u);
    if (synth.paused) synth.resume();
  });
}
export function stopSpeaking() {
  seq++;
  if (canSpeak) synth.cancel();
}

// ---------- 말하기 (음성 인식) ----------

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
export const canListen = !!SR;
let activeRec = null;

/** 일본어로 들은 후보들을 돌려줘요. 실패하면 { code }로 거절 */
export function listen({ maxMs = 7000 } = {}) {
  return new Promise((resolve, reject) => {
    if (!SR) return reject({ code: 'unsupported' });
    stopSpeaking();
    stopListening();
    let rec;
    try {
      rec = new SR();
    } catch {
      return reject({ code: 'unsupported' });
    }
    activeRec = rec;
    rec.lang = 'ja-JP';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    let alts = null;
    let err = null;
    rec.onresult = (e) => {
      const r = e.results[0];
      if (r) alts = Array.from(r, (a) => a.transcript);
    };
    rec.onerror = (e) => {
      err = e.error;
    };
    rec.onend = () => {
      clearTimeout(timer);
      if (activeRec === rec) activeRec = null;
      if (alts && alts.length) resolve(alts);
      else reject({ code: err || 'no-speech' });
    };
    const timer = setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* 무시 */
      }
    }, maxMs);
    try {
      rec.start();
    } catch {
      clearTimeout(timer);
      activeRec = null;
      reject({ code: 'start-failed' });
    }
  });
}
export function stopListening() {
  const r = activeRec;
  activeRec = null;
  try {
    r?.abort();
  } catch {
    /* 무시 */
  }
}
export const MIC_ERRORS = {
  'no-speech': '소리가 안 들렸어요.',
  aborted: '소리가 안 들렸어요.',
  'not-allowed': '마이크 권한이 꺼져 있어요. 브라우저 설정에서 마이크를 허용해 주세요.',
  'service-not-allowed': '이 브라우저에서는 음성 인식을 쓸 수 없어요.',
  'audio-capture': '마이크를 찾을 수 없어요.',
  network: '음성 인식은 인터넷 연결이 필요해요.',
  'language-not-supported': '이 기기에서는 일본어 음성 인식이 안 돼요.',
  unsupported: '이 브라우저는 음성 인식을 지원하지 않아요. 크롬이나 사파리에서 열어 주세요.',
  'start-failed': '마이크를 시작하지 못했어요.',
};

// ---------- 효과음 (딸깍 · 툭 · 퉁 + 휘익) ----------

let ctx = null;
function ac() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx ||= new C();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
/** 효과음과 주변 소리(lib/noiseAudio.js)가 같이 써요 */
export const audioCtx = () => ac();
function beep(f1, f2, dur, type, gain, delay = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.03);
}
function buzz(pattern, delay = 0) {
  if (!store.s.settings.vib || !navigator.vibrate) return;
  setTimeout(() => {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* 무시 */
    }
  }, delay * 1000);
}
/** 빈칸 귀의 "삐-" (효과음 끄기와 상관없이 울려요: 문제의 한 부분이라서) */
export function bleep(dur = 0.42) {
  try {
    beep(1000, 1000, dur, 'sine', 0.16);
  } catch {
    /* 무시 */
  }
}
/** 브릭 하나가 조용히 앉는 소리 (자기 전 5분, concept 11-161). 효과음 끄기와 따로 골라요 */
export function softBrick(vol = 1) {
  try {
    beep(300, 150, 0.16, 'sine', 0.05 * vol + 0.002);
    beep(760, 420, 0.05, 'triangle', 0.012 * vol + 0.001);
  } catch {
    /* 무시 */
  }
}
const HAS_SOUND = /[ぁ-んァ-ヶー一-龯々a-zA-Z0-9０-９]/;
/**
 * 단어를 덮는 소리 (못 들은 데만 되묻기, concept 11-150): 'train' 전철 · 'dish' 접시 · 'wind' 바람. 파일 없이 그때그때 만들어요
 */
export function coverNoise(kind, dur = 0.75) {
  try {
    const a = ac();
    if (!a) return;
    const t = a.currentTime;
    const src = a.createBufferSource();
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    src.buffer = buf;
    const f = a.createBiquadFilter();
    const g = a.createGain();
    const [type, f1, f2, q, vol] = { train: ['lowpass', 420, 900, 0.8, 0.5], dish: ['highpass', 2600, 3200, 0.7, 0.07], wind: ['bandpass', 380, 1100, 0.9, 0.5] }[kind] || ['bandpass', 700, 900, 0.8, 0.3];
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f1, t);
    f.frequency.linearRampToValueAtTime(f2, t + dur * 0.55);
    f.frequency.linearRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.08);
    g.gain.setValueAtTime(vol, t + dur - 0.14);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
    src.stop(t + dur);
    if (kind === 'dish') [[2350, 0.02], [3100, 0.16], [2700, 0.33], [3500, 0.41]].forEach(([hz, at]) => beep(hz, hz * 0.97, 0.22, 'triangle', 0.13, at));
    if (kind === 'train') [0.06, 0.2, 0.44, 0.58].forEach((at) => beep(130, 70, 0.1, 'triangle', 0.4, at)); // 덜컹덜컹
  } catch {
    /* 무시 */
  }
}
/** 앞 말 → 삐- → 뒷말 (빈칸 귀, concept 11-121). cover를 주면 삐- 대신 그 소리로 덮어요. 중간에 다른 소리가 시작되면 멈춰요 */
export async function speakGap(before, after, rate = 1, face = null, cover = null) {
  if (HAS_SOUND.test(before)) {
    const p = speakAs(before, rate, face);
    const mine = seq;
    await p;
    if (mine !== seq) return false; // 다른 소리가 끼어들었으면 멈춰요 (목소리가 없어 실패한 건 그대로 삐-)
  }
  const mine = ++seq;
  if (canSpeak) synth.cancel();
  if (cover) coverNoise(cover);
  else bleep();
  await new Promise((r) => setTimeout(r, cover ? 780 : 560));
  if (mine !== seq) return false;
  return HAS_SOUND.test(after) ? speakAs(after, rate, face) : true;
}
/** kind: snap(딸깍) · tilt(툭) · bounce(퉁+휘익) · thud(흔들림) */
export function sfx(kind, delay = 0) {
  if (store.s.settings.sfx) {
    try {
      if (kind === 'snap') {
        beep(2600, 1400, 0.03, 'square', 0.07, delay);
        beep(1150, 700, 0.06, 'triangle', 0.22, delay + 0.01);
      } else if (kind === 'tilt') {
        beep(520, 300, 0.09, 'triangle', 0.25, delay);
        beep(900, 600, 0.04, 'square', 0.04, delay);
      } else if (kind === 'bounce') {
        beep(190, 120, 0.12, 'triangle', 0.32, delay);
        beep(320, 780, 0.2, 'sine', 0.12, delay + 0.08);
        beep(300, 1300, 0.34, 'sine', 0.07, delay + 0.16);
      } else {
        beep(220, 150, 0.11, 'triangle', 0.26, delay);
      }
    } catch {
      /* 무시 */
    }
  }
  buzz(kind === 'snap' ? 14 : kind === 'bounce' ? [30, 40, 30] : [10, 40, 10], delay);
}
