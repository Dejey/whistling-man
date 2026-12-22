// Spoken dialogue. Uses the voices built into the browser; every character gets their own voice, pitch and pace.
export const voice={on:true,vol:1,ok:typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined',duck:null};
const FEM=/zira|hazel|susan|heera|catherine|linda|eva\b|samantha|karen|moira|tessa|fiona|victoria|allison|ava|serena|kate|female|aria|jenny|michelle|sonia|libby|maisie|\bana\b|emma|natasha|clara|emily|amy|joanna|salli|kendra|nora|google us english|martha|nicky|flo\b|sandy|shelley|grandma|leah|luna|nancy|sara/i,
 ODD=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|fred/i;
// p pitch, r pace, v loudness, n voices to prefer when the browser has better ones
const M=(p,r,v,n,k=0)=>({g:'m',p,r,v,n,k}),F=(p,r,v,n,k=0)=>({g:'f',p,r,v,n,k});
const CAST={
 teddykid:F(1.62,1.04,1,/maisie|\bana\b/i,0),teddyteen:M(1.38,1,1,/thomas|eric|alfie/i,1),teddy:M(1.08,.98,1,/ryan|guy|daniel/i,1),nar:M(.98,.9,1,/ryan|guy|daniel/i,1),
 hanna:F(1.42,1.08,1,/libby|jenny|\bana\b/i,1),hannaold:F(1.12,.96,1,/libby|jenny|kate/i,1),mama:F(1.0,.95,1,/sonia|aria|serena/i,2),papa:M(.8,.92,1,/christopher|george|arthur/i,0),
 rusk:M(.62,.84,1,/thomas|steffan|oliver/i,2),dov:M(.55,.95,1,/roger|christopher|davis/i,0),biscuit:M(1.3,1.12,1,/connor|eric|liam|william/i,1),ines:F(.82,1.02,1,/clara|michelle|natasha/i,0),emil:M(1.24,.95,1,/brian|andrew|mitchell|luke/i,0),
 lotte:F(1.75,1.0,1,/\bana\b|maisie/i,1),lotteold:F(1.24,.93,1,/emma|ava|emily/i,2),sol:M(.9,1.1,1,/steffan|conrad|william/i,0),clerk:M(.86,1.08,1,/elliot|george|brian/i,1),woman:F(.7,.88,1,/nancy|emily|moira/i,0),folk:M(.66,.86,1,/arthur|george|elliot/i,1)};
const WHO=(id,look)=>!id?CAST.nar:id==='me'?CAST[/kid/.test(look)?'teddykid':/teen/.test(look)?'teddyteen':'teddy']:CAST[look==='hannaold'||look==='lotteold'?look:id]||CAST.sol;
let pool={m:[],f:[]},done=false;const nat=v=>/natural|premium|enhanced|neural/i.test(v.name);
function load(){if(!voice.ok)return;const L=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)&&!ODD.test(v.name));if(!L.length)return;const q=v=>(nat(v)?8:0)+(/en.GB/i.test(v.lang)?2:/en.(US|IE|AU)/i.test(v.lang)?1:0)+(/google/i.test(v.name)?1:0)+(v.localService?.5:0);L.sort((a,b)=>q(b)-q(a));pool.f=L.filter(v=>FEM.test(v.name));pool.m=L.filter(v=>!FEM.test(v.name));if(!pool.m.length)pool.m=L;if(!pool.f.length)pool.f=L;done=true;for(const k in CAST)CAST[k].V=null}
if(voice.ok){load();speechSynthesis.addEventListener?.('voiceschanged',load)}
function pick(c){if(c.V)return c.V;const L=pool[c.g],good=L.filter(nat),s=good.length?good:L;return c.V=s.find(v=>c.n.test(v.name))||s[c.k%Math.max(1,Math.min(3,s.length))]}
let cur=null,miss=0;
// returns a handle: s is 'wait', 'on' or 'end'
export function speak(id,look,text,o={}){if(!voice.on||!voice.ok||o.mute)return null;if(!done)load();if(!done)return null;const was=!!cur;hush();const c=WHO(id,look),V=pick(c),t=text.replace(/[\u2018\u2019]/g,"'").replace(/["\u201c\u201d*_]/g,'').trim();if(!/[a-z0-9]/i.test(t))return null;
 const u=new SpeechSynthesisUtterance(t),k=nat(V)?.45:1,sh=/!/.test(t),sad=(o.brow||0)<0;u.voice=V;u.lang=V.lang;const P=1+(c.p-1)*k;u.pitch=Math.max(.1,Math.min(2,P*(sh?1.06:sad?.95:1)));u.rate=Math.max(.6,Math.min(1.5,c.r*(sh?1.08:sad?.92:1)));u.volume=Math.max(0,Math.min(1,(o.vol??1)*c.v*voice.vol));
 const h={s:'wait',u,t0:performance.now(),max:t.length*150+5000};u.onstart=()=>{if(cur===h){h.s='on';h.said=1;miss=0;voice.duck?.(.35)}};u.onend=u.onerror=()=>{if(!h.said&&cur===h&&++miss>4)voice.ok=false;end(h)};cur=h;const go=()=>{if(cur!==h)return;try{speechSynthesis.resume();speechSynthesis.speak(u)}catch(e){end(h)}};was?setTimeout(go,45):go();return h}
function end(h){if(h.s==='end')return;h.s='end';if(cur===h){cur=null;voice.duck?.(1)}}
export function hush(){if(!cur)return;const h=cur;end(h);try{speechSynthesis.cancel()}catch(e){}}
// a browser that never answers must not hold up the story
export function busy(h){if(!h||h.s==='end')return false;const t=performance.now()-h.t0;if(h.s==='wait'&&t>2500||t>h.max){end(h);return false}return true}
addEventListener('pagehide',()=>{try{voice.ok&&speechSynthesis.cancel()}catch(e){}});
