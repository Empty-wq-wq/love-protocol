(() => {
  const phrases = [
    'Я тебя люблю','I love you','Je t’aime','Te amo','Ich liebe dich','Ti amo',
    'Kocham cię','Я тебе кохаю','愛してる','사랑해','我愛你','我爱你','Σ’ αγαπώ',
    'Seni seviyorum','मैं तुमसे प्यार करता हूँ','ฉันรักเธอ','Anh yêu em','Aku cinta kamu',
    'Eu te amo','Jag älskar dig','Ik hou van jou','Te iubesc','Volim te','Miluji tě',
    'Rakastan sinua','أحبك','אני אוהב אותך','მიყვარხარ','Aloha wau iā ʻoe','Nakupenda'
  ];
  const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const $ = id => document.getElementById(id);
  const message = $('message'), intro = $('intro'), canvas = $('heart'), ctx = canvas.getContext('2d');
  let words = [], started = false, playing = false, begin = 0, raf = 0;

  // Печать «терминала»
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function type(el, text, speed) {
    for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await wait(speed); }
  }
  async function boot() {
    await type($('line1'), '[system] Initializing heart.PROTOCOL_v2.0...', 32);
    $('line2').classList.add('show'); await wait(500);
    $('ready').style.visibility = 'visible'; await wait(400);
    await type($('line3'), '> Секретное сообщение для тебя, открой его', 28);
    $('start').classList.add('show'); $('hint').classList.add('show');
  }

  // Точка на контуре: t = 0 — верхняя ямка, дальше по часовой стрелке
  const point = t => ({
    x: 16 * Math.sin(t) ** 3,
    y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
  });

  function build(w, h) {
    const unit = Math.min(w / 39, h / 34, 17);
    const cx = w / 2, cy = h * 0.45 - 2.5 * unit;
    const poly = Array.from({ length: 200 }, (_, i) => {
      const p = point(i / 200 * Math.PI * 2);
      return [cx + p.x * unit, cy + p.y * unit];
    });
    const inside = (x, y) => poly.reduce((odd, [x1, y1], i) => {
      const [x2, y2] = poly[(i + 1) % poly.length];
      return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !odd : odd;
    }, false);

    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const list = [];
    let next = 0;
    function place(x, y, text, size, ring) {
      ctx.font = `700 ${size}px ${FONT}`;
      const tw = ctx.measureText(text).width, th = size * 1.15;
      const hit = list.some(o => Math.abs(o.x - x) < (o.w + tw) / 2 + 3 && Math.abs(o.y - y) < (o.h + th) / 2);
      if (hit) return false;
      list.push({ x, y, text, size, w: tw, h: th, ring });
      return true;
    }
    const size = () => unit * (0.62 + rnd() * 0.3);

    // Контур, затем кольца внутрь
    [1, 0.82, 0.64, 0.46, 0.28].forEach((k, ring) => {
      for (let i = 0; i < 700; i++) {
        const p = point(i / 700 * Math.PI * 2);
        const x = cx + p.x * unit * k;
        const y = cy + p.y * unit * k + (1 - k) * -1.5 * unit;
        if (place(x, y, phrases[next % phrases.length], size(), ring)) next++;
      }
    });
    // Заполняем оставшиеся пустоты
    const extra = [];
    for (let i = 0; i < 6000; i++) {
      const x = cx + (rnd() * 32 - 16) * unit, y = cy + (rnd() * 29 - 12) * unit;
      const text = phrases[Math.floor(rnd() * phrases.length)], s = size() * 0.9;
      ctx.font = `700 ${s}px ${FONT}`;
      const half = ctx.measureText(text).width / 2;
      if (inside(x - half, y) && inside(x + half, y) && place(x, y, text, s, 5)) extra.push(list.at(-1));
    }

    // Расписание: контур ~5 с, заполнение ~9 с
    const outline = list.filter(o => o.ring === 0), rest = list.filter(o => o.ring > 0);
    outline.forEach((o, i) => o.at = i / outline.length * 5000);
    rest.forEach((o, i) => o.at = 5000 + i / rest.length * 9000);
    return list;
  }

  function draw(time) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const o of words) {
      const age = time - o.at;
      if (age < 0) continue;
      const mix = Math.max(0, Math.min(1, (age - 350) / 500)); // белый → красный
      ctx.globalAlpha = Math.min(1, age / 300);
      ctx.fillStyle = `rgb(255, ${Math.round(255 - 196 * mix)}, ${Math.round(255 - 187 * mix)})`;
      ctx.font = `700 ${o.size}px ${FONT}`;
      ctx.fillText(o.text, o.x, o.y);
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 3);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    words = build(innerWidth, innerHeight);
    draw(performance.now() - begin);
  }

  // Сердце поднимается и уменьшается, освобождая место для текста
  function finish() {
    const left = Math.min(...words.map(o => o.x - o.w / 2)), right = Math.max(...words.map(o => o.x + o.w / 2));
    const top = Math.min(...words.map(o => o.y - o.h / 2)), bottom = Math.max(...words.map(o => o.y + o.h / 2));
    const room = innerHeight - message.offsetHeight - 24;
    const k = Math.min(1, room / (bottom - top));
    const x = innerWidth / 2 - k * (left + right) / 2;
    const y = 12 + (room - k * (bottom - top)) / 2 - k * top;
    canvas.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    message.classList.add('show');
  }

  function play() {
    cancelAnimationFrame(raf);
    message.classList.remove('show');
    canvas.style.transform = '';
    playing = true;
    begin = performance.now();
    const frame = now => {
      draw(now - begin);
      if (now - begin < 15000) raf = requestAnimationFrame(frame);
      else { playing = false; finish(); }
    };
    raf = requestAnimationFrame(frame);
  }

  async function open() {
    started = true;
    intro.classList.add('out');
    await wait(900);
    intro.hidden = true;
    canvas.hidden = false;
    begin = performance.now();
    resize();
    play();
  }

  // Нажатие в любом месте открывает; после окончания — повтор
  document.addEventListener('click', () => {
    if (!started) open();
    else if (!playing && !canvas.hidden) play();
  });
  addEventListener('resize', () => {
    if (canvas.hidden) return;
    resize();
    if (!playing) finish();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
  }
  boot();
})();
