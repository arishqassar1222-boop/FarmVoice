// FarmVoice - main logic. Flow: bolna -> text -> jawab -> screen + awaaz.
const $ = (id) => document.getElementById(id);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

let langId = localStorage.getItem('fv_lang') || 'hi';
let lastAnswer = '';
let recognition = null;
let state = 'idle';
let history = []; // pichhle sawal-jawab (memory), sirf browser me, refresh par khatam

const lang = () => LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
const t = (k) => (UI_TEXT[langId] && UI_TEXT[langId][k]) || UI_TEXT.en[k];

// ---------- Demo answers (AI nahi hain, sirf sample) ----------
const DEMO = {
  hi: {
    yellow: 'गेहूँ में पत्ते पीले होने के कई कारण हो सकते हैं: नाइट्रोजन की कमी, खेत में ज़्यादा पानी, बहुत ठंड, या कोई रोग। सबसे पहले देखें कि पीलापन नीचे की पुरानी पत्तियों से शुरू हुआ है या नई पत्तियों से। अगर खेत में पानी रुका है तो उसे निकाल दें। अगर पीलापन पूरे खेत में तेज़ी से फैल रहा हो, तब पत्ती की फोटो कृषि विशेषज्ञ को दिखाएँ।',
    water: 'सिंचाई का समय फसल, मिट्टी और मौसम पर निर्भर करता है। मिट्टी को उँगली से छूकर देखें। अगर ऊपर की मिट्टी सूखी है और थोड़ा नीचे हल्की नमी है, तो अक्सर पानी देने का समय होता है। अगर बारिश होने वाली है तो सिंचाई थोड़ा रोक सकते हैं।',
    other: 'यह डेमो है और इसमें अभी बहुत कम सवालों के जवाब हैं, इसलिए मैं इस सवाल का जवाब नहीं दे पा रहा। असली AI जुड़ने पर मैं ज़्यादा सवालों के जवाब दे सकूँगा।'
  },
  en: {
    yellow: 'Yellow leaves in wheat can have many causes: low nitrogen, too much water in the field, very cold weather, or a disease. First check whether the yellowing started on the older lower leaves or the new ones. If water is standing in the field, drain it. If the yellowing spreads fast across the whole field, show a photo of a leaf to an agriculture expert.',
    water: 'When to water depends on the crop, the soil and the weather. Touch the soil with your finger. If the top is dry and slightly below it is a little moist, it is often time to water. If rain is expected, you can wait a little.',
    other: 'This is a demo with only a few sample answers, so I cannot answer this question yet. When the real AI is connected, I will be able to answer many more questions.'
  }
};
const KEYWORDS = {
  yellow: ['पीले', 'पीला', 'yellow'],
  water: ['पानी', 'सिंचाई', 'water', 'irrigat']
};

function demoAnswer(q) {
  const set = DEMO[langId] || DEMO.en; // baaki languages me abhi English demo
  const text = q.toLowerCase();
  for (const key in KEYWORDS) {
    if (KEYWORDS[key].some((w) => text.includes(w))) return set[key];
  }
  return set.other;
}

// ---------- Screen helpers ----------
function setState(s) {
  state = s;
  document.body.dataset.state = s;
  $('status').textContent = t(s === 'idle' ? 'idle' : s);
}

function showMessage(text) {
  const m = $('message');
  m.textContent = text || '';
  m.hidden = !text;
}

function showAnswer(question, answer, mode) {
  $('question').textContent = t('you') + ': ' + question;
  $('answer').textContent = answer;
  $('badge').textContent = mode === 'ai' ? t('ai') : t('demo');
  $('expert').textContent = ''; // expert wali line har jawab me nahi dikhate
  $('repeat').textContent = t('repeat');
  $('again').textContent = t('again');
  $('answerBox').hidden = false;
  lastAnswer = answer;
}

// ---------- Text to speech ----------
function speak(text) {
  if (!('speechSynthesis' in window)) { showMessage(t('noTTS')); setState('idle'); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang().code;
  const prefix = lang().code.split('-')[0];
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(prefix));
  if (voice) u.voice = voice; else showMessage(t('noTTS'));
  u.onstart = () => setState('speaking');
  u.onend = () => setState('idle');
  u.onerror = () => setState('idle');
  window.speechSynthesis.speak(u);
}

// ---------- Jawab lena ----------
async function ask(question) {
  setState('thinking');
  let answer, mode = 'demo';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, language: lang().english, history }),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('backend not ready');
    const data = await res.json();
    answer = data.answer; mode = 'ai';
    history.push({ q: question, a: answer });
    if (history.length > 4) history.shift();
  } catch (e) {
    answer = demoAnswer(question); // backend nahi mila -> demo mode
  }
  showAnswer(question, answer, mode);
  speak(answer);
}

// ---------- Speech to text ----------
function listen() {
  showMessage('');
  window.speechSynthesis && window.speechSynthesis.cancel();
  if (!SR) { showMessage(t('noSR')); return; }
  recognition = new SR();
  recognition.lang = lang().code;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  let heard = false;

  recognition.onstart = () => setState('listening');
  recognition.onresult = (e) => {
    heard = true;
    ask(e.results[0][0].transcript);
  };
  recognition.onerror = (e) => {
    heard = true; // error message already dikha rahe hain
    setState('idle');
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') showMessage(t('noMic'));
    else if (e.error === 'language-not-supported') showMessage(t('noSR'));
    else if (e.error === 'no-speech') showMessage(t('noSpeech'));
    else showMessage(t('fail'));
  };
  recognition.onend = () => {
    if (state === 'listening') { setState('idle'); if (!heard) showMessage(t('noSpeech')); }
  };
  try { recognition.start(); } catch (e) { showMessage(t('fail')); }
}

// ---------- Setup ----------
function onMicClick() {
  if (state === 'listening' && recognition) { recognition.stop(); return; }
  listen();
}

function init() {
  const sel = $('language');
  LANGUAGES.forEach((l) => {
    const o = document.createElement('option');
    o.value = l.id; o.textContent = l.name;
    sel.appendChild(o);
  });
  sel.value = langId;
  sel.addEventListener('change', () => {
    langId = sel.value;
    localStorage.setItem('fv_lang', langId);
    document.documentElement.lang = lang().code;
    document.documentElement.dir = langId === 'ur' ? 'rtl' : 'ltr';
    history = []; // bhasha badli to nayi baat
    showMessage('');
    $('answerBox').hidden = true;
    setState('idle');
  });
  $('mic').addEventListener('click', onMicClick);
  $('repeat').addEventListener('click', () => lastAnswer && speak(lastAnswer));
  $('again').addEventListener('click', () => { $('answerBox').hidden = true; listen(); });
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  setState('idle');
}
init();
