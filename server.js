const http = require('http');

const html = String.raw`<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#090d16">
<title>NAVORIX</title>
<style>
:root{color-scheme:dark;--bg:#090d16;--panel:#121a29;--line:#29364b;--text:#f5f7fb;--muted:#9aa8bd;--mint:#62e2c2;--err:#ff9b9b}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% -15%,#243956,transparent 60%) var(--bg);color:var(--text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.5}
header,main{max-width:900px;margin:0 auto;padding-left:18px;padding-right:18px}
header{padding-top:calc(18px + env(safe-area-inset-top));font-weight:850}
header span{color:var(--mint)}
main{padding-top:32px;padding-bottom:calc(32px + env(safe-area-inset-bottom))}
h1{font-size:clamp(30px,7vw,48px);line-height:1.1;letter-spacing:-.02em;margin:0 0 12px}
.muted{color:var(--muted)}
.eq{display:flex;align-items:center;gap:4px;height:44px;margin:22px 0}
.eq i{flex:1;height:100%;border-radius:4px;background:var(--mint);opacity:.35;transform:scaleY(var(--h));transition:transform .3s,opacity .3s}
.eq.on i{opacity:.9;animation:eq .9s ease-in-out infinite alternate;animation-delay:var(--d)}
@keyframes eq{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.files{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.track{min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px}
.drop{display:block;position:relative;border:1px dashed #53647d;border-radius:12px;padding:20px 14px;text-align:center;cursor:pointer;overflow-wrap:anywhere;transition:border-color .2s,background .2s,transform .2s}
.drop:hover,.drop.over{border-color:var(--mint);background:#62e2c214}
.drop.over{transform:scale(1.02)}
.drop:focus-within{outline:2px solid var(--mint);outline-offset:2px}
.drop input{position:absolute;opacity:0;width:1px;height:1px}
.drop b,.drop small{display:block}
.drop small{color:var(--muted)}
.ready .drop{border-style:solid;border-color:var(--mint)}
.bad .drop{border-color:var(--err)}
.bad small{color:var(--err)}
audio{width:100%;margin-top:10px}
.tip{color:var(--muted);font-size:14px}
button{width:100%;min-height:54px;border:0;border-radius:13px;background:var(--mint);color:#07140f;font:850 16px system-ui,sans-serif;cursor:pointer;transition:transform .15s,opacity .25s,filter .2s}
button:hover:enabled{filter:brightness(1.1)}
button:active:enabled{transform:scale(.98)}
button:focus-visible{outline:3px solid var(--text);outline-offset:2px}
button:disabled{opacity:.35;cursor:not-allowed}
#status{min-height:48px;text-align:center}
ol{padding-left:22px;color:var(--muted)}
fieldset{border:1px solid var(--line);border-radius:18px;background:var(--panel);margin:0 0 14px;padding:14px}
fieldset label{display:block;margin:8px 0}
select,input[type=range]{display:block;width:100%;accent-color:var(--mint);font:16px system-ui,sans-serif}
a{color:var(--mint);display:block;text-align:center;padding:14px;font-weight:700}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<header>NAVORIX</header>
<main>
<h1>Ovozingni studiyaga tayyorla</h1>
<p class="muted">Minus va vokalni yuklab, tinglab ko‘ring. Sinxronlash, autotune va miks bir tugmada.</p>
<div class="eq" id="eq" aria-hidden="true"></div>
<div class="files">
  <section class="track" data-name="Minus (instrumental)">
    <label class="drop"><input type="file" accept="audio/*"><b>🎵 Minus (instrumental)</b><small aria-live="polite">Bosing yoki faylni shu yerga tashlang</small></label>
    <audio controls hidden preload="metadata"></audio>
  </section>
  <section class="track" data-name="Vokal">
    <label class="drop"><input type="file" accept="audio/*"><b>🎙️ Vokal (yozilgan ovoz)</b><small aria-live="polite">Bosing yoki faylni shu yerga tashlang</small></label>
    <audio controls hidden preload="metadata"></audio>
  </section>
</div>
<p class="tip">Maslahat: minusni naushnikda eshitib yozing, imkon bo‘lsa WAV ishlating va mikrofon masofasini o‘zgartirmang.</p>
<fieldset><legend>Autotune</legend>
<label>Qo‘shiq tonalligi<select id="key"></select></label>
<label>Kuchi: <output></output>%<input id="tune" type="range" min="0" max="100" value="35"></label>
<label>Shovqinni kamaytirish: <output></output>%<input id="noise" type="range" min="0" max="100" value="60"></label></fieldset>
<fieldset id="manual" hidden><legend>Qo‘lda sozlash</legend>
<label>Vokal surilishi (musbat = kechroq): <output></output> ms<input id="offset" type="range" min="-1500" max="1500" value="0"></label>
<label>Vokal (avtomatik balansga qo‘shimcha): <output></output> dB<input id="vocalDb" type="range" min="-12" max="12" step="0.5" value="0"></label>
<label>Minus: <output></output> dB<input id="backDb" type="range" min="-18" max="6" step="0.5" value="0"></label>
<label>Reverb: <output></output><input id="reverb" type="range" min="0" max="0.5" step="0.01" value="0.15"></label>
<label><input id="trim" type="checkbox" checked> Vokal tugaganda qo‘shiqni tugatish</label>
<button id="remix" type="button">Qayta miks qilish</button></fieldset>
<button id="start" type="button" disabled>Ishlovni boshlash</button>
<p id="status" class="muted" role="status">Ikkala audio faylni tanlang.</p>
<audio id="result" controls hidden></audio>
<a id="save" hidden download="navorix-miks.wav">WAV yuklab olish</a>
<h2>Ishlov bosqichlari</h2>
<ol>
  <li>Millisekundgacha sinxronlash</li>
  <li>Pitch correction</li>
  <li>EQ, compressor, de-esser, reverb</li>
  <li>WAV eksport</li>
</ol>
</main>
<script>
const eq = document.getElementById('eq');
const start = document.getElementById('start');
const status = document.getElementById('status');
const tracks = Array.from(document.querySelectorAll('.track'));

for (let n = 0; n < 32; n++) {
  const bar = document.createElement('i');
  bar.style.setProperty('--h', (0.2 + 0.6 * Math.abs(Math.sin(n * 0.7))).toFixed(2));
  bar.style.setProperty('--d', (-(n % 7) * 0.13) + 's');
  eq.appendChild(bar);
}

function update() {
  const count = tracks.filter(t => t.classList.contains('ready')).length;
  start.disabled = count < 2;
  status.textContent = count === 2 ? 'Ikkala fayl tayyor.' : count === 1 ? 'Yana bitta fayl tanlang.' : 'Ikkala audio faylni tanlang.';
}
function playing() {
  eq.classList.toggle('on', tracks.some(t => !t.querySelector('audio').paused));
}

tracks.forEach(track => {
  const drop = track.querySelector('.drop');
  const input = track.querySelector('input');
  const info = track.querySelector('small');
  const audio = track.querySelector('audio');
  let file = null, url = null, token = 0;

  function reset(message, bad) {
    token++;
    track.file = track.buf = null;
    clearResult();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audio.hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = null;
    track.classList.remove('ready');
    track.classList.toggle('bad', bad);
    info.textContent = message;
    update();
    playing();
  }
  async function load(picked) {
    file = picked;
    if (!file) return reset('Bosing yoki faylni shu yerga tashlang', false);
    reset('Tekshirilmoqda…', false);
    const mine = token;
    let bytes, blob, kind, buf;
    try {
      bytes = await file.arrayBuffer();
      if (!bytes.byteLength) throw new Error('empty');
    } catch (e) {
      if (mine === token) reset('Telefon faylni ochib bermadi yoki u bo‘sh. Faylni telefon xotirasiga (Download) saqlab, o‘sha yerdan tanlang.', true);
      return;
    }
    blob = new Blob([bytes], { type: file.type });
    kind = format(new Uint8Array(bytes, 0, Math.min(12, bytes.byteLength)));
    let problem = null;
    try { buf = await decode(bytes); }
    catch (e) { problem = e; }
    if (!problem || !problem.long) {
      try {
        const fixed = kind === 'M4A/MP4' || kind === 'WAV' || kind === 'OGG' ? null : repairMp3(new Uint8Array(await blob.arrayBuffer()));
        if (fixed && fixed.sec > (buf ? buf.duration : 0) + 3) {
          const clean = new Blob(fixed.parts, { type: 'audio/mpeg' });
          const better = await decode(await clean.arrayBuffer());
          if (!buf || better.duration > buf.duration + 3) { buf = better; blob = clean; problem = null; }
        }
      } catch (e) { if (e.long) { buf = null; problem = e; } }
    }
    if (!buf) {
      if (mine === token) reset(problem.long ? problem.message : 'Audio ochilmadi (fayl ichidagi format: ' + kind + '). Faylni qayta MP3 yoki WAV qilib saqlang.', true);
      return;
    }
    if (mine !== token) return;
    track.file = file;
    track.buf = buf;
    url = URL.createObjectURL(blob);
    audio.onerror = () => {
      audio.onerror = null;
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(wav(buf));
      audio.src = url;
    };
    audio.src = url;
    audio.hidden = false;
    const sec = Math.round(buf.duration);
    info.textContent = file.name + ' (' + (file.size / 1048576).toFixed(1) + ' MB, ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ')';
    if (kind !== 'WAV' && file.size * 8 / buf.duration > 1500000) info.textContent += '. Diqqat: hajmiga nisbatan juda qisqa ochildi, fayl buzilgan bo‘lishi mumkin.';
    track.classList.add('ready');
    update();
  }
  audio.onplay = audio.onpause = audio.onended = playing;

  input.onchange = () => load(input.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = e => { if (!drop.contains(e.relatedTarget)) drop.classList.remove('over'); };
  drop.ondrop = e => {
    e.preventDefault();
    drop.classList.remove('over');
    input.value = '';
    load(e.dataTransfer.files[0]);
  };
});

// Fayl zonadan tashqariga tashlansa, brauzer sahifadan chiqib ketmasin
['dragover', 'drop'].forEach(name => window.addEventListener(name, e => e.preventDefault()));

// --- Audio ishlov ---
// Fayl nomiga emas, ichidagi birinchi baytlarga qarab formatni aniqlash
function format(h) {
  const t = String.fromCharCode.apply(null, h);
  if (t.startsWith('ID3') || (h[0] === 255 && (h[1] & 224) === 224)) return 'MP3 yoki AAC';
  if (t.slice(4, 8) === 'ftyp') return 'M4A/MP4';
  if (t.startsWith('#!AMR')) return 'AMR';
  if (t.startsWith('OggS')) return 'OGG';
  if (t.startsWith('RIFF')) return 'WAV';
  return 'noma’lum';
}
const SR = 44100;
const $ = id => document.getElementById(id);
var cache = null, busy = false, outUrl = null;
let settings = { lowcutHz: 90, presenceDb: 2, thresholdDb: -22, ratio: 3 };
const pause = () => new Promise(r => setTimeout(r));
const notes = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
$('key').add(new Option('Bilmayman (barcha notalar)', ''));
notes.forEach((n, i) => { $('key').add(new Option(n + ' major', i + ':M')); $('key').add(new Option(n + ' minor', i + ':m')); });
function labels() { document.querySelectorAll('input[type=range]').forEach(r => r.parentNode.querySelector('output').textContent = r.value); }
document.addEventListener('input', labels);
labels();

function clearResult() {
  cache = null;
  ['manual', 'result', 'save'].forEach(id => $(id).hidden = true);
  $('result').pause();
}
// MP3 kadrlarini qayta yig'ish: noto'g'ri uzunlik yozuvi va oradagi keraksiz baytlar tashlanadi
function repairMp3(d) {
  function frame(i) {
    if (d[i] !== 255 || (d[i + 1] & 224) !== 224) return null;
    const ver = (d[i + 1] >> 3) & 3, bi = d[i + 2] >> 4, si = (d[i + 2] >> 2) & 3;
    if (ver === 1 || ((d[i + 1] >> 1) & 3) !== 1 || bi === 0 || bi === 15 || si === 3) return null;
    const v1 = ver === 3;
    const br = (v1 ? [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320] : [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[bi];
    const rate = [44100, 48000, 32000][si] / (v1 ? 1 : ver === 2 ? 2 : 4);
    return { len: Math.floor((v1 ? 144 : 72) * br * 1000 / rate) + ((d[i + 2] >> 1) & 1), rate: rate, sec: (v1 ? 1152 : 576) / rate };
  }
  const groups = {};
  for (let i = 0; i + 4 < d.length;) {
    if (d[i] === 73 && d[i + 1] === 68 && d[i + 2] === 51) {
      i += 10 + ((d[i + 6] & 127) << 21 | (d[i + 7] & 127) << 14 | (d[i + 8] & 127) << 7 | (d[i + 9] & 127));
      continue;
    }
    const f = frame(i);
    if (!f || (i + f.len + 4 < d.length && !frame(i + f.len) && String.fromCharCode(d[i + f.len], d[i + f.len + 1], d[i + f.len + 2]) !== 'ID3')) { i++; continue; }
    const part = d.subarray(i, i + f.len);
    if (!/Xing|Info|VBRI/.test(String.fromCharCode.apply(null, part.subarray(0, 48)))) {
      const g = groups[f.rate] || (groups[f.rate] = { parts: [], sec: 0 });
      g.parts.push(part);
      g.sec += f.sec;
    }
    i += f.len;
  }
  return Object.values(groups).sort((a, b) => b.sec - a.sec)[0] || null;
}
async function decode(bytes) {
  const buf = await new OfflineAudioContext(1, 1, SR).decodeAudioData(bytes);
  if (buf.duration > 360) throw Object.assign(new Error('Fayl 6 daqiqadan uzun. Qisqaroq qism tanlang.'), { long: true });
  return buf;
}
function level(d) {
  let sum = 0, peak = 0, n = 0;
  for (let i = 0; i < d.length; i++) {
    const a = Math.abs(d[i]);
    if (a > peak) peak = a;
    if (a > 0.005) { sum += a * a; n++; }
  }
  const db = x => Math.round(200 * Math.log10(x + 1e-6)) / 10;
  return { rms: db(Math.sqrt(sum / (n || 1))), peak: db(peak) };
}
// Tovush boshlanishlarini 1 ms aniqlikdagi to'rda solishtirish
function onsets(d) {
  const step = SR / 1000, n = Math.min(60000, Math.floor(d.length / step)), env = new Float32Array(n), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    const from = Math.floor(i * step), to = Math.floor((i + 1) * step);
    for (let j = from; j < to; j++) sum += d[j] * d[j];
    env[i] = Math.log(1e-4 + Math.sqrt(sum / (to - from)));
  }
  for (let i = 30; i < n; i++) out[i] = Math.max(0, env[i] - env[i - 30]);
  return out;
}
function findOffset(vocal, back) {
  const v = onsets(vocal), b = onsets(back), idx = [], scores = [];
  for (let i = 0; i < v.length; i++) if (v[i] > 0.5) idx.push(i);
  let best = 0, bestScore = 0, total = 0, squares = 0;
  for (let lag = -1500; lag <= 1500; lag++) {
    let sum = 0;
    for (const i of idx) { const j = i + lag; if (j >= 0 && j < b.length) sum += v[i] * b[j]; }
    total += sum; squares += sum * sum;
    if (sum > bestScore) { bestScore = sum; best = lag; }
  }
  const mean = total / 3001, sd = Math.sqrt(Math.max(0, squares / 3001 - mean * mean));
  const sure = sd > 0 && (bestScore - mean) / sd > 4;
  return { ms: sure ? best : 0, sure: sure };
}
// Spektral shovqin kamaytirish: eng jim joylardan shovqin namunasi olinadi
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len *= 2) {
    const wr = Math.cos(-2 * Math.PI / len), wi = Math.sin(-2 * Math.PI / len);
    for (let i = 0; i < n; i += len) for (let j = 0, cr = 1, ci = 0; j < len / 2; j++) {
      const a = i + j, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
    }
  }
}
async function denoise(d, amount) {
  const N = 2048, H = 512, win = new Float32Array(N), re = new Float32Array(N), im = new Float32Array(N);
  if (!amount || d.length < N * 4) return d;
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const load = p => { for (let i = 0; i < N; i++) { re[i] = (d[p + i] || 0) * win[i]; im[i] = 0; } };
  const frames = [];
  for (let p = 0; p + N <= d.length; p += H) { let e = 0; for (let i = 0; i < N; i++) e += d[p + i] * d[p + i]; if (e > 1e-7) frames.push([e, p]); }
  frames.sort((a, b) => a[0] - b[0]);
  const quiet = frames.slice(0, Math.max(1, Math.floor(frames.length * 0.1))), noise = new Float32Array(N);
  for (const q of quiet) { load(q[1]); fft(re, im); for (let k = 0; k < N; k++) noise[k] += Math.hypot(re[k], im[k]) / quiet.length; }
  const out = new Float32Array(d.length), gain = new Float32Array(N).fill(1), floor = 1 - 0.9 * amount;
  for (let p = -N + H, f = 0; p < d.length; p += H, f++) {
    load(p); fft(re, im);
    for (let k = 0; k < N; k++) {
      const g = Math.max(floor, 1 - Math.pow(2 * noise[k] / (Math.hypot(re[k], im[k]) + 1e-9), 2));
      gain[k] = g > gain[k] ? g : 0.6 * gain[k] + 0.4 * g;
      re[k] *= gain[k]; im[k] *= -gain[k];
    }
    fft(re, im);
    for (let i = 0; i < N; i++) { const at = p + i; if (at >= 0 && at < d.length) out[at] += re[i] / N * win[i] / 1.5; }
    if (f % 500 === 499) await pause();
  }
  return out;
}
// YIN usulida nota balandligini aniqlash
async function pitchTrack(d, sr) {
  const k = Math.max(1, Math.round(sr / 11025)), rate = sr / k, x = new Float32Array(Math.floor(d.length / k));
  for (let i = 0; i < x.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += d[i * k + j]; x[i] = s / k; }
  const hop = Math.round(rate / 100), W = 384, lo = Math.floor(rate / 900), hi = Math.ceil(rate / 70), f0 = [], cm = new Float32Array(hi + 1);
  for (let p = 0, f = 0; p < x.length; p += hop, f++) {
    let energy = 0, found = 0;
    if (p + W + hi < x.length) for (let i = 0; i < W; i++) energy += x[p + i] * x[p + i];
    if (energy / W > 1e-4) {
      let run = 0;
      for (let t = 1; t <= hi; t++) {
        let s = 0;
        for (let i = 0; i < W; i++) { const q = x[p + i] - x[p + i + t]; s += q * q; }
        run += s;
        cm[t] = run ? s * t / run : 1;
      }
      for (let t = lo; t < hi; t++) if (cm[t] < 0.15) {
        while (t + 1 < hi && cm[t + 1] < cm[t]) t++;
        const den = cm[t - 1] - 2 * cm[t] + cm[t + 1];
        found = rate / (t + (den ? (cm[t - 1] - cm[t + 1]) / (2 * den) : 0));
        break;
      }
    }
    f0.push(found);
    if (f % 500 === 499) await pause();
  }
  return { f0: f0, hop: hop * k };
}
function ratios(f0, key, strength) {
  const root = Number(key.split(':')[0]), steps = key.endsWith('m') ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const allowed = m => !key || steps.includes(((m - root) % 12 + 12) % 12);
  let smooth = 1;
  return f0.map(f => {
    if (!f) return smooth = 1;
    const midi = 69 + 12 * Math.log2(f / 440);
    let target = null;
    for (let m = Math.floor(midi) - 2; m <= midi + 3; m++) if (allowed(m) && (target === null || Math.abs(m - midi) < Math.abs(target - midi))) target = m;
    smooth += 0.12 * (Math.pow(2, (target - midi) * strength / 12) - smooth);
    return smooth;
  });
}
// PSOLA: davomiylikni saqlab, balandlikni o'zgartirish
function shift(d, sr, track, ratio) {
  const n = d.length, marks = [], out = new Float32Array(n), weight = new Float32Array(n);
  const frame = t => Math.min(track.f0.length - 1, Math.max(0, Math.round(t / track.hop + 2)));
  for (let t = 0; t < n;) {
    const f = track.f0[frame(t)], T = Math.round(f ? sr / f : sr * 0.008);
    let m = t;
    if (f) { const r = Math.round(T * 0.2); for (let j = Math.max(0, t - r); j <= t + r && j < n; j++) if (d[j] > d[m]) m = j; }
    marks.push({ at: m, T: T, voiced: !!f });
    t = Math.max(t + Math.round(T / 2), m + T);
  }
  for (let s = marks.length ? marks[0].at : 0, i = 0; s < n;) {
    while (i + 1 < marks.length && Math.abs(marks[i + 1].at - s) <= Math.abs(marks[i].at - s)) i++;
    const g = marks[i], c = Math.round(s);
    for (let j = -g.T; j <= g.T; j++) {
      const from = g.at + j, to = c + j;
      if (from >= 0 && from < n && to >= 0 && to < n) { const w = 0.5 + 0.5 * Math.cos(Math.PI * j / g.T); out[to] += d[from] * w; weight[to] += w; }
    }
    const gap = i + 1 < marks.length ? marks[i + 1].at - g.at : g.T;
    s += g.voiced ? gap / ratio[frame(s)] : gap;
  }
  for (let i = 0; i < n; i++) if (weight[i] > 0.001) out[i] /= weight[i];
  return out;
}
function wav(buf) {
  const ch = [buf.getChannelData(0), buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0)], n = buf.length, view = new DataView(new ArrayBuffer(44 + n * 4));
  let peak = 0;
  ch.forEach(c => { for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(c[i])); });
  const gain = peak > 0.89 ? 0.89 / peak : 1;
  const text = (at, s) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)); };
  text(0, 'RIFF'); view.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, SR, true); view.setUint32(28, SR * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) view.setInt16(44 + i * 4 + c * 2, ch[c][i] * gain * 32767, true);
  return new Blob([view], { type: 'audio/wav' });
}
// Vokalni alohida ishlab, so'ng haqiqiy balandligini o'lchaymiz
async function processVocal(buf) {
  const ctx = new OfflineAudioContext(1, buf.length, SR);
  const filter = (type, freq, db) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (db !== undefined) f.gain.value = db; return f; };
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = settings.thresholdDb; comp.ratio.value = settings.ratio; comp.attack.value = 0.005; comp.release.value = 0.15;
  src.connect(filter('highpass', settings.lowcutHz)).connect(filter('peaking', 3500, settings.presenceDb)).connect(comp).connect(ctx.destination);
  src.start(0);
  return ctx.startRendering();
}
async function mix() {
  const data = cache, offset = Number($('offset').value) / 1000;
  const vocalEnd = data.vocal.length + Math.round(offset * SR) + 2 * SR;
  const full = Math.max(data.back.length, vocalEnd);
  const length = $('trim').checked ? Math.max(SR, vocalEnd) : full;
  const voice = await processVocal(data.vocal);
  const backDb = Number($('backDb').value);
  const auto = level(data.back.getChannelData(0)).rms + backDb + 1.5 - level(voice.getChannelData(0)).rms;
  const ctx = new OfflineAudioContext(2, length, SR);
  const gain = db => { const g = ctx.createGain(); g.gain.value = Math.pow(10, db / 20); return g; };
  const back = ctx.createBufferSource();
  back.buffer = data.back;
  const fade = gain(backDb);
  fade.gain.setValueAtTime(fade.gain.value, Math.max(0, length / SR - 2));
  fade.gain.linearRampToValueAtTime(0, length / SR);
  back.connect(fade).connect(ctx.destination);
  const src = ctx.createBufferSource();
  src.buffer = voice;
  const out = gain(Math.max(-30, Math.min(30, auto)) + Number($('vocalDb').value));
  src.connect(out).connect(ctx.destination);
  const impulse = ctx.createBuffer(2, SR * 1.2, SR);
  for (let c = 0; c < 2; c++) { const x = impulse.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3) * 0.05; }
  const verb = ctx.createConvolver(), wet = ctx.createGain();
  verb.buffer = impulse; wet.gain.value = Number($('reverb').value);
  out.connect(verb).connect(wet).connect(ctx.destination);
  back.start(0);
  if (offset >= 0) src.start(offset); else src.start(0, -offset);
  const blob = wav(await ctx.startRendering());
  if (cache !== data) return;
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(blob);
  $('result').src = $('save').href = outUrl;
  $('result').hidden = $('save').hidden = false;
}
async function run(job) {
  if (busy) return;
  busy = true; start.disabled = $('remix').disabled = true; eq.classList.add('on');
  try { await job(); }
  catch (e) { status.textContent = 'Xato: ' + (e.message || 'audioni qayta ishlab bo‘lmadi.'); }
  busy = false; $('remix').disabled = false; playing();
  start.disabled = !tracks.every(t => t.file);
}
start.onclick = () => run(async () => {
  clearResult();
  const files = tracks.map(t => t.buf);
  const same = () => tracks.every((t, i) => t.buf === files[i]);
  status.textContent = 'Fayllar o‘qilmoqda…';
  const back = files[0], raw = files[1];
  const mono = new Float32Array(raw.length);
  for (let c = 0; c < raw.numberOfChannels; c++) { const x = raw.getChannelData(c); for (let i = 0; i < x.length; i++) mono[i] += x[i] / raw.numberOfChannels; }
  status.textContent = 'Shovqin tozalanmoqda…'; await pause();
  const clean = await denoise(mono, Number($('noise').value) / 100);
  status.textContent = 'Sinxronlanmoqda…'; await pause();
  const sync = findOffset(clean, back.getChannelData(0));
  status.textContent = 'Autotune ishlayapti…'; await pause();
  let tuned = clean;
  const strength = Number($('tune').value) / 100;
  if (strength) { const track = await pitchTrack(clean, SR); tuned = shift(clean, SR, track, ratios(track.f0, $('key').value, strength)); }
  const vocal = new AudioBuffer({ length: tuned.length, sampleRate: SR });
  vocal.copyToChannel(tuned, 0);
  status.textContent = 'AI sozlamalarni tanlayapti…';
  const v = level(tuned), b = level(back.getChannelData(0));
  let reverb = 0.12, note = 'AI ulanmadi, standart sozlama ishlatildi.';
  try {
    const res = await fetch('/api/settings', { method: 'POST', body: JSON.stringify({ vocal: v, instrumental: b }), signal: AbortSignal.timeout(20000) });
    const ai = await res.json();
    if (ai.settings) { settings = ai.settings; reverb = settings.reverb; note = 'Sozlamalarni Gemini tanladi.'; }
  } catch (e) {}
  if (!same()) return;
  cache = { back: back, vocal: vocal };
  $('offset').max = Math.round(back.duration * 1000);
  $('offset').value = sync.ms; $('vocalDb').value = 0; $('backDb').value = -2; $('reverb').value = reverb;
  labels();
  status.textContent = 'Miks qilinmoqda…';
  await mix();
  if (!cache) return;
  $('manual').hidden = false;
  status.textContent = 'Tayyor. ' + note + (sync.sure ? ' Surilish: ' + sync.ms + ' ms.' : ' Sinxronni aniq topib bo‘lmadi, qo‘lda suring.');
});
$('remix').onclick = () => run(async () => { status.textContent = 'Miks qilinmoqda…'; await mix(); status.textContent = 'Yangi miks tayyor.'; });
</script>
</body>
</html>`;

const port = process.env.PORT || 3000;
const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const limits = { lowcutHz: [60, 150], presenceDb: [-3, 6], thresholdDb: [-36, -10], ratio: [1.5, 5], reverb: [0, 0.25] };
let hits = [];

async function askGemini(levels) {
  const prompt = 'You are a mixing engineer. Vocal and instrumental levels in dBFS: ' + levels +
    '. Level balance is automatic; choose only tone, compression and reverb. Reply with JSON holding numbers for these keys within [min,max]: ' + JSON.stringify(limits);
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) throw new Error('Gemini HTTP ' + res.status);
  const data = await res.json();
  const answer = JSON.parse(data.candidates[0].content.parts[0].text);
  const settings = {};
  for (const [name, [lo, hi]] of Object.entries(limits)) {
    if (!Number.isFinite(answer[name])) throw new Error('Gemini javobi to\u2018liq emas');
    settings[name] = Math.min(hi, Math.max(lo, answer[name]));
  }
  return settings;
}

http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  const send = (code, type, body) => {
    res.writeHead(code, { 'Content-Type': type + '; charset=utf-8' });
    res.end(body);
  };
  if (path === '/') return send(200, 'text/html', html);
  if (path === '/health') return send(200, 'application/json', JSON.stringify({ ok: true, app: 'NAVORIX', stage: 'prototype' }));
  if (path === '/api/settings' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 1000) req.destroy(); });
    req.on('end', async () => {
      const now = Date.now();
      hits = hits.filter(t => now - t < 60000);
      let settings = null;
      if (process.env.GEMINI_API_KEY && hits.length < 10) {
        hits.push(now);
        try { settings = await askGemini(body); } catch (e) { console.error(e.message); }
      }
      send(200, 'application/json', JSON.stringify({ settings }));
    });
    return;
  }
  send(404, 'text/plain', 'Sahifa topilmadi');
}).listen(port, '0.0.0.0', () => console.log('Running on ' + port));
