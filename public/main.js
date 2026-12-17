(()=>{
const d=document,root=d.documentElement,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=matchMedia('(hover:hover)').matches;
const y=d.getElementById('year');if(y)y.textContent=new Date().getFullYear();
root.classList.add('js');
d.querySelectorAll('.responsibilities,.projects,.skills-layout>div:last-child,.timeline').forEach(g=>{[...g.querySelectorAll('.reveal')].forEach((el,i)=>el.style.setProperty('--d',(i%4)*0.08+'s'))});
const count=el=>{const t=+el.dataset.count,s=el.dataset.suffix||'';if(rm){el.textContent=t+s;return}const st=performance.now(),dur=1400;const f=n=>{const p=Math.min((n-st)/dur,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(t*e)+s;if(p<1)requestAnimationFrame(f)};el.textContent='0'+s;requestAnimationFrame(f)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(count);io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
d.querySelectorAll('.reveal').forEach(el=>io.observe(el));
const bar=d.querySelector('.progress'),hd=d.querySelector('header'),tl=d.querySelector('.timeline');
const links=[...d.querySelectorAll('nav a[href^="#"]')],secs=links.map(a=>d.querySelector(a.getAttribute('href'))).filter(Boolean);
let tick=false;
const upd=()=>{tick=false;const sh=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(sh>0?scrollY/sh:0)+')';hd.classList.toggle('scrolled',scrollY>20);
if(tl){const r=tl.getBoundingClientRect(),p=Math.min(Math.max((innerHeight*.75-r.top)/r.height,0),1);tl.style.setProperty('--tl',p)}
let cur=null;secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)cur=s.id});links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur))};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();
if(rm)return;
if(hover)d.querySelectorAll('.responsibility,.project').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}));
// layered parallax: pointer + scroll, eased
const planes=[...d.querySelectorAll('.plane')],heads=[...d.querySelectorAll('[data-speed]')],bgs=[...d.querySelectorAll('.bg i')];
let mx=0,my=0,cx=0,cy=0;
if(hover)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const loop=()=>{cx+=(mx-cx)*.08;cy+=(my-cy)*.08;const sy=scrollY;
if(sy<innerHeight*1.2)planes.forEach(pl=>{const k=+pl.dataset.depth;pl.style.transform=`translate3d(${-cx*60*k}px,${-cy*40*k-sy*k*.35}px,0)`});
heads.forEach(h=>{const r=h.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;const c=r.top+r.height/2-innerHeight/2;h.style.transform=`translateY(${(c*+h.dataset.speed).toFixed(1)}px)`});
bgs.forEach((b,i)=>{b.style.translate=`0 ${-sy*(.05+i*.04)}px`});
requestAnimationFrame(loop)};requestAnimationFrame(loop);
})();
