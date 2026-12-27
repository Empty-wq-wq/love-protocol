(() => {
  const phrases = [
    "Я тебя люблю","I love you","Je t’aime","Te amo","Ich liebe dich","Ti amo",
    "Kocham cię","Я кохаю тебе","愛してる","大好きです","사랑해","我爱你",
    "我愛你","Σ’ αγαπώ","Seni seviyorum"," אני אוהב אותך","אני אוהבת אותך",
    "أحبك","मुझे तुमसे प्यार है","நான் உன்னை காதலிக்கிறேன்","ฉันรักคุณ",
    "Tôi yêu bạn","Aku cinta kamu","Saya sayang awak","Mahal kita",
    "Nakupenda","Ngiyakuthanda","እወድሃለሁ","אני אוהב אותך","Volim te",
    "Ljubim te","Miluji tě","Ľúbim ťa","Te iubesc","Eu te amo",
    "Aš tave myliu","Es tevi mīlu","Ma armastan sind","Jeg elsker dig",
    "Jeg elsker deg","Jag älskar dig","Rakastan sinua","Ég elska þig",
    "Ik hou van jou","愛してるよ","사랑합니다","我喜欢你","Mən səni sevirəm",
    "მიყვარხარ","Ես քեզ սիրում եմ","אני אוהבת אותך","Te dua","Të dua",
    "Mi amas vin","Aloha wau iā ʻoe","Ke aloha nei au iā ʻoe",
    "Main tumse pyaar karta hoon","Main tumse pyaar karti hoon",
    "Naan unnai kaadhalikkiren","Mahal na mahal kita","A hụrụ m gị n’anya",
    "Mo nifẹ rẹ","Ngiyakuthanda","Ndagukunda","Ninakupenda"
  ];
  const intro = document.getElementById('intro');
  const reveal = document.getElementById('reveal');
  const canvas = document.getElementById('heart');
  const ctx = canvas.getContext('2d', {alpha:true});
  const message = document.getElementById('message');
  let raf = 0, started = false, points = [];

  function heartInside(x,y) {
    const xx=x*1.12, yy=-y*1.12;
    return Math.pow(xx*xx+yy*yy-1,3)-xx*xx*yy*yy*yy <= 0;
  }
  function makePoints(w,h) {
    const pts=[], step=Math.max(7,Math.min(10,w/62));
    const scale=Math.min(w*.43,h*.43);
    for(let y=-1.12;y<=1.12;y+=step/scale){
      for(let x=-1.18;x<=1.18;x+=step/scale){
        if(heartInside(x,y)) pts.push({x:w/2+x*scale,y:h/2-y*scale});
      }
    }
    return pts;
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    points=makePoints(rect.width,rect.height);
    if(started) draw(1);
  }
  function draw(progress){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    const total=points.length;
    const visible=Math.floor(total*progress);
    const font=Math.max(7,Math.min(11,w/48));
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(let i=0;i<visible;i++){
      const p=points[i], phrase=phrases[(i*7+Math.floor(i/3))%phrases.length];
      const dx=p.x-w/2,dy=p.y-h/2;
      const delay=Math.min(1,Math.max(0,(progress*1.25-(i/total)*.8)));
      const ease=1-Math.pow(1-delay,3);
      const x=w/2+dx*ease, y=h/2+dy*ease;
      const alpha=Math.min(1,delay*1.8);
      ctx.font=`${i%9===0?'500':'400'} ${font}px ${/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/u.test(phrase)?'sans-serif':'monospace'}`;
      ctx.fillStyle=`rgba(255,${i%4===0?145:83},${i%5===0?164:112},${alpha*.92})`;
      ctx.shadowColor='#ff244f';ctx.shadowBlur=i%8===0?7:2;
      ctx.fillText(phrase,x,y);
    }
    ctx.shadowBlur=0;
  }
  function animate(){
    const start=performance.now(), duration=5600;
    cancelAnimationFrame(raf);
    const frame=now=>{
      const t=Math.min(1,(now-start)/duration);
      draw(1-Math.pow(1-t,2.4));
      if(t<1) raf=requestAnimationFrame(frame);
      else setTimeout(()=>message.classList.add('show'),450);
    };
    raf=requestAnimationFrame(frame);
  }
  function launch(){
    started=true; intro.hidden=true; reveal.hidden=false;
    message.classList.remove('show');
    requestAnimationFrame(()=>{resize();animate()});
  }
  document.getElementById('start').addEventListener('click',launch);
  document.getElementById('again').addEventListener('click',()=>{
    message.classList.remove('show'); draw(0); animate();
  });
  window.addEventListener('resize',resize,{passive:true});
  if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  resize();
})();