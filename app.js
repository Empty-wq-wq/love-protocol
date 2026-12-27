(() => {
  const phrases = [
    "Я тебя люблю","I love you","Je t’aime","Te amo","Ich liebe dich","Ti amo",
    "Kocham cię","Я кохаю тебе","愛してる","大好きです","사랑해","我爱你",
    "我愛你","Σ’ αγαπώ","Seni seviyorum","أحبك","मुझे तुमसे प्यार है","ฉันรักคุณ",
    "Tôi yêu bạn","Aku cinta kamu","Saya sayang awak","Mahal kita","Nakupenda",
    "Ngiyakuthanda","Volim te","Ljubim te","Miluji tě","Ľúbim ťa","Te iubesc",
    "Eu te amo","Aš tave myliu","Es tevi mīlu","Ma armastan sind","Jeg elsker dig",
    "Jeg elsker deg","Jag älskar dig","Rakastan sinua","Ég elska þig",
    "Ik hou van jou","愛してるよ","사랑합니다","Mən səni sevirəm","მიყვარხარ",
    "Ես քեզ սիրում եմ","Te dua","Të dua","Mi amas vin","Aloha wau iā ʻoe",
    "Main tumse pyaar karta hoon","Mahal na mahal kita","Mo nifẹ rẹ","Ndagukunda",
    "Ninakupenda","ฉันรักเธอ","我喜欢你","אני אוהבת אותך"
  ];

  const intro = document.getElementById('intro');
  const reveal = document.getElementById('reveal');
  const canvas = document.getElementById('heart');
  const ctx = canvas.getContext('2d', { alpha: true });
  const message = document.getElementById('message');
  let raf = 0, started = false, rows = [];

  // Standard implicit heart: top lobes and a point at the bottom.
  function insideHeart(x, y) {
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y <= 0;
  }

  function buildRows(width, height) {
    const scale = Math.min(width * 0.445, height * 0.445);
    const fontSize = Math.max(8.5, Math.min(11.5, width / 34));
    ctx.font = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const lineStep = fontSize * 1.62;
    const result = [];
    let phraseIndex = 0;

    for (let py = -0.91; py <= 0.94; py += lineStep / scale) {
      let left = 2, right = -2;
      for (let px = -1.25; px <= 1.25; px += 0.008) {
        if (insideHeart(px, py)) {
          left = Math.min(left, px);
          right = Math.max(right, px);
        }
      }
      if (right <= left) continue;

      const available = (right - left) * scale - 8;
      const line = [];
      let used = 0;
      while (phraseIndex < phrases.length) {
        const phrase = phrases[phraseIndex];
        const phraseWidth = ctx.measureText(phrase).width;
        const gap = line.length ? Math.max(8, fontSize * 0.9) : 0;
        if (line.length && used + gap + phraseWidth > available) break;
        if (!line.length && phraseWidth > available) break;
        line.push({ text: phrase, width: phraseWidth });
        used += gap + phraseWidth;
        phraseIndex++;
      }
      if (line.length) {
        result.push({
          y: height / 2 + py * scale,
          centerX: width / 2,
          items: line,
          width: used,
          fontSize
        });
      }
    }
    return result;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rows = buildRows(rect.width, rect.height);
    if (started) draw(1);
  }

  function draw(progress) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 0;

    const visibleRows = Math.ceil(rows.length * progress);
    for (let i = 0; i < visibleRows; i++) {
      const row = rows[i];
      const rowProgress = Math.max(0, Math.min(1, (progress * rows.length - i)));
      const alpha = Math.min(1, rowProgress * 1.8);
      let x = row.centerX - row.width / 2;
      row.items.forEach((item, j) => {
        if (j) x += Math.max(8, row.fontSize * 0.9);
        ctx.font = `500 ${row.fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = `rgba(255, ${j % 3 === 0 ? 174 : 133}, ${j % 4 === 0 ? 194 : 158}, ${alpha})`;
        ctx.fillText(item.text, x, row.y);
        x += item.width;
      });
    }
  }

  function animate() {
    const start = performance.now();
    const duration = 18000;
    cancelAnimationFrame(raf);
    const frame = now => {
      const t = Math.min(1, (now - start) / duration);
      // A gentle ease-in-out, with rows appearing steadily rather than in a burst.
      const progress = t * t * (3 - 2 * t);
      draw(progress);
      if (t < 1) raf = requestAnimationFrame(frame);
      else window.setTimeout(() => message.classList.add('show'), 1200);
    };
    raf = requestAnimationFrame(frame);
  }

  function launch() {
    started = true;
    intro.hidden = true;
    reveal.hidden = false;
    message.classList.remove('show');
    requestAnimationFrame(() => { resize(); animate(); });
  }

  document.getElementById('start').addEventListener('click', launch);
  document.getElementById('again').addEventListener('click', () => {
    message.classList.remove('show');
    draw(0);
    animate();
  });
  window.addEventListener('resize', resize, { passive: true });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
        registration.update().catch(() => {});
      } catch (_) {}
    });
  }
  resize();
})();