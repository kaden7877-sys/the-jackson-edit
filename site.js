/* The Jackson Edit · r14 */
(function(){
 var d=document,rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

 /* nav menu */
 var menu=d.getElementById('menu'),links=d.getElementById('links');
 if(menu){
  menu.addEventListener('click',function(){var o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu')});
  links.addEventListener('click',function(e){if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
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
 var sl=[].slice.call(st.querySelectorAll('.slide')),n=sl.length,i=0,T=8500,paused=rm,vis=true,t0=0,left=T,raf,
  rn=d.getElementById('rn'),rt=d.getElementById('rt'),rp=d.getElementById('rp'),bp=d.getElementById('rpause');
 function load(k){var im=sl[(k+n)%n].querySelector('img');if(im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')}}
 function show(k){
  sl[i].classList.remove('on');sl[i].setAttribute('aria-hidden','true');
  i=(k+n)%n;load(i);load(i+1);load(i+2);
  if(window.matchMedia('(pointer: coarse)').matches){sl.forEach(function(s,q){var dd=Math.min(Math.abs(q-i),n-Math.abs(q-i));var im=s.querySelector('img');if(dd>2&&im.getAttribute('src')){im.dataset.src=im.getAttribute('src');im.removeAttribute('src')}})}
  sl[i].classList.add('on');sl[i].setAttribute('aria-hidden','false');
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
 /* tap a slide to open its story */
 st.style.cursor='pointer';st.addEventListener('click',function(e){if(e.target.tagName!=='IMG')return;var p=sl[i].dataset.p;if(p)location.href=p});
 function setVis(v){if(v===vis)return;if(!v)left=left-(performance.now()-t0);else t0=performance.now();vis=v}
 d.addEventListener('visibilitychange',function(){setVis(!d.hidden)});
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){setVis(es[0].isIntersecting&&!d.hidden)},{threshold:.25}).observe(st);
 if(rm)bp.setAttribute('aria-pressed','true');
 load(1);t0=performance.now();raf=requestAnimationFrame(tick);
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

/* r27 photo pages: copy a palette color */
(function(){
 var d=document,h=d.querySelector('.pd-hint');
 d.querySelectorAll('.chipc').forEach(function(b){b.addEventListener('click',function(){
  var x=b.dataset.hex;
  function ok(){d.querySelectorAll('.chipc.ok').forEach(function(q){q.classList.remove('ok')});b.classList.add('ok');if(h)h.textContent='Copied '+x+'.'}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,function(){if(h)h.textContent=x});else if(h)h.textContent=x;
 })});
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
 /* home slideshow */
 var st=d.getElementById('stage'),tb=d.getElementById('tb');
 if(st&&tb){
  var tmr,last=null;
  function place(){
   var on=st.querySelector('.slide.on');if(!on||!on.dataset.s){tb.classList.remove('show');return}
   var im=on.querySelector('img'),b=st.getBoundingClientRect(),f=fit(b,+im.getAttribute('width'),+im.getAttribute('height'),14);
   if(!big(f.w,f.h)||st.classList.contains('quick')){tb.classList.remove('show');return}
   tb.style.left=(f.x+14)+'px';tb.style.bottom=(14+f.y+14)+'px';tb.style.maxWidth=(f.w-28)+'px';
   if(last!==on){last=on;tb.classList.remove('show');clearTimeout(tmr);tmr=setTimeout(function(){tb.textContent=on.dataset.s;tb.classList.add('show')},rm?0:1100)}
  }
  new MutationObserver(function(ms){if(ms.some(function(m){return m.target!==tb}))place()}).observe(st,{subtree:true,attributes:true,attributeFilter:['class']});
  var lw=W.innerWidth;W.addEventListener('resize',function(){if(W.innerWidth===lw)return;lw=W.innerWidth;last=null;place()});place();
 }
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
