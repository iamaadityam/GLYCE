{
const $=id=>document.getElementById(id);
const msgs=['GLYCE EDGE 2.0 IS HERE','LIQUID NOIR','GLASS, UV-PRINTED','CASH ON DELIVERY ACROSS INDIA','MADE IN INDIA'];
const t=msgs.map(m=>'<span>'+m+'</span><span>↓</span>').join('');$('tick').innerHTML=t;$('tick2').innerHTML=t;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Phones and low-power machines get lighter effects: fewer transition tiles, no live blurs.
const lite=matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
if(lite)document.documentElement.classList.add('lite');
// The page transition uses the menu's five columns, so its tiles are the same width as the menu's panes.
const COLS=5;
// After the hero and anatomy reveals finish, they hold still for this fraction of a screen: long enough to take in, short enough not to drag.
// Keep in step with the extra 40svh on .hero and .xtrack in styles.css.
const HOLD=.4;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Glass tile transition: frosted tiles fade in (or out) column by column in random order.
// Each tile is a pane of the Liquid Noir glass: together they rebuild the print and one continuous sheen.
const FADE=180;
function pixels(host,cols,mode){return new Promise(res=>{
  let tiles=host._tiles;
  if(mode==='in'){
    host.textContent='';
    const w=host.clientWidth,h=host.clientHeight,S=Math.max(w,h),s=w/cols,rows=Math.ceil(h/s),step=Math.min(30,420/rows),frag=document.createDocumentFragment();
    tiles=[];
    for(let x=0;x<cols;x++)shuffle([...Array(rows).keys()]).forEach((y,i)=>{
      const d=document.createElement('i');
      d.style.cssText='left:'+(x*s)+'px;top:'+(y*s)+'px;width:'+(s+.5)+'px;height:'+(s+.5)+'px;--ws:'+w+'px '+h+'px;--bx:'+(-x*s)+'px;--by:'+(-y*s)+'px;--is:'+S+'px;--ix:'+(-x*s+(w-S)/2)+'px;--iy:'+(-y*s+(h-S)/2)+'px';
      frag.append(d);tiles.push([d,i*step]);
    });
    host.append(frag);host._tiles=tiles;
  }
  if(!tiles)return res();
  tiles.sort((a,b)=>a[1]-b[1]);
  const on=mode==='in',done=()=>{if(!on){host.textContent='';host._tiles=null}res()};
  if(still){tiles.forEach(([d])=>d.classList.toggle('on',on));return done()}
  host.offsetWidth;
  let k=0;const t0=performance.now();
  const tickF=now=>{const t=now-t0;while(k<tiles.length&&tiles[k][1]<=t)tiles[k++][0].classList.toggle('on',on);
    if(k<tiles.length)requestAnimationFrame(tickF);else setTimeout(done,FADE)};
  requestAnimationFrame(tickF);
})}
let going=false;
async function go(hash){
  const t=document.querySelector(hash);if(!t||going)return;going=true;
  const pxc=$('pxc'),fromMenu=menu.classList.contains('open');pxc.style.pointerEvents='auto';
  await pixels(pxc,COLS,'in');
  if(fromMenu){menu.classList.add('instant');setMenu(false)}
  const html=document.documentElement;html.style.scrollBehavior='auto';t.scrollIntoView();html.style.scrollBehavior='';
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));menu.classList.remove('instant');
  await pixels(pxc,COLS,'out');pxc.style.pointerEvents='none';going=false;
}
const links=[['Shop','#shop','Glass mousepads','GLASS MOUSEPADS'],['Edge 2.0','#product','Liquid Noir, ₹1,500','EDGE 2.0  ·  LIQUID NOIR'],['Why glass','#why','Glide that never wears in','SAME GLIDE EVERY DAY'],['FAQ','#faq','Care, payment, warranty','QUESTIONS ANSWERED'],['Contact','#contact','Instagram, email, WhatsApp','SAY HELLO']];
const rep=s=>Array(4).fill('<span>'+s+'</span><img src="assets/images/top.jpg" alt="">').join('');
$('mlinks').innerHTML=links.map(([l,h,s,loop],i)=>'<div class="ml"><a href="'+h+'" style="--i:'+i+'"><span>'+l+'</span><small>'+s+'</small><div class="sl" aria-hidden="true"><div class="loop">'+rep(loop)+'</div><div class="loop">'+rep(loop)+'</div></div></a></div>').join('');
const menu=$('menu'),mBtn=$('menuBtn');
// The menu columns line their print up with the transition tiles: give them the menu's size.
const sizeMenu=()=>{menu.style.setProperty('--mw',menu.clientWidth+'px');menu.style.setProperty('--mh',menu.clientHeight+'px')};
sizeMenu();addEventListener('resize',sizeMenu);
function setMenu(o){if(o)sizeMenu();menu.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);mBtn.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':'';if(o)setTimeout(()=>$('mclose').focus(),450);else mBtn.focus({preventScroll:true})}
mBtn.addEventListener('click',()=>setMenu(true));
$('mclose').addEventListener('click',()=>setMenu(false));
const fine=matchMedia('(hover:hover)').matches;
document.querySelectorAll('.ml a').forEach(a=>{
  const sl=a.querySelector('.sl');
  const side=e=>{const r=a.getBoundingClientRect();return e.clientY-r.top<r.height/2?-100:100};
  if(fine){a.addEventListener('mouseenter',e=>{sl.style.transition='none';sl.style.top=side(e)+'%';sl.offsetHeight;sl.style.transition='top .3s cubic-bezier(.33,1,.68,1)';sl.style.top='0%'});
  a.addEventListener('mouseleave',e=>{sl.style.top=side(e)+'%'})}
  a.addEventListener('click',e=>{e.preventDefault();sl.style.top='100%';go(a.getAttribute('href'))});
});
const prog=$('progress');let tk=0;
addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;const m=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(m>0?scrollY/m:0)+')'})},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false)});
let swapping=false;
document.querySelectorAll('.thumbs button').forEach(b=>b.addEventListener('click',async()=>{
  if(swapping||b.getAttribute('aria-pressed')==='true')return;swapping=true;
  document.querySelectorAll('.thumbs button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');
  const g=$('gpx');await pixels(g,lite?8:12,'in');
  if(b.dataset.bg)document.documentElement.style.setProperty('--surface',b.dataset.bg);
  const c=!!b.dataset.care;$('mainImg').hidden=c;$('care').hidden=!c;if(!c){$('mainImg').src=b.dataset.src;$('mainImg').alt=b.dataset.alt}
  await pixels(g,12,'out');swapping=false;
}));
// Custom scrollbar: thumb position and size follow the page; drag the thumb or click the rail.
(()=>{
  const bar=$('sbar'),th=bar.querySelector('i'),html=document.documentElement;
  if(getComputedStyle(bar).display==='none')return;
  let H=0,T=0,M=0,raf=0;
  const draw=()=>{raf=0;H=bar.clientHeight;M=html.scrollHeight-innerHeight;T=Math.max(48,Math.round(H*innerHeight/html.scrollHeight));
    const y=M>0?(H-T)*scrollY/M:0;bar.style.setProperty('--th',T+'px');bar.style.setProperty('--ty',y.toFixed(1)+'px')};
  const q=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  addEventListener('scroll',q,{passive:true});addEventListener('resize',q);new ResizeObserver(q).observe(document.body);draw();
  const to=y=>scrollTo({top:y,behavior:'instant'});
  bar.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;e.preventDefault();
    const r=bar.getBoundingClientRect();
    if(e.target!==th)to((e.clientY-r.top-T/2)/(H-T)*M);
    const y0=e.clientY,s0=scrollY;bar.classList.add('drag');bar.setPointerCapture(e.pointerId);
    const mv=ev=>to(s0+(ev.clientY-y0)*M/(H-T));
    const up=()=>{bar.classList.remove('drag');bar.removeEventListener('pointermove',mv);bar.removeEventListener('pointerup',up);bar.removeEventListener('pointercancel',up)};
    bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',up);bar.addEventListener('pointercancel',up);
  });
})();
document.querySelectorAll('a[href^="#"]').forEach(a=>{if(a.closest('.ml'))return;a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h.length<2)return;e.preventDefault();go(h)})});
$('notify').addEventListener('submit',e=>{e.preventDefault();const ok=/^\S+@\S+\.\S+$/.test($('nEmail').value.trim());const m=$('nMsg');m.hidden=false;m.style.color=ok?'#cfcfcf':'#ff8a8a';m.textContent=ok?"You're on the list for the next drop.":'Enter a valid email address.';if(ok)$('nEmail').value=''});
// Anatomy: the layers open with scroll. On desktop they pin mid-screen through a tall track, finishing a little early so the
// open stack holds briefly before the page moves on; on phones they open as the stack crosses the screen.
(()=>{
  const track=$('xtrack'),ex=$('explode');if(!track||!ex)return;
  const stack=ex.querySelector('.stack'),lis=[...ex.querySelectorAll('.callouts li')];
  const cl=v=>v<0?0:v>1?1:v,ease=v=>v*v*(3-2*v);let queued=false;
  const draw=()=>{queued=false;
    const vh=innerHeight,hd=document.querySelector('.top'),hdr=hd?hd.offsetHeight:0,r=track.getBoundingClientRect(),eh=ex.offsetHeight;
    let e;
    if(still)e=1;
    else if(r.height>eh+40){const mid=hdr+(vh-hdr)/2;ex.style.setProperty('--xt',Math.round(mid-eh/2)+'px');e=cl((mid-(r.top+eh/2))/(r.height-eh-vh*HOLD))}
    else{const s=stack.getBoundingClientRect();e=cl((vh*.85-s.top)/(vh*.55))}
    e=ease(e);
    ex.style.setProperty('--e',e.toFixed(4));
    ex.style.setProperty('--zm',Math.min(150,Math.max(70,innerWidth*.14))+'px');
    lis.forEach((li,i)=>li.style.setProperty('--k',ease(cl((e-(.12+i*.26))/.22)).toFixed(3)));
  };
  const q=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
  addEventListener('scroll',q,{passive:true});addEventListener('resize',q);draw();
})();
// Hero reveal, driven by scroll. The pad starts edge-on as a line of light, swings open toward you,
// a scan line develops the print across the glass, then it settles face-up with the title below and holds for a short beat.
(()=>{
  const hero=$('top'),scene=$('scene'),pad=$('pad'),num=$('meterN');if(!hero)return;
  const cl=v=>v<0?0:v>1?1:v,ease=v=>v*v*(3-2*v),mix=(a,b,t)=>a+(b-a)*t;
  let W=0,H=0,mobile=false,pw=0,queued=false,hdr=0,lastP=-1;
  const size=()=>{const hd=document.querySelector('.top');hdr=hd?hd.offsetHeight:0;hero.style.setProperty('--hdr',hdr+'px');
    W=scene.clientWidth;H=scene.clientHeight;mobile=W<760;pw=mobile?W*.86:Math.min(W*.5,H*.78);hero.style.setProperty('--pw',pw+'px');lastP=-1;draw()};
  const set=(k,v)=>hero.style.setProperty(k,v);
  const draw=()=>{queued=false;
    // The reveal finishes a little early; the rest is a short hold where the finished pad stays put.
    const total=hero.offsetHeight-H-H*HOLD,p=still||total<=0?1:cl((scrollY+hdr-hero.offsetTop)/total);
    if(p===lastP)return;lastP=p;
    const a=ease(cl(p/.14)),b=ease(cl((p-.1)/.3)),s=cl((p-.2)/.46),c=ease(cl((p-.52)/.3)),d=ease(cl((p-.84)/.14));
    const cyMid=H*.5,cyEnd=H*(mobile?.36:.39);
    const rx=mix(mix(89.5,58,b),12,c),rz=mix(-28*b,0,c),sc=mix(mix(1.12,1.06,b),mobile?1:.76,c),cy=mix(cyMid,cyEnd,c);
    pad.style.transform='translate('+(W/2)+'px,'+cy.toFixed(1)+'px) translate(-50%,-50%) rotateX('+rx.toFixed(2)+'deg) rotateZ('+rz.toFixed(2)+'deg) scale('+sc.toFixed(4)+')';
    set('--hdy',(cy-H/2).toFixed(1)+'px');
    set('--ea',a.toFixed(4));
    set('--eo',(a*(1-cl(b*2.2))).toFixed(3));
    set('--eg',(a*(1-c*.7)).toFixed(3));
    set('--ho',(.35*a+.65*c).toFixed(3));
    pad.style.setProperty('--scan',(ease(s)*107).toFixed(2)+'%');
    pad.style.setProperty('--so',(s>0&&s<1?Math.min(1,s*8,(1-s)*8):0).toFixed(3));
    pad.style.setProperty('--gx',mix(120,-20,cl((p-.6)/.3)).toFixed(1)+'%');
    set('--mp',p.toFixed(4));set('--mo',(1-d).toFixed(3));
    if(num)num.textContent=String(Math.round(p*100)).padStart(3,'0');
    set('--cp',d.toFixed(3));
    set('--cue',(1-cl(p*10)).toFixed(3));
    hero.toggleAttribute('data-ready',d>.5);
  };
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(draw)}},{passive:true});
  addEventListener('resize',size);size();
})();
}
