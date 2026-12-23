// Spoken dialogue. Every line was recorded beforehand with its own actor (Chatterbox Turbo, from voices people donated), together with the mouth shapes that go with it.
// Lines without a recording fall back to the voices built into the browser.
import {voiceOut} from './audio.js';
export const voice={on:true,vol:1,ok:true,duck:null,room:0};
let IDX=null,BIN=null,loading=null;const CACHE=new Map();
export function loadVoices(){return loading||(loading=(async()=>{const[j,b]=await Promise.all([fetch('assets/voice.json').then(r=>r.json()),fetch('assets/voice.bin').then(r=>r.arrayBuffer())]);IDX=j;BIN=b})().catch(e=>{console.warn('voices',e.message)}))}
const norm=t=>t.replace(/[\u2018\u2019]/g,"'").replace(/["\u201c\u201d*_]/g,'').replace(/\s+/g,' ').trim();
const who=(id,look)=>!id?'nar':id==='me'?(/kid|teen/.test(look)?'teddykid':'teddy'):id==='hanna'?(look==='hannaold'?'hannaold':'hanna'):id==='woman'?'lotteold':id;
function find(id,look,t){if(!IDX)return null;const w=who(id,look);for(const k of[w,id==='me'?'teddy':w,id==='me'?'teddykid':'sol']){const r=IDX[k+'|'+t];if(r)return[k+'|'+t,r]}return null}
// the recordings are unpacked just before they are needed; the next few lines of a talk can be asked for early
function buf(k,r,A){let p=CACHE.get(k);if(!p){p=A.decodeAudioData(BIN.slice(r[0],r[0]+r[1]));CACHE.set(k,p);if(CACHE.size>24)CACHE.delete(CACHE.keys().next().value)}return p}
export function prep(list){const o=voiceOut();if(!o||!IDX||!voice.on)return;for(const[id,look,text]of list){const f=find(id,look||'',norm(text));f&&buf(f[0],f[1],o.A)}}
let cur=null;
// returns a handle: s is 'wait', 'on' or 'end'; mouth() gives the mouth shape of this moment and how open it is
export function speak(id,look,text,o={}){if(!voice.on||o.mute)return null;const t=norm(text);if(!/[a-z0-9]/i.test(t))return null;hush();const f=find(id,look,t),V=voiceOut();if(!f&&IDX)(voice.miss||(voice.miss=new Set())).add(id+'|'+look+'|'+t);if(!f||!V)return IDX&&!f?tts(id,look,t,o):null;const[k,r]=f,A=V.A;
 const h={s:'wait',t0:performance.now(),max:r[2]*1000+4000,cue:1,cq:null},cues=(h.cq=r[3].split(' ').map(q=>q.split('.').map(x=>parseInt(x,36)))),env=r[4];let ci=0;const L=[...env].map(c=>(parseInt(c,36)||0)/35);let tot=0;const cum=L.map(v=>tot+=v>.07?1:0);
 // how far into the words the speaker is (pauses do not count), and how loud the voice is now
 h.prog=()=>{if(h.s!=='on')return h.s==='end'?1:0;const q=(A.currentTime-h.at)*25;return q<=0?0:(cum[Math.min(L.length-1,q|0)]||0)/(tot||1)};h.loud=()=>h.s==='on'?L[Math.max(0,Math.min(L.length-1,(A.currentTime-h.at)*25|0))]||0:0;h.mouth=()=>{const s=A.currentTime-h.at;if(s<0)return[0,0];const c=s*100;while(ci<cues.length-1&&cues[ci+1][0]<=c)ci++;const e=parseInt(env[Math.min(env.length-1,s*25|0)]||'0',36)/35;return e<.05?[0,0]:[cues[ci][1],.3+.6*Math.sqrt(e)]};cur=h;
 buf(k,r,A).then(b=>{if(cur!==h||h.s==='end')return;const n=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner(),w=A.createGain();n.buffer=b;g.gain.value=1.7*(o.vol??1)*voice.vol;p.pan.value=Math.max(-.7,Math.min(.7,o.pan||0));w.gain.value=(voice.room?.2:.05)+(1-(o.vol??1))*.15;n.connect(g);g.connect(p);p.connect(V.out);p.connect(w);w.connect(V.rev);n.onended=()=>end(h);h.n=n;h.g=g;h.at=A.currentTime+.03;n.start(h.at);h.s='on';h.said=1;voice.duck?.(.4)}).catch(()=>end(h));return h}
function end(h){if(h.s==='end')return;h.s='end';if(cur===h){cur=null;voice.duck?.(1)}}
export function hush(){if(!cur)return;const h=cur;end(h);try{if(h.n){h.g.gain.setTargetAtTime(0,voiceOut().A.currentTime,.02);h.n.stop(voiceOut().A.currentTime+.12)}else if(h.u)speechSynthesis.cancel()}catch(e){}}
// a voice that never answers must not hold up the story
export function busy(h){if(!h||h.s==='end')return false;const t=performance.now()-h.t0;if(h.s==='wait'&&t>2500||t>h.max){end(h);return false}return true}
// ---------- fallback ----------
const FEM=/zira|hazel|susan|samantha|karen|moira|aria|jenny|sonia|libby|emma|female/i,PT={teddykid:1.5,hanna:1.35,mama:1,ines:.9,lotte:1.7,hannaold:1.1,lotteold:1.15,rusk:.7,dov:.6,folk:.7,papa:.8};
function tts(id,look,t,o){if(typeof speechSynthesis==='undefined')return null;const L=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(!L.length)return null;const w=who(id,look),f=/kid|hanna|mama|ines|lotte/.test(w),u=new SpeechSynthesisUtterance(t);u.voice=L.find(v=>FEM.test(v.name)===f)||L[0];u.pitch=PT[w]||1;u.rate=.95;u.volume=o.vol??1;const h={s:'wait',u,t0:performance.now(),max:t.length*150+5000};u.onstart=()=>{if(cur===h){h.s='on';h.said=1;voice.duck?.(.4)}};u.onend=u.onerror=()=>end(h);cur=h;speechSynthesis.speak(u);return h}
addEventListener('pagehide',()=>{try{hush();speechSynthesis.cancel()}catch(e){}});
