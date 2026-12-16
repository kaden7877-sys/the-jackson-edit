/* Screensaver: one photo at a time, full size, slow fade. Photos are never enlarged past their own pixels. */
(function(){
 'use strict';
 var d=document,W=window,data;
 try{data=JSON.parse(d.getElementById('ssdata').textContent)}catch(_){return}
 var ss=d.getElementById('ss'),A=ss.querySelector('.ss-a'),B=ss.querySelector('.ss-b'),cap=d.getElementById('sscp'),clk=d.getElementById('sstm'),hint=d.getElementById('sshint');
 var go=d.getElementById('ssgo'),oClock=d.getElementById('ssclock'),oCap=d.getElementById('sscap');
 var rm=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var HOLD=14000,on=false,order=[],k=0,front=A,timer=0,tick=0,lock=null,idle=0,wx=null;

 try{var pr=JSON.parse(localStorage.getItem('je-ss')||'{}');if(pr.c===false)oClock.checked=false;if(pr.n===false)oCap.checked=false}catch(_){}
 function savePrefs(){try{localStorage.setItem('je-ss',JSON.stringify({c:oClock.checked,n:oCap.checked}))}catch(_){}}
 oClock.addEventListener('change',savePrefs);oCap.addEventListener('change',savePrefs);

 function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
 /* largest size that fits the screen without going past the photo's own pixels */
 function fit(p){var dpr=W.devicePixelRatio||1,vw=W.innerWidth,vh=W.innerHeight;
  var s=Math.min(vw*.94/p.w,vh*.9/p.h,1/dpr);return{w:Math.round(p.w*s),h:Math.round(p.h*s)}}
 function load(p){return new Promise(function(ok){var im=new Image();im.decoding='async';im.alt='';im.src=p.src;
  (im.decode?im.decode():new Promise(function(r,x){im.onload=r;im.onerror=x})).then(function(){ok(im)},function(){ok(null)})})}
 function place(layer,im,p){var f=fit(p);im.style.width=f.w+'px';im.style.height=f.h+'px';layer.innerHTML='';layer.appendChild(im);layer.dataset.i=order.indexOf(p)}
 function caption(p){cap.textContent=oCap.checked?(p.t+(p.pl?' · '+p.pl:'')):''}
 function next(){
  if(!on)return;var p=order[k%order.length];k++;if(k%order.length===0)order=shuffle(data);
  load(p).then(function(im){if(!on)return;if(!im){timer=setTimeout(next,200);return}
   var back=front===A?B:A;place(back,im,p);
   requestAnimationFrame(function(){back.classList.add('on');front.classList.remove('on');front=back;caption(p)});
   timer=setTimeout(next,HOLD)});
 }
 /* time here, weather there */
 function getWx(){
  var t=(location.search.match(/[?&]pm=(\d{1,3})-([a-z-]{1,20})/)||[]);if(t[1]){wx={f:+t[1],s:t[2].replace(/-/g,' ').toUpperCase()};return}
  try{var c=JSON.parse(sessionStorage.getItem('je-pm')||'null');if(c&&Date.now()-c.t<10*6e4){wx=c;return}}catch(_){}
  if(!W.fetch)return;
  function one(st){return fetch('https://api.weather.gov/stations/'+st+'/observations/latest',{headers:{Accept:'application/geo+json'}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var p=j.properties||{},tc=p.temperature&&p.temperature.value;
   if(tc==null||!p.timestamp||Date.now()-Date.parse(p.timestamp)>3*36e5)throw 0;return{f:Math.round(tc*9/5+32),s:(p.textDescription||'').trim()}})}
  one('KNRB').catch(function(){return one('KJAX')}).then(function(v){var s=v.s.toUpperCase().replace(/ AND FOG\/MIST/,'').replace(/FOG\/MIST/,'FOG');if(s.length>16)s=s.split(' ').slice(-2).join(' ');
   wx={t:Date.now(),f:v.f,s:s};try{sessionStorage.setItem('je-pm',JSON.stringify(wx))}catch(_){}clock()}).catch(function(){})
 }
 function clock(){if(!oClock.checked){clk.textContent='';return}
  var t=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
  clk.innerHTML='';var b=d.createElement('b');b.textContent=t;clk.appendChild(b);
  if(wx){var s=d.createElement('span');s.textContent='Atlantic Beach · '+wx.f+'° '+(wx.s?wx.s.charAt(0)+wx.s.slice(1).toLowerCase():'');clk.appendChild(s)}}
 function wake(){if(navigator.wakeLock&&d.visibilityState==='visible'){navigator.wakeLock.request('screen').then(function(l){lock=l}).catch(function(){})}}
 function poke(){ss.classList.remove('still');clearTimeout(idle);idle=setTimeout(function(){ss.classList.add('still')},2500)}

 function start(){
  if(on)return;on=true;order=shuffle(data);k=0;
  ss.hidden=false;ss.setAttribute('aria-hidden','false');d.documentElement.classList.add('ss-on');
  var fs=ss.requestFullscreen||ss.webkitRequestFullscreen;if(fs){try{var pr=fs.call(ss);if(pr&&pr.catch)pr.catch(function(){})}catch(_){}}
  wake();getWx();clock();tick=setInterval(clock,15000);poke();
  hint.classList.add('show');setTimeout(function(){hint.classList.remove('show')},3200);
  next();
 }
 function stop(){
  if(!on)return;on=false;clearTimeout(timer);clearInterval(tick);clearTimeout(idle);
  if(lock){lock.release().catch(function(){});lock=null}
  var ex=d.exitFullscreen||d.webkitExitFullscreen;if((d.fullscreenElement||d.webkitFullscreenElement)&&ex){try{var pr=ex.call(d);if(pr&&pr.catch)pr.catch(function(){})}catch(_){}}
  ss.hidden=true;ss.setAttribute('aria-hidden','true');d.documentElement.classList.remove('ss-on');A.classList.remove('on');B.classList.remove('on');A.innerHTML=B.innerHTML='';go.focus();
 }
 go.addEventListener('click',start);
 ss.addEventListener('click',stop);
 ss.addEventListener('pointermove',poke);
 d.addEventListener('keydown',function(e){if(on&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();stop()}});
 function fsx(){if(on&&!(d.fullscreenElement||d.webkitFullscreenElement)&&ss.dataset.fs==='1')stop();ss.dataset.fs=(d.fullscreenElement||d.webkitFullscreenElement)?'1':''}
 d.addEventListener('fullscreenchange',fsx);d.addEventListener('webkitfullscreenchange',fsx);
 d.addEventListener('visibilitychange',function(){if(on&&d.visibilityState==='visible')wake()});
 W.addEventListener('resize',function(){if(!on)return;[A,B].forEach(function(l){var im=l.querySelector('img');if(im){var p=order[+l.dataset.i];if(p){var f=fit(p);im.style.width=f.w+'px';im.style.height=f.h+'px'}}})});
})();
