/* Golden Tide astronomy core. Sun, moon and galactic-centre positions, light times and night planning.
   Low-precision formulas (about 1 minute for sun times, a few minutes for moon times), plenty for planning a shoot. */
(function(root){
const R=Math.PI/180,J2K=10957.5,sin=Math.sin,cos=Math.cos,asin=Math.asin,atan2=Math.atan2;
const days=t=>t/864e5-J2K;
function sunEq(t){const n=days(t),g=(357.529+.98560028*n)*R,q=280.459+.98564736*n,L=(q+1.915*sin(g)+.02*sin(2*g))*R,ep=(23.439-3.6e-7*n)*R;
 return {ra:atan2(cos(ep)*sin(L),cos(L)),dec:asin(sin(ep)*sin(L)),dist:149598000*(1.00014-.01671*cos(g)-.00014*cos(2*g))}}
function moonEq(t){const d=days(t),L=(218.316+13.176396*d)*R,M=(134.963+13.064993*d)*R,F=(93.272+13.22935*d)*R,
 D=(297.850+12.190749*d)*R,Ms=(357.529+.98560028*d)*R,e=23.4397*R,
 /* main periodic terms (Meeus, ch. 47, largest terms) */
 l=L+R*(6.289*sin(M)+1.274*sin(2*D-M)+.658*sin(2*D)+.214*sin(2*M)-.186*sin(Ms)-.114*sin(2*F)),
 b=R*(5.128*sin(F)+.281*sin(M+F)+.278*sin(M-F)+.173*sin(2*D-F)),
 dist=385001-20905*cos(M)-3699*cos(2*D-M)-2956*cos(2*D)-570*cos(2*M);
 return {ra:atan2(sin(l)*cos(e)-Math.tan(b)*sin(e),cos(l)),dec:asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l)),dist}}
const GC={ra:266.405*R,dec:-28.936*R};
function lst(t,lon){return ((18.697374558+24.06570982441908*days(t))*15+lon)*R}
function horiz(eq,t,lat,lon){const H=lst(t,lon)-eq.ra,p=lat*R;
 const alt=asin(sin(p)*sin(eq.dec)+cos(p)*cos(eq.dec)*cos(H));
 let az=atan2(sin(H),cos(H)*sin(p)-Math.tan(eq.dec)*cos(p))/R+180;
 return {alt:alt/R,az:(az+360)%360}}
const sun=(t,lat,lon)=>horiz(sunEq(t),t,lat,lon);
const moon=(t,lat,lon)=>{const e=moonEq(t),h=horiz(e,t,lat,lon);
 /* topocentric parallax: the moon sits about 0.95 degrees lower than its geocentric altitude near the horizon */
 h.alt-=asin(6378.14/e.dist)/R*cos(h.alt*R);h.dist=e.dist;return h};
const core=(t,lat,lon)=>horiz(GC,t,lat,lon);
function moonPhase(t){const s=sunEq(t),m=moonEq(t),
 phi=Math.acos(sin(s.dec)*sin(m.dec)+cos(s.dec)*cos(m.dec)*cos(s.ra-m.ra)),
 inc=atan2(s.dist*sin(phi),m.dist-s.dist*cos(phi)),
 ang=atan2(cos(s.dec)*sin(s.ra-m.ra),sin(s.dec)*cos(m.dec)-cos(s.dec)*sin(m.dec)*cos(s.ra-m.ra));
 const frac=(1+cos(inc))/2,phase=.5+.5*inc*(ang<0?-1:1)/Math.PI;
 return {frac,phase,dist:m.dist,name:phaseName(phase)}}
function phaseName(p){return p<.03||p>.97?'New moon':p<.22?'Waxing crescent':p<.28?'First quarter':p<.47?'Waxing gibbous':p<.53?'Full moon':p<.72?'Waning gibbous':p<.78?'Last quarter':'Waning crescent'}

/* scan [t0,t1] in steps, find where f(t)-th changes sign, refine by bisection */
function crossings(f,t0,t1,th,step){const out=[];let ta=t0,a=f(ta)-th;
 for(let tb=t0+step;tb<=t1+1;tb+=step){const b=f(tb)-th;
  if(a===0||a*b<0){let lo=ta,hi=tb,fl=a;for(let k=0;k<14;k++){const m=(lo+hi)/2,fm=f(m)-th;if(fl*fm<=0)hi=m;else{lo=m;fl=fm}}out.push({t:Math.round((lo+hi)/2),up:b>a})}
  ta=tb;a=b}
 return out}
const first=(arr,up)=>{const x=arr.find(c=>c.up===up);return x?x.t:null};
const last=(arr,up)=>{for(let i=arr.length-1;i>=0;i--)if(arr[i].up===up)return arr[i].t;return null};

/* the light for one local day [d0,d1) */
function lightDay(d0,d1,lat,lon){const f=t=>sun(t,lat,lon).alt,c=th=>crossings(f,d0,d1,th,10*6e4);
 const a18=c(-18),a6=c(-6),a4=c(-4),h0=c(-.833),p6=c(6);
 const L={astroDawn:first(a18,true),firstLight:first(a6,true),blueEndAM:first(a4,true),sunrise:first(h0,true),goldEndAM:first(p6,true),
  goldStartPM:last(p6,false),sunset:last(h0,false),blueStartPM:last(a4,false),lastLight:last(a6,false),astroDusk:last(a18,false)};
 let max=-90,noon=d0,path=[];for(let t=d0;t<=d1;t+=10*6e4){const s=sun(t,lat,lon);path.push([t,s.alt,s.az]);if(s.alt>max){max=s.alt;noon=t}}
 L.maxAlt=max;L.noon=noon;L.path=path;
 if(L.sunrise)L.sunriseAz=sun(L.sunrise,lat,lon).az;if(L.sunset)L.sunsetAz=sun(L.sunset,lat,lon).az;
 const mf=t=>moon(t,lat,lon).alt,mc=crossings(mf,d0,d1,-.833,20*6e4);
 L.moonrise=first(mc,true);L.moonset=first(mc,false);
 if(L.moonrise)L.moonriseAz=moon(L.moonrise,lat,lon).az;if(L.moonset)L.moonsetAz=moon(L.moonset,lat,lon).az;
 L.moonPath=[];for(let t=d0;t<=d1;t+=15*6e4){const m=moon(t,lat,lon);L.moonPath.push([t,m.alt,m.az])}
 L.moon=moonPhase(d0+12*36e5);
 return L}

/* golden-hour windows for a day: sun between -4 and +6 degrees. Handles polar days where the sun never clears +6. */
function windowsForDay(L){const W=[];
 if(L.blueEndAM&&L.goldEndAM&&L.goldEndAM>L.blueEndAM)W.push({kind:'am',t0:L.blueEndAM,t1:L.goldEndAM});
 if(L.goldStartPM&&L.blueStartPM&&L.blueStartPM>L.goldStartPM)W.push({kind:'pm',t0:L.goldStartPM,t1:L.blueStartPM});
 if(!W.length&&L.blueEndAM&&L.blueStartPM&&L.maxAlt<6)W.push({kind:'all',t0:L.blueEndAM,t1:L.blueStartPM});
 return W}

/* a night from local noon to the next local noon: astronomical dark, moon-free dark, Milky Way core */
function night(n0,n1,lat,lon){const step=5*6e4,rows=[];
 for(let t=n0;t<=n1;t+=step){const s=sun(t,lat,lon).alt,m=moon(t,lat,lon).alt,g=core(t,lat,lon);rows.push({t,s,m,g:g.alt,gaz:g.az})}
 const ph=moonPhase((n0+n1)/2),moonDim=ph.frac<.08;
 const span=test=>{const out=[];let cur=null;for(const r of rows){if(test(r)){if(!cur)cur={t0:r.t,t1:r.t};cur.t1=r.t}else if(cur){out.push(cur);cur=null}}if(cur)out.push(cur);return out};
 const dark=span(r=>r.s<-18),free=span(r=>r.s<-18&&(r.m<-.833||moonDim)).filter(x=>x.t1-x.t0>=15*6e4),coreUp=span(r=>r.s<-18&&(r.m<-.833||moonDim)&&r.g>10).filter(x=>x.t1-x.t0>=15*6e4);
 const longest=a=>a.reduce((x,y)=>!x||y.t1-y.t0>x.t1-x.t0?y:x,null);
 const cu=longest(coreUp);let coreAz=null,coreAlt=null;
 if(cu){let best=-90;for(const r of rows)if(r.t>=cu.t0&&r.t<=cu.t1&&r.g>best){best=r.g;coreAz=r.gaz}coreAlt=best}
 const mc=crossings(t=>moon(t,lat,lon).alt,n0,n1,-.833,20*6e4);
 const freeMin=free.reduce((a,x)=>a+(x.t1-x.t0),0)/6e4;
 return {dark:dark[0]?{t0:dark[0].t0,t1:dark[dark.length-1].t1}:null,free,freeMin,longestFree:longest(free),core:cu,coreAz,coreAlt,
  moon:ph,moonrise:first(mc,true),moonset:first(mc,false),polar:!dark.length}}

function compass(az){return ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(az/22.5)%16]}

const api={sun,moon,core,moonPhase,lightDay,windowsForDay,night,compass,crossings};
if(typeof module!=='undefined')module.exports=api;else root.Astro=api;
})(this);
