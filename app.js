(function(){
'use strict';
/* ---------- Datos ---------- */
const MODS={1:'Educación y ética ciudadana',2:'Licencia Nacional de Conducir',3:'El vehículo: elementos y sistemas de seguridad',4:'Reglas para una conducción eficiente',5:'La conducción: principios generales',6:'Velocidades permitidas',7:'Señales viales',8:'Condiciones psicofísicas del conductor',9:'Responsabilidades y deberes del conductor',10:'Prohibiciones y régimen de sanciones',11:'Frecuentes de examen y actualizaciones',12:'Señales con imagen'};
const LAMINAS=[[94,'Velocidades máximas y mínimas'],[97,'Demarcación horizontal'],[98,'Flechas y otras marcas'],[99,'Marcas de estacionamiento'],[100,'Semáforos'],[101,'Categorías de señales'],[102,'Reglamentarias: prohibición'],[103,'Reglamentarias: restricción'],[104,'Reglamentarias: prioridad'],[105,'Reglamentarias: fin de la prescripción'],[106,'Preventivas: máximo peligro'],[107,'Preventivas: características de la vía'],[108,'Preventivas: riesgo eventual'],[109,'Preventivas: anticipo de otros dispositivos'],[110,'Fin de la prevención'],[111,'Informativas: nomenclatura y destinos'],[112,'Informativas: características de la vía'],[113,'Turismo y servicios'],[114,'Marcas longitudinales'],[115,'Marcas especiales'],[116,'Transitorias: prevención'],[117,'Transitorias: información']];
const ALL=[];
Object.keys(window.QPARTS).forEach(m=>window.QPARTS[m].forEach((r,i)=>ALL.push({id:m+'.'+i,m:+m,q:r[0],a:r[1],w:r[2],e:r[3],p:r[4],f:r[5]||'',img:r[6]||null})));
const BY={};ALL.forEach(q=>{(BY[q.m]=BY[q.m]||[]).push(q)});
const MODKEYS=Object.keys(MODS).map(Number).filter(k=>BY[k]);

/* ---------- Estado persistente ---------- */
const KEY='registrolingo.v1';
let S={streak:0,lastDay:'',xp:0,st:{},hist:[]};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r));}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function yesterday(){const d=new Date(Date.now()-864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function bumpStreak(){const t=today();if(S.lastDay===t)return;S.streak=(S.lastDay===yesterday())?S.streak+1:1;S.lastDay=t;}
function record(q,ok){const s=S.st[q.id]||(S.st[q.id]={ok:0,ko:0,last:-1});if(ok){s.ok++;s.last=1}else{s.ko++;s.last=0}}

/* ---------- Utilidades ---------- */
const $app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function weight(q){const s=S.st[q.id];if(!s)return 3;if(s.last===0)return 5;if(s.ok<2)return 2;return 1}
function pick(pool,n){
  pool=pool.slice();const out=[];
  while(out.length<n&&pool.length){
    let tot=0;pool.forEach(q=>tot+=weight(q));let r=Math.random()*tot,k=0;
    for(;k<pool.length;k++){r-=weight(pool[k]);if(r<=0)break}
    if(k>=pool.length)k=pool.length-1;
    out.push(pool.splice(k,1)[0]);
  }
  return out;
}
function modProgress(m){const l=BY[m]||[];let ok=0,seen=0;l.forEach(q=>{const s=S.st[q.id];if(s){seen++;if(s.last===1)ok++}});return{n:l.length,ok,seen}}
function readiness(){let ok=0;ALL.forEach(q=>{const s=S.st[q.id];if(s&&s.last===1)ok++});return Math.round(100*ok/ALL.length)}
let timer=null;function clearTimer(){if(timer){clearInterval(timer);timer=null}}

/* ---------- Home ---------- */
function home(){
  clearTimer();
  const seen=Object.keys(S.st).length,acc=(()=>{let o=0,k=0;Object.values(S.st).forEach(s=>{o+=s.ok;k+=s.ko});return o+k?Math.round(100*o/(o+k)):0})();
  const wrong=ALL.filter(q=>S.st[q.id]&&S.st[q.id].last===0).length;
  let h=`<div class="top"><span class="brand">Registrolingo</span><span class="stats"><span class="stat" title="Racha de días">🔥${S.streak}</span><span class="stat" title="Puntos">💎${S.xp}</span></span></div>`;
  h+=`<div class="hero"><b>Examen teórico · Licencia Nacional de Conducir</b><div class="note" style="margin:4px 0 8px">${ALL.length} preguntas basadas en el manual del curso + frecuentes de bancos de práctica.</div><div class="bar"><i style="width:${readiness()}%"></i></div><div class="note" style="margin-top:6px">Preparación: <b>${readiness()}%</b> (acertadas en tu último intento) · Vistas: ${seen}/${ALL.length}${seen?` · Aciertos: ${acc}%`:''}</div></div>`;
  h+=`<button class="btn" data-a="mix">Práctica mixta (10)</button><div style="height:10px"></div>`;
  h+=`<button class="btn blue" data-a="exam">Simulacro de examen</button>`;
  h+=`<div class="grid" style="margin-top:12px">
    <button class="tile" data-a="freq"><span class="ico">⭐</span><b>Las más frecuentes</b><small>Preguntas que suelen tomar</small></button>
    <button class="tile" data-a="signs"><span class="ico">🛑</span><b>Señales con imagen</b><small>¿Qué indica esta señal?</small></button>
    <button class="tile" data-a="errors" ${wrong?'':'style="opacity:.55"'}><span class="ico">🔁</span><b>Mis errores</b><small>${wrong?wrong+' para repasar':'Aún no hay errores'}</small></button>
    <button class="tile" data-a="flash"><span class="ico">🗂️</span><b>Fichas de estudio</b><small>Pregunta y respuesta</small></button>
    <button class="tile" data-a="lam"><span class="ico">🖼️</span><b>Láminas del manual</b><small>Señales, semáforos, velocidades</small></button>
    <button class="tile" data-a="upd"><span class="ico">⚠️</span><b>Ojo con esto</b><small>Manual vs. ley vigente</small></button>
  </div>`;
  h+=`<h2>Por módulo</h2>`;
  MODKEYS.forEach(m=>{const p=modProgress(m),pc=p.n?Math.round(100*p.ok/p.n):0;const cls=m===12?'s':(m===11?'x':'');
    h+=`<button class="mod" data-m="${m}"><span class="n ${cls}">${m===12?'🛑':m===11?'★':m}</span><span class="t"><b>${esc(MODS[m])}</b><small>${p.n} preguntas · ${p.ok} dominadas</small><div class="bar"><i style="width:${pc}%"></i></div></span></button>`;});
  h+=`<div class="foot">Material de práctica no oficial, armado a partir del manual del Curso Nacional de Educación Vial Digital. El examen real puede variar según la jurisdicción.<br><button class="link" data-a="reset">Borrar mi progreso</button></div>`;
  $app.innerHTML=h;
  $app.onclick=e=>{
    const b=e.target.closest('[data-a],[data-m]');if(!b)return;
    if(b.dataset.m){return modSheet(+b.dataset.m)}
    const a=b.dataset.a;
    if(a==='mix')return startSession({title:'Práctica mixta',pool:ALL,n:10});
    if(a==='exam')return examIntro();
    if(a==='freq')return startSession({title:'Las más frecuentes',pool:ALL.filter(q=>q.f.includes('F')),n:15});
    if(a==='signs')return startSession({title:'Señales con imagen',pool:BY[12],n:12});
    if(a==='errors'){const p=ALL.filter(q=>S.st[q.id]&&S.st[q.id].last===0);if(!p.length)return;return startSession({title:'Mis errores',pool:p,n:Math.min(15,p.length)})}
    if(a==='flash')return flashMenu();
    if(a==='lam')return laminas();
    if(a==='upd')return startSession({title:'Ojo con esto: manual vs. ley vigente',pool:ALL.filter(q=>q.f.includes('A')),n:99,ordered:true});
    if(a==='reset'){if(confirm('¿Borrar todo tu progreso en este dispositivo?')){S={streak:0,lastDay:'',xp:0,st:{},hist:[]};save();home()}}
  };
}
function modSheet(m){
  const el=document.createElement('div');el.className='sheet';
  const n=BY[m].length;
  el.innerHTML=`<div><b>${m<=10?'Módulo '+m+' · ':''}${esc(MODS[m])}</b><div class="note">${n} preguntas</div>
    <button class="btn" data-s="10">Practicar 10 preguntas</button>
    <button class="btn blue" data-s="all">Todas las del módulo (${n})</button>
    <button class="btn ghost" data-s="fc">Fichas de estudio</button>
    <button class="btn ghost" data-s="x">Cancelar</button></div>`;
  document.body.appendChild(el);
  el.onclick=e=>{
    const b=e.target.closest('[data-s]');if(!b&&e.target!==el)return;
    el.remove();if(!b)return;const s=b.dataset.s;
    if(s==='10')startSession({title:MODS[m],pool:BY[m],n:10});
    if(s==='all')startSession({title:MODS[m],pool:BY[m],n:BY[m].length});
    if(s==='fc')flash(BY[m],MODS[m]);
  };
}

/* ---------- Sesión de preguntas ---------- */
let cur=null;
function startSession(o){
  clearTimer();
  const items=o.ordered?shuffle(o.pool).slice(0,o.n):pick(o.pool,Math.min(o.n,o.pool.length));
  if(!items.length)return home();
  cur={title:o.title,items,i:0,hearts:5,ok:0,wrong:[],exam:!!o.exam,limit:o.limit||0,t0:Date.now(),done:false,xp:0};
  if(cur.exam&&cur.limit){timer=setInterval(tick,1000)}
  question();
}
function tick(){
  if(!cur||!cur.exam)return clearTimer();
  const left=Math.max(0,cur.limit-Math.floor((Date.now()-cur.t0)/1000));
  const el=document.getElementById('timer');
  if(el){el.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');el.classList.toggle('low',left<300)}
  if(left<=0){clearTimer();finish(true)}
}
function question(){
  const q=cur.items[cur.i];
  const opts=shuffle([q.a].concat(q.w));cur.opts=opts;cur.sel=-1;cur.answered=false;
  let h=`<div class="qhead"><button class="x" data-x aria-label="Salir">✕</button><div class="bar"><i style="width:${100*cur.i/cur.items.length}%"></i></div>${cur.exam&&cur.limit?'<span class="timer" id="timer">--:--</span>':`<span class="stat">❤️${Math.max(0,cur.hearts)}</span>`}</div>`;
  h+=`<div class="note">${esc(cur.title)} · ${cur.i+1} de ${cur.items.length}</div>`;
  if(q.img)h+=`<div class="qimg"><img src="${esc(q.img)}" alt="Señal de tránsito"></div>`;
  h+=`<div class="q">${esc(q.q)}</div>`;
  if(q.f.includes('A'))h+=`<div style="margin-bottom:10px"><span class="pill warn">⚠ Ojo: el manual y la ley vigente difieren</span></div>`;
  opts.forEach((o,i)=>{h+=`<button class="opt" data-o="${i}">${esc(o)}</button>`});
  h+=`<div id="fb"></div><div style="height:90px"></div>`;
  $app.innerHTML=h;window.scrollTo(0,0);
  $app.onclick=e=>{
    if(e.target.closest('[data-x]')){if(confirm('¿Salir? Perdés el avance de esta sesión.')){clearTimer();cur=null;home()}return}
    const b=e.target.closest('[data-o]');if(b&&!cur.answered)choose(+b.dataset.o);
    if(e.target.closest('[data-next]'))next();
  };
  if(cur.exam&&cur.limit)tick();
}
function choose(i){
  const q=cur.items[cur.i];const ok=cur.opts[i]===q.a;
  const btns=[...document.querySelectorAll('.opt')];
  if(cur.exam){
    cur.sel=i;cur.mine=cur.mine||{};cur.mine[cur.i]=cur.opts[i];btns.forEach((b,k)=>b.classList.toggle('sel',k===i));
    const fb=document.getElementById('fb');
    fb.innerHTML=`<div class="fb" style="background:var(--bg)"><button class="btn blue" data-next>${cur.i+1===cur.items.length?'Finalizar':'Siguiente'}</button></div>`;
    cur.ans=cur.ans||{};cur.ans[cur.i]=i;return;
  }
  cur.answered=true;record(q,ok);
  btns.forEach((b,k)=>{b.disabled=true;if(cur.opts[k]===q.a)b.classList.add('ok');else if(k===i)b.classList.add('ko')});
  if(ok){cur.ok++;cur.xp+=10}else{cur.hearts--;cur.wrong.push({q,mine:cur.opts[i]})}
  save();
  document.getElementById('fb').innerHTML=`<div class="fb ${ok?'ok':'ko'}"><h3>${ok?'¡Correcto!':'Respuesta correcta:'}</h3>${ok?'':`<p><b>${esc(q.a)}</b></p>`}<p>${esc(q.e)}</p><div class="ref">${q.p?'Manual, p. '+q.p:'Banco de práctica'}</div><div style="height:10px"></div><button class="btn ${ok?'':'red'}" data-next>${cur.i+1===cur.items.length?'Ver resultado':'Continuar'}</button></div>`;
  document.querySelector('.fb').scrollIntoView({block:'end',behavior:'smooth'});
}
function next(){
  if(cur.exam&&cur.sel<0)return;
  if(cur.i+1>=cur.items.length)return finish(false);
  cur.i++;question();
}
function finish(timeUp){
  clearTimer();
  const total=cur.items.length;
  if(cur.exam){
    cur.ok=0;cur.wrong=[];
    cur.items.forEach((q,k)=>{const m=cur.mine&&cur.mine[k];const ok=m===q.a;record(q,ok);if(ok)cur.ok++;else cur.wrong.push({q,mine:m||'(sin responder)'})});
  }
  const pct=Math.round(100*cur.ok/total);
  const perfect=cur.ok===total;if(!cur.exam&&perfect)cur.xp+=20;if(cur.exam)cur.xp=cur.ok*5;
  S.xp+=cur.xp;bumpStreak();S.hist.push({d:today(),t:cur.title,ok:cur.ok,n:total});S.hist=S.hist.slice(-60);save();
  const passed=pct>=80;
  let h=`<div class="res"><div class="big">${cur.exam?(passed?'🎉':'📚'):(perfect?'🏆':pct>=70?'👏':'💪')}</div><h1>${cur.exam?(passed?'¡Aprobaste el simulacro!':'Todavía no alcanza'):(perfect?'¡Lección perfecta!':'Lección terminada')}</h1>`;
  if(timeUp)h+=`<div class="note">Se terminó el tiempo.</div>`;
  h+=`<div class="cards"><div><b>${cur.ok}/${total}</b>aciertos</div><div><b>${pct}%</b>${cur.exam?'(aprueba con 80%)':'efectividad'}</div><div><b>+${cur.xp}</b>💎</div></div>`;
  if(cur.wrong.length){
    h+=`<h2 style="text-align:left">Para repasar (${cur.wrong.length})</h2>`;
    cur.wrong.forEach(w=>{h+=`<div class="review">${w.q.img?`<div class="qimg"><img src="${esc(w.q.img)}" alt="Señal"></div>`:''}<b>${esc(w.q.q)}</b><br><span class="yo">Tu respuesta: ${esc(w.mine)}</span><br><span class="ok">Correcta: ${esc(w.q.a)}</span><div class="note" style="margin-top:4px">${esc(w.q.e)} ${w.q.p?'(p. '+w.q.p+')':''}</div></div>`});
  }
  h+=`<div style="height:8px"></div>`;
  if(cur.wrong.length&&!cur.exam)h+=`<button class="btn blue" data-r="wrong">Repetir las que fallé</button><div style="height:10px"></div>`;
  h+=`<button class="btn" data-r="home">Volver al inicio</button></div>`;
  const wrongQ=cur.wrong.map(w=>w.q);const title=cur.title;cur=null;
  $app.innerHTML=h;window.scrollTo(0,0);
  $app.onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;if(b.dataset.r==='home')home();else startSession({title:'Repaso: '+title,pool:wrongQ,n:wrongQ.length})};
}
/* ---------- Simulacro ---------- */
function examIntro(){
  $app.innerHTML=`<div class="top"><button class="x" data-b>←</button><span class="brand">Simulacro</span><span></span></div>
  <div class="hero"><b>Simulación de examen</b><p class="note">30 preguntas mezcladas (con señales), 45 minutos, sin ayuda mientras respondés. Se aprueba con 80 % o más. Al final ves la corrección con la página del manual.</p><p class="note">Los exámenes reales varían según la jurisdicción (cantidad de preguntas, tiempo y puntaje mínimo); usalo como entrenamiento.</p></div>
  <button class="btn blue" data-go>Empezar</button>`;
  $app.onclick=e=>{if(e.target.closest('[data-b]'))home();if(e.target.closest('[data-go]')){
    const txt=ALL.filter(q=>q.m!==12&&q.m!==7),sg=BY[12].concat(BY[7]);
    const items=shuffle(pick(txt,21).concat(pick(sg,9)));
    clearTimer();cur={title:'Simulacro',items,i:0,hearts:5,ok:0,wrong:[],exam:true,limit:45*60,t0:Date.now(),xp:0};
    timer=setInterval(tick,1000);question();}};
}

/* ---------- Fichas ---------- */
function flashMenu(){
  let h=`<div class="top"><button class="x" data-b>←</button><span class="brand">Fichas</span><span></span></div><p class="note">Tocá una ficha para ver la respuesta. Elegí qué estudiar:</p>`;
  h+=`<button class="mod" data-f="all"><span class="n">★</span><span class="t"><b>Todas mezcladas</b><small>${ALL.filter(q=>!q.img).length} fichas</small></span></button>`;
  h+=`<button class="mod" data-f="F"><span class="n x">⭐</span><span class="t"><b>Las más frecuentes</b><small>${ALL.filter(q=>q.f.includes('F')&&!q.img).length} fichas</small></span></button>`;
  MODKEYS.filter(m=>m!==12).forEach(m=>{h+=`<button class="mod" data-f="${m}"><span class="n">${m===11?'★':m}</span><span class="t"><b>${esc(MODS[m])}</b><small>${BY[m].length} fichas</small></span></button>`});
  $app.innerHTML=h;
  $app.onclick=e=>{if(e.target.closest('[data-b]'))return home();const b=e.target.closest('[data-f]');if(!b)return;const f=b.dataset.f;
    if(f==='all')flash(ALL.filter(q=>!q.img),'Todas');else if(f==='F')flash(ALL.filter(q=>q.f.includes('F')&&!q.img),'Frecuentes');else flash(BY[+f],MODS[+f]);};
}
function flash(pool,title){
  const list=shuffle(pool.filter(q=>true));let i=0,back=false;
  function draw(){
    const q=list[i];
    let h=`<div class="top"><button class="x" data-b>←</button><span class="brand" style="font-size:1rem">${esc(title)}</span><span class="note">${i+1}/${list.length}</span></div>`;
    h+=`<div class="bar"><i style="width:${100*(i+1)/list.length}%"></i></div>`;
    h+=`<div class="flash"><div class="fcard ${back?'back':''}" data-flip>`;
    if(!back){h+=`<div class="lab">Pregunta</div>${q.img?`<div class="qimg"><img src="${esc(q.img)}" alt="Señal"></div>`:''}<div style="font-size:1.15rem;font-weight:700">${esc(q.q)}</div><div class="note" style="margin-top:14px">Tocá para ver la respuesta</div>`}
    else{h+=`<div class="lab">Respuesta</div><div style="font-size:1.15rem;font-weight:800;margin-bottom:10px">${esc(q.a)}</div><div>${esc(q.e)}</div>${q.p?`<div class="note" style="margin-top:8px">Manual, p. ${q.p}</div>`:''}${q.f.includes('A')?'<div style="margin-top:8px"><span class="pill warn">⚠ El manual y la ley vigente difieren</span></div>':''}`}
    h+=`</div></div><div class="row"><button class="btn ghost" data-p ${i?'':'disabled'}>Anterior</button><button class="btn blue" data-n>${i+1<list.length?'Siguiente':'Terminar'}</button></div>`;
    $app.innerHTML=h;window.scrollTo(0,0);
    $app.onclick=e=>{
      if(e.target.closest('[data-b]'))return home();
      if(e.target.closest('[data-flip]')){back=!back;return draw()}
      if(e.target.closest('[data-p]')&&i>0){i--;back=false;return draw()}
      if(e.target.closest('[data-n]')){if(i+1<list.length){i++;back=false;draw()}else home()}
    };
  }
  draw();
}

/* ---------- Láminas ---------- */
function laminas(){
  let h=`<div class="top"><button class="x" data-b>←</button><span class="brand">Láminas del manual</span><span></span></div><p class="note">Imágenes del Módulo 6 y del Módulo 7. Tocá una para verla grande (y acercarla).</p><div class="lam">`;
  LAMINAS.forEach(([p,t])=>{h+=`<button data-l="${p}"><img loading="lazy" src="img/lamina-${p}.jpg" alt="${esc(t)}">${esc(t)}<br><span class="note">p. ${p}</span></button>`});
  h+=`</div>`;
  $app.innerHTML=h;window.scrollTo(0,0);
  $app.onclick=e=>{if(e.target.closest('[data-b]'))return home();const b=e.target.closest('[data-l]');if(b)viewer(+b.dataset.l)};
}
function viewer(p){
  const t=(LAMINAS.find(x=>x[0]===p)||[0,''])[1];
  const el=document.createElement('div');el.className='viewer';
  el.innerHTML=`<header><span>${esc(t)} · p. ${p}</span><span><button data-z>Zoom</button> <button data-c>Cerrar</button></span></header><div class="sc"><img src="img/lamina-${p}.jpg" alt="${esc(t)}"></div>`;
  document.body.appendChild(el);
  el.onclick=e=>{if(e.target.closest('[data-c]'))el.remove();if(e.target.closest('[data-z]'))el.classList.toggle('z')};
}

home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
})();
