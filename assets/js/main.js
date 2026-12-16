{
const PRICE=1500;let q=1,bag=0;
const $=id=>document.getElementById(id);
const inr=n=>'₹'+n.toLocaleString('en-IN');
const drawer=$('drawer'),scrim=$('scrim');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function pixels(cv,color,cols,mode){return new Promise(res=>{
  const w=cv.clientWidth,h=cv.clientHeight;
  if(mode==='in'){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);cv.getContext('2d').setTransform(d,0,0,d,0,0)}
  const c=cv.getContext('2d'),s=w/cols,rows=Math.ceil(h/s),step=Math.min(30,420/rows),cells=[];
  for(let x=0;x<cols;x++)shuffle([...Array(rows).keys()]).forEach((y,i)=>cells.push([x*s,y*s,i*step]));
  cells.sort((a,b)=>a[2]-b[2]);c.fillStyle=color;
  if(still){mode==='in'?c.fillRect(0,0,w,h):c.clearRect(0,0,w,h);return res()}
  let k=0;const t0=performance.now();
  const tickF=now=>{const t=now-t0;while(k<cells.length&&cells[k][2]<=t){const[x,y]=cells[k++];mode==='in'?c.fillRect(x,y,s+1,s+1):c.clearRect(x-.5,y-.5,s+2,s+2)}
    if(k<cells.length)requestAnimationFrame(tickF);else{if(mode==='out')c.clearRect(0,0,w,h);res()}};
  requestAnimationFrame(tickF);
})}
const surf=()=>getComputedStyle(document.documentElement).getPropertyValue('--surface').trim()||'#dbdbd8';
let going=false;
async function go(hash){
  const t=document.querySelector(hash);if(!t||going)return;going=true;
  const pxc=$('pxc'),fromMenu=menu.classList.contains('open');pxc.style.pointerEvents='auto';
  await pixels(pxc,fromMenu?'#050505':surf(),innerWidth<700?10:20,'in');
  if(fromMenu){menu.classList.add('instant');setMenu(false)}
  const html=document.documentElement;html.style.scrollBehavior='auto';t.scrollIntoView();html.style.scrollBehavior='';
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));menu.classList.remove('instant');
  await pixels(pxc,'',innerWidth<700?10:20,'out');pxc.style.pointerEvents='none';going=false;
}
const links=[['Edge 2.0','#product','Liquid Noir, ₹1,500','EDGE 2.0  ·  LIQUID NOIR'],['Anatomy','#specs','Glass, print, base','THREE LAYERS'],['Why glass','#why','Glide that never wears in','SAME GLIDE EVERY DAY'],['Collection','#shop','Now and next','NEXT DROP SOON'],['FAQ','#faq','Care, payment, warranty','QUESTIONS ANSWERED'],['Contact','#contact','Instagram, email, WhatsApp','SAY HELLO']];
const rep=s=>Array(4).fill('<span>'+s+'</span><img src="assets/images/top.jpg" alt="">').join('');
$('mlinks').innerHTML=links.map(([l,h,s,loop],i)=>'<div class="ml"><a href="'+h+'" style="--i:'+i+'"><span>'+l+'</span><small>'+s+'</small><div class="sl" aria-hidden="true"><div class="loop">'+rep(loop)+'</div><div class="loop">'+rep(loop)+'</div></div></a></div>').join('');
const menu=$('menu'),mBtn=$('menuBtn');
function setMenu(o){menu.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);mBtn.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':'';if(o)setTimeout(()=>$('mclose').focus(),450);else mBtn.focus({preventScroll:true})}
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
// Mini add bar: shown once the hero's spec card has scrolled away, hidden again near the product sheet's own button
const mini=$('mini');const seen={card:true,product:false};
const syncMini=()=>{const on=!seen.card&&!seen.product;mini.classList.toggle('on',on);mini.setAttribute('aria-hidden',!on);mini.querySelector('button').tabIndex=on?0:-1};
new IntersectionObserver(es=>{es.forEach(e=>{seen[e.target.id==='heroCard'?'card':'product']=e.isIntersecting});syncMini()},{threshold:0}).observe($('heroCard'));
new IntersectionObserver(es=>{es.forEach(e=>{seen.product=e.isIntersecting});syncMini()},{rootMargin:'-30% 0px -30% 0px'}).observe(document.querySelector('.info .add'));
// Exploded layers open as the diagram comes into view
new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('open',e.isIntersecting)),{threshold:.35}).observe($('explode'));
function render(){$('q').textContent=q;$('total').textContent=inr(PRICE*q);const p=document.querySelector('input[name=pay]:checked').value;$('placeBtn').textContent=p==='Cash on delivery'?'Place order':'Pay '+inr(PRICE*q);$('bagCount').textContent=bag}
function open(){drawer.hidden=false;scrim.hidden=false;$('checkout').hidden=false;$('done').hidden=true;$('dTitle').textContent='Your bag';render();$('close').focus()}
function close(){drawer.hidden=true;scrim.hidden=true}
document.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>{if(!bag)bag=q;open()}));
$('cartBtn').addEventListener('click',open);
$('close').addEventListener('click',close);scrim.addEventListener('click',close);$('doneClose').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!drawer.hidden)close();else if(menu.classList.contains('open'))setMenu(false)});
$('minus').addEventListener('click',()=>{q=Math.max(1,q-1);bag=q;render()});
$('plus').addEventListener('click',()=>{q=Math.min(10,q+1);bag=q;render()});
document.querySelectorAll('input[name=pay]').forEach(r=>r.addEventListener('change',render));
let swapping=false;
document.querySelectorAll('.thumbs button').forEach(b=>b.addEventListener('click',async()=>{
  if(swapping||b.getAttribute('aria-pressed')==='true')return;swapping=true;
  document.querySelectorAll('.thumbs button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');
  const g=$('gpx');await pixels(g,'#050505',12,'in');
  if(b.dataset.bg)document.documentElement.style.setProperty('--surface',b.dataset.bg);
  const c=!!b.dataset.care;$('mainImg').hidden=c;$('care').hidden=!c;if(!c){$('mainImg').src=b.dataset.src;$('mainImg').alt=b.dataset.alt}
  await pixels(g,'',12,'out');swapping=false;
}));
document.querySelectorAll('a[href^="#"]').forEach(a=>{if(a.closest('.ml'))return;a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h.length<2)return;e.preventDefault();go(h)})});
$('order').addEventListener('submit',e=>{e.preventDefault();
  const v=id=>$(id).value.trim();let msg='';
  if(!v('fName'))msg='Enter your name.';
  else if(!/^[6-9]\d{9}$/.test(v('fPhone').replace(/\D/g,'').slice(-10)))msg='Enter a valid 10-digit mobile number.';
  else if(!v('fAddr')||!v('fCity'))msg='Enter your full address and city.';
  else if(!/^\d{6}$/.test(v('fPin')))msg='Enter a 6-digit PIN code.';
  $('oErr').textContent=msg;$('oErr').hidden=!msg;if(msg)return;
  const p=document.querySelector('input[name=pay]:checked').value;
  $('checkout').hidden=true;$('done').hidden=false;$('dTitle').textContent='Thank you';
  $('doneMsg').textContent=q+' × Glyce Edge 2.0 in Liquid Noir, '+inr(PRICE*q)+', paid by '+p.toLowerCase()+'. This is a preview, so no order was sent.';
  bag=0;q=1;$('bagCount').textContent=0;
});
$('notify').addEventListener('submit',e=>{e.preventDefault();const ok=/^\S+@\S+\.\S+$/.test($('nEmail').value.trim());const m=$('nMsg');m.hidden=false;m.style.color=ok?'#1a1a1a':'#b00020';m.textContent=ok?"You're on the list for the next drop.":'Enter a valid email address.';if(ok)$('nEmail').value=''});
render();
}
