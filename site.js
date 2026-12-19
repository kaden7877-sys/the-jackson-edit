/* The Jackson Edit · r14 */
(function(){
 var d=document,rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* nav menu */
 var menu=d.getElementById('menu'),links=d.getElementById('links');
 if(menu){
  menu.addEventListener('click',function(){var o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu')});
  links.addEventListener('click',function(e){if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
  /* r41 disposable camera look; r88: much stronger look, a flash, a film counter, and a footer switch for tablets and computers */
  (function(){var K='je-dispo',KN='je-dispo-n',on=false,n=27;try{on=localStorage.getItem(K)==='1';n=+localStorage.getItem(KN)||27}catch(_){}
   var dt=new Date(),ds=(dt.getMonth()+1)+' '+dt.getDate()+" '"+String(dt.getFullYear()).slice(2);
   d.documentElement.style.setProperty('--ds','"'+ds+'"');
   var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="12" rx="2"/><circle cx="14" cy="12.5" r="3.3"/><rect x="4.8" y="8.6" width="4" height="2.4" rx=".6"/><path d="M17.5 6.5V5h2.4v1.5"/></svg>';
   var b=d.createElement('button');b.type='button';b.className='dispo';b.setAttribute('aria-pressed',on);
   b.innerHTML=ICON+'<span>Disposable camera</span><i class="dsw" aria-hidden="true"></i>';
   links.appendChild(b);
   var fb=d.getElementById('fdispo'),ctr=null;
   function counter(){if(!ctr){ctr=d.createElement('div');ctr.className='dctr';ctr.setAttribute('aria-hidden','true');d.body.appendChild(ctr)}ctr.innerHTML='<b>'+(n<10?'0':'')+n+'</b><i>exp</i>'}
   function save(){try{localStorage.setItem(KN,String(n))}catch(_){}}
   function toast(t){var x=d.createElement('div');x.className='shk glass';x.setAttribute('role','status');x.textContent=t;d.body.appendChild(x);setTimeout(function(){x.remove()},1900)}
   function flash(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;var f=d.createElement('div');f.className='dflash';f.setAttribute('aria-hidden','true');d.body.appendChild(f);setTimeout(function(){f.remove()},700)}
   function set(v,say){on=v;d.documentElement.classList.toggle('dispo-on',v);b.setAttribute('aria-pressed',v);if(fb)fb.setAttribute('aria-pressed',v);
    try{v?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch(_){}
    if(v){counter()}else if(ctr){ctr.remove();ctr=null}
    if(say){if(v)flash();toast(v?'Disposable camera on. '+n+' exposures left.':'Back to the real camera.')}}
   /* each new page with it on uses up one exposure; at the end of the roll, a fresh one */
   if(on){n=n-1;if(n<1){n=27;setTimeout(function(){toast('Out of film. Loaded a new roll.')},600)}save();set(true)}
   function flip(){set(!on,true)}
   b.addEventListener('click',function(){flip();setTimeout(function(){links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')},420)});
   if(fb){fb.hidden=false;fb.addEventListener('click',flip)}
  })();
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&links.classList.contains('open')){links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
 }

 /* reveal on scroll */
 var rv=d.querySelectorAll('.rv');
 if('IntersectionObserver' in window&&!rm){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  rv.forEach(function(el){io.observe(el)});
 } else rv.forEach(function(el){el.classList.add('in')});

 /* gallery columns, built directly instead of CSS columns (Safari can drop photos at column breaks) */
 var gridEl=d.getElementById('grid'),allCards=gridEl?[].slice.call(gridEl.querySelectorAll('.card')):[],ncol=0;
 function colsWanted(){var w=window.innerWidth,tab=Math.min(screen.width,screen.height)>=700,phone=!tab&&window.matchMedia('(pointer: coarse)').matches;return (w<=380||phone)?1:(w>1000||(tab&&w>=700))?3:2}
 function layout(force){
  if(!gridEl)return;var k=colsWanted();if(k===ncol&&!force)return;ncol=k;
  var hs=[],uls=[];gridEl.innerHTML='';gridEl.classList.add('mc');gridEl.classList.toggle('one',k===1);
  for(var q=0;q<k;q++){var li=d.createElement('li');li.className='mcol';li.setAttribute('role','none');var ul=d.createElement('ul');ul.setAttribute('role','list');li.appendChild(ul);gridEl.appendChild(li);uls.push(ul);hs.push(0)}
  allCards.forEach(function(c){
   if(c.hidden){uls[0].appendChild(c);return}
   var m=(c.querySelector('.ph').getAttribute('style')||'').match(/aspect-ratio:(\d+)\/(\d+)/),r=m?(+m[2]/+m[1]):1;
   var t=0;for(var q=1;q<k;q++)if(hs[q]<hs[t]-.05)t=q;
   uls[t].appendChild(c);hs[t]+=r+.2;
  });
 }
 window.__jeLayout=layout;layout(true);
 window.addEventListener('resize',function(){layout()});

 /* print filter */
 var chips=d.querySelectorAll('.chip'),cards=d.querySelectorAll('.card');
 function filter(f,scroll){
  var ok=false;chips.forEach(function(c){if(c.dataset.f===f)ok=true});if(!ok)return;
  chips.forEach(function(c){var on=c.dataset.f===f;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});
  cards.forEach(function(c){
   var show=f==='all'||c.dataset.tags.split(' ').indexOf(f)>-1;
   if(show&&c.hidden){c.hidden=false;if(!rm){c.classList.add('fade');requestAnimationFrame(function(){requestAnimationFrame(function(){c.classList.remove('fade')})})}}
   else if(!show)c.hidden=true;
  });
  layout(true);
  if(scroll){var p=d.getElementById('prints');if(p)p.scrollIntoView({behavior:rm?'auto':'smooth'})}
 }
 chips.forEach(function(c){c.addEventListener('click',function(){filter(c.dataset.f);c.scrollIntoView({block:'nearest',inline:'center',behavior:rm?'auto':'smooth'})})});
 var h=location.hash.slice(1);if(h&&h!=='prints'&&h!=='portfolio'&&h!=='about'){filter(h,true)}

 /* headline reel */
 var st=d.getElementById('stage');if(!st)return;
 var sl=[].slice.call(st.querySelectorAll('.slide')),n=sl.length,i=Math.max(0,sl.indexOf(st.querySelector('.slide.on'))),tdy=d.getElementById('today'),T=8500,paused=rm,vis=true,t0=0,left=T,raf,
  rn=d.getElementById('rn'),rt=d.getElementById('rt'),rp=d.getElementById('rp'),bp=d.getElementById('rpause');
 function load(k){var im=sl[(k+n)%n].querySelector('img');if(im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')}}
 function show(k){
  sl[i].classList.remove('on');sl[i].setAttribute('aria-hidden','true');
  i=(k+n)%n;load(i);load(i+1);load(i+2);
  if(window.matchMedia('(pointer: coarse)').matches){sl.forEach(function(s,q){var dd=Math.min(Math.abs(q-i),n-Math.abs(q-i));var im=s.querySelector('img');if(dd>2&&im.getAttribute('src')){im.dataset.src=im.getAttribute('src');im.removeAttribute('src')}})}
  sl[i].classList.add('on');sl[i].setAttribute('aria-hidden','false');
  if(tdy)tdy.hidden=String(i)!==st.dataset.today;
  rn.textContent=(i<9?'0':'')+(i+1);var rl=d.getElementById('rtl');if(rl){rl.textContent=sl[i].dataset.t;if(sl[i].dataset.p)rl.href=sl[i].dataset.p}else rt.textContent=sl[i].dataset.t;
  left=T;t0=performance.now();setBar(0);
  if(sc){sc.setAttribute('aria-valuenow',i+1);sc.setAttribute('aria-valuetext',sl[i].dataset.t+', '+(i+1)+' of '+n)}
 }
 var sc=d.getElementById('scrub'),kn=d.getElementById('knob'),drag=false;
 /* r20 segmented bar: one pill per photo, the current one widens and fills */
 var sg=[],pk=null,hov=-1;
 if(sc){var tk=sc.querySelector('.trk');tk.innerHTML='';for(var q=0;q<n;q++){var g=d.createElement('span');g.className='seg';g.appendChild(d.createElement('i'));tk.appendChild(g);sg.push(g)}
  pk=d.createElement('span');pk.className='peek';pk.setAttribute('aria-hidden','true');sc.appendChild(pk);sc.classList.add('segd')}
 function setBar(p){p=Math.max(0,Math.min(1,p));
  if(!sg.length){var f=(i+p)/n;rp.style.transform='scaleX('+f+')';if(kn)kn.style.left=(f*100)+'%';return}
  for(var q=0;q<n;q++){var g=sg[q],f=q<i?1:q===i?p:0,c=q===i?2:q<i?1:0;if(g._f!==f){g.firstChild.style.transform='scaleX('+f+')';g._f=f}if(g._c!==c){g.classList.toggle('cur',c===2);g.classList.toggle('done',c===1);g._c=c}}
  if(hov>=0)peek(hov)}
 function peek(k){if(!pk)return;hov=k;var t=(k<9?'0':'')+(k+1);if(pk._k!==k){pk.innerHTML='';var b=d.createElement('b');b.textContent=t;pk.appendChild(b);pk.appendChild(d.createTextNode(sl[k].dataset.t));pk._k=k}
  var r=sc.getBoundingClientRect(),gr=sg[k].getBoundingClientRect(),w=pk.offsetWidth,x=(gr.left+gr.right)/2-r.left;x=Math.max(w/2,Math.min(r.width-w/2,x));pk.style.left=x+'px';sc.classList.add('peeking')}
 function unpeek(){hov=-1;if(sc)sc.classList.remove('peeking')}
 function tick(now){
  if(!paused&&vis){var p=1-(left-(now-t0))/T;if(p>=1){var nx=sl[(i+1)%n].querySelector('img');if(nx.complete&&nx.naturalWidth){show(i+1);p=0}else{load(i+1);p=1}}setBar(p)}
  raf=requestAnimationFrame(tick);
 }
 function setPause(p){
  if(p===paused)return;
  if(p){left=left-(performance.now()-t0)}else{t0=performance.now()}
  paused=p;bp.setAttribute('aria-pressed',p);bp.setAttribute('aria-label',p?'Play slideshow':'Pause slideshow');
 }
 /* the bar is a slider: drag or tap it to move through the reel */
 if(sc){
  var was=false;
  function at(x){var b=0,bd=1e9;for(var q=0;q<n;q++){var r=sg[q].getBoundingClientRect();if(x>=r.left-2&&x<=r.right+2)return q;var dd=Math.abs(x-(r.left+r.right)/2);if(dd<bd){bd=dd;b=q}}return b}
  var all=false,coarse=window.matchMedia('(pointer: coarse)').matches;function loadAll(){if(all)return;if(coarse){for(var q=-2;q<=2;q++)load(i+q);return}all=true;for(var q=0;q<n;q++)load(q)}
  sc.addEventListener('pointerenter',loadAll);sc.addEventListener('focus',loadAll);
  sc.addEventListener('pointerdown',function(e){loadAll();st.classList.add('quick');drag=true;was=paused;setPause(true);sc.classList.add('drag');try{sc.setPointerCapture(e.pointerId)}catch(_){}var k=at(e.clientX);if(k!==i)show(k);peek(k);e.preventDefault()});
  sc.addEventListener('pointerleave',function(){if(!drag)unpeek()});
  sc.addEventListener('pointermove',function(e){if(!drag){if(e.pointerType==='mouse')peek(at(e.clientX));return}peek(at(e.clientX));var k=at(e.clientX);if(k!==i){show(k);if(coarse){load(k+1);load(k-1)}}});
  function up(e){if(!drag)return;drag=false;sc.classList.remove('drag');if(!e||e.pointerType!=='mouse'||!sc.matches(':hover'))unpeek();setTimeout(function(){st.classList.remove('quick')},400);setPause(was)}
  sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
  sc.addEventListener('keydown',function(e){var k=null;if(e.key==='ArrowRight'||e.key==='ArrowUp')k=i+1;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')k=i-1;else if(e.key==='Home')k=0;else if(e.key==='End')k=n-1;if(k!==null){e.preventDefault();e.stopPropagation();show(Math.max(0,Math.min(n-1,k)))}});
 }
 d.getElementById('rnext').addEventListener('click',function(){show(i+1)});
 d.getElementById('rprev').addEventListener('click',function(){show(i-1)});
 bp.addEventListener('click',function(){setPause(!paused)});
 st.parentNode.addEventListener('keydown',function(e){if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});
 var sx=0,sy=0;
 st.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 st.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))show(dx<0?i+1:i-1)},{passive:true});
 window.__jeReel={go:function(k){show(k)},n:n,at:function(){return i}};
 /* tap a slide to open its story */
 st.style.cursor='pointer';st.addEventListener('click',function(e){if(e.target.tagName!=='IMG')return;var p=sl[i].dataset.p;if(p)location.href=p});
 function setVis(v){if(v===vis)return;if(!v)left=left-(performance.now()-t0);else t0=performance.now();vis=v}
 d.addEventListener('visibilitychange',function(){setVis(!d.hidden)});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){setVis(es[0].isIntersecting&&!d.hidden)},{threshold:.25}).observe(st);
 if(rm)bp.setAttribute('aria-pressed','true');
 if(i){rn.textContent=(i<9?'0':'')+(i+1);var rl0=d.getElementById('rtl');if(rl0){rl0.textContent=sl[i].dataset.t;if(sl[i].dataset.p)rl0.href=sl[i].dataset.p}if(sc){sc.setAttribute('aria-valuenow',i+1);sc.setAttribute('aria-valuetext',sl[i].dataset.t+', '+(i+1)+' of '+n)}}
 if(tdy)tdy.hidden=String(i)!==st.dataset.today;
 load(i+1);t0=performance.now();raf=requestAnimationFrame(tick);
})();

/* r15 scroll motion */
(function(){
 var d=document,W=window;
 if(W.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in W))return;
 var root=d.documentElement;root.classList.add('mo');
 var bar=d.createElement('div');bar.className='sbar';bar.setAttribute('aria-hidden','true');d.body.appendChild(bar);
 /* headings: word by word */
 d.querySelectorAll('h1.rv,h2.rv').forEach(function(h){
  var k=0,nodes=[].slice.call(h.childNodes);h.textContent='';
  function wrap(html,tag){var s=d.createElement('span');s.className='w';var i=d.createElement('i');i.style.setProperty('--i',k++);
   if(tag){var e=d.createElement(tag);e.textContent=html;i.appendChild(e)}else i.textContent=html;s.appendChild(i);return s}
  nodes.forEach(function(n){
   var tag=n.nodeType===1?n.tagName.toLowerCase():null,txt=n.textContent;
   txt.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p))h.appendChild(d.createTextNode(' '));else h.appendChild(wrap(p,tag))});
  });
  h.setAttribute('aria-label',h.textContent.replace(/\s+/g,' ').trim());h.classList.add('split');
 });
 /* print cards: staggered rise */
 var grid=d.getElementById('grid'),cards=grid?[].slice.call(grid.querySelectorAll('.card')):[];
 var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');cio.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
 var mids=[];
 function cols(){
  var xs=[];mids=[];
  cards.forEach(function(c){c.classList.remove('mid');if(!c.hidden){var x=Math.round(c.offsetLeft);if(xs.indexOf(x)<0)xs.push(x)}});
  xs.sort(function(a,b){return a-b});
  cards.forEach(function(c){if(c.hidden)return;var col=xs.indexOf(Math.round(c.offsetLeft));
   c.style.setProperty('--d',(col*90)+'ms');c.style.setProperty('--tilt',(col===0?-4:col===xs.length-1?4:(col%2?2:-2))+'deg');
   if(xs.length===3&&col===1){c.classList.add('mid');mids.push(c)}});
 }
 cards.forEach(function(c){cio.observe(c)});
 /* re-measure after filtering or resizing */
 d.querySelectorAll('.chip').forEach(function(c){c.addEventListener('click',function(){setTimeout(function(){cols();cards.forEach(function(k){if(!k.hidden)k.classList.add('in')});go()},30)})});
 var nav=d.getElementById('nav'),hero=d.getElementById('portfolio'),cta=d.querySelector('.cta'),last=0,tk=false;
 function go(){
  tk=false;var y=W.scrollY||0,vh=W.innerHeight,max=root.scrollHeight-vh;
  bar.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
  if(nav){nav.classList.toggle('scrolled',y>30);var menuOpen=d.querySelector('#links.open');
   /* while the gallery is on screen, the filter bar takes the menu's place at the top */
   var cm=d.querySelector('.chips-mark'),pr=d.getElementById('prints'),ch=d.querySelector('.chips'),inW=false;
   if(cm&&pr&&ch){var stT=ch._st||(ch._st=parseFloat(getComputedStyle(ch).top)||86);inW=!menuOpen&&cm.getBoundingClientRect().top<=stT+1&&pr.getBoundingClientRect().bottom>stT+ch.offsetHeight+120}
   root.classList.toggle('in-work',inW);
   if(inW)nav.classList.add('away');
   else{nav.classList.toggle('away',!menuOpen&&y>vh*.8&&y>last+4);if(y<last-4||y<vh*.8)nav.classList.remove('away')}}
  last=y;
  if(hero){var hp=Math.max(0,Math.min(1,y/(hero.offsetHeight||vh)));hero.style.setProperty('--hp',hp.toFixed(3))}
  if(grid&&mids.length){var r=grid.getBoundingClientRect();if(r.bottom>0&&r.top<vh){var p=(vh-r.top)/(vh+r.height);grid.style.setProperty('--dy',((p-.5)*-130).toFixed(1)+'px')}}
  spin();
  if(cta){var c=cta.getBoundingClientRect(),cp=Math.max(0,Math.min(1,(vh-c.top)/(vh*.6)));cta.style.setProperty('--cp',cp.toFixed(3))}
 }
 /* r17: stickers spin with scroll, ticker speeds up with scroll */
 var stks=[].slice.call(d.querySelectorAll('.stk')),sio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');sio.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});stks.forEach(function(s){sio.observe(s)});
 var tick=d.getElementById('tick'),tx=0,vel=0,ly=W.scrollY||0,lt=0;
 function spin(){stks.forEach(function(s,i){var r=s.getBoundingClientRect();if(r.bottom<0||r.top>W.innerHeight)return;var p=(r.top/W.innerHeight)-.5;s.style.setProperty('--rot',((i%2?14:-14)+p*-40).toFixed(1)+'deg')})}
 function loop(t){var y=W.scrollY||0,dy=y-ly;ly=y;vel=vel*.9+dy*.1;var dt=lt?Math.min(50,t-lt):16;lt=t;
  if(tick){var w=tick.scrollWidth/2;tx-=(0.045*dt)*(1+Math.min(8,Math.abs(vel)*.35))*(vel<-0.5?-1:1);if(tx<-w)tx+=w;if(tx>0)tx-=w;tick.style.transform='translate3d('+tx.toFixed(1)+'px,0,0)'}
  requestAnimationFrame(loop)}
 requestAnimationFrame(loop);
 function req(){if(!tk){tk=true;requestAnimationFrame(go)}}
 W.addEventListener('scroll',req,{passive:true});
 var rt,rw=W.innerWidth;W.addEventListener('resize',function(){if(W.innerWidth===rw)return;rw=W.innerWidth;var c_=d.querySelector('.chips');if(c_)c_._st=0;clearTimeout(rt);rt=setTimeout(function(){cols();go()},150)});
 W.addEventListener('load',function(){cols();go()});
 cols();go();
})();

/* r18 photo viewer: see the work large, with a quiet print link */
(function(){
 var d=document,lb=d.getElementById('lb'),grid=d.getElementById('grid');if(!lb||!grid||grid.querySelector('[data-p]'))return;
 var img=d.getElementById('lbi'),t=d.getElementById('lbt'),c=d.getElementById('lbc'),l=d.getElementById('lbl'),
  cards=[].slice.call(grid.querySelectorAll('.card')),list=[],k=0,back=null;
 var cnt=d.getElementById('lbcount');
 function vis(){return cards.filter(function(x){return !x.hidden})}
 function show(i){
  k=(i+list.length)%list.length;var a=list[k].querySelector('a'),im=a.querySelector('img');
  img.classList.add('ld');img.onload=function(){img.classList.remove('ld')};
  img.src=im.dataset.full||im.currentSrc||im.src;img.alt=im.alt;
  if(cnt)cnt.textContent=(k+1)+' of '+list.length;
  [k+1,k-1].forEach(function(j){var q=list[(j+list.length)%list.length].querySelector('img');if(q&&q.dataset.full){var pre=new Image();pre.src=q.dataset.full}});
  t.textContent=a.querySelector('.cap b').textContent;c.textContent=a.querySelector('.cap i').textContent;
  l.href=a.href;l.setAttribute('aria-label','Available as a print: '+t.textContent+' on Fine Art America (opens in a new tab)');
  if(img.complete)img.classList.remove('ld');
 }
 function open(card){list=vis();back=d.activeElement;lb.hidden=false;d.documentElement.classList.add('lb-open');show(list.indexOf(card));d.getElementById('lbx').focus()}
 function close(){lb.hidden=true;d.documentElement.classList.remove('lb-open');img.removeAttribute('src');if(back)back.focus()}
 grid.addEventListener('click',function(e){
  var a=e.target.closest('.card a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  e.preventDefault();open(a.parentNode);
 });
 d.getElementById('lbx').addEventListener('click',close);
 d.getElementById('lbn').addEventListener('click',function(){show(k+1)});
 d.getElementById('lbp').addEventListener('click',function(){show(k-1)});
 lb.querySelector('[data-close]').addEventListener('click',close);
 d.addEventListener('keydown',function(e){
  if(lb.hidden)return;
  if(e.key==='Escape')close();else if(e.key==='ArrowRight')show(k+1);else if(e.key==='ArrowLeft')show(k-1);
  else if(e.key==='Tab'){var f=[].slice.call(lb.querySelectorAll('a,button')),i=f.indexOf(d.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
 });
 var sx=0,sy=0;
 img.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 img.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))show(dx<0?k+1:k-1);else if(dy>90)close()},{passive:true});
})();

/* r20 contact form: send without leaving the page, show friendly errors */
(function(){
 var f=document.getElementById('cform');if(!f||!window.fetch)return;
 var m=document.getElementById('cmsg'),b=f.querySelector('button[type=submit]');
 if(/[?&]error=1/.test(location.search)){m.textContent="Sorry, that didn't go through. Please try again.";m.className='form-msg err'}
 f.addEventListener('submit',function(e){
  e.preventDefault();
  if(!f.reportValidity()){return}
  var d={};new FormData(f).forEach(function(v,k){d[k]=v});
  b.disabled=true;b.textContent='Sending…';m.textContent='';m.className='form-msg';
  fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
   .then(function(r){return r.json().catch(function(){return {ok:false}})})
   .then(function(j){if(j.ok){location.href='/thanks'}else{throw new Error(j.error||'')}})
   .catch(function(err){m.textContent=err.message||"Sorry, your message couldn't be sent. Please try again.";m.className='form-msg err';b.disabled=false;b.textContent='Send message'});
 });
})();

/* r22 tilt + back to top */
(function(){
 var d=document,W=window,rm=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var tt=d.getElementById('totop');
 if(tt){var on=false;function chk(){var s=(W.scrollY||0)>W.innerHeight*1.2;if(s!==on){on=s;tt.classList.toggle('show',s)}}
  W.addEventListener('scroll',chk,{passive:true});chk();
  tt.addEventListener('click',function(e){e.preventDefault();W.scrollTo({top:0,behavior:rm?'auto':'smooth'})});}
 if(rm||!W.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
 d.querySelectorAll('.card a').forEach(function(a){
  a.addEventListener('pointermove',function(e){var r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   a.classList.add('tilt');a.style.transform='translateY(-5px) rotateX('+(-y*5).toFixed(2)+'deg) rotateY('+(x*6).toFixed(2)+'deg)'});
  a.addEventListener('pointerleave',function(){a.classList.remove('tilt');a.style.transform=''});
 });
})();

/* r27b cinematic: hero drifts back as the story comes forward; glass catches the light */
(function(){
 var d=document,W=window,h=d.getElementById('pdh');
 d.querySelectorAll('.pd-spec dl div').forEach(function(r,k){r.style.setProperty('--r',k)});
 var rm=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(h&&!rm){var tk=false;function u(){tk=false;var r=h.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height*.9)));h.style.setProperty('--sp',p.toFixed(3))}
  W.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(u)}},{passive:true});u()}
 var sp=d.querySelector('.pd-spec');
 if(sp&&!rm&&W.matchMedia('(hover:hover)').matches)sp.addEventListener('pointermove',function(e){var r=sp.getBoundingClientRect();sp.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5).toFixed(2));sp.style.setProperty('--my',((e.clientY-r.top)/r.height-.5).toFixed(2))});
 /* the photo you tap carries into its page */
 var vtOK=!W.matchMedia('(hover: none) and (pointer: coarse)').matches;
 d.addEventListener('click',function(e){if(!vtOK)return;var a=e.target.closest('#grid .card a');if(a){var im=a.querySelector('img');if(im)im.style.viewTransitionName='hero'}},true);
 var st=d.getElementById('stage');if(st&&vtOK)st.addEventListener('click',function(e){if(e.target.tagName==='IMG')e.target.style.viewTransitionName='hero'},true);
 W.addEventListener('pageshow',function(){d.querySelectorAll('[style*="view-transition-name"]').forEach(function(x){x.style.viewTransitionName=''})});
})();

/* r28 photos breathe as they move through the screen; story tidbits on touch screens */
(function(){
 var d=document,W=window,rm=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var touch=W.matchMedia('(hover: none), (pointer: coarse)').matches;
 /* 1. gentle zoom: each photo settles to its true framing at the middle of the screen
       and eases in a few percent near the edges; never more than 7%, so nothing softens */
 var ims=[].slice.call(d.querySelectorAll('.grid .ph img, .nl .ph img, .press-g .ph img'));
 if(ims.length&&!rm){
  var vis=new Set(),tk=false;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)});req()},{rootMargin:'10% 0px'});
  ims.forEach(function(im){io.observe(im)});
  function req(){if(!tk){tk=true;requestAnimationFrame(run)}}
  function run(){tk=false;var vh=W.innerHeight;vis.forEach(function(im){
   var r=im.parentNode.getBoundingClientRect(),c=(r.top+r.height/2-vh/2)/(vh/2+r.height/2);c=Math.max(-1,Math.min(1,c));
   var z=1+.07*c*c;im.style.setProperty('--z',z.toFixed(4));im.style.setProperty('--ty',(c*r.height*-.025).toFixed(1)+'px')})}
  W.addEventListener('scroll',req,{passive:true});W.addEventListener('resize',req);req();
 }
 if(!touch)return;
 /* 2. a line of the story, set inside the photo, when the photo fills most of the screen */
 function fit(box,iw,ih,inset){var cw=box.width,chh=box.height-(inset||0),s=Math.min(cw/iw,chh/ih,1e9);return {w:iw*s,h:ih*s,x:(cw-iw*s)/2,y:(chh-ih*s)/2}}
 function big(w,h){return w*h>=W.innerWidth*W.innerHeight*.42}
 /* photo pages */
 var h=d.getElementById('pdh'),th=d.getElementById('tbh');
 if(h&&th){
  var hi=h.querySelector('img');
  function ph(){var hr=h.getBoundingClientRect(),ir=hi.getBoundingClientRect();
   if(!big(ir.width,ir.height)){th.classList.remove('show');return}
   th.style.left=(ir.left-hr.left+14)+'px';th.style.top='';th.style.bottom=(hr.bottom-ir.bottom+14)+'px';th.style.maxWidth=(ir.width-28)+'px';
   var sp=parseFloat(h.style.getPropertyValue('--sp'))||0;th.classList.toggle('show',sp<.04)}
  setTimeout(function(){ph();th.classList.add('ready')},rm?0:1500);
  W.addEventListener('scroll',function(){if(th.classList.contains('ready'))ph()},{passive:true});W.addEventListener('resize',ph);
 }
})();

// palette: "Show fewer" folds the extra colors back up
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('.pd-less');if(!b)return;var d=b.closest('details');if(!d)return;d.open=false;var s=d.querySelector('summary');if(s){var r=s.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight)s.scrollIntoView({block:'center',behavior:'smooth'});s.focus({preventScroll:true});}});

/* r33 color thread: tap a color, see every photo it shows up in */
(function(){
 var d=document,W=window,src=d.getElementById('cthread');if(!src)return;
 var T;try{T=JSON.parse(src.textContent)}catch(_){return}
 var here=location.pathname.replace(/\.html$/,''),back=null,cur=null;
 var sh=d.createElement('div');sh.className='cs';sh.hidden=true;
 sh.innerHTML='<div class="cs-bg" data-x></div><div class="cs-in glass" role="dialog" aria-modal="true" aria-labelledby="csn"><button class="cs-x" data-x aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="cs-top"><i class="cs-dot"></i><div><p class="cs-n" id="csn"></p><p class="cs-hex"></p></div></div><button class="cs-copy btn btn-glass sm" type="button">Copy number</button><p class="eyebrow cs-k"></p><ul class="cs-l"></ul><a class="cs-all u" href="/colors">Every color on the site</a></div>';
 d.body.appendChild(sh);
 var q=function(s){return sh.querySelector(s)},onColors=here==='/colors';
 if(onColors)q('.cs-all').hidden=true;
 function esc(t){var x=d.createElement('span');x.textContent=t;return x.innerHTML}
 function idOf(nm){return nm.slice(8).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
 function open(nm,btn){var v=T[nm];if(!v)return;cur=nm;back=btn||d.activeElement;
  q('.cs-dot').style.background=v.hex;q('.cs-n').textContent=nm.replace('PANTONE ','Pantone ');q('.cs-hex').textContent=v.hex.toUpperCase();
  q('.cs-copy').textContent='Copy number';
  var ph=v.ph.filter(function(p){return onColors||p[0]!==here}),self=!onColors&&ph.length<v.ph.length;
  q('.cs-k').textContent=onColors?('In '+ph.length+' photo'+(ph.length>1?'s':'')):(ph.length?('Also in '+ph.length+' other photo'+(ph.length>1?'s':'')):'Only in this photo');
  q('.cs-l').innerHTML=ph.map(function(p){return '<li><a href="'+p[0]+'"><span class="sw" aria-hidden="true">'+p[3].map(function(c){return '<i style="background:'+c+(c===v.hex?';box-shadow:inset 0 0 0 1.5px #fff,0 0 0 1.5px var(--ink)':'')+'"></i>'}).join('')+'</span><b>'+esc(p[1])+'</b><small>'+p[2]+'% of the frame</small></a></li>'}).join('');
  if(!onColors)q('.cs-all').href='/colors#'+idOf(nm);
  sh.hidden=false;d.documentElement.classList.add('cs-open');requestAnimationFrame(function(){sh.classList.add('on')});q('.cs-x').focus({preventScroll:true});
  if(onColors&&history.replaceState)history.replaceState(null,'','#'+idOf(nm));
 }
 function close(){if(sh.hidden)return;sh.classList.remove('on');d.documentElement.classList.remove('cs-open');setTimeout(function(){sh.hidden=true},260);if(back&&back.focus)back.focus({preventScroll:true});if(onColors&&history.replaceState)history.replaceState(null,'',location.pathname)}
 sh.addEventListener('click',function(e){if(e.target.closest('[data-x]'))close()});
 d.addEventListener('keydown',function(e){if(sh.hidden)return;if(e.key==='Escape')close();else if(e.key==='Tab'){var f=[].slice.call(sh.querySelectorAll('a:not([hidden]),button')),k=f.indexOf(d.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus()}}});
 q('.cs-copy').addEventListener('click',function(){var b=this,x=cur;function ok(){b.textContent='Copied ✓'}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,function(){b.textContent=x});else b.textContent=x});
 d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.chipc,.cdot');if(b){e.preventDefault();open(b.dataset.hex,b)}});
 function fromHash(delay){if(!onColors||!location.hash)return;var b=null;try{b=d.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(_){}if(b&&b.dataset&&b.dataset.hex&&b.classList.contains('cdot')){setTimeout(function(){d.querySelectorAll('.cdot.hi').forEach(function(x){x.classList.remove('hi')});var c=b.closest('.cf');if(c)c.classList.add('in');b.scrollIntoView({block:'center'});b.classList.add('hi');if(cur!==b.dataset.hex||sh.hidden)open(b.dataset.hex,b)},delay)}}
 fromHash(350);W.addEventListener('hashchange',function(){fromHash(0)});
 W.addEventListener('pageshow',function(e){if(e.persisted)close()});
})();

/* r33 live sky: the color wash follows the real light in Atlantic Beach right now */
(function(){
 var W=window,d=document,root=d.documentElement,el=d.getElementById('sky');
 var LAT=30.334,LON=-81.399,R=Math.PI/180;
 function alt(t){var n=t/864e5-10957.5,g=(357.529+.98560028*n)*R,q=280.459+.98564736*n,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,ep=(23.439-3.6e-7*n)*R;
  var ra=Math.atan2(Math.cos(ep)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(ep)*Math.sin(L)),gm=(18.697374558+24.06570982441908*n)%24,H=(gm*15+LON)*R-ra;
  return Math.asin(Math.sin(LAT*R)*Math.sin(dec)+Math.cos(LAT*R)*Math.cos(dec)*Math.cos(H))/R}
 /* washes: [blob1, blob2, blob3, blob4, page] */
 var K={night:[[70,96,150,.42],[118,112,170,.32],[72,108,152,.40],[150,160,190,.38],[214,218,228],[.11]],
  dawn:[[240,172,152,.46],[250,202,152,.5],[172,172,214,.38],[240,214,192,.5],[244,239,235],[.02]],
  day:[[110,175,192,.55],[242,196,150,.5],[140,186,214,.45],[226,214,188,.55],[243,241,236],[0]],
  gold:[[246,190,112,.5],[240,160,110,.44],[150,182,206,.4],[236,206,160,.55],[246,241,232],[0]],
  dusk:[[196,132,168,.44],[240,160,128,.44],[122,132,196,.42],[204,184,210,.44],[232,228,233],[.05]]};
 function mix(a,b,t){return a.map(function(c,i){return c.map(function(v,j){return v+(b[i][j]-v)*t})})}
 function path(a,pts){if(a<=pts[0][0])return K[pts[0][1]];for(var i=1;i<pts.length;i++)if(a<=pts[i][0]){var t=(a-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return mix(K[pts[i-1][1]],K[pts[i][1]],t)}return K[pts[pts.length-1][1]]}
 function label(a,rising,h){if(a<-6)return rising&&h<12?'still dark out':'after dark';if(a<-4)return rising?'first light':'dusk';if(a<1.5&&a>-1.5)return rising?'sunrise':'sunset';if(a<6)return 'golden hour';return h<11?'morning':h<14?'midday':'afternoon'}
 /* golden hour: sun between 6 degrees up and 4 degrees down (the usual definition) */
 function isG(t){var a=alt(t);return a<6&&a>-4}
 function dur(ms){var m=Math.round(ms/6e4),h=Math.floor(m/60);m%=60;return h?(h+'h'+(m?' '+m+'m':'')):(m+' min')}
 function golden(now){if(isG(now)){var e=now;while(isG(e)&&e-now<36e5*3)e+=6e4;return 'About '+dur(e-now)+' of golden light left.'}
  for(var t=now;t<now+864e5*1.2;t+=12e4)if(isG(t)){while(isG(t-6e4))t-=6e4;return 'Next golden hour in '+dur(t-now)+'.'}return ''}
 var WX=window.__jeWX||(window.__jeWX={});
 function run(){var now=Date.now(),a=alt(now),rising=alt(now+6e5)>a;
  var c=rising?path(a,[[-10,'night'],[-3,'dawn'],[5,'dawn'],[14,'day']]):path(-a,[[-20,'day'],[-10,'gold'],[-2,'gold'],[3,'dusk'],[10,'night']]);
  root.style.setProperty('--dim',c[5][0].toFixed(3));if(!d.querySelector('.skydim')){var sd=d.createElement('div');sd.className='skydim';sd.setAttribute('aria-hidden','true');var au=d.querySelector('.aura');if(au)au.parentNode.insertBefore(sd,au.nextSibling)}root.classList.add('skydimon');
  if(!d.body.classList.contains('pd-page')){for(var i=0;i<4;i++){var rgb=c[i].slice(0,3).map(Math.round).join(',');root.style.setProperty('--k'+(i+1),'rgba('+rgb+','+c[i][3].toFixed(2)+')');root.style.setProperty('--k'+(i+1)+'z','rgba('+rgb+',0)')}
   root.style.setProperty('--skybg','rgb('+c[4].map(Math.round).join(',')+')');root.classList.add('skyon')}
  if(el){var h=+new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'}).format(now);
   var t=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'}).format(now).toLowerCase().replace(' ',' ');
   el.querySelector('span').textContent='It’s '+t+' in Atlantic Beach, '+label(a,rising,h)+(WX.say?', '+WX.say:'')+'. '+golden(now)+(d.body.classList.contains('pd-page')?'':' The colors on this site follow the light there.');
   el.querySelector('i').style.background='rgb('+c[1].slice(0,3).map(Math.round).join(',')+')';el.hidden=false}}
 try{run();setInterval(run,6e4);W.__jeSky=run}catch(_){}
})();

/* r34 live weather: the real conditions at Mayport (National Weather Service), drawn faintly behind everything */
(function(){
 var d=document,W=window,WX=W.__jeWX||(W.__jeWX={});
 function kind(txt,pw){txt=(txt||'').toLowerCase();var p=(pw||[]).map(function(x){return (x.weather||'')+' '+(x.intensity||'')}).join(' ').toLowerCase()+' '+txt;
  if(/thunder|rain|drizzle|shower/.test(p))return 'rain';if(/fog|mist|haze|smoke/.test(p))return 'fog';if(/overcast|mostly cloudy|cloudy|broken/.test(p))return 'cloud';return 'clear'}
 function paint(k,say){WX.kind=k;WX.say=say||'';
  var old=d.querySelector('.wx');if(old)old.remove();
  if(k&&k!=='clear'){var x=d.createElement('div');x.className='wx wx-'+k;x.setAttribute('aria-hidden','true');x.appendChild(d.createElement('i'));x.appendChild(d.createElement('i'));var ref=d.querySelector('.skydim')||d.querySelector('.aura');if(ref)ref.parentNode.insertBefore(x,ref.nextSibling);else d.body.insertBefore(x,d.body.firstChild)}
  if(W.__jeSky)try{W.__jeSky()}catch(_){}}
 var q=(location.search.match(/[?&]wx=(rain|fog|cloud|clear)/)||[])[1];if(q){paint(q,q==='clear'?'clear skies':q==='cloud'?'cloudy':q);return}
 var KEY='je-wx',c=null;try{c=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(_){}
 if(c&&Date.now()-c.t<10*6e4){paint(c.k,c.s);return}
 if(!W.fetch)return;
 /* look at the last hour from three stations around Atlantic Beach; drizzle comes and goes between reports,
    so the newest one alone often just says "Cloudy" while it's still raining */
 var RANK={clear:0,cloud:1,fog:2,rain:3};
 function obs(st){return fetch('https://api.weather.gov/stations/'+st+'/observations?limit=6',{headers:{Accept:'application/geo+json'}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return (j.features||[]).map(function(f){return f.properties||{}})}).catch(function(){return []})}
 Promise.all(['KNRB','KJAX','KNIP'].map(obs)).then(function(all){
  var now=Date.now(),best=null,newest=null;
  all.forEach(function(list){list.forEach(function(p){if(!p.timestamp)return;var age=now-Date.parse(p.timestamp);if(age>75*6e4||age<-6e5)return;
   var t=(p.textDescription||'').trim(),k=kind(t,p.presentWeather);if(!t&&k==='clear')return;
   var pr=p.precipitationLastHour&&p.precipitationLastHour.value;if(pr>0&&k!=='rain')k='rain';
   if(!best||RANK[k]>RANK[best.k])best={k:k,s:t?t.toLowerCase():k==='rain'?'light rain':''};
   if(t&&(!newest||Date.parse(p.timestamp)>newest.t))newest={t:Date.parse(p.timestamp),s:t.toLowerCase()}})});
  if(!best)return;
  var say=best.k==='rain'?(/rain|drizzle|shower|thunder/.test(best.s)?best.s.replace(/ and fog\/mist/,''):'light rain'):best.s;
  try{sessionStorage.setItem(KEY,JSON.stringify({t:Date.now(),k:best.k,s:say}))}catch(_){}paint(best.k,say)});
})();

/* r34 home screen app: works offline for pages and photos you've already seen */
if('serviceWorker' in navigator&&window.isSecureContext){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}

/* r37 the 90s visitor counter: a real count, one per browser per day, hidden until the server can count */
(function(){
 var d=document,box=d.getElementById('hits');if(!box||!window.fetch)return;
 var day=new Date().toISOString().slice(0,10),seen='';try{seen=localStorage.getItem('je-hit')||''}catch(_){}
 var hit=seen!==day,done=false;
 function show(n){window.__jeHits=n;var s=String(n);while(s.length<6)s='0'+s;var o=d.getElementById('odo');o.innerHTML='';
  s.split('').forEach(function(c,i){var b=d.createElement('i');b.textContent=c;b.style.setProperty('--k',i);o.appendChild(b)});
  d.getElementById('hitn').textContent=n.toLocaleString()+'.';box.hidden=false;
  var y=d.getElementById('y90n');if(y)y.textContent='#'+s;}
 function ask(){if(done)return;done=true;
  fetch('/api/count',{method:hit?'POST':'GET',cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){
   if(!j||typeof j.n!=='number'||j.n<1)return;if(hit){try{localStorage.setItem('je-hit',day)}catch(_){}}show(j.n)}).catch(function(){})}
 if(hit||!('IntersectionObserver' in window))ask();
 else{var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();ask()}},{rootMargin:'600px 0px'});io.observe(box.parentNode)}
})();

/* r37 secret 90s mode: tap the logo three times on the home page. Tap three more times, or the button, to come back. */
(function(){
 var d=document,root=d.documentElement,KEY='je-90s',home=/^\/(index(\.html)?)?$/.test(location.pathname);
 function bar(){if(d.getElementById('y90'))return;var b=d.createElement('div');b.className='y90-bar';b.id='y90';
  if(!d.getElementById('y90f')){var f=d.createElement('link');f.id='y90f';f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Permanent+Marker&display=swap';d.head.appendChild(f)}
  var h=window.__jeHits,v='',x='<i>✷</i>';if(h){v=String(h);while(v.length<6)v='0'+v;v=x+'You are reader <b>#'+v+'</b>'}
  var m='The Jackson Edit · Issue No. 96'+v+x+'Now with 100% more sunrises'+x+'Photos from the Florida coast'+x+'Not responsible for pelicans'+x+'No gulls were harmed. A few were annoyed.'+x+'Best viewed at 800×600'+x;
  b.innerHTML='<div class="y90-run" aria-hidden="true"><span>'+m+'</span><span>'+m+'</span></div><button type="button" class="y90-x">Back to 2026</button>';
  d.body.appendChild(b);b.querySelector('.y90-x').addEventListener('click',function(){set(false,true)});
}

 /* r40 polaroid pile: loose prints you can push around, by mouse or finger */
 function pile(ab){
  var P=[['two-pelicans-soaring','Pelicans',8,10,-7],['tabby-cat-in-sunlight','Equis',30,30,5],['iguana-by-the-rocky-shoreline','Iguana',55,6,-4],['duck-standing-in-clear-water','Duck',74,34,8],
   ['vibrant-rooster-in-natural-setting','Rooster',16,52,6],['egret-with-catch-in-black-and-white','Egret',44,56,-9],['sunset-over-tranquil-ocean','Mirror sand',66,60,3]];
  var U={'two-pelicans-soaring':'two-pelicans-soaring','tabby-cat-in-sunlight':'tabby-cat-in-sunlight','iguana-by-the-rocky-shoreline':'iguana-by-the-rocky-shoreline','duck-standing-in-clear-water':'duck-standing-in-clear-water','vibrant-rooster-in-natural-setting':'vibrant-rooster','egret-with-catch-in-black-and-white':'egret-with-catch','sunset-over-tranquil-ocean':'sunset-over-tranquil-ocean'};
  var sec=d.createElement('section');sec.className='pile wrap';sec.id='pile';sec.setAttribute('aria-labelledby','pileh');
  sec.innerHTML='<p class="fi-k">Loose prints</p><h2 id="pileh">Somebody left these on the coffee table.</h2><p class="fi-sub">Push them around. Tap one to see it.</p><div class="pile-t"></div>';
  var t=sec.querySelector('.pile-t'),z=10;
  P.forEach(function(p,k){var a=d.createElement('a');a.className='pol';a.href='/photo/'+U[p[0]];a.style.left=p[2]+'%';a.style.top=p[3]+'%';a.style.setProperty('--r',p[4]+'deg');a.style.zIndex=k+1;a.draggable=false;
   a.innerHTML='<img src="/img/'+p[0]+'.jpg" alt="" loading="lazy" decoding="async" draggable="false"><b>'+p[1]+'</b>';a.setAttribute('aria-label',p[1]);t.appendChild(a);
   var sx,sy,ox,oy,moved=false,id=null;
   a.addEventListener('pointerdown',function(e){if(e.button>0)return;id=e.pointerId;moved=false;sx=e.clientX;sy=e.clientY;ox=a.offsetLeft;oy=a.offsetTop;a.style.zIndex=++z;try{a.setPointerCapture(id)}catch(_){}a.classList.add('up')});
   a.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;var dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.abs(dx)+Math.abs(dy)<6)return;moved=true;
    var W=t.clientWidth-a.offsetWidth,H=t.clientHeight-a.offsetHeight,x=Math.max(-8,Math.min(W+8,ox+dx)),y=Math.max(-8,Math.min(H+8,oy+dy));
    a.style.left=(x/t.clientWidth*100)+'%';a.style.top=(y/t.clientHeight*100)+'%'});
   function up(e){if(e.pointerId!==id)return;id=null;a.classList.remove('up')}
   a.addEventListener('pointerup',up);a.addEventListener('pointercancel',up);
   a.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false}});
  });
  ab.parentNode.insertBefore(sec,ab);
  [].forEach.call(t.querySelectorAll('.pol'),function(a,k){var W=t.clientWidth,H=t.clientHeight,fw=Math.max(0,W-a.offsetWidth),fh=Math.max(0,H-a.offsetHeight);a.style.left=(Math.min(1,P[k][2]/74)*fw*.94/W*100+1.5)+'%';a.style.top=(Math.min(1,P[k][3]/60)*fh*.94/H*100+1.5)+'%'});
 }
 function extras(on){var ab=d.getElementById('about'),f=d.getElementById('fi'),a=d.getElementById('ads');
  var pl=d.getElementById('pile');
  if(!on){if(f)f.remove();if(a)a.remove();if(pl)pl.remove();return}
  if(!home||!ab||f)return;
  pile(ab);
  f=d.createElement('section');f.className='fi fold-wrap wrap';f.id='fi';f.setAttribute('aria-labelledby','fih');
  f.innerHTML='<p class="fi-k">Fold-in · Issue No. 96</p><h2 id="fih">What is every gull on this beach afraid of?</h2><p class="fi-sub">Fold the page so A meets B.</p>'+
   '<p class="fold-ab" aria-hidden="true"><span>A ▸</span><span>◂ B</span></p>'+
   '<div class="fold" role="img" aria-label="A gull walking on the beach, framed by two strips of another photo. The caption reads: Gulls fear nothing on this beach except one cat. Folded, the two strips make a photo of Equis the tabby cat, and it reads: Gulls fear one cat.">'+
   ['Gulls fear','nothing on this','beach except','one cat.'].map(function(t){return '<div class="fq"><span class="fimg"></span><p>'+t+'</p></div>'}).join('')+'</div>'+
   '<p class="fold-say" aria-live="polite"></p><button class="btn fold-btn" type="button" aria-pressed="false">Fold it in</button>';
  a=d.createElement('section');a.className='ads wrap';a.id='ads';a.setAttribute('aria-label','Classifieds');
  a.innerHTML='<p class="ads-k">Classifieds</p><div class="ads-g">'+
   '<div class="ad"><b>Sunscreen for your lens</b><span>SPF 1/250. Now in coconut.</span><i>At no store near you</i></div>'+
   '<div class="ad"><b>Extra golden hour</b><span>Bottled fresh on Atlantic Beach every evening.</span><i>Limit one a day</i></div>'+
   '<div class="ad"><b>Pelican repellent</b><span>Does not work. Never has. Still sells out.</span><i>Act now. Or don\'t.</i></div>'+
   '</div><p class="ads-fine">Not real products. Please don\'t try to order the golden hour.</p>';
  ab.parentNode.insertBefore(f,ab);ab.parentNode.insertBefore(a,ab);
  var bt=f.querySelector('.fold-btn'),sy=f.querySelector('.fold-say');
  bt.addEventListener('click',function(){var o=f.classList.toggle('folded');bt.setAttribute('aria-pressed',o);bt.textContent=o?'Unfold':'Fold it in';sy.textContent=o?'Told you.':''})}
 function set(on,say){root.classList.toggle('y90',on);try{on?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(_){}
  if(on)bar();else{var b=d.getElementById('y90');if(b)b.remove()}extras(on);
  if(on&&(say||/[?&]1996\b/.test(location.search))&&dial(say,function(){toast(on)}))return;
  if(say)toast(on)}
 function toast(on){{var t=d.createElement('div');t.className='y90-toast';t.setAttribute('role','status');t.textContent=on?'Welcome to 1996.':'Back to 2026.';d.body.appendChild(t);setTimeout(function(){t.remove()},2200)}}
 /* r41 dial-up entrance: about two seconds of "connecting", skippable; the modem noise only plays after a tap */
 var dialing=null;
 function dial(sound,done){if(dialing||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!d.body)return false;
  var o=d.createElement('div');o.className='dun';o.innerHTML='<div class="dun-box" role="status" aria-live="polite"><p class="dun-k">The Jackson Edit <i>Online</i></p><p class="dun-s">Dialing Atlantic Beach&hellip;</p><div class="dun-bar" aria-hidden="true"><i></i></div><p class="dun-f"><span>14.4K &middot; 28.8K &middot; <b>33.6K</b></span><button type="button" class="dun-x">Skip</button></p></div>';
  d.body.appendChild(o);var st=o.querySelector('.dun-s'),tm=[],ac=null,over=false;
  function fin(){if(over)return;over=true;tm.forEach(clearTimeout);d.removeEventListener('keydown',key);if(ac){try{ac.close()}catch(_){}}o.classList.add('dun-out');setTimeout(function(){o.remove();dialing=null;done()},260)}
  function key(e){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();fin()}}
  o.addEventListener('click',fin);d.addEventListener('keydown',key);
  [[620,'Shaking hands with the modem&hellip;'],[1250,'Checking the tide charts&hellip;'],[1720,'Connected at 33.6K.']].forEach(function(x){tm.push(setTimeout(function(){st.innerHTML=x[1]},x[0]))});
  tm.push(setTimeout(fin,2150));requestAnimationFrame(function(){requestAnimationFrame(function(){o.classList.add('dun-go')})});
  if(sound)try{ac=new(window.AudioContext||window.webkitAudioContext)();modem(ac)}catch(_){ac=null}
  dialing=o;o.querySelector('.dun-x').focus({preventScroll:true});return true}
 /* an original, quiet modem-ish sketch made from plain tones; no recording */
 function modem(ac){var t=ac.currentTime+.03,g=ac.createGain();g.gain.value=.045;g.connect(ac.destination);
  function tone(f,a,b,v){var os=ac.createOscillator(),k=ac.createGain();os.type='sine';os.frequency.value=f;k.gain.setValueAtTime(0,t+a);k.gain.linearRampToValueAtTime(v||1,t+a+.01);k.gain.setValueAtTime(v||1,t+b-.01);k.gain.linearRampToValueAtTime(0,t+b);os.connect(k);k.connect(g);os.start(t+a);os.stop(t+b+.02)}
  [[697,1336],[770,1209],[852,1477],[697,1209],[941,1336]].forEach(function(p,k){var a=k*.12;tone(p[0],a,a+.08,.5);tone(p[1],a,a+.08,.5)});
  tone(2100,.72,1.12,.55);
  var n=ac.createBufferSource(),len=ac.sampleRate*.8,buf=ac.createBuffer(1,len,ac.sampleRate),c=buf.getChannelData(0);for(var k=0;k<len;k++)c[k]=Math.random()*2-1;
  n.buffer=buf;var bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=1.2;var nk=ac.createGain();nk.gain.setValueAtTime(0,t+1.18);nk.gain.linearRampToValueAtTime(.55,t+1.24);nk.gain.setValueAtTime(.55,t+1.86);nk.gain.linearRampToValueAtTime(0,t+1.98);n.connect(bp);bp.connect(nk);nk.connect(g);n.start(t+1.18);n.stop(t+2);
  [1200,2400,1650,980,2250,1400].forEach(function(f,k){var a=1.2+k*.11;tone(f,a,a+.09,.35)})}
 var was='';try{was=localStorage.getItem(KEY)||''}catch(_){}
 if(/[?&]1996\b/.test(location.search))was='1';
 if(was==='1'){if(d.body)set(true);else d.addEventListener('DOMContentLoaded',function(){set(true)})}
 if(!home)return;
 try{console.log('%cPsst. Tap the logo three times.','font:700 14px Georgia;color:#d6281f')}catch(_){}
 /* small hint tucked under the header logo; the logo catches the light once after load */
 var hm=d.querySelector('.nav-in a.mark');if(hm&&!d.querySelector('.mk-hint')){var w=d.createElement('div');w.className='mk-wrap';hm.parentNode.insertBefore(w,hm);w.appendChild(hm);var hn=d.createElement('span');hn.className='mk-hint';hn.setAttribute('aria-hidden','true');hn.innerHTML='<i>✷</i> <b class="a">tap three times to time travel</b><b class="b">tap three times to come back</b>';w.appendChild(hn);
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(function(){hm.classList.add('glint');setTimeout(function(){hm.classList.remove('glint')},1800)},2200)}
 var n=0,t0=0;
 d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.mark');if(!a)return;e.preventDefault();
  var now=Date.now();n=(now-t0<900)?n+1:1;t0=now;
  if(n>=3){n=0;set(!root.classList.contains('y90'),true);return}
  if(n===1)window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
})();

/* r39 back of the print: flip a photo on the home page to read what's written on the back */
(function(){
 var d=document,grid=d.getElementById('grid');if(!grid)return;
 var data=null,wait=null,rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7M20 4v4.7h-4.7M20 12a8 8 0 0 1-13.7 5.6L4 15.3M4 20v-4.7h4.7"/></svg>';
 function get(){if(data)return Promise.resolve(data);if(!wait)wait=fetch('/backs.json').then(function(r){return r.json()}).then(function(j){data=j;return j}).catch(function(){wait=null;return{}});return wait}
 function font(){if(d.getElementById('bkf'))return;var f=d.createElement('link');f.id='bkf';f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap';d.head.appendChild(f)}
 [].forEach.call(grid.querySelectorAll('.card'),function(li){var a=li.querySelector('a');if(!a||li.querySelector('.flip'))return;
  var t=(li.querySelector('.cap b')||{}).textContent||'this photo';
  var b=d.createElement('button');b.type='button';b.className='flip';b.innerHTML=ICON;b.setAttribute('aria-label','Flip '+t+' over');b.setAttribute('aria-pressed','false');li.appendChild(b)});
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function build(li,o){var a=li.querySelector('a'),ph=a.querySelector('.ph'),bk=a.querySelector('.bk');
  if(!bk){bk=d.createElement('span');bk.className='bk';bk.setAttribute('aria-hidden','true');a.appendChild(bk)}
  var no=o.i||[].slice.call(grid.querySelectorAll('.card')).indexOf(li)+1;
  bk.innerHTML='<span class="bk-in">'+(o.w?'<span class="bk-w">'+esc(o.w)+'</span>':'')+(o.p?'<span class="bk-p">'+esc(o.p)+'</span>':'')+(o.n?'<span class="bk-n">'+esc(o.n)+'</span>':'')+(o.x?'<span class="bk-x">'+esc(o.x)+'</span>':'')+'<span class="bk-s">The Jackson Edit<br>No. '+(no<10?'0':'')+no+'</span></span>';
  bk.style.left=ph.offsetLeft+'px';bk.style.top=ph.offsetTop+'px';bk.style.width=ph.offsetWidth+'px';bk.style.height=ph.offsetHeight+'px';return bk}
 function flip(li,on){var b=li.querySelector('.flip'),a=li.querySelector('a');
  if(!on){li.classList.remove('flipped');b.setAttribute('aria-pressed','false');var bk0=a.querySelector('.bk');if(bk0)bk0.setAttribute('aria-hidden','true');return}
  font();get().then(function(j){var o=j[li.dataset.p]||{t:(li.querySelector('.cap b')||{}).textContent};var bk=build(li,o);
   bk.setAttribute('aria-hidden','false');void bk.offsetWidth;li.classList.add('flipped');b.setAttribute('aria-pressed','true');
   var live=d.getElementById('bk-live');if(!live){live=d.createElement('p');live.id='bk-live';live.className='vh';live.setAttribute('aria-live','polite');d.body.appendChild(live)}
   live.textContent='Back of '+(o.t||'the photo')+'. '+[o.w,o.p,o.n,o.x].filter(Boolean).map(function(s){return String(s).replace(/[.]$/,'')}).join('. ')+'.'})}
 grid.addEventListener('click',function(e){var b=e.target.closest('.flip');if(b){e.preventDefault();var li=b.closest('.card');flip(li,!li.classList.contains('flipped'));return}
  var bk=e.target.closest('.bk');if(bk&&bk.closest('.card.flipped')){e.preventDefault();e.stopPropagation();flip(bk.closest('.card'),false)}},true);
 var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){[].forEach.call(grid.querySelectorAll('.card.flipped'),function(li){flip(li,false)})},150)});
 grid.addEventListener('mouseenter',function(){get()},{once:true});
})();

/* r40 aperture: on a first visit to the home page the site opens like a lens, once. The class is set by a tiny script in the page head. */
(function(){
 var h=document.documentElement;if(!h.classList.contains('iris'))return;
 var W=innerWidth,H=innerHeight,cx=W/2,cy=H/2,R=Math.hypot(W,H)/2/Math.cos(Math.PI/6)+6,started=false,T=performance.now();
 function set(t){var r=R*t,a=(-38+38*t)*Math.PI/180,p=[];for(var k=0;k<=6;k++){var q=a+k*Math.PI/3;p.push((cx+r*Math.cos(q)).toFixed(1)+'px '+(cy+r*Math.sin(q)).toFixed(1)+'px')}p.push('0 0');h.style.setProperty('--ir',p.join(','))}
 function end(){h.classList.remove('iris','iris-go');h.style.removeProperty('--ir')}
 function go(){if(started)return;var w=300-(performance.now()-T);if(w>0){setTimeout(go,w);return}started=true;h.classList.add('iris-go');var t0=performance.now(),D=640;
  (function f(now){var t=Math.min(1,(now-t0)/D),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;set(e);if(t<1&&h.classList.contains('iris'))requestAnimationFrame(f);else end()})(t0)}
 set(0);
 var im=document.querySelector('.stage .slide.on img');
 if(im&&!(im.complete&&im.naturalWidth)){im.addEventListener('load',function(){setTimeout(go,60)},{once:true});im.addEventListener('error',go,{once:true});setTimeout(go,520)}else setTimeout(go,300);
})();

/* r40 shake for a surprise photo (phones that allow motion without asking; iPhone asks for permission, so it's left out there) */
(function(){
 var w=window,d=document;if(!('DeviceMotionEvent' in w)||!w.matchMedia('(pointer: coarse)').matches)return;
 if(typeof DeviceMotionEvent.requestPermission==='function')return;
 var path=location.pathname,home=/^\/(index(\.html)?)?$/.test(path),photo=/^\/photo\//.test(path);if(!home&&!photo)return;
 var peaks=[],quiet=0,rm=w.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function note(t){var o=d.querySelector('.shk');if(o)o.remove();var n=d.createElement('div');n.className='shk glass';n.setAttribute('role','status');n.textContent=t;d.body.appendChild(n);setTimeout(function(){n.remove()},1900)}
 function surprise(){
  try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
  var r=w.__jeReel;
  if(home&&r){var k=r.at();if(r.n>1)while(k===r.at())k=Math.floor(Math.random()*r.n);r.go(k);if(w.scrollY>120)w.scrollTo({top:0,behavior:rm?'auto':'smooth'});note('Surprise.');return}
  if(photo)fetch('/backs.json').then(function(x){return x.json()}).then(function(j){var ks=Object.keys(j).filter(function(u){return u!==path.replace(/\.html$/,'')});if(ks.length)location.href=ks[Math.floor(Math.random()*ks.length)]}).catch(function(){})}
 w.addEventListener('devicemotion',function(e){
  var a=e.acceleration,m;
  if(a&&a.x!=null)m=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);
  else{a=e.accelerationIncludingGravity;if(!a||a.x==null)return;m=Math.abs(Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z)-9.81)}
  var now=Date.now();if(now<quiet||m<13)return;
  if(peaks.length&&now-peaks[peaks.length-1]<90)return;
  peaks.push(now);peaks=peaks.filter(function(t){return now-t<900});
  if(peaks.length>=3){peaks=[];quiet=now+2500;surprise()}
 },{passive:true});
})();

/* r80 ask about a print: /contact?print=photo-slug&t=Title starts the note for them */
(function(){
 var f=document.getElementById('cform');if(!f||!window.URLSearchParams)return;
 var sp=new URLSearchParams(location.search),pr=sp.get('print'),ta=f.elements.message;
 if(!pr||!/^[a-z0-9-]{1,80}$/.test(pr)||!ta||ta.value)return;
 var t=(sp.get('t')||pr.replace(/-/g,' ')).replace(/[\r\n]+/g,' ').trim().slice(0,80);
 ta.value='Hi Kaden, I\u2019d love a print of \u201c'+t+'\u201d ('+location.origin+'/photo/'+pr+'). What sizes and options can you do?\n\n';
 var m=document.getElementById('cmsg');if(m){m.textContent='Asking about a print of \u201c'+t+'\u201d. Add your name and email and send it over.';m.className='form-msg'}
})();

/* r80 the Index, filtered to one camera or lens: /photos?camera=canon-eos-10d or /photos?lens=... */
(function(){
 var d=document,ix=d.querySelector('ol.ix'),bar=d.getElementById('ixf');if(!ix||!bar||!window.URLSearchParams)return;
 var names={};try{names=JSON.parse(d.getElementById('ixgear').textContent)}catch(_){}
 var sp=new URLSearchParams(location.search),k=sp.get('camera')?'camera':sp.get('lens')?'lens':null;if(!k)return;
 var v=String(sp.get(k)).toLowerCase(),attr=k==='camera'?'data-cam':'data-lens',n=0,name=(names[k]||{})[v];
 [].forEach.call(ix.children,function(li){var on=li.getAttribute(attr)===v;li.hidden=!on;if(on){n++;li.classList.add('in')}});
 bar.textContent='';
 var p=d.createElement('span');
 if(n&&name){p.appendChild(d.createTextNode('Shot on the '));var b=d.createElement('b');b.textContent=name;p.appendChild(b);p.appendChild(d.createTextNode(' \u00b7 '+n+' photo'+(n>1?'s':'')));
  d.title='Shot on the '+name+' \u00b7 The Jackson Edit'}
 else{p.textContent='Nothing on the site was shot with that one.';[].forEach.call(ix.children,function(li){li.hidden=false})}
 var a=d.createElement('a');a.className='u';a.href='/photos';a.textContent='Show all';
 bar.appendChild(p);bar.appendChild(a);bar.hidden=false;
})();

/* r80 tomorrow morning in Atlantic Beach (on /about): first light and sunrise worked out here, low and high tide from NOAA */
(function(){
 var d=document,box=d.getElementById('mc'),out=d.getElementById('mci');if(!box||!out||!window.Intl)return;
 var LAT=30.335,LON=-81.395,TZ='America/New_York',R=Math.PI/180,sin=Math.sin,cos=Math.cos;
 function alt(t){var n=t/864e5-10957.5,g=(357.529+.98560028*n)*R,q=280.459+.98564736*n,L=(q+1.915*sin(g)+.02*sin(2*g))*R,ep=(23.439-3.6e-7*n)*R,
  ra=Math.atan2(cos(ep)*sin(L),cos(L)),dec=Math.asin(sin(ep)*sin(L)),H=((18.697374558+24.06570982441908*n)*15+LON)*R-ra,p=LAT*R;
  return Math.asin(sin(p)*sin(dec)+cos(p)*cos(dec)*cos(H))/R}
 var ymdF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
 function ymd(t){return ymdF.format(t)}
 var now=Date.now(),today=ymd(now),tom=today,k=1;while(tom===today&&k<40){tom=ymd(now+k*36e5);k++}
 /* the first time tomorrow that the sun climbs past th degrees */
 function rise(th){for(var t=now,step=5*6e4;t<now+60*36e5;t+=step){var a=alt(t)-th,b=alt(t+step)-th;
   if(a<0&&b>=0&&ymd(t+step)===tom){var lo=t,hi=t+step;for(var i=0;i<16;i++){var m=(lo+hi)/2;if(alt(m)<th)lo=m;else hi=m}return hi}}return null}
 function clock(t){return new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'}).format(t).replace(/\s*([AP])M$/,'\u00a0$1m').replace('Am','am').replace('Pm','pm')}
 function item(lbl,val,cls){var s=d.createElement('span');s.className='mc-x'+(cls?' '+cls:'');var i=d.createElement('i');i.textContent=lbl;s.appendChild(i);s.appendChild(d.createTextNode(' '+val));out.appendChild(s)}
 var fl=rise(-6),sr=rise(-.833);if(!fl||!sr)return;
 item('First light',clock(fl));item('Sunrise',clock(sr));box.hidden=false;
 function hm(s){var m=/ (\d\d):(\d\d)$/.exec(s||'');if(!m)return null;var h=+m[1];return((h%12)||12)+':'+m[2]+'\u00a0'+(h<12?'am':'pm')}
 /* the first low and high from first light on (or the day's first, if one doesn't come after) */
 var pt={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(fl).forEach(function(x){pt[x.type]=x.value});
 var dawn=tom+' '+(pt.hour==='24'?'00':pt.hour)+':'+pt.minute;
 function show(list){var lo=null,hi=null;list.forEach(function(p){if(p.t<dawn)return;if(p.type==='L'&&!lo)lo=p;if(p.type==='H'&&!hi)hi=p});
  list.forEach(function(p){if(p.type==='L'&&!lo)lo=p;if(p.type==='H'&&!hi)hi=p});
  [lo,hi].filter(Boolean).sort(function(a,b){return a.t<b.t?-1:1}).forEach(function(p){var c=hm(p.t);if(c)item(p.type==='L'?'Low tide':'High tide',c,'mc-t')});
  box.title='Tides: NOAA predictions for Atlantic Beach, FL'}
 var key='je-mc-'+tom;
 try{var c=JSON.parse(localStorage.getItem(key)||'null');if(c&&c.length){show(c);return}}catch(_){}
 if(!window.fetch)return;
 function get(st){var ctl=window.AbortController?new AbortController():null;if(ctl)setTimeout(function(){ctl.abort()},7000);
  return fetch('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&interval=hilo&datum=MLLW&time_zone=lst_ldt&units=english&format=json&application=TheJacksonEdit&range=24&begin_date='+tom.replace(/-/g,'')+'&station='+st,ctl?{signal:ctl.signal}:{})
   .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var p=(j.predictions||[]).filter(function(x){return x.t&&x.t.slice(0,10)===tom});if(!p.length)throw 0;return p})}
 get('8720259').catch(function(){return get('8720218')}).then(function(p){p=p.map(function(x){return{t:x.t,type:x.type}});
  try{for(var i=localStorage.length-1;i>=0;i--){var kk=localStorage.key(i);if(kk&&kk.indexOf('je-mc-')===0&&kk!==key)localStorage.removeItem(kk)}localStorage.setItem(key,JSON.stringify(p))}catch(_){}
  show(p)}).catch(function(){});
})();

