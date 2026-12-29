// ===== Edit these when details are ready =====
const WEDDING = { date: "2027-02-07T10:00:00", venue: "NewLife SDA Church, Assin Fosu" };
// =============================================
const $=s=>document.querySelector(s);
const page=document.body.dataset.page;
document.querySelectorAll('[data-current-year]').forEach(el=>{el.textContent=String(new Date().getFullYear())});
document.querySelectorAll('.nav a').forEach(a=>{if(a.dataset.p===page)a.classList.add('active')});
// Finds each image, preferring the converted WebP files
document.querySelectorAll('img[data-base]').forEach(img=>{
  const exts=['webp','png','jpg','jpeg','WEBP','PNG','JPG','JPEG'];let i=0;
  const tryNext=()=>{if(i>=exts.length){img.classList.add('missing');return}img.src=img.dataset.base+'.'+exts[i++]};
  img.onerror=tryNext;tryNext();
});
const burger=$('#burger'),menu=$('#menu');
burger.onclick=()=>{const o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
if(page==='home'){
  if(WEDDING.venue)$('#wedding-venue').textContent=WEDDING.venue;
  if(WEDDING.date){
    const d=new Date(WEDDING.date);
    $('#wedding-date').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const box=$('#countdown');box.hidden=false;
    const tick=()=>{let s=Math.max(0,Math.floor((d-new Date())/1000));
      box.innerHTML=[['Days',86400],['Hours',3600],['Mins',60],['Secs',1]].map(([n,m])=>{const x=Math.floor(s/m);s-=x*m;return`<div><b>${x}</b>${n}</div>`}).join('')};
    tick();setInterval(tick,1000);
  }
  const ring=$('#ring'),dots=$('#dots'),count=$('#count'),lb=$('#lightbox'),lbi=lb.querySelector('img');
  const calm=false; // auto-rotate always on
  const imageExtensions=['webp','png','jpg','jpeg','WEBP','PNG','JPG','JPEG'];
  const findImage=base=>new Promise(resolve=>{const probe=new Image();let i=0;const next=()=>{if(i>=imageExtensions.length){resolve(null);return}probe.src=base+'.'+imageExtensions[i++]};probe.onload=()=>resolve(probe.src);probe.onerror=next;next()});
  const buildGallery=async()=>{
    const found=[];
    for(let i=1;i<=100;i++){const src=await findImage('images/photo'+i);if(src)found.push({number:i,src})}
    if(!found.length){count.textContent='No photos available';return}
    ring.innerHTML=found.map(photo=>`<figure><img src="${photo.src}" alt="Photoshoot ${photo.number}" draggable="false"></figure>`).join('');
    const figs=[...ring.children],n=figs.length;
    let pos=0,target=0,R=0,w=0,raf=0,timer=0,hover=false,moved=0,sx=0,sp=0,down=false,lastFrame=0;
    const mod=(a,b)=>((a%b)+b)%b,off=i=>mod(i-pos+n/2,n)-n/2;
    figs.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Photo '+(i+1));b.onclick=()=>goTo(i);dots.appendChild(b)});
    function layout(){const W=ring.clientWidth;w=Math.min(250,W*.44);const h=w*1.28;ring.style.height=(h+50)+'px';R=Math.min(w*1.45,W*.5);figs.forEach(f=>{f.style.width=w+'px';f.style.height=h+'px';f.style.margin=`${-h/2}px 0 0 ${-w/2}px`})}
    function render(){let best=0,bd=9;figs.forEach((f,i)=>{const d=off(i),t=d*2*Math.PI/n,c=Math.cos(t),k=(c+1)/2;f.style.transform=`translate3d(${R*Math.sin(t)}px,${(1-c)*22}px,${(c-1)*R*.8}px) rotateY(${-d*(360/n)*.6}deg) scale(${.6+.4*k*k})`;f.style.opacity=Math.max(0,Math.min(1,(c+.4)/.9));f.style.filter=`brightness(${.5+.5*k*k})`;f.style.zIndex=Math.round(c*100)+100;if(Math.abs(d)<bd){bd=Math.abs(d);best=i}});figs.forEach((f,i)=>f.classList.toggle('on',i===best));[...dots.children].forEach((b,i)=>b.classList.toggle('on',i===best));count.textContent=String(best+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')}
    function tick(now){const d=target-pos;if(Math.abs(d)<.001||calm){pos=target;render();raf=0;lastFrame=0;return}const dt=Math.min(32,lastFrame?now-lastFrame:16);lastFrame=now;pos+=d*(1-Math.exp(-dt/220));render();raf=requestAnimationFrame(tick)}
    const run=()=>{if(!raf){lastFrame=0;raf=requestAnimationFrame(tick)}};
    function auto(){clearInterval(timer);if(!calm)timer=setInterval(()=>{target+=1;run()},2000)}
    function go(k){target+=k;run();auto()}
    function goTo(i){const T=Math.round(target);target=T+mod(i-T+n/2,n)-n/2;run();auto()}
    $('#next').onclick=()=>go(1);$('#prev').onclick=()=>go(-1);ring.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});ring.addEventListener('pointerdown',e=>{down=true;moved=0;sx=e.clientX;sp=pos;target=pos});addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));if(moved>6){pos=target=sp-dx/(w*.75);render()}});addEventListener('pointerup',()=>{if(!down)return;down=false;if(moved>6){target=Math.round(target);run()}});
    let lightboxIndex=0,lightboxStartX=0;const showLightboxPhoto=i=>{lightboxIndex=mod(i,n);lbi.src=figs[lightboxIndex].querySelector('img').src;goTo(lightboxIndex);lb.classList.add('open')};const closeLightbox=()=>lb.classList.remove('open');const stepLightbox=delta=>showLightboxPhoto(lightboxIndex+delta);figs.forEach((f,i)=>f.onclick=()=>{if(moved>6)return;if(f.classList.contains('on'))showLightboxPhoto(i);else goTo(i)});$('#lightbox-prev').onclick=e=>{e.stopPropagation();stepLightbox(-1)};$('#lightbox-next').onclick=e=>{e.stopPropagation();stepLightbox(1)};lbi.onclick=e=>{e.stopPropagation();closeLightbox()};lb.onclick=closeLightbox;lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')stepLightbox(1);if(e.key==='ArrowLeft')stepLightbox(-1);if(e.key==='Escape')closeLightbox()});lb.addEventListener('touchstart',e=>{lightboxStartX=e.changedTouches[0].clientX},{passive:true});lb.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-lightboxStartX;if(Math.abs(dx)>40)stepLightbox(dx<0?1:-1)},{passive:true});
    const stage=$('.stage');stage.onmouseenter=()=>{hover=true;auto()};stage.onmouseleave=()=>{hover=false;auto()};addEventListener('resize',()=>{layout();render()});layout();render();auto();
  };
  buildGallery();
}
document.querySelectorAll('.rsvp-name').forEach(button=>button.onclick=()=>{
  const card=button.closest('.rsvp-card');
  document.querySelectorAll('.rsvp-card.open').forEach(other=>{if(other!==card){other.classList.remove('open');other.querySelector('.rsvp-name').setAttribute('aria-expanded','false')}});
  const open=card.classList.toggle('open');
  button.setAttribute('aria-expanded',String(open));
});
document.addEventListener('click',e=>{
  if(!e.target.closest('.rsvp-card')){
    document.querySelectorAll('.rsvp-card.open').forEach(card=>{card.classList.remove('open');card.querySelector('.rsvp-name').setAttribute('aria-expanded','false')});
  }
});
document.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{
  try{await navigator.clipboard.writeText($('#'+b.dataset.target).textContent.trim());b.textContent='Copied!';setTimeout(()=>b.textContent='Copy',1500)}catch(e){}
});

if(page==='programme'){
  const btn=$('#dl-btn'),st=$('#dl-status');
  const FILE='files/programme-outline.pdf',NAME='Appau-Ansah-Wedding-Programme.pdf';
  const save=url=>{const a=document.createElement('a');a.href=url;a.download=NAME;document.body.appendChild(a);a.click();a.remove()};
  btn.onclick=async()=>{
    btn.disabled=true;st.textContent='Preparing your download...';
    try{
      const r=await fetch(FILE);if(!r.ok)throw 0;
      const url=URL.createObjectURL(await r.blob());save(url);setTimeout(()=>URL.revokeObjectURL(url),2000);
    }catch(e){save(FILE)} // fallback (e.g. when opened directly from a folder)
    st.textContent='Download started. Check your Downloads folder.';
    btn.disabled=false;setTimeout(()=>st.textContent='',5000);
  };
}


// Rotating wedding verses
if(page==='home'){
  const verseBox=$('#verse-rotator');
  const verses=[
    '<p><strong>Matt. 19:6</strong> &ldquo;So they are no longer two, but one flesh. Therefore what God has joined together, let no one separate.&rdquo;</p>',
    '<p><strong>1 Corinthians 13:4-7</strong> &ldquo;Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It always protects, always trusts, always hopes, always perseveres.&rdquo;</p>',
    '<p><strong>Genesis 2:24</strong> &ldquo;That is why a man leaves his father and mother and is united to his wife, and they become one flesh.&rdquo;</p>',
    '<p><strong>Proverbs 31:10</strong> &ldquo;A wife of noble character who can find? She is worth far more than rubies.&rdquo;</p>'
  ];
  let verseIndex=0;
  const showVerse=()=>{
    verseBox.classList.remove('show');
    setTimeout(()=>{verseBox.innerHTML=verses[verseIndex];verseBox.classList.add('show');verseIndex=(verseIndex+1)%verses.length},220);
  };
  showVerse();
  setInterval(showVerse,7000);
}
