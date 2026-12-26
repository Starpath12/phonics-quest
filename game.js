'use strict';

const island = document.querySelector('#island');
const panel = document.querySelector('#panel');
const notice = document.querySelector('#notice');
const chapters = [
  ['短元音森林', 'forest', 'chick', '金羽小鸡'],
  ['辅音组合湾', 'cove', 'bunny', '白浪小兔'],
  ['元音魔法谷', 'valley', 'avatar', '星光小狐']
];
const words = lessons.flatMap(({words}, level) =>
  words.map(([parts, meaning, sounds], index) => ({
    id: level * 4 + index, level, meaning, parts: parts.split('|'),
    sounds: sounds.split('|'), name: parts.replaceAll('|', '')
  }))
);
const file = path => window.assets?.[path] || path;
const img = (name, cls='') => `<img class="${cls}" src="${file('art/'+name+'.webp')}" draggable="false" alt="">`;
const icons = {
  next: '<path d="M9 5l7 7-7 7"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sound: '<path fill="currentColor" stroke="none" d="M2 8h4l5-4q2-1.5 2 1v14q0 2.5-2 1l-5-4H2Q1 16 1 15V9Q1 8 2 8Z"/><path stroke-width="2.3" d="M16 8q3 4 0 8M19 5q5.5 7 0 14"/>',
  quiet: '<path fill="currentColor" stroke="none" d="M2 8h4l5-4q2-1.5 2 1v14q0 2.5-2 1l-5-4H2Q1 16 1 15V9Q1 8 2 8Z"/><path stroke-width="2.3" d="M17 10l5 5m0-5-5 5"/>',
  play: '<path fill="currentColor" d="M6 5q0-2 2-1l12 7q2 1 0 2L8 20q-2 1-2-1Z"/>',
  help: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path stroke="white" stroke-width="2.2" d="M9 9c0-4 6.2-4 6.2-.35 0 2.6-3.2 2.35-3.2 5M12 17v.2"/>',
  erase: '<path stroke-width="2" d="M9 5H21V19H9L2 12ZM12 10l4 4m0-4-4 4"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
const round = (key, action, label) => `<button class="round" data-do="${action}" aria-label="${label}" title="${label}">${icon(key)}</button>`;
const button = (action, text, cls='primary') => `<button class="${cls}" data-do="${action}">${text}</button>`;
const stars = n => `<span class="stars" aria-label="${n} 颗星">${[0,1,2].map(i=>img('star', i<n?'':'dim')).join('')}</span>`;

const storageKey = 'phonics-quest-v1';
const state = {chapter:0, scores:{}, badges:[], found:[], missed:[], auto:true};
try { Object.assign(state, JSON.parse(localStorage.getItem(storageKey))); } catch {}
let notification;
function toast(text) {
  clearTimeout(notification);
  notice.textContent = text;
  notice.classList.add('show');
  notification = setTimeout(()=>notice.classList.remove('show'), 2300);
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { toast('浏览器未开启本地存储，进度只在本次游戏中保留'); }
}
const addOnce = (arr, id) => { if (!arr.includes(id)) arr.push(id); };
const total = () => Object.values(state.scores).reduce((a,b)=>a+b,0);
const passed = ch => lessons.slice(ch*5,ch*5+5).filter((_,i)=>state.scores[ch*5+i]).length;
const openLevel = i => i%5===0 || state.scores[i-1];
const label = i => i<5 ? lessons[i].key.toUpperCase()+lessons[i].key : lessons[i].key;
const desktop = [[20,65],[34,44],[48,62],[62,44],[76,62],[90,44]];
const portrait = [[34,34],[74,41],[37,51],[72,61],[26,70],[61,76.5]];
const mobile = matchMedia('(max-aspect-ratio: 10/11)');
const position = ([x,y]) => `left:${x}%;top:${y}%`;
function trail(points) {
  let d = 'M'+points[0];
  for (let i=1;i<points.length;i++) {
    const [x,y] = points[i-1], [a,b] = points[i];
    const mid = (a+x)/2;
    d += mobile.matches ? ` C${x},${y+(b-y)*.8} ${a},${b-(b-y)*.8} ${a},${b}` :
      ` C${mid},${y} ${mid},${b} ${a},${b}`;
  }
  return `<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    ${['edge','sand','dots'].map(c=>`<path vector-effect="non-scaling-stroke" d="${d}" class="${c}"/>`).join('')}
  </svg>`;
}
function map() {
  const ch=state.chapter, [title,bg]=chapters[ch], points=mobile.matches?portrait:desktop;
  const done=passed(ch), stage=ch*5, won=state.badges.includes(ch);
  const nodes=lessons.slice(stage,stage+5).map((_,i)=>{
    const level=stage+i, score=state.scores[level], active=!score&&openLevel(level);
    const kind=active?'current':score?'clear':'locked';
    return `<button class="stop ${kind} p${i}" data-do="level ${level}" style="${position(points[i])}" aria-label="第 ${i+1} 关 ${label(level)} ${active?'开始闯关':score?'再练一次':'未解锁'}">
      ${active?`<span class="pointer">开始闯关 ${icon('play')}</span>`:''}
      <span class="coin"><b>${level===2?'<span class="capital">I</span>i':label(level)}</b>${kind==='locked'?img('lock','padlock'):''}</span>
      ${score?stars(score):''}</button>`;
  }).join('');
  const nav=[['map','冒险地图'],['book','单词图鉴'],['bag','错题背包'],['trophy','我的成就']];
  island.innerHTML=`<div class="scenery" style="background-image:url('${file('art/'+(mobile.matches?bg+'-mobile':bg)+'.webp')}')"></div>
    <header><div class="brand">${img('avatar')}<h1>拼读奇遇岛<small>PHONICS QUEST</small></h1></div>
      <div class="controls">
        <button class="score" data-do="trophy" aria-label="星星总数 ${total()}，查看成就">${img('star')}${total()}</button>
        ${round(state.auto?'sound':'quiet','toggle',state.auto?'关闭自动发音':'开启自动发音')}
        ${round('help','help','玩法说明')}
      </div>
    </header>
    <section class="chapter" aria-label="切换章节">
      ${round('prev','chapter '+(ch+2)%3,'上一章')}
      <div class="sign">${img('board')}<span>第 ${ch+1} 章</span><h2>${title}</h2></div>
      ${round('next','chapter '+(ch+1)%3,'下一章')}
    </section>
    <div class="field">
      ${trail(points)}
      ${img('mushroom','prop mush')}${img('chick','prop chick')}${img('bunny','prop bunny')}
      <span class="butterfly"></span><span class="butterfly other"></span>
      <button class="guide" data-do="guide" aria-label="小狐的闯关指南">${img('fox')}</button>
      ${nodes}
      <button class="treasure" style="${position(points[5])}" data-do="chest" aria-label="宝箱挑战，已完成 ${done} 关">
        ${img('chest')}<i></i><i></i><span>${won?'已开启':done===5?'挑战宝箱':done+' / 5'}</span>
      </button>
    </div>
    <nav aria-label="学习菜单">${nav.map(([key,text])=>button(key,`${img(key)}<span>${text}</span>${key==='bag'&&state.missed.length?`<em>${state.missed.length}</em>`:''}`,'tab')).join('')}</nav>`;
}
mobile.addEventListener('change',map);

const player = new Audio();
function stopAudio() {
  player.onended=null;
  player.pause();
  document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'));
}
function speak(name, slow=false, element=null, then=null) {
  stopAudio();
  player.src=file('audio/'+name+'.mp3');
  player.playbackRate=slow ? .75 : 1;
  element?.classList.add('playing');
  player.onended=()=>{element?.classList.remove('playing'); then?.();};
  player.play().catch(e=>{
    element?.classList.remove('playing');
    if(e.name!=='AbortError') toast('请点小喇叭播放发音');
  });
}
const soundFile = part => 's-'+({k:'ck',c:'ck',ll:'l'}[part]||part);
function sample(w, element, part=lessons[w.level].key) {
  speak(soundFile(part),false,element,()=>speak(w.name,false,element));
}
function blend(w,i=0) {
  if(i===w.parts.length) return speak(w.name);
  const el=panel.querySelectorAll('.split button')[i];
  speak(soundFile(w.parts[i]),false,el,()=>blend(w,i+1));
}
function segment(w) {
  return `<div class="split" aria-label="${w.name}">${w.parts.map((part,i)=>
    button('part '+part,part+`<small>/${w.sounds[i]}/</small>`,part===lessons[w.level].key?'focus':'')).join('')}</div>`;
}
function show(title,html,cls='') {
  stopAudio();
  panel.className=cls;
  panel.innerHTML=`<div class="panel-head"><h2 id="heading" tabindex="-1">${title}</h2>${round('close','close','返回地图')}</div>${html}`;
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
  panel.querySelector('h2').focus({preventScroll:true});
}
function closeModal() {
  stopAudio();
  panel.close();
  map();
}
panel.oncancel=e=>{e.preventDefault();closeModal();};
function guide() {
  show('小狐的闯关指南',`<div class="help-body">${img('fox')}
    <p><b>先听一听</b>点击发光的字母，听单音和例词。答对后，点每块字母听发音，或点「分步拼读」跟着读一遍。</p>
    <p><b>每关 6 题</b>听音找图、补全单词，再把字母块按顺序拼起来。首次答对 6 题得 3 星，4～5 题得 2 星，完成就有 1 星。</p>
    <p><b>开启宝箱</b>每章通过 5 关就能挑战宝箱，赢取伙伴徽章。用木牌旁的箭头自由换章。</p>
    <p><b>错题背包</b>答错的词会留在背包里，复习时一次答对就能移出。</p></div>
    ${button('close','我知道了')}`);
}
function library(missed=false) {
  const list=missed?state.missed:state.found;
  show(missed?'错题背包':'单词图鉴',`<div class="summary">${missed?'待复习 '+list.length+' 个词':'已收集 '+list.length+' / 60'} </div>
    ${list.length?`<div class="grid">${[...list].sort((a,b)=>a-b).map(id=>{
      const w=words[id];
      return button('card '+id+' '+Number(missed),img('w'+id)+`<b>${w.name}</b><small>${w.meaning}</small>`,'flash');
    }).join('')}</div>
    ${missed?button('review','开始复习 · '+Math.min(list.length,6)+' 题'):''}`:
    `<div class="empty">${img(missed?'bag':'books')}<h3>${missed?'背包里没有错题':'来收集第一张单词卡吧！'}</h3><p>${missed?'遇到需要多练的单词，小狐会帮你记在这里。':'每答对一个新单词，就能点亮它的图鉴。'}</p></div>
    ${button('close','回到地图')}`}`,'shelf');
}
function card(id, missed) {
  const w=words[id];
  show('单词卡片',`<div class="detail">${img('w'+id)}
    ${segment(w)}<strong>${w.meaning}</strong>
    <div class="listen">${button('say '+id,icon('sound')+' 听单词','listen-btn')}${button('blend '+id,icon('sound')+' 分步拼读','listen-btn')}</div>
    <p>${lessons[w.level].tip}</p></div>
    ${button(missed?'bag':'book','返回'+(missed?'背包':'图鉴'))}`);
  if(state.auto) speak(w.name);
}
function trophies(){
  show('我的成就',`<div class="numbers">
    <div>${img('star')}<b>${total()} / 45</b>闯关星星</div>
    <div>${img('book')}<b>${state.found.length} / 60</b>收集单词</div>
    <div>${img('trophy')}<b>${state.badges.length} / 3</b>伙伴徽章</div></div>
    <div class="awards">${chapters.map(([name,,art,badge],i)=>
      button('chapter '+i,`${img(art,state.badges.includes(i)?'':'grey')}<span>${name}<small>${state.badges.includes(i)?'已获得'+badge:passed(i)===5?'可以挑战宝箱啦':'通过 '+passed(i)+' / 5 关'}</small></span>${icon('next')}`,'award')
    ).join('')}</div>`);
}
function chest() {
  const done=passed(state.chapter), [,,art,badge]=chapters[state.chapter];
  const won=state.badges.includes(state.chapter);
  show('宝箱挑战',`<div class="empty">${img(won?art:'chest')}<h3>${done===5?won?'已获得'+badge:'赢取'+badge+'徽章':'再过 '+(5-done)+' 关就能挑战宝箱'}</h3>
    <p>混合听写 5 个单词，至少 4 个一次拼对，就能获得伙伴徽章。</p></div>
    ${done===5?button('challenge',won?'再挑战一次':'开始挑战'):button('close','继续闯关')}`);
}

function shuffle(items) {
  const a=items.slice();
  for (let i=a.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
let run;
function start(mode, level) {
  let tasks;
  if(mode==='level') {
    if(!openLevel(level)) { toast('先通过 '+label(level-1)+' 关，就能解锁啦！'); return; }
    const group=words.slice(4*level,4*level+4);
    const [a,b,c,d]=state.scores[level]?shuffle(group):group;
    tasks=[['pick',a],['fill',b],['pick',c],['fill',d],['spell',a],['spell',b]];
  } else if(mode==='review') {
    tasks=state.missed.slice(0,6).map(id=>['spell',words[id]]);
  } else {
    tasks=shuffle(Array.from({length:5},(_,i)=>['spell',words[(state.chapter*5+i)*4+Math.floor(Math.random()*4)]]));
  }
  run={mode,level,tasks,n:0,right:0,streak:0};
  question();
}
function question() {
  const {mode,level,n,tasks}=run;
  const [type,w]=tasks[n], lesson=lessons[w.level];
  Object.assign(run,{type,w,wrong:false,solved:false,tiles:[],chosen:[]});
  let content;
  if(type==='pick'){
    const sameSound=shuffle(words.filter(v=>v.level===level&&v!==w))[0];
    const otherSound=words.filter(v=>v.level!==level&&Math.floor(v.level/5)===state.chapter&&!v.sounds.includes(lesson.sound));
    const nearby=otherSound.filter(v=>v.sounds[0]===w.sounds[0]||v.sounds.at(-1)===w.sounds.at(-1));
    const choices=shuffle([w,sameSound,shuffle(nearby.length?nearby:otherSound)[0]]);
    content=`<div class="picks">${choices.map(v=>{
      const key=lessons[v.level].key;
      return button('pick '+v.id,img('w'+v.id)+`<strong>${v.name.replace(key,'<mark>'+key+'</mark>')}</strong>`,'pick');
    }).join('')}</div>`;
  }else if(type==='fill'){
    const choices=lessons.slice(Math.floor(level/5)*5,Math.floor(level/5)*5+5).map(l=>l.key).filter(k=>k!==lesson.key);
    content=`<div class="riddle">${img('w'+w.id)}<div>${w.parts.map(p=>p===lesson.key?'<span class="blank">?</span>':p).join('')}</div></div>
      <div class="bubbles">${shuffle([lesson.key,...shuffle(choices).slice(0,2)]).map(k=>button('fill '+k,k,'bubble')).join('')}</div>`;
  }else{
    const pool=(w.level<5?['a','i','o','e','u']:w.level<10?['sh','ch','th','ck','ng']:['ee','oo','oa','ai','ar']).filter(p=>!w.parts.includes(p));
    const letters=[...w.parts,...shuffle(pool).slice(0,mode==='challenge'?2:1)];
    run.tiles=shuffle(letters);
    if(run.tiles.slice(0,w.parts.length).join('')===w.name)run.tiles.reverse();
    content=`<div class="build">
        ${mode==='challenge'?'':img('w'+w.id,'clue')}
        <div class="slots"></div>
        <div class="tiles">${run.tiles.map((p,i)=>button('tile '+i,p,'tile')).join('')}${round('erase','erase','撤回一个字母块')}</div>
      </div>`;
  }
  const heading=mode==='level'?'第 '+(level%5+1)+' 关 · '+(type==='pick'?label(level):type==='fill'?'拼读气泡':'听音拼词'):mode==='review'?'错题复习':'宝箱挑战';
  const prompt=type==='pick'?'听一听，选出你听到的单词':type==='fill'?'戳破气泡，补全单词':'按顺序点字母块，拼出单词';
  show(heading,`<div class="track"><div><i style="width:${n/tasks.length*100}%"></i></div><b>${n+1} / ${tasks.length}</b></div>
    <h3 class="prompt">${prompt}</h3>
    <div class="listen">${button('say '+w.id,icon('sound')+' 再听一次','listen-btn replay')}${button('slow '+w.id,'慢速','listen-btn slow')}</div>
    <div class="activity">${content}</div>
    <div class="feedback" aria-live="polite">${mode==='level'?`<div class="hint">${img('avatar')}<span>${lesson.tip}</span>${button('phoneme '+w.level,icon('sound')+' /'+lesson.sound+'/','hear')}</div>`:'<p>仔细听，每个字母块只能用一次哦！</p>'}</div>`,'game');
  if(type==='spell') slots();
  const replay=panel.querySelector('.replay');
  if (state.auto) {
    if(n===0&&mode==='level') sample(w,replay);
    else speak(w.name,false,replay);
  } else replay.lastChild.textContent=' 听单词';
}
function slots() {
  const {chosen,tiles,w}=run;
  const line=panel.querySelector('.slots');
  line.innerHTML=w.parts.map((_,i)=>i<chosen.length
    ? button('undo '+i,tiles[chosen[i]],'slot')
    : `<span class="slot${i===chosen.length?' here':''}"></span>`).join('');
  panel.querySelectorAll('.tile').forEach((b,i)=>b.disabled=chosen.includes(i));
  panel.querySelector('[data-do="erase"]').disabled=!chosen.length;
}
function burst(parent) {
  for(let i=0;i<18;i++){
    const dot=document.createElement('i');
    dot.className='confetti';
    dot.style.cssText=`--x:${Math.random()*460-230}px;--y:${Math.random()*220+80}px;--h:${i*58}deg;left:${35+Math.random()*30}%`;
    parent.appendChild(dot);
    dot.onanimationend=()=>dot.remove();
  }
}
function answer(correct, el) {
  if (run.solved) return;
  const {mode,n,w,type}=run, lesson=lessons[w.level];
  const feedback=panel.querySelector('.feedback');
  if (!correct) {
    if(mode==='review'&&!run.wrong) state.missed=state.missed.filter(id=>id!==w.id);
    run.wrong=true;
    run.streak=0;
    addOnce(state.missed,w.id);
    save();
    if (type==='spell') {
      const keep=run.chosen.findIndex((tile,i)=>run.tiles[tile]!==w.parts[i]);
      run.chosen.length=Math.max(0,keep);
      slots();
      el=panel.querySelector('.slots');
    } else el.disabled=true;
    el.classList.remove('oops');
    void el.offsetWidth;
    el.classList.add('oops');
    let part=lesson.key, clue='找一找发 /'+lesson.sound+'/ 的字母';
    if(type==='spell') {
      part=w.parts[run.chosen.length];
      clue='第 '+(run.chosen.length+1)+' 块是 '+part;
    }
    if(type==='pick') {
      const picked=words[Number(el.dataset.do.split(' ')[1])];
      const pos=w.sounds.findIndex((s,i)=>s!==picked.sounds[i]);
      if(pos>=0) part=w.parts[pos];
      clue=pos<0?'留意单词的长度':'仔细听第 '+(pos+1)+' 个音 /'+w.sounds[pos]+'/';
    }
    feedback.innerHTML=`<div class="retry">${img('avatar')}<span>再试试！${clue}</span>${button('sample '+w.id+' '+part,icon('sound')+' 听提示','hear')}</div>`;
    if(state.auto) sample(w,null,part);
    return;
  }
  run.solved=true;
  if(!run.wrong) {
    run.right++;
    run.streak++;
    if(mode==='review') state.missed=state.missed.filter(id=>id!==w.id);
  }
  addOnce(state.found,w.id);
  save();
  const last=n===run.tasks.length-1;
  panel.querySelector('.track i').style.width=(n+1)/run.tasks.length*100+'%';
  panel.querySelector('.prompt').textContent=run.streak>1?`连续答对 ${run.streak} 题！`:run.wrong?'这次对啦！':'答对啦！';
  panel.querySelector('.activity').innerHTML=`<div class="correct">${img('w'+w.id)}<div>${segment(w)}<strong>${w.meaning}</strong></div></div>`;
  feedback.innerHTML=`<div class="success">${button('blend '+w.id,icon('sound')+' 分步拼读','hear')}${button('continue',(last?'查看成绩':'下一题')+icon('next'))}</div>`;
  const next=feedback.querySelector('.primary');
  next.focus({preventScroll:true});
  burst(panel.querySelector('.correct'));
  if(state.auto) speak(w.name);
  if(last) record();
}
function record() {
  const {mode,level,right}=run;
  if(mode==='level'){
    run.earned=right===6?3:right>=4?2:1;
    state.scores[level]=Math.max(run.earned,state.scores[level]||0);
  }
  if(mode==='challenge'&&right>=4) addOnce(state.badges,state.chapter);
  save();
}
function results() {
  const {level,mode,right,tasks,earned}=run;
  const isLevel=mode==='level', review=mode==='review', won=right>=4;
  const [,,art,badge]=chapters[state.chapter];
  const title=isLevel?'闯关成功！':review?'复习完成！':won?'宝箱开启！':'再来挑战吧！';
  const message=isLevel?(earned===3?'全对！获得满星！':'再练一次，挑战满星吧！'):
    review?(state.missed.length?'背包里还有 '+state.missed.length+' 个单词':'错题背包已清空！'):
    won?'获得「'+badge+'」伙伴徽章':'一次拼对 4 个单词，就能开启宝箱。';
  let action;
  if(isLevel) action=level%5===4?button('chest','挑战宝箱'):button('level '+(level+1),'下一关 '+icon('next'));
  else if(review) action=state.missed.length?button('review','继续复习'):button('close','回到地图');
  else action=won?button('trophy','查看成就'):button('challenge','再试一次');
  show(title,`<div class="result">${isLevel?stars(earned):img(review?'bag':won?art:'chest')}
    <h3>首次答对 ${right} / ${tasks.length} 题</h3><p>${message}</p>
    <div class="collected">${[...new Set(tasks.map(t=>t[1]))].map(w=>button('say '+w.id,img('w'+w.id)+w.name,'mini')).join('')}</div></div>
    <div class="result-buttons">${isLevel?button('level '+level,'再练一次','soft'):''}${action}</div>`);
  burst(panel.querySelector('.result'));
}
document.addEventListener('click', e=>{
  const el=e.target.closest('button[data-do]');
  if(!el || el.disabled) return;
  const [action,arg,origin]=el.dataset.do.split(' '), i=Number(arg);
  switch(action){
    case 'toggle': state.auto=!state.auto; save(); map(); toast(state.auto?'已开启自动发音':'已关闭自动发音，可以点喇叭听读'); break;
    case 'chapter': state.chapter=i; save(); closeModal(); break;
    case 'help': case 'guide': guide(); break;
    case 'map': {
      const first=state.chapter*5+Math.min(passed(state.chapter),4);
      island.querySelector(`[data-do="level ${first}"]`).focus();
      toast('本章已通过 '+passed(state.chapter)+' / 5 关');
      break;
    }
    case 'book': library(); break;
    case 'bag': library(true); break;
    case 'trophy': trophies(); break;
    case 'chest': chest(); break;
    case 'card': card(i,Number(origin)); break;
    case 'close': closeModal(); break;
    case 'level': case 'challenge': case 'review': start(action,i); break;
    case 'say': case 'slow': speak(words[i].name,action==='slow',el); break;
    case 'sample': sample(words[i],el,origin); break;
    case 'part': speak(soundFile(arg),false,el); break;
    case 'blend': blend(words[i]); break;
    case 'phoneme': speak('s-'+lessons[i].key,false,el); break;
    case 'pick': answer(i===run.w.id,el); break;
    case 'fill': answer(arg===lessons[run.w.level].key,el); break;
    case 'tile':
      run.chosen.push(i);
      slots();
      if(state.auto&&run.chosen.length<run.w.parts.length) speak(soundFile(run.tiles[i]));
      if(run.chosen.length===run.w.parts.length) answer(run.chosen.map(j=>run.tiles[j]).join('')===run.w.name,el);
      break;
    case 'undo': case 'erase':
      run.chosen.splice(action==='erase'?-1:i,1);
      slots();
      break;
    case 'continue':
      if(++run.n===run.tasks.length) results();
      else question();
      break;
  }
});
map();
