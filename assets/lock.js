/* Vertiqle Carpentry: a plan opens with a code. The drawings are locked in the files, the code is the only way to read them */
(()=>{
const S=document.currentScript,W=window,te=new TextEncoder(),td=new TextDecoder();
let T=W;try{while(T.parent!==T&&T.parent.document)T=T.parent}catch(e){}
const M=T.__vqm??={ls:{}},ls=(k,v)=>{if(v===undefined){try{return localStorage.getItem(k)??M.ls[k]??null}catch(e){return M.ls[k]??null}}if(v===null)delete M.ls[k];else M.ls[k]=v;try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const clean=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,''),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),un=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
const list=()=>{try{return JSON.parse(ls('vq-codes')||'[]')}catch(e){return[]}};
const make=async c=>{c=clean(c);const L=list(),o=L.find(e=>e.c===c);if(o)return o;const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('vertiqle-plans'),iterations:400000},await crypto.subtle.importKey('raw',te.encode(c),'PBKDF2',false,['deriveBits']),384));return{c,i:hex(b.slice(0,8)),k:hex(b.slice(16))}};
const keep=e=>ls('vq-codes',JSON.stringify([e,...list().filter(x=>x.i!==e.i)].slice(0,12)));
const aes=k=>crypto.subtle.importKey('raw',k,'AES-GCM',false,['decrypt']);
const plainOf=async(k,b)=>{b=new Uint8Array(b);return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))};
const read=async(k,b)=>new Response(new Blob([await plainOf(k,b)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const real=W.fetch.bind(W);
/* the key of one job, with one of the codes kept on this phone. null = none of them opens it */
const tryOne=async(root,e)=>{const r=await real(root+'k/'+e.i+'.bin?t='+Date.now(),{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw Error('net');return aes(await plainOf(await aes(un(e.k)),await r.arrayBuffer()))};
const keyOf=async root=>{const a=ls('vq-app-code');let L=list();if(a&&!L.some(e=>e.c===clean(a)))L=[...L,await make(a)];const last=ls('vq-last:'+root);L.sort((x,y)=>(y.i===last)-(x.i===last));for(const e of L){const k=await tryOne(root,e);if(k){ls('vq-last:'+root,e.i);return k}}return null};
const file=async(root,k,rel)=>{const r=await real(root+rel+'.vq',{cache:'no-cache'});if(!r.ok)throw Error('net');return read(k,await r.arrayBuffer())};
W.VQL={make,keep,clear:()=>{ls('vq-codes',null)},
 /* the text of a page, locked or not: used by the client app */
 page:async folder=>{const[top,...more]=folder.split('/'),root=new URL('../'+top+'/',location.href).href,rel=[...more,'index.html'].join('/');const r=await real(root+rel+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('net');const t=await r.text();if(!t.includes('data-vqlock'))return t;const k=await keyOf(root);if(!k)throw Error('none');return td.decode(await file(root,k,rel))}};
if(!S||S.dataset.vqlock===undefined)return;

/* ---- a locked page ---- */
const here=location.origin+location.pathname,root=new URL(S.dataset.vqlock||'./',here).href,rel=(here.endsWith('/')?here+'index.html':here).slice(root.length);
const open_=p=>/(^|\/)v\.txt$|\.(js|html|vq)$|\/$|\/k\//.test(p),TY={svg:'image/svg+xml',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf',dxf:'application/dxf',usdz:'model/vnd.usdz+zip'},ty=p=>TY[p.split('.').pop()]||'application/octet-stream';
const locked=u=>{try{const U=new URL(u,document.baseURI);return U.href.startsWith(root)&&!open_(U.pathname)?U:null}catch(e){return null}};
const early=[],hear=e=>early.push(e);addEventListener('message',hear);
const $=i=>document.getElementById(i);
const go=async k=>{
 let h=td.decode(await file(root,k,rel));
 const blob=async U=>URL.createObjectURL(new Blob([await file(root,k,U.href.split(/[?#]/)[0].slice(root.length))],{type:ty(U.pathname)}));
 const im=[...new Set([...h.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)].map(m=>m[1]))].map(s=>[s,locked(s)]).filter(q=>q[1]);
 const B=new Map(await Promise.all(im.map(async([s,U])=>[s,await blob(U).catch(()=>s)])));
 h=h.replace(/(<img\b[^>]*?\bsrc=")([^"]+)"/g,(m,a,s)=>a+(B.get(s)||s)+'"');
 W.fetch=(u,o)=>{const U=locked(typeof u==='string'?u:u.url||String(u));if(!U)return real(u,o);const p=U.pathname;U.pathname=p+'.vq';return real(U.href,o).then(async r=>r.ok?new Response(await read(k,await r.arrayBuffer()),{status:200,headers:{'content-type':ty(p)}}):r)};
 document.open();document.write(h);document.close();
 /* a drawing to open or to save */
 document.addEventListener('click',async e=>{const a=e.target.closest&&e.target.closest('a[href]'),U=a&&locked(a.getAttribute('href'));if(!U||e.defaultPrevented)return;e.preventDefault();const n=decodeURIComponent(U.pathname.split('/').pop()),dl=a.hasAttribute('download')||/\.dxf$/.test(n),ar=a.rel==='ar',w=dl||ar?null:open('','_blank');
  try{const u=await blob(U);if(w){w.location.replace(u);return}const x=document.createElement('a');x.href=u;if(ar){x.rel='ar';x.append(document.createElement('img'))}else if(dl)x.download=n;else{location.href=u;return}x.style.display='none';document.body.append(x);x.click();setTimeout(()=>x.remove(),4000)}catch(q){w&&w.close();alert('This drawing did not load. Check the internet and tap it again.')}},true);
 const late=()=>setTimeout(()=>{for(const e of early)W.dispatchEvent(new MessageEvent('message',{data:e.data,origin:e.origin,source:e.source}))},0);
 document.readyState==='complete'?late():addEventListener('load',late,{once:true})};
const CSS='@font-face{font-family:Montserrat;src:url(/app/montserrat.woff) format("woff");font-weight:100 900;font-display:swap}*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:500 16px/1.45 Montserrat,system-ui,sans-serif;color:#101820;background:#5cc8ff;-webkit-text-size-adjust:100%}#g{min-height:100dvh;display:grid;place-items:center;padding:20px 16px}#g form{width:100%;max-width:420px;background:#fff;border-radius:14px;padding:28px 22px 20px;display:grid;gap:14px}#g img{height:52px;display:block;margin:0 auto 4px}#g h1{margin:0;font-size:26px;line-height:1.1;font-weight:900;letter-spacing:-.02em;text-align:center}#g p{margin:0;color:#44505c;text-align:center}#g label{font-weight:700;margin-bottom:-6px}#g input{font:inherit;width:100%;min-height:54px;border:1.5px solid #8292a3;border-radius:6px;padding:0 14px;font-size:20px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}#g input::placeholder{text-transform:none;letter-spacing:0;color:#66727e;font-weight:500}#g button{font:inherit;min-height:52px;border:0;border-radius:999px;background:#d6262b;color:#fff;font-weight:800;cursor:pointer}#g button:disabled{opacity:.7}#say{color:#c01f24!important;font-weight:600}#say:empty{display:none}#g a{color:#0a3fc4;font-weight:700}:focus-visible{outline:3px solid #ffb300;outline-offset:2px}';
const ask=t=>{const st=document.createElement('style');st.textContent=CSS;document.head.append(st);document.body.innerHTML='<div id="g"><form autocomplete="off" novalidate><a class="vqsite" href="https://3d.vertiqlecarpentry.com/website/" target="_blank" rel="noopener"><img src="/assets/logo.svg" alt="Vertiqle Carpentry website"></a><h1>Your plan code</h1><p>These plans open with the code we sent you.</p><label for="code">Code</label><input id="code" inputmode="text" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="20" placeholder="12 letters and numbers"><p id="say" role="alert"></p><button id="enter">Open the plans</button><p>No code? Call <a href="tel:0450780364">0450 780 364</a></p></form></div>';$('say').textContent=t||'';
 document.querySelector('#g form').onsubmit=async e=>{e.preventDefault();const c=clean($('code').value),b=$('enter');if(c.length!==12){$('say').textContent='The code has 12 letters and numbers. Check it against our message.';$('code').focus();return}b.disabled=true;b.textContent='Opening';$('say').textContent='';
  try{const m=await make(c),k=await tryOne(root,m);if(!k){$('say').textContent='That code does not open these plans. Check it against our message.'}else{keep(m);ls('vq-last:'+root,m.i);await go(k);return}}catch(q){$('say').textContent=q.message==='net'||q.name==='TypeError'?'The plans did not load. Check your internet and try again.':'These plans did not open. Update your phone or browser and try again.'}b.disabled=false;b.textContent='Open the plans'};if(W===T)$('code').focus()};
const start=async()=>{if(!W.crypto||!crypto.subtle||!W.DecompressionStream){ask('This phone or browser is too old to open the plans. Update it and try again.');return}try{const k=await keyOf(root);if(k)await go(k);else ask()}catch(e){ask(e.message==='net'||e.name==='TypeError'?'The plans did not load. Check your internet, then load this page again.':'')}};
document.body?start():addEventListener('DOMContentLoaded',start,{once:true});
})();
