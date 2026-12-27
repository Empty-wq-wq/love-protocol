(() => {
  const phrases = [
    "Я тебя люблю", "I love you", "Je t’aime", "Te amo", "Ich liebe dich", "Ti amo",
    "Kocham cię", "Я кохаю тебе", "愛してる", "大好きです", "사랑해", "我爱你",
    "我愛你", "Σ’ αγαπώ", "Seni seviyorum", "אני אוהב אותך", "אני אוהבת אותך",
    "أحبك", "मुझे तुमसे प्यार है", "நான் உன்னை காதலிக்கிறேன்", "ฉันรักคุณ",
    "Tôi yêu bạn", "Aku cinta kamu", "Saya sayang awak", "Mahal kita",
    "Nakupenda", "Ngiyakuthanda", "እወድሃለሁ", "Volim te", "Ljubim te",
    "Miluji tě", "Ľúbim ťa", "Te iubesc", "Eu te amo", "Aš tave myliu",
    "Es tevi mīlu", "Ma armastan sind", "Jeg elsker dig", "Jeg elsker deg",
    "Jag älskar dig", "Rakastan sinua", "Ég elska þig", "Ik hou van jou",
    "愛してるよ", "사랑합니다", "Mən səni sevirəm", "მიყვარხარ",
    "Ես քեզ սիրում եմ", "Te dua", "Të dua", "Mi amas vin",
    "Aloha wau iā ʻoe", "Ke aloha nei au iā ʻoe", "Main tumse pyaar karta hoon",
    "Main tumse pyaar karti hoon", "Mahal na mahal kita", "Mo nifẹ rẹ",
    "Ndagukunda", "Ninakupenda"
  ];

  const intro = document.getElementById('intro');
  const reveal = document.getElementById('reveal');
  const canvas = document.getElementById('heart');
  const ctx = canvas.getContext('2d', { alpha: true });
  const message = document.getElementById('message');
  let raf = 0;
  let started = false;
  let rows = [];

  // Standard heart equation. Positive Y is the top of the heart.
  function heartInside(x, y) {
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y <= 0;
  }

  function buildRows(width, height) {
    const scale = Math.min(width * 0.465, height * 0.465);
    const fontSize = Math.max(8, Math.min(12, width / 38));
    const rowGap = 0.105;
    const result = [];
    let phraseIndex = 0;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Start at the rounded top and move toward the lower point.
    for (let y = 0.96; y >= -0.96 && phraseIndex < phrases.length; y -= rowGap) {
      let minX = Infinity;
      let maxX = -Infinity;
      for (let x = -1.2; x <= 1.2; x += 0.004) {
        if (heartInside(x, y)) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
        }
      }
      if (!Number.isFinite(minX)) continue;

      const available = (maxX - minX) * scale * 0.94;
      let size = fontSize;
      let gap = size * 1.05;
      let line = [];
      let used = 0;

      while (phraseIndex < phrases.length) {
        const phrase = phrases[phraseIndex];
        ctx.font = `${/[^\u0000-\u00ff]/u.test(phrase) ? '400' : '400'} ${size}px -apple-system, BlinkMacSystemFont, sans-serif`;
        const phraseWidth = ctx.measureText(phrase).width;
        const nextWidth = line.length ? used + gap + phraseWidth : phraseWidth;
        if (nextWidth > available) {
          if (line.length === 0 && size > 7.2) {
            size -= 0.5;
            gap = size * 0.9;
            continue;
          }
          break;
        }
        line.push({ text: phrase, width: phraseWidth });
        used = nextWidth;
        phraseIndex++;
      }

      if (line.length) {
        result.push({ y: height / 2 - y * scale, line, width: used, size });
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
    ctx.shadowColor = '#ff315d';
    ctx.shadowBlur = 1.2;

    rows.forEach((row, index) => {
      const revealAmount = Math.max(0, Math.min(1, progress * (rows.length + 2) - index));
      if (revealAmount <= 0) return;
      const alpha = revealAmount < 1 ? revealAmount * revealAmount * (3 - 2 * revealAmount) : 1;
      let x = (width - row.width) / 2;
      ctx.font = `400 ${row.size}px -apple-system, BlinkMacSystemFont, sans-serif`;
      row.line.forEach((item, itemIndex) => {
        const shade = (index + itemIndex) % 3;
        ctx.fillStyle = shade === 0
          ? `rgba(255, 190, 211, ${alpha})`
          : shade === 1
            ? `rgba(255, 125, 165, ${alpha})`
            : `rgba(255, 220, 232, ${alpha})`;
        ctx.fillText(item.text, x, row.y);
        x += item.width + row.size * 1.05;
      });
    });
    ctx.shadowBlur = 0;
  }

  function animate() {
    const start = performance.now();
    const duration = 14000;
    cancelAnimationFrame(raf);
    const frame = now => {
      const progress = Math.min(1, (now - start) / duration);
      draw(progress);
      if (progress < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        setTimeout(() => message.classList.add('show'), 700);
      }
    };
    raf = requestAnimationFrame(frame);
  }

  function launch() {
    started = true;
    intro.hidden = true;
    reveal.hidden = false;
    message.classList.remove('show');
    requestAnimationFrame(() => {
      resize();
      animate();
    });
  }

  document.getElementById('start').addEventListener('click', launch);
  document.getElementById('again').addEventListener('click', () => {
    message.classList.remove('show');
    draw(0);
    animate();
  });
  window.addEventListener('resize', resize, { passive: true });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  resize();
})();
