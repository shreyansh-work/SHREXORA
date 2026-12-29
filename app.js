(() => {
  const sections = [...document.querySelectorAll('.policy-section')];
  const links = [...document.querySelectorAll('#toc a')];
  const groups = [...document.querySelectorAll('.nav-group')];
  const progress = document.getElementById('progress');
  const toTop = document.getElementById('back-to-top');
  const sidebar = document.querySelector('.sidebar');
  const toggle = document.getElementById('contents-toggle');
  const search = document.getElementById('search');
  const clear = document.getElementById('clear-search');
  const status = document.getElementById('search-status');
  const nav = document.getElementById('toc');
  let activeId = '', scheduled = false, toastTimer;
  const mobile = () => window.matchMedia('(max-width: 900px)').matches;
  function setOpen(open) {
    sidebar.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.toggle-symbol').textContent = open ? '−' : '+';
  }
  toggle.addEventListener('click', () => setOpen(!sidebar.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && sidebar.classList.contains('open')) {setOpen(false);toggle.focus();}
  });
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? Math.min(100, Math.max(0,window.scrollY/max*100)) : 100)+'%';
    toTop.classList.toggle('visible', window.scrollY > 700);
    const offset = mobile() ? 166 : 130;
    let current = sections[0]; 
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) current = section;
      else break;
    }
    if (max > 0 && window.scrollY >= max-10) current=sections[sections.length-1];
    if(current.id!==activeId){
      activeId=current.id;
      for(const s of sections)s.classList.toggle('is-current',s===current);
      links.forEach(link=>{
        const isActive = link.getAttribute('href')==='#'+activeId;
        link.classList.toggle('active',isActive);
        if(isActive)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      });
      const link=links.find(l=>l.classList.contains('active'));
      if (!mobile() && !search.value.trim() && link) {
        const navRect=nav.getBoundingClientRect(),linkRect=link.getBoundingClientRect();
        if(linkRect.bottom>navRect.bottom-10)nav.scrollTop+=linkRect.bottom-navRect.bottom+26;
        else if(linkRect.top<navRect.top+10)nav.scrollTop-=navRect.top-linkRect.top+26;
      }
    }
    scheduled=false;
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{if(!mobile())setOpen(false);schedule()});
  links.forEach(link=>link.addEventListener('click',()=>{if(mobile())setOpen(false)}));
  document.querySelector('.print-button').addEventListener('click',()=>window.print());
  toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  function filter() {
    const q=search.value.trim().toLowerCase();
    let count=0;
    const words=q.split(/\s+/).filter(Boolean);
    sections.forEach((section,i)=>{
      const hay=(section.dataset.title+' '+section.textContent).toLowerCase();
      const match=words.every(word=>hay.includes(word));
      links[i].hidden=!match;
      if(match) count++;
    });
    groups.forEach(g=>g.hidden=![...g.querySelectorAll('a')].some(a=>!a.hidden));
    clear.hidden=!q;
    status.hidden=!q;
    status.textContent = count===0?'No matching sections. Try another term.':count+' matching '+(count===1?'section':'sections');
    if(q)nav.scrollTop=0;
  }
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      const match=links.find(l=>!l.hidden);
      if(match){ e.preventDefault();match.click(); }
    }
  });
  clear.addEventListener('click',()=>{search.value='';filter();search.focus()});
  function notify(message){
    const toast=document.getElementById('toast');
    toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toast.classList.remove('visible'),2200);
  }
  async function copy(text){
    try{
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw Error('copy unavailable');
      }
      notify('Copied to clipboard');
    }catch{notify('Unable to copy automatically. Please copy the text manually.')}
  }
  document.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',()=>copy(btn.dataset.copy)));
  document.querySelectorAll('[data-anchor]').forEach(btn=>btn.addEventListener('click',()=>{
    const url=new URL(location.href);url.hash=btn.dataset.anchor;copy(url.href);
  }));
  update();
})();
