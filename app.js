/* ===== G studio — engine + full-page rooms (offline, no API) ===== */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const root=document.documentElement;
const LS='G.v4'; let store={}; try{store=JSON.parse(localStorage.getItem(LS))||{}}catch(e){} store.data=store.data||{};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(store))}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dget=(k,d)=>store.data[k]!==undefined?store.data[k]:d, dset=(k,v)=>{store.data[k]=v;save()};
let toastT; const toast=m=>{const t=$('toast');t.textContent=m;t.classList.remove('hidden');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hidden'),1700)};

/* theme */
const setFont=(f,s)=>{root.style.setProperty('--disp',`'${f}'`);if(!s){store.font=f;save()}};
const setAccent=(c,c2,s)=>{root.style.setProperty('--accent',c);if(c2)root.style.setProperty('--accent2',c2);document.querySelectorAll('.dot').forEach(d=>d.classList.toggle('on',d.dataset.c===c));if(!s){store.accent=c;store.accent2=c2;save()}};
if(store.font){setFont(store.font,true);const fs=$('fontsel');if(fs)fs.value=store.font}
if(store.accent)setAccent(store.accent,store.accent2,true);
$('fontsel').onchange=e=>setFont(e.target.value);
$('dots').onclick=e=>{const d=e.target.closest('.dot');if(d)setAccent(d.dataset.c,d.dataset.c2)};

/* ticker */
const TICK=['DROP IT HOT','NEW ARRIVALS DAILY','STEAL THE LOOK','BUDGET = BANGER','MADE TO GO VIRAL','SHIP IT FAST','SELLS OUT FRIDAY','MAIN CHARACTER ENERGY'];
$('ticker').innerHTML=(TICK.concat(TICK)).map(t=>`<span>${t}</span><span class="star">✦</span>`).join('');

/* ============ content engine ============ */
const CATS=[
  {id:'beauty',k:['nail','lip','gloss','makeup','beauty','skincare','serum','blush','lash','brow','glow','cosmetic','mascara','press-on'],words:['glow','glass-skin','dewy','soft-glam'],benefit:['that glow-up everyone clocks','skin so good you skip the filter','your 5-min face-beat secret']},
  {id:'tech',k:['led','projector','light','fan','charger','cable','earbuds','speaker','gadget','phone','ring','usb','rgb','neon','lamp'],words:['plug-and-glow','dorm-core','desk-flex','setup'],benefit:['the vibe upgrade your room was missing','setup goals, unlocked','aesthetic AND actually useful']},
  {id:'fashion',k:['clip','clips','bag','tote','jewelry','earring','necklace','scrunchie','hat','sunglasses','accessor','charm','beanie','tee','hoodie','sock'],words:['fit-check','everyday-staple','low-key-iconic'],benefit:['the finishing touch your fit needed','compliments incoming','goes with literally everything']},
  {id:'home',k:['mug','candle','sticker','poster','plush','decor','blanket','cup','bottle','tumbler','keychain','organizer','plant'],words:['cozy-core','shelf-worthy','little-treat'],benefit:['the little treat that hits every time','cozy upgrade, big serotonin','shelf-worthy and you know it']},
  {id:'food',k:['snack','candy','drink','tea','coffee','matcha','chocolate','gummies','mixer','sauce','syrup'],words:['snack-attack','sip-sip','flavor-drop'],benefit:['the snack your FYP made you crave','flavor that breaks the algorithm','treat-yourself, certified']}
];
function detect(s){s=(s||'').toLowerCase();for(const c of CATS)if(c.k.some(w=>s.includes(w)))return c;return{id:'gen',words:['must-have','viral','iconic'],benefit:['the drop your feed keeps pushing','tiny price, loud flex','obsessed is an understatement']}}
const STOP=['the','a','an','for','with','and','my','your','cheap','new','to','in','on','of','best','cute','viral','affordable','summer','winter'];
const kw=s=>{const w=(s||'').toLowerCase().replace(/[₹$]\s?\d+/g,'').replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(x=>x&&!STOP.includes(x)&&x.length>1);return w.slice(-2).join(' ')||'drop'};
const priceOf=s=>{const m=(s||'').match(/[₹$]\s?\d+/);return m?m[0].replace(/\s/g,''):''};
const tc=s=>String(s).replace(/\b\w/g,c=>c.toUpperCase());
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function pickN(arr,n,seed){const a=arr.slice(),out=[];let h=Math.abs([...String(seed||Math.random())].reduce((x,c)=>(x*31+c.charCodeAt(0))|0,7))+1;while(out.length<n&&a.length){h=(h*1103515245+12345)&0x7fffffff;out.push(a.splice(h%a.length,1)[0])}return out}
const HEAD=['{P} for the {N}? say less.','the {N} your FYP won\u2019t shut up about','{N}, but make it a personality trait','tiny price. loud flex. meet the {N}.','this {N} is your villain-era starter pack','main-character {N} energy, unlocked','your sign to finally get the {N}','{N} so good it should be illegal','the {B} \u2014 now in your cart','warning: this {N} sells out fast','{N} > everything else you almost bought','add-to-cart bait, no regrets','the {N} that broke the group chat','it\u2019s giving {W}. it\u2019s giving iconic.','screenshot this {N} before it\u2019s gone','built for the {W} in you','run, don\u2019t walk, to this {N}','everyone\u2019s asking where you got the {N}'];
const TAG=['{N}: small thing, big feeling.','make it make sense. make it {N}.','{B}.','your daily dose of {W}.','{N}, on repeat.'];
const CAPS=['POV: you finally caved and grabbed the {N} \ud83d\ude2e\u200d\ud83d\udca8 {B}. link in bio before it sells out fr \u2728','no bc the {N} is actually changing my whole vibe \ud83e\udd7a {P} for {B}?? running not walking \ud83c\udfc3 tap the link','tell me why i need every color of this {N} \ud83d\udc40 it\u2019s giving {W}. restock alert is ON \u2014 cop yours \ud83d\udecd\ufe0f','your sign \u2728 the {N} everyone\u2019s asking about is back. {B}. don\u2019t say we didn\u2019t warn you \ud83d\udc85'];
const SMS=['{N} just dropped \ud83d\udc40 tap before it\u2019s gone \u2192','restock: the {N} is back. {P} only. go go go \u2192','psst \u2014 your {N} is waiting in cart. {B} \u2192'];
const fillP=(t,d)=>t.replace(/\{N\}/g,d.N).replace(/\{P\}/g,d.P||'this').replace(/\{B\}/g,d.B).replace(/\{W\}/g,d.W);
function bag(input){const c=detect(input);return{N:kw(input),P:priceOf(input),B:pickN(c.benefit,1,input+'b')[0],W:pickN(c.words,1,input+'w')[0],cat:c}}

const LESSONS=[
  {t:'Hooks that stop the scroll',m:'3 min · copy'},{t:'Price so it feels like a steal',m:'4 min · strategy'},
  {t:'Shoot product on a $0 budget',m:'5 min · design'},{t:'Captions people screenshot',m:'3 min · social'},
  {t:'Build hype before a launch',m:'4 min · growth'},{t:'Color combos that pop on feed',m:'3 min · design'}
];
const LTXT=[
`<h3>Why hooks matter</h3><p>People decide in <strong>under a second</strong> whether to keep watching. A great product with a weak first line just scrolls past.</p><h3>4 hooks that work</h3><ul><li><strong>The callout:</strong> "If you keep losing your claw clips\u2026" beats "Check out our clips."</li><li><strong>The bold claim:</strong> "This $4 clip held my thick hair 12 hours." Numbers = believable.</li><li><strong>The pattern break:</strong> start mid-action. "So I returned all my other clips, here\u2019s why\u2026"</li><li><strong>The curiosity gap:</strong> "Why does no one talk about this?"</li></ul><h3>Try today</h3><p>Write <strong>5 first lines</strong> for one product. Post the boldest.</p>`,
`<h3>Price = perceived value</h3><p>Cheap isn\u2019t the problem \u2014 <strong>feeling cheap</strong> is.</p><h3>Tactics</h3><ul><li><strong>Anchor it:</strong> "Others charge \u20b9600. Ours is \u20b9199."</li><li><strong>Cost-per-use:</strong> "\u20b9199 for 100+ uses = basically free."</li><li><strong>Bundle up:</strong> 3-for-\u20b9499 lifts your average order.</li><li><strong>Keep the 9s:</strong> \u20b9199 reads way cheaper than \u20b9200.</li></ul><h3>Try today</h3><p>Add a <strong>"compare at"</strong> price next to yours.</p>`,
`<h3>You don\u2019t need a studio</h3><p>Phone + daylight + one clean surface beats a stiff expensive shoot. Gen-Z trusts <strong>real over polished</strong>.</p><h3>The $0 kit</h3><ul><li><strong>Window light:</strong> free softbox.</li><li><strong>One color background:</strong> a \u20b950 poster sheet.</li><li><strong>Hands in frame:</strong> shows scale + life.</li><li><strong>Burst + pick:</strong> shoot 30, keep 3.</li></ul><h3>Try today</h3><p>Reshoot your best-seller with <strong>window light + a hand in frame</strong>.</p>`,
`<h3>Screenshot-worthy = shareable</h3><p>Screenshotted captions earn free reach. Aim for <strong>save-able lines</strong>.</p><h3>Formulas</h3><ul><li><strong>The confession:</strong> "I have 4 of these and regret nothing."</li><li><strong>The mini-list:</strong> "3 reasons this is in my cart again \u2192"</li><li><strong>The plot twist:</strong> flip the last line.</li><li><strong>One CTA only.</strong></li></ul><h3>Try today</h3><p>End your next caption with <strong>one CTA</strong> + one question.</p>`,
`<h3>Hype is built, not hoped for</h3><p>A launch with no warm-up flops. Spend the week <strong>before</strong> building anticipation.</p><h3>7-day runway</h3><ul><li><strong>Day 7-5:</strong> tease a detail.</li><li><strong>Day 4-2:</strong> "comment for the early link."</li><li><strong>Day 1:</strong> countdown stories.</li><li><strong>Drop day:</strong> DM the early list first.</li></ul><h3>Try today</h3><p>Pick a drop date and <strong>post one teaser</strong>.</p>`,
`<h3>Color stops the scroll</h3><p>The right palette makes a cheap product look intentional. Pick <strong>2-3 colors and commit</strong>.</p><h3>Combos that pop</h3><ul><li><strong>Warm sunset:</strong> coral + tangerine + butter.</li><li><strong>Pop punch:</strong> hot pink + electric blue + lime.</li><li><strong>Soft cosmic:</strong> lavender + mint + cream.</li><li><strong>Rule:</strong> one background, one contrast, one accent.</li></ul><h3>Try today</h3><p>Rebuild one post in <strong>just 3 colors</strong>.</p>`
];
const TIPS=['Start with the boldest version \u2014 you can soften later.','Be specific: numbers and names beat vague adjectives.','Show it in real life, not just on white.','One clear CTA always beats three.','Test two versions, let data pick.'];

/* fake "thinking" delay for feel */
const wait=()=>new Promise(r=>setTimeout(r,260+Math.random()*340));

/* ============ page shell ============ */
const page=$('page');
function openPage(ico,title,blurb,html){
  $('pgIc').innerHTML=`<i class="ti ${ico}"></i>`; $('pgTitle').textContent=title; $('pgBlurb').textContent=blurb;
  $('pgBody').innerHTML=html; page.classList.add('open'); page.scrollTop=0; document.body.style.overflow='hidden';
  history.pushState({room:title},''); 
}
function closePage(){page.classList.remove('open');document.body.style.overflow=''}
$('backBtn').onclick=()=>{history.back()};
window.addEventListener('popstate',()=>{if(page.classList.contains('open'))closePage()});
function copyWire(scope){scope.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b){navigator.clipboard&&navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied ✓')}})}
function loading(el,m){el.innerHTML=`<div class="loading"><span class="spinner"></span> ${m||'Cooking…'}</div>`}

/* ============ BANNER ============ */
const VIBES=[{n:'Sunset Groove',p:['#FF5630','#FFC83D','#FFD9C0','#E58CA6']},{n:'Pop Punch',p:['#FF3D9A','#2F5BFF','#FFE08A','#FF8AC2']},{n:'Cosmic Candy',p:['#9A5BFF','#28E0C4','#FFE08A','#FF6FA5']},{n:'Hot Citrus',p:['#FF6A2B','#FFCE2E','#FFE8C2','#7CD6A0']},{n:'Y2K Chrome',p:['#B9C6D6','#9A5BFF','#A9D6FF','#FF8AC2']}];
const SIZES=[{k:'sq',l:'Post 1:1',w:600,h:600},{k:'story',l:'Story 9:16',w:360,h:640},{k:'wide',l:'Banner 16:9',w:700,h:394}];
function sparkP(x,y,s){return `<path d="M${x} ${y-s} C${x} ${y-s*.3} ${x+s*.3} ${y} ${x+s} ${y} C${x+s*.3} ${y} ${x} ${y+s*.3} ${x} ${y+s} C${x} ${y+s*.3} ${x-s*.3} ${y} ${x-s} ${y} C${x-s*.3} ${y} ${x} ${y-s*.3} ${x} ${y-s} Z" fill="#fff" opacity=".95"/>`}
function bannerSVG(o){
  const w=o.w,h=o.h,p=o.pal,id='g'+Math.floor(Math.random()*1e6);
  const disp=getComputedStyle(root).getPropertyValue('--disp').replace(/['"]/g,'').trim()||'Fredoka';
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${disp},sans-serif">`;
  s+=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient><clipPath id="c${id}"><rect width="${w}" height="${h}" rx="20"/></clipPath></defs>`;
  s+=`<g clip-path="url(#c${id})"><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
  const L=o.layout||0;
  if(L===0){s+=`<path d="M${w*.5-w*.34} ${h*.62} A ${w*.34} ${w*.34} 0 0 1 ${w*.5+w*.34} ${h*.62} Z" fill="${p[3]}" opacity=".5"/><circle cx="${w*.5}" cy="${h*.4}" r="${h*.16}" fill="${p[3]}"/><circle cx="${w*.5}" cy="${h*.4}" r="${h*.16}" fill="none" stroke="#170F2E" stroke-width="3" opacity=".4"/>`}
  else if(L===1){s+=`<path d="M0 ${h*.58} C ${w*.3} ${h*.46} ${w*.5} ${h*.74} ${w*.75} ${h*.62} S ${w} ${h*.56} ${w} ${h*.6} L ${w} ${h} L0 ${h} Z" fill="${p[3]}" opacity=".55"/><circle cx="${w*.7}" cy="${h*.32}" r="${h*.13}" fill="${p[3]}"/>`}
  else{let ck='';for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2===0)ck+=`<rect x="${i*w/6}" y="${h-(j+1)*h*.09}" width="${w/6}" height="${h*.09}" fill="#170F2E" opacity=".18"/>`;s+=ck+`<circle cx="${w*.78}" cy="${h*.3}" r="${h*.14}" fill="${p[3]}"/>`}
  s+=sparkP(w*.16,h*.22,h*.045)+sparkP(w*.84,h*.28,h*.05)+sparkP(w*.73,h*.15,h*.03);
  if(o.price)s+=`<g transform="translate(${w*.8},${h*.15}) rotate(-8)"><rect x="-46" y="-22" width="92" height="44" rx="22" fill="#170F2E"/><text x="0" y="7" fill="#fff" font-size="22" font-weight="700" text-anchor="middle">${esc(o.price)}</text></g>`;
  const head=(o.head||'NEW DROP').toUpperCase();
  s+=`<g transform="translate(${w*.5},${h*.73})"><rect x="-${w*.43}" y="-27" width="${w*.86}" height="54" rx="27" fill="#170F2E" opacity=".92"/><text x="0" y="8" fill="#fff" font-size="${w>500?25:20}" font-weight="700" text-anchor="middle">${esc(head.length>36?head.slice(0,34)+'…':head)}</text></g>`;
  s+=`<text x="${w*.5}" y="${h*.89}" fill="#170F2E" font-size="${w>500?32:24}" font-weight="700" text-anchor="middle">${esc((o.name||'').slice(0,24))}</text>`;
  s+=`<g transform="translate(28,28) rotate(-6)"><rect x="-4" y="-4" width="40" height="40" rx="12" fill="#170F2E"/><text x="16" y="26" fill="#fff" font-size="24" font-weight="700" text-anchor="middle">G</text></g></g></svg>`;
  return s;
}
function bannerCopy(input){const d=bag(input);let head=cap1(fillP(pickN(HEAD,1,input)[0],d)).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,'').replace(/\s+/g,' ').trim();if(head.length>34)head=head.slice(0,33).trim()+'…';return{name:tc(d.N).slice(0,22),head:head||(tc(d.N)+' — out now'),price:d.P}}
function roomBanner(seed){
  let vibe=0;
  openPage('ti-photo-star','Banner Studio','SKU in → post, story & banner out.',`
    <div class="field"><label>1 · Your product / SKU</label><textarea class="inp" id="bs-in" rows="2" placeholder="e.g. Y2K butterfly claw clips, pastel, ₹199">${esc(seed||'')}</textarea></div>
    <div class="field"><label>2 · Pick a vibe</label><div class="chips" id="bs-vibes">${VIBES.map((v,i)=>`<button class="chip${i===0?' on':''}" data-v="${i}">${v.n}</button>`).join('')}</div></div>
    <button class="btn" id="bs-go" style="width:100%"><i class="ti ti-sparkles"></i> Generate banners</button>
    <div class="section-tag" id="bs-tag" style="display:none">your creatives</div>
    <div class="bs-grid" id="bs-out"></div>`);
  $('bs-vibes').onclick=e=>{const b=e.target.closest('[data-v]');if(b){vibe=+b.dataset.v;[...$('bs-vibes').children].forEach(c=>c.classList.remove('on'));b.classList.add('on')}};
  async function run(){
    const input=$('bs-in').value.trim()||'a cute gen-z product',out=$('bs-out');
    loading(out,'Writing banner copy…'); await wait();
    const c=bannerCopy(input),pal=VIBES[vibe].p; $('bs-tag').style.display='';
    out.innerHTML=SIZES.map((sz,i)=>`<div class="bs-card"><div class="bs-label">${sz.l}</div><div class="bs-frame">${bannerSVG({w:sz.w,h:sz.h,pal,name:c.name,head:c.head,price:c.price,layout:i})}</div><button class="btn dark bs-dl" style="width:100%;margin-top:10px"><i class="ti ti-download"></i> Download</button></div>`).join('')+`<button class="btn ghost" id="bs-regen" style="grid-column:1/-1"><i class="ti ti-refresh"></i> New version</button>`;
    $('bs-regen').onclick=run;
    out.querySelectorAll('.bs-dl').forEach(btn=>btn.onclick=()=>{const svg=btn.parentNode.querySelector('svg').outerHTML;const b=new Blob([svg],{type:'image/svg+xml'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='G-banner.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);toast('Downloaded ✓')});
  }
  $('bs-go').onclick=run; if(seed)run();
}

/* ============ COPY ============ */
function roomCopy(seed){
  const s=dget('copy',{});
  openPage('ti-pencil','Copy Desk','Pro copy, your words. Edit anything, save it.',`
    <div class="field"><label>What are you selling?</label><textarea class="inp" id="cd-in" rows="2" placeholder="Describe the product, audience & vibe">${esc(seed||s.input||'')}</textarea></div>
    <button class="btn" id="cd-go" style="width:100%"><i class="ti ti-sparkles"></i> Write my copy</button>
    <div class="out" id="cd-out"></div>`);
  if(s.html){$('cd-out').innerHTML=s.html;wire()}
  function wire(){copyWire($('cd-out'));const bn=$('cd-banner');if(bn)bn.onclick=()=>roomBanner($('cd-in').value.trim())}
  async function run(){
    const input=$('cd-in').value.trim()||'this product',out=$('cd-out');loading(out,'Writing scroll-stopping copy…');await wait();
    const d=bag(input),li=a=>a.map(x=>`<li><span>${esc(x)}</span><button class="cp" data-copy="${esc(x)}"><i class="ti ti-copy"></i></button></li>`).join('');
    out.innerHTML=`<div class="section-tag">the goods</div>
      <div class="card"><h4>Tagline</h4><div class="big" contenteditable="true">${esc(cap1(fillP(pickN(TAG,1,input+'t')[0],d)))}</div></div>
      <div class="grid2"><div class="card"><h4>Headlines ×5</h4><ul>${li(pickN(HEAD,5,input).map(h=>cap1(fillP(h,d))))}</ul></div>
      <div class="card"><h4>Captions ×2</h4><ul>${li(pickN(CAPS,2,input+'c').map(c=>fillP(c,d)))}</ul></div></div>
      <div class="card"><h4>SMS blast</h4><p contenteditable="true">${esc(fillP(pickN(SMS,1,input+'s')[0],d))}</p></div>
      <button class="btn dark" id="cd-banner" style="width:100%"><i class="ti ti-photo-star"></i> Turn this into a banner →</button>`;
    wire(); dset('copy',{input,html:out.innerHTML});
  }
  $('cd-go').onclick=run; if(seed)run();
}

/* ============ IDEAS ============ */
function roomIdeas(seed){
  openPage('ti-bulb','Idea Lab','6 bold, doable concepts in seconds.',`
    <div class="row"><input class="inp" id="id-in" style="flex:1" placeholder="A product, niche or trend" value="${esc(seed||'')}"><button class="btn" id="id-go"><i class="ti ti-bolt"></i> Ideas</button></div>
    <div class="section-tag">fresh concepts</div><div class="grid2 out" id="id-out"></div>`);
  async function run(){
    const input=$('id-in').value.trim()||'viral gen-z product',out=$('id-out');loading(out,'Cooking up concepts…');await wait();
    const d=bag(input),fmts=pickN(['TikTok POV skit','UGC unboxing','before/after reveal','green-screen review','aesthetic flat-lay reel','duet with a trend','day-in-the-life','ASMR close-up','3-reasons list','restock countdown'],6,input);
    out.innerHTML=pickN(HEAD,6,input+'i').map((h,i)=>`<div class="card"><h4>${esc(fmts[i])}</h4><div class="big" style="font-size:19px">${esc(tc(d.N)+' · '+pickN(d.cat.words,1,input+i)[0])}</div><p class="muted" style="margin-top:4px">${esc(cap1(fillP(h,d)))}</p><div style="display:flex;gap:8px;margin-top:10px"><button class="iconbtn" data-copy="${esc(cap1(fillP(h,d)))}"><i class="ti ti-copy"></i></button><button class="iconbtn acc" data-bn="${esc(input)}"><i class="ti ti-photo-star"></i></button></div></div>`).join('');
    copyWire(out);out.querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>roomBanner(b.getAttribute('data-bn')));
  }
  $('id-go').onclick=run; run();
}

/* ============ DESIGN ============ */
function roomDesign(seed){
  openPage('ti-palette','Design Lab','Art direction for your drop.',`
    <div class="row"><input class="inp" id="dl-in" style="flex:1" placeholder="Product / vibe" value="${esc(seed||'')}"><button class="btn" id="dl-go"><i class="ti ti-color-swatch"></i> Direct</button></div>
    <div class="out" id="dl-out"></div>`);
  async function run(){
    const input=$('dl-in').value.trim()||'pastel gen-z product',out=$('dl-out');loading(out,'Art directing…');await wait();
    const v=pickN(VIBES,1,input)[0],d=bag(input);
    const shots=pickN(['Float on a wavy gradient with sparkles','Flat-lay on a warped checkerboard','Hand-held with 70s cloud shapes','Macro close-up, glossy droplets','Through a retro arch with a setting sun'],3,input);
    const sw=v.p.map(h=>`<button class="chip" data-copy="${h}" style="background:${h};color:#fff;border-color:#170F2E">${h}</button>`).join('');
    out.innerHTML=`<div class="section-tag">your direction</div>
      <div class="card"><h4>Palette · ${esc(v.n)}</h4><div class="chips" style="margin-bottom:6px">${sw}</div></div>
      <div class="grid2"><div class="card"><h4>Type</h4><p>${esc(pickN(['Chunky rounded display + clean grotesk body','Retro groovy serif + tidy sans','Bold condensed caps + friendly rounded'],1,input)[0])}</p></div>
      <div class="card"><h4>Signature motif</h4><p>${esc(pickN(['sparkles + 70s sun','wavy checkerboard','groovy arches','puffy clouds + stars'],1,input)[0])}</p></div></div>
      <div class="card"><h4>Hero shots</h4><ul>${shots.map(s=>`<li>• ${esc(s)}</li>`).join('')}</ul></div>
      <button class="btn dark" id="dl-bn" style="width:100%"><i class="ti ti-photo-star"></i> Make a banner with this →</button>`;
    copyWire(out);$('dl-bn').onclick=()=>roomBanner(input);
  }
  $('dl-go').onclick=run; run();
}

/* ============ SKU ============ */
function roomSku(){
  const list=dget('sku',[]);
  openPage('ti-package','SKU Stories','Your catalog, with selling copy + one-tap banners.',`
    <div class="card" style="box-shadow:4px 4px 0 var(--ink)"><div class="row"><input class="inp" id="sk-name" style="flex:1" placeholder="Product name"><input class="inp" id="sk-price" placeholder="₹/$" style="max-width:100px"><button class="btn" id="sk-add"><i class="ti ti-plus"></i> Add</button></div></div>
    <div class="section-tag">your products</div><div class="out" id="sk-list"></div>`);
  function draw(){
    $('sk-list').innerHTML=list.length?list.map((s,i)=>`<div class="sku"><div class="sku-top"><b>${esc(s.name)}</b><span class="sku-price">${esc(s.price||'')}</span><button class="iconbtn acc" data-bn="${i}"><i class="ti ti-photo-star"></i></button><button class="iconbtn" data-x="${i}"><i class="ti ti-x"></i></button></div><div class="muted">${s.loading?'<span class="spinner" style="width:15px;height:15px;border-width:2px"></span> writing…':esc(s.story||'')}</div></div>`).join(''):'<div class="muted">No products yet — add one above ↑</div>';
    $('sk-list').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{list.splice(+b.dataset.x,1);dset('sku',list);draw()});
    $('sk-list').querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{const s=list[+b.dataset.bn];roomBanner(s.name+(s.price?' '+s.price:''))});
  }
  draw();
  $('sk-add').onclick=async()=>{
    const n=$('sk-name').value.trim();if(!n)return;const price=$('sk-price').value.trim();
    const it={name:n,price,story:'',loading:true};list.push(it);$('sk-name').value='';$('sk-price').value='';draw();await wait();
    const d=bag(n+' '+price),op=pickN(['Meet your new everyday obsession.','The one you\u2019ll keep reaching for.','Small upgrade, ridiculous payoff.','Consider this your sign.'],1,n)[0];
    it.story=op+' '+cap1(d.B)+' — '+fillP(pickN(['{N} that just works, every time.','{N} built like a staple, priced like a treat.','the kind of {N} that earns a permanent spot.'],1,n+'k')[0],d)+'.';
    it.loading=false;dset('sku',list);draw();
  };
}

/* ============ ACADEMY ============ */
function roomAcademy(){
  const done=dget('academy',{});
  openPage('ti-school','Academy','Real lessons + a tutor you can ask anything.',`
    <div id="ac-wrap"></div>`);
  function drawList(){
    $('ac-wrap').innerHTML=`<div class="section-tag">pick a lesson</div><div class="les-grid" id="ac-list"></div>`;
    $('ac-list').innerHTML=LESSONS.map((l,i)=>`<button class="lesson ${done[i]?'done':''}" data-i="${i}"><span class="lnum">0${i+1}</span><div class="meta">${esc(l.m)}</div><h4>${esc(l.t)}</h4></button>`).join('');
    $('ac-list').querySelectorAll('.lesson').forEach(el=>el.onclick=()=>drawLesson(+el.dataset.i));
  }
  async function drawLesson(i){
    const l=LESSONS[i];
    $('pgTitle').textContent=l.t; $('pgBlurb').textContent='Your tutor Mochi explains — then quiz it.';
    const wrap=$('ac-wrap'); loading(wrap,'Mochi is writing this lesson…'); await wait();
    wrap.innerHTML=`<button class="btn ghost" id="le-back" style="margin-bottom:14px"><i class="ti ti-arrow-left"></i> All lessons</button>
      <div class="card les-content">${LTXT[i]}</div>
      <button class="btn ${done[i]?'ghost':'lime'}" id="le-done" style="width:100%;margin-top:12px"><i class="ti ti-circle-check"></i> ${done[i]?'Completed ✓':'Mark complete'}</button>
      <div class="section-tag">ask mochi</div>
      <div class="row"><input class="inp" id="le-q" style="flex:1" placeholder="e.g. give me an example for my product"><button class="btn" id="le-ask"><i class="ti ti-send"></i></button></div>
      <div class="out" id="le-ans"></div>`;
    $('le-back').onclick=()=>{$('pgTitle').textContent='Academy';$('pgBlurb').textContent='Real lessons + a tutor you can ask anything.';drawList()};
    $('le-done').onclick=()=>{done[i]=!done[i];dset('academy',done);toast(done[i]?'Nice — completed! 🎉':'Marked undone');const b=$('le-done');b.innerHTML=`<i class="ti ti-circle-check"></i> ${done[i]?'Completed ✓':'Mark complete'}`;b.className=`btn ${done[i]?'ghost':'lime'}`;b.style.width='100%';b.style.marginTop='12px'};
    async function ask(){const q=$('le-q').value.trim();if(!q)return;const a=$('le-ans');loading(a,'Mochi is thinking…');await wait();const d=bag(q);a.innerHTML=`<div class="card"><p>${esc(pickN(TIPS,1,q)[0])} For your case: ${esc(cap1(d.B))} — lead with that and keep it specific.</p></div>`}
    $('le-ask').onclick=ask;$('le-q').addEventListener('keydown',e=>{if(e.key==='Enter')ask()});
  }
  drawList();
}

/* ============ WIREFRAME ============ */
function roomWire(){
  const blocks=dget('wire',['Hero','Product grid','Footer CTA']);
  const IC={'Hero':'ti-photo','Product grid':'ti-grid-dots','Big quote':'ti-quote','Feature row':'ti-layout-columns','Reviews':'ti-star','Email signup':'ti-mail','FAQ':'ti-help','Footer CTA':'ti-rocket'};
  openPage('ti-layout-2','Wireframe','Stack a landing page. Auto-fill from a product.',`
    <div class="card"><div class="field" style="margin:0"><label>Auto-build from a product</label><div class="row"><input class="inp" id="wf-in" style="flex:1" placeholder="What's the page selling?"><button class="btn" id="wf-ai"><i class="ti ti-sparkles"></i> Suggest</button></div></div></div>
    <div class="section-tag">add sections</div><div class="chips" id="wf-pal">${['Hero','Product grid','Big quote','Feature row','Reviews','Email signup','FAQ','Footer CTA'].map(b=>`<button class="chip" data-b="${b}">+ ${b}</button>`).join('')}</div>
    <div class="section-tag">your page</div><div id="wf-canvas"></div>`);
  function draw(){
    $('wf-canvas').innerHTML=blocks.length?blocks.map((b,i)=>`<div class="block"><span class="bi"><i class="ti ${IC[b]||'ti-square'}"></i></span><span class="bn">${esc(b)}</span><span class="bctrl"><button data-up="${i}" ${i===0?'disabled':''}><i class="ti ti-chevron-up"></i></button><button data-dn="${i}" ${i===blocks.length-1?'disabled':''}><i class="ti ti-chevron-down"></i></button><button data-del="${i}"><i class="ti ti-x"></i></button></span></div>`).join(''):'<div class="muted">Add a section to start.</div>';
    dset('wire',blocks);
    $('wf-canvas').querySelectorAll('[data-up]').forEach(x=>x.onclick=()=>{const i=+x.dataset.up;[blocks[i-1],blocks[i]]=[blocks[i],blocks[i-1]];draw()});
    $('wf-canvas').querySelectorAll('[data-dn]').forEach(x=>x.onclick=()=>{const i=+x.dataset.dn;[blocks[i+1],blocks[i]]=[blocks[i],blocks[i+1]];draw()});
    $('wf-canvas').querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{blocks.splice(+x.dataset.del,1);draw()});
  }
  draw();
  $('wf-pal').onclick=e=>{const b=e.target.closest('[data-b]');if(b){blocks.push(b.dataset.b);draw()}};
  $('wf-ai').onclick=async()=>{const input=$('wf-in').value.trim();if(!input)return;toast('Designing page…');await wait();const d=bag(input);const base=['Hero',(d.cat.id==='fashion'||d.cat.id==='beauty')?'Reviews':'Feature row','Product grid','Big quote','Email signup','FAQ','Footer CTA'];blocks.length=0;base.forEach(s=>blocks.push(s));draw();toast('Page drafted ✓')};
}

/* ============ LAUNCH ============ */
function roomLaunch(seed){
  let tasks=dget('launch',[{t:'Lock product & price',d:true},{t:'Write & approve copy',d:false},{t:'Make the banners',d:false},{t:'Build landing page',d:false},{t:'Schedule teasers',d:false},{t:'Go live 🚀',d:false}]);
  openPage('ti-rocket','Launch Pad','An AI plan + a live checklist.',`
    <div class="card"><div class="field" style="margin:0"><label>Generate a plan for…</label><div class="row"><input class="inp" id="lp-in" style="flex:1" placeholder="Your launch in a line" value="${esc(seed||'')}"><button class="btn" id="lp-ai"><i class="ti ti-sparkles"></i> Plan it</button></div></div></div>
    <div class="section-tag">progress</div><div class="prog"><div id="lp-bar"></div></div><div id="lp-list"></div>
    <div class="row" style="margin-top:8px"><input class="inp" id="lp-add-in" style="flex:1" placeholder="Add a task"><button class="btn" id="lp-add"><i class="ti ti-plus"></i></button></div>`);
  function draw(){
    $('lp-list').innerHTML=tasks.map((t,i)=>`<label class="task"><input type="checkbox" data-i="${i}" ${t.d?'checked':''}><span class="${t.d?'done':''}">${esc(t.t)}</span></label>`).join('');
    const done=tasks.filter(t=>t.d).length;$('lp-bar').style.width=Math.round(done/Math.max(tasks.length,1)*100)+'%';dset('launch',tasks);
    $('lp-list').querySelectorAll('input').forEach(c=>c.onchange=()=>{tasks[+c.dataset.i].d=c.checked;draw()});
  }
  draw();
  $('lp-add').onclick=()=>{const v=$('lp-add-in').value.trim();if(v){tasks.push({t:v,d:false});$('lp-add-in').value='';draw()}};
  $('lp-ai').onclick=async()=>{const input=$('lp-in').value.trim();if(!input)return;toast('Building plan…');await wait();tasks=['Lock product & price','Write hero copy','Shoot 3 product photos','Generate banners','Build landing page','Set up checkout','Tease for 5 days','Email + SMS the list','Go live','Reply to every comment day 1'].map(t=>({t,d:false}));draw();toast('Plan ready ✓')};
}

const ROOMS={banner:roomBanner,copy:roomCopy,ideas:roomIdeas,design:roomDesign,sku:roomSku,academy:roomAcademy,wire:roomWire,launch:roomLaunch};
document.querySelectorAll('[data-room]').forEach(el=>el.onclick=()=>{const f=ROOMS[el.dataset.room];if(f)f()});
$('cmdGo').onclick=()=>{const v=$('cmd').value.trim();roomCopy(v||'')};
$('cmd').addEventListener('keydown',e=>{if(e.key==='Enter')$('cmdGo').click()});
$('footGo').onclick=()=>{const v=$('cmd').value.trim();roomBanner(v||'')};

/* service worker */
if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
})();
