/* Postcards: pick a photo, write a note, send it as two pictures (front and back) or as a link.
   Everything is drawn on the visitor's own device; nothing is uploaded. A link carries the note inside
   itself (?p=photo&to=&msg=&from=&sent=YYYYMMDD-HHMM&pm=72-clear) and opens as a postcard to turn over. */
(function(){
 'use strict';
 var d=document,W=window,data;
 try{data=JSON.parse(d.getElementById('pcdata').textContent)}catch(_){return}
 var P=data.p,byS={};P.forEach(function(p){byS[p.s]=p});
 var q=function(s){return d.querySelector(s)};
 var card=q('#pcard'),cf=q('#pcf'),cb=q('#pcb'),form=q('#pcform'),flip=q('#pflip'),gname=q('#gname'),pkn=q('#pkn'),pfc=q('#pfc');
 var want=(location.search.match(/[?&]p=([a-z0-9-]+)/)||[])[1];
 var cur=byS[want]||byS[data.start]||P[0],img=null,wx=null,ready=false;
 var Q=W.URLSearchParams?new URLSearchParams(location.search):{get:function(){return null}};
 var sent=(Q.get('sent')||'').match(/^(\d{4})(\d\d)(\d\d)-([01]\d|2[0-3])([0-5]\d)$/),view=!!(sent&&byS[want]);
 var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
 if(sent&&!(+sent[2]>=1&&+sent[2]<=12))sent=view=null;
 var SERIF='"Instrument Serif", Georgia, serif',SANS='"Inter Tight", system-ui, sans-serif',SLAB='"Alfa Slab One", Rockwell, Georgia, serif';
 var INK='rgba(34,40,56,.82)';

 /* ---------- helpers ---------- */
 function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
 function lum(h){var c=hex(h);return(.2126*c[0]+.7152*c[1]+.0722*c[2])/255}
 function sat(h){var c=hex(h).map(function(v){return v/255}),mx=Math.max.apply(0,c),mn=Math.min.apply(0,c);return mx===0?0:(mx-mn)/mx}
 function rnd(seed){var s=seed>>>0||1;return function(){s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000}}
 function hash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
 function val(n){var x=form.elements[n];return x?(x.type==='checkbox'?x.checked:x.value.trim()):''}
 function wrap(c,text,maxW){var out=[];text.split(/\n/).forEach(function(par){var w=par.split(/\s+/),line='';w.forEach(function(word){var t=line?line+' '+word:word;if(c.measureText(t).width>maxW&&line){out.push(line);line=word}else line=t});out.push(line)});return out}
 function arcText(c,text,cx,cy,r,mid,top){c.save();var total=0,ws=[];for(var i=0;i<text.length;i++){ws.push(c.measureText(text[i]).width);total+=ws[i]}
  var ang=total/r,a=mid-(top?1:-1)*ang/2;for(i=0;i<text.length;i++){var da=ws[i]/r;var t=a+(top?1:-1)*da/2;c.save();c.translate(cx+Math.cos(t)*r,cy+Math.sin(t)*r);c.rotate(t+(top?Math.PI/2:-Math.PI/2));c.fillText(text[i],-ws[i]/2,0);c.restore();a+=(top?1:-1)*da}c.restore()}

 /* ---------- postmark weather: Mayport, the closest official station to Atlantic Beach ---------- */
 function getWx(){
  var t=(location.search.match(/[?&]pm=(\d{1,3})-([a-z-]{1,20})/)||[]);if(t[1]){wx={f:+t[1],s:t[2].replace(/-/g,' ').toUpperCase()};return Promise.resolve()}
  try{var c=JSON.parse(sessionStorage.getItem('je-pm')||'null');if(c&&Date.now()-c.t<10*6e4){wx=c;return Promise.resolve()}}catch(_){}
  if(!W.fetch)return Promise.resolve();
  function one(st){return fetch('https://api.weather.gov/stations/'+st+'/observations/latest',{headers:{Accept:'application/geo+json'}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var p=j.properties||{},tc=p.temperature&&p.temperature.value;
   if(tc==null||!p.timestamp||Date.now()-Date.parse(p.timestamp)>3*36e5)throw 0;return{f:Math.round(tc*9/5+32),s:(p.textDescription||'').trim()}})}
  return one('KNRB').catch(function(){return one('KJAX')}).then(function(v){var s=v.s.toUpperCase().replace(/ AND FOG\/MIST/,'').replace(/FOG\/MIST/,'FOG');if(s.length>16)s=s.split(' ').slice(-2).join(' ');
   wx={t:Date.now(),f:v.f,s:s};try{sessionStorage.setItem('je-pm',JSON.stringify(wx))}catch(_){}}).catch(function(){wx=null})}

 /* ---------- front: the photo at full size, white border, optional lettering ---------- */
 function front(){
  if(!img)return;
  var iw=img.naturalWidth,ih=img.naturalHeight,cap=3200,k=Math.min(1,cap/Math.max(iw,ih));iw=Math.round(iw*k);ih=Math.round(ih*k);
  var b=Math.round(Math.max(iw,ih)*.028),Wd=iw+2*b,Ht=ih+2*b;
  cf.width=Wd;cf.height=Ht;cb.width=Wd;cb.height=Ht;card.style.setProperty('--ar',Wd+'/'+Ht);
  var c=cf.getContext('2d');c.fillStyle='#FBF9F4';c.fillRect(0,0,Wd,Ht);
  c.imageSmoothingQuality='high';c.drawImage(img,b,b,iw,ih);
  c.strokeStyle='rgba(0,0,0,.06)';c.lineWidth=Math.max(1,b*.04);c.strokeRect(b,b,iw,ih);
  if(val('greet')){
   var word=cur.g.toUpperCase(),dark=cur.c.slice().sort(function(a,z){return lum(a)-lum(z)})[0];if(lum(dark)>.35)dark='#1f2a36';
   var size=ih*.2;c.font=size+'px '+SLAB;var tw=c.measureText(word).width;if(tw>iw*.84){size*=iw*.84/tw;c.font=size+'px '+SLAB;tw=c.measureText(word).width}
   var x=(Wd-tw)/2,y=b+ih*.9-size*.12,dep=Math.max(2,size*.07);
   c.save();c.shadowColor='rgba(0,0,0,.28)';c.shadowBlur=size*.25;c.shadowOffsetY=size*.06;c.fillStyle=dark;c.fillText(word,x+dep*.55,y+dep);c.restore();
   c.fillStyle=dark;for(var i=dep;i>0;i-=Math.max(1,size/90))c.fillText(word,x+i*.55,y+i);
   c.lineJoin='round';c.lineWidth=size*.045;c.strokeStyle=dark;c.strokeText(word,x,y);
   var g=c.createLinearGradient(0,y-size*.75,0,y);g.addColorStop(0,'#FFFFFF');g.addColorStop(1,'#F3E7CF');c.fillStyle=g;c.fillText(word,x,y);
   var ss=size*.42;c.font='italic '+ss+'px '+SERIF;var gw=c.measureText('Greetings from').width;
   c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=ss*.3;c.shadowOffsetY=ss*.04;c.fillStyle='#fff';c.fillText('Greetings from',(Wd-gw)/2-tw*.18,y-size*.86);c.restore();
  }
  var cr=b*.36;c.font='500 '+cr+'px '+SANS;c.fillStyle='rgba(60,56,50,.55)';c.textAlign='right';c.fillText('thejacksonedit.co',Wd-b,Ht-b*.34);c.textAlign='left';
 }

 /* ---------- back: note, address lines, color stamp, live postmark ---------- */
 function stamp(c,x,y,w,h,u){
  var pal=cur.c.slice(),sky=pal.slice().sort(function(a,z){return lum(z)-lum(a)})[0],sun=pal.slice().sort(function(a,z){return sat(z)*(.4+lum(z))-sat(a)*(.4+lum(a))})[0],bands=pal.slice().sort(function(a,z){return lum(z)-lum(a)});
  c.save();c.shadowColor='rgba(40,30,20,.18)';c.shadowBlur=u*1.2;c.shadowOffsetY=u*.3;c.fillStyle='#fffdf8';c.fillRect(x,y,w,h);c.restore();
  var r=u*.75,step=u*2.3;c.fillStyle='#F6F1E6';
  for(var px=x+step/2;px<x+w;px+=step){c.beginPath();c.arc(px,y,r,0,7);c.arc(px,y+h,r,0,7);c.fill()}
  for(var py=y+step/2;py<y+h;py+=step){c.beginPath();c.arc(x,py,r,0,7);c.arc(x+w,py,r,0,7);c.fill()}
  var m=u*1.8,ix=x+m,iy=y+m,iw=w-2*m,ih=h-2*m;
  c.save();c.beginPath();c.rect(ix,iy,iw,ih);c.clip();
  c.fillStyle=sky;c.fillRect(ix,iy,iw,ih);
  c.fillStyle=sun;c.beginPath();c.arc(ix+iw*.62,iy+ih*.5,iw*.22,0,7);c.fill();
  var n=Math.min(4,bands.length-1);for(var k=0;k<n;k++){var top=iy+ih*(.56+k*.11);c.fillStyle=bands[k+1];c.beginPath();c.moveTo(ix,top);
   for(var t=0;t<=1.001;t+=.05)c.lineTo(ix+iw*t,top+Math.sin(t*Math.PI*2+k)*ih*.018);c.lineTo(ix+iw,iy+ih);c.lineTo(ix,iy+ih);c.closePath();c.fill()}
  c.restore();
  c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=u*.15;c.strokeRect(ix,iy,iw,ih);
  var ink=lum(sky)>.55?'rgba(25,25,25,.82)':'rgba(255,255,255,.92)';c.fillStyle=ink;
  c.font='600 '+(w*.068)+'px '+SANS;c.fillText('THE JACKSON EDIT',ix+w*.05,iy+w*.11);
  c.font=(w*.19)+'px '+SLAB;var dk=bands[bands.length-1];c.fillStyle=lum(dk)<.5?'rgba(255,255,255,.95)':'rgba(25,25,25,.85)';c.fillText('26',ix+w*.05,iy+ih-w*.06);
 }
 function postmark(c,cx,cy,R,u,stampRight){
  var now=new Date(),tz={timeZone:'America/New_York'};
  var date,time;
  if(sent){var hh=+sent[4];date=MON[+sent[2]-1]+' '+(+sent[3])+' '+sent[1];time=((hh%12)||12)+':'+sent[5]+' '+(hh<12?'AM':'PM')}
  else{date=new Intl.DateTimeFormat('en-US',Object.assign({month:'short',day:'numeric',year:'numeric'},tz)).format(now).replace(',','').toUpperCase();
   time=new Intl.DateTimeFormat('en-US',Object.assign({hour:'numeric',minute:'2-digit'},tz)).format(now).replace(/ /g,' ');}
  c.save();c.translate(cx,cy);c.rotate(-.16);c.strokeStyle=INK;c.fillStyle=INK;c.globalAlpha=.92;
  c.lineWidth=u*.32;c.beginPath();c.arc(0,0,R,0,7);c.stroke();c.lineWidth=u*.18;c.beginPath();c.arc(0,0,R*.66,0,7);c.stroke();
  c.font='600 '+(R*.15)+'px '+SANS;arcText(c,'ATLANTIC BEACH · FL',0,0,R*.79,-Math.PI/2,true);
  arcText(c,date,0,0,R*.86,Math.PI/2,false);
  c.textAlign='center';
  if(wx){c.font=(R*.36)+'px '+SLAB;c.fillText(wx.f+'°',0,R*.06);c.font='600 '+(R*.115)+'px '+SANS;c.fillText(wx.s||time,0,R*.32);}
  else{c.font=(R*.24)+'px '+SLAB;c.fillText(time.replace(/ (AM|PM)/,''),0,R*.02);c.font='600 '+(R*.12)+'px '+SANS;c.fillText(/PM/.test(time)?'PM':'AM',0,R*.28)}
  c.restore();
  /* wavy cancel lines across the stamp */
  c.save();c.strokeStyle=INK;c.lineWidth=u*.3;c.globalAlpha=.85;var rr=rnd(hash(date+cur.s));
  for(var i=0;i<5;i++){var yy=cy-R*.55+i*R*.27,x0=cx+R*1.08,x1=stampRight+u*2;c.beginPath();var pen=false;
   for(var x=x0;x<=x1;x+=u*.5){var yv=yy+Math.sin((x-x0)/(u*2.2))*u*.9;if(rr()<.03){pen=false;continue}if(!pen){c.moveTo(x,yv);pen=true}else c.lineTo(x,yv)}c.stroke()}
  c.restore();
 }
 /* the photo's main Pantone chip, with where and when it was shot beside it */
 function fit(c,t,max,font,size){c.font=font.replace('#',size);while(c.measureText(t).width>max&&size>4){size*=.94;c.font=font.replace('#',size)}return size}
 function chip(c,x,y,u,maxW){
  var pm=cur.pm,cw=u*14,ch=u*16,tx=x;
  if(pm){c.save();c.shadowColor='rgba(40,30,20,.16)';c.shadowBlur=u*.9;c.shadowOffsetY=u*.25;c.fillStyle='#FFFEFB';c.fillRect(x,y,cw,ch);c.restore();
   c.fillStyle=pm[1];c.fillRect(x,y,cw,ch*.64);c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=u*.12;c.strokeRect(x,y,cw,ch);
   c.fillStyle='#1d1c1a';fit(c,'PANTONE',cw-u*2.2,'600 #px '+SANS,u*1.9);c.fillText('PANTONE',x+u*1.1,y+ch*.64+u*2.7);
   fit(c,pm[0],cw-u*2.2,'500 #px '+SANS,u*1.7);c.fillText(pm[0],x+u*1.1,y+ch*.64+u*4.9);tx=x+cw+u*3}
  var room=maxW-(tx-x);if(room<u*12)return;
  var pl=cur.pl||cur.t;c.fillStyle='#2a2622';var fs=fit(c,pl,room,'italic #px '+SERIF,u*4.4);c.fillText(pl,tx,y+fs+u*1.5);
  if(cur.dt){c.fillStyle='rgba(60,52,42,.62)';fit(c,'SHOT '+cur.dt.toUpperCase(),room,'600 #px '+SANS,u*2);c.fillText('SHOT '+cur.dt.toUpperCase(),tx,y+fs+u*5.6)}
 }
 function back(){
  if(!cb.width)return;
  var Wd=cb.width,Ht=cb.height,c=cb.getContext('2d'),land=Wd>=Ht*1.15,u=(land?Math.min(Wd,Ht):Wd*.82)/100;
  c.fillStyle='#F6F1E6';c.fillRect(0,0,Wd,Ht);
  var rr=rnd(hash(cur.s));c.fillStyle='rgba(120,100,70,.05)';for(var i=0;i<Wd*Ht/2600;i++){c.fillRect(rr()*Wd,rr()*Ht,u*.18,u*.18)}
  var pad=u*7,to=val('to'),msg=val('msg')||'Wish you were here.',from=val('from');
  c.fillStyle='rgba(60,52,42,.55)';c.font='600 '+(u*2.4)+'px '+SANS;
  if(c.letterSpacing!==undefined)c.letterSpacing=(u*.5)+'px';c.fillText('POST CARD',pad,pad+u*1.5);if(c.letterSpacing!==undefined)c.letterSpacing='0px';
  var sw=u*(land?23:24),sh=sw*1.2,sx=Wd-pad-sw+u*2,sy=pad-u*2;
  stamp(c,sx,sy,sw,sh,u);var pr=u*(land?10.5:11);postmark(c,sx-u*2,sy+sh*.62,pr,u,sx+sw);
  var mx,my,mw,mh,ax,aw,ay;
  if(land){var dv=Wd*.57;c.strokeStyle='rgba(60,50,40,.28)';c.lineWidth=u*.22;c.beginPath();c.moveTo(dv,Ht*.16);c.lineTo(dv,Ht-pad);c.stroke();
   chip(c,pad,pad+u*5,u,dv-pad*2-u*3);
   mx=pad;my=pad+u*25;mw=dv-pad-u*5;mh=Ht-my-pad-u*7;ax=dv+u*5;aw=Wd-ax-pad;ay=Ht*.58}
  else{chip(c,pad,pad+u*5,u,sx-u*2-pr*1.15-pad-u*2);mx=pad;my=sy+sh+u*9;mw=Wd-2*pad;mh=Ht*.64-my;ax=pad;aw=Wd-2*pad;ay=Ht*.74;
   c.strokeStyle='rgba(60,50,40,.28)';c.lineWidth=u*.22;c.beginPath();c.moveTo(pad,Ht*.67);c.lineTo(Wd-pad,Ht*.67);c.stroke()}
  /* message, shrunk until it fits */
  c.fillStyle='#2a2622';var fs=u*(land?8.5:9),lines;
  for(var tries=0;tries<14;tries++){c.font='italic '+fs+'px '+SERIF;lines=wrap(c,msg,mw);if(lines.length*fs*1.22+(from?fs*1.6:0)<=mh)break;fs*=.9}
  lines.forEach(function(l,k){c.fillText(l,mx,my+fs+k*fs*1.22)});
  if(from){c.fillText('— '+from,mx,my+fs+lines.length*fs*1.22+fs*.4)}
  /* address lines */
  c.strokeStyle='rgba(60,50,40,.35)';c.lineWidth=u*.16;var gap=u*(land?8.5:7.5),nl=land?4:3;
  for(var k=0;k<nl;k++){var ly=ay+k*gap;c.beginPath();c.moveTo(ax,ly);c.lineTo(ax+aw,ly);c.stroke()}
  if(to){c.font='italic '+(u*6.5)+'px '+SERIF;c.fillStyle='#2a2622';var tt=to;while(c.measureText(tt).width>aw&&tt.length>2)tt=tt.slice(0,-1);c.fillText(tt,ax+u*1.5,ay-u*1.4)}
  /* credit */
  c.fillStyle='rgba(60,52,42,.6)';c.font='500 '+(u*2)+'px '+SANS;
  var cap='“'+cur.t+'”'+(cur.pl?', '+cur.pl:'')+'. Photo by Kaden Jackson.';
  c.fillText(cap,pad,Ht-pad*.55);c.textAlign='right';c.fillText('thejacksonedit.co',Wd-pad,Ht-pad*.55);c.textAlign='left';
 }

 /* ---------- loading a photo ---------- */
 var token=0;
 function pick(p,quiet){cur=p;token++;var my=token;
  [].forEach.call(d.querySelectorAll('.pk'),function(b){b.setAttribute('aria-pressed',b.dataset.s===p.s?'true':'false')});
  gname.textContent=p.g;pkn.textContent=p.t+(p.pl?' · '+p.pl:'');
  if(!view&&history.replaceState)history.replaceState(null,'','?p='+p.s);
  card.classList.add('busy');
  var im=new Image();im.decoding='async';im.src=p.src;
  (im.decode?im.decode():new Promise(function(ok,no){im.onload=ok;im.onerror=no})).then(function(){if(my!==token)return;img=im;front();back();card.classList.remove('busy');if(!quiet)show('front')}).catch(function(){card.classList.remove('busy')});
 }
 function show(side){card.dataset.side=side;flip.querySelector('span').textContent=side==='front'?'Turn it over':'See the front'}

 var raf=0;function later(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;back()})}
 form.addEventListener('input',function(e){if(e.target.name==='greet'){front();show('front');return}
  if(e.target.name==='msg')pfc.textContent=e.target.value.length>160?(220-e.target.value.length)+' left':'';later()});
 form.addEventListener('change',function(e){if(e.target.name==='greet'){front();show('front')}});
 form.addEventListener('focusin',function(e){if(/^(to|msg|from)$/.test(e.target.name))show('back')});
 form.addEventListener('submit',function(e){e.preventDefault()});
 flip.addEventListener('click',function(){show(card.dataset.side==='front'?'back':'front')});
 card.addEventListener('click',function(){show(card.dataset.side==='front'?'back':'front')});
 q('#pks').addEventListener('click',function(e){var b=e.target.closest('.pk');if(b&&byS[b.dataset.s])pick(byS[b.dataset.s])});

 /* ---------- send / save ---------- */
 function blob(cv){return new Promise(function(ok){cv.toBlob(function(b){ok(b)},'image/jpeg',.92)})}
 function files(){return Promise.all([blob(cf),blob(cb)]).then(function(bs){var n='postcard-'+cur.s;return[new File([bs[0]],n+'-front.jpg',{type:'image/jpeg'}),new File([bs[1]],n+'-back.jpg',{type:'image/jpeg'})]})}
 function save(fs){fs.forEach(function(f,i){setTimeout(function(){var a=d.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)},i*400)})}
 function say(b,t){var o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;setTimeout(function(){b.textContent=o},2400)}
 q('#psend').addEventListener('click',function(){var b=this;if(!img)return;back();files().then(function(fs){
  if(navigator.canShare&&navigator.canShare({files:fs})){navigator.share({files:fs,title:'A postcard',text:'A postcard for you · thejacksonedit.co'}).catch(function(){})}
  else{save(fs);say(b,'Saved, now send them ✓')}})});
 q('#psave').addEventListener('click',function(){var b=this;if(!img)return;back();files().then(function(fs){save(fs);say(b,'Saved ✓')})});

 /* ---------- a link to the postcard ---------- */
 function link(){var u=new URL('/postcard',location.origin),sp=u.searchParams;sp.set('p',cur.s);
  ['to','msg','from'].forEach(function(k){var v=val(k);if(v)sp.set(k,v)});
  if(!val('greet'))sp.set('g','0');
  var pt={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){pt[x.type]=x.value});
  sp.set('sent',pt.year+pt.month+pt.day+'-'+(pt.hour==='24'?'00':pt.hour)+pt.minute);
  var sky=wx&&String(wx.s||'').toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-+|-+$/g,'').slice(0,20).replace(/-+$/,'');
  if(wx&&sky&&wx.f>=0&&wx.f<1000)sp.set('pm',wx.f+'-'+sky);
  return u.href}
 function copy(t){
  if(navigator.clipboard&&W.isSecureContext)return navigator.clipboard.writeText(t);
  return new Promise(function(ok,no){var a=d.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';d.body.appendChild(a);a.select();
   try{d.execCommand('copy')?ok():no()}catch(e){no(e)}a.remove()})}
 function label(b,t){var sp=b.querySelector('span')||b,o=sp.dataset.o||(sp.dataset.o=sp.textContent);sp.textContent=t;clearTimeout(b._t);b._t=setTimeout(function(){sp.textContent=o},2600)}
 function share(b,url){copy(url).then(function(){label(b,'Link copied ✓')},function(){
  if(navigator.share)navigator.share({url:url,title:'A postcard for you'}).catch(function(){});else label(b,'Couldn’t copy, try again')})}
 q('#plink').addEventListener('click',function(){share(this,link())});
 if(view){
  ['to','msg','from'].forEach(function(k){var v=(Q.get(k)||'').replace(/\s+$/,'');if(form.elements[k])form.elements[k].value=v.slice(0,k==='msg'?220:40)});
  if(Q.get('g')==='0')form.elements.greet.checked=false;
  q('#main').classList.add('pcx-view');
  var to=val('to'),fr=val('from'),h=q('#pch'),em=d.createElement('em');
  q('#pceb').textContent='A postcard from Atlantic Beach';
  h.textContent=to?'A postcard ':'You got a ';em.textContent=to?'for '+to+'.':'postcard.';h.appendChild(em);
  q('#pcdek').textContent=(fr?'From '+fr+'. ':'')+'Tap it to turn it over.';
  d.title=(to?'A postcard for '+to:'A postcard')+' · The Jackson Edit';
  q('#pcv').hidden=false;q('#pvback').href='/postcard?p='+cur.s;
  q('#pvcopy').addEventListener('click',function(){share(this,location.href)});
 }

 /* ---------- start ---------- */
 var fontsReady=d.fonts&&d.fonts.load?Promise.all(['italic 40px "Instrument Serif"','600 20px "Inter Tight"','40px "Alfa Slab One"'].map(function(f){return d.fonts.load(f).catch(function(){})})):Promise.resolve();
 gname.textContent=cur.g;pkn.textContent=cur.t+(cur.pl?' · '+cur.pl:'');
 var sel=d.querySelector('.pk[data-s="'+cur.s+'"]');if(sel)setTimeout(function(){sel.scrollIntoView({block:'nearest',inline:'center'})},300);
 Promise.all([fontsReady,view&&!/[?&]pm=/.test(location.search)?Promise.resolve():getWx()]).then(function(){pick(cur,true)});
})();
