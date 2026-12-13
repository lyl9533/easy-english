import { topics, items, byId } from './courses.js'
import { icon as I } from './icons.js'
import {apiBase, callService, signedIn, signOut} from './backend.js'

const $=s=>document.querySelector(s), app=$('#app'), dialog=$('dialog')
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const date=n=>new Date(n*86400000)
const weekdays='日一二三四五六'
const pretty=n=>`${date(n).getUTCMonth()+1}月${date(n).getUTCDate()}日 周${weekdays[date(n).getUTCDay()]}`
const key='easy-english-v1'
const defaults=()=>({version:1,start:day(),stars:[],memory:{},completed:{},log:{},history:[],chats:[],wrong:[],drafts:{},theme:'light',rate:1,accent:'en-US',auto:true,name:'学习者',reminder:''})
let state=defaults()
try { Object.assign(state,JSON.parse(localStorage.getItem(key))) } catch {}
let offset=0, list='phrases', route='', query='', category='全部', level='全部', vocab='全部', timer, player, session, month=0, chat, recognition, install, messageTimer
const current=(n=day()+offset)=>topics[((n-state.start)%topics.length+topics.length)%topics.length]
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('无法写入本地存储，请先导出学习数据。')}}
function toast(msg){
  if(dialog.open){
    const info=dialog.querySelector('[role=status]')||document.createElement('p')
    info.setAttribute('role','status')
    info.textContent=msg
    dialog.append(info)
    return
  }
  $('#toast').textContent=msg
  $('#toast').className='show'
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>$('#toast').className='',2800)
}
const btn=(action,content,cls='',label='',disabled=false)=>`<button type="button" class="${cls}" data-do="${action}" ${label?'aria-label="'+escape(label)+'" title="'+escape(label)+'"':''} ${disabled?'disabled':''}>${content}</button>`
const ico=(a,i,title,c='')=>btn(a,I(i),'icon '+c,title)
const primary=(a,t)=>btn(a,t+I('arrow',19),'primary')
const meter=(n,total)=>`<div class="meter"><i style="width:${Math.min(100,n*100/(total||1))}%"></i></div>`
function modal(title,content){
  dialog.innerHTML=`<div class="line"><h2>${title}</h2>${ico('close','x','关闭')}</div>${content}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function stop(){
  if(recognition){recognition.abort();recognition=null}
  window.speechSynthesis?.cancel()
  document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))
}
function say(text,el){
  stop()
  if(!window.speechSynthesis)return toast('当前浏览器不支持朗读，请使用系统浏览器。')
  const u=player=new SpeechSynthesisUtterance(text.replace(/\.\.\./g,''))
  u.lang=state.accent
  u.voice=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===state.accent)||null
  u.rate=state.rate
  el?.classList.add('playing')
  u.onend=u.onerror=e=>{
    el?.classList.remove('playing')
    if(e.error && !['interrupted','canceled'].includes(e.error)&&player===u)toast('朗读不可用，请检查设备上的英语语音包。')
  }
  speechSynthesis.speak(u)
}
const star=x=>btn('star:'+x.id,I('star',20,state.stars.includes(x.id)),'icon favorite '+(state.stars.includes(x.id)?'active':''),state.stars.includes(x.id)?'取消收藏':'收藏')
const sound=x=>ico('sound:'+x.id,'sound','朗读 '+x.text,'speaker')
const rows=(arr,number=true)=>arr.map((x,i)=>`<div class="wordrow">${number?'<span class="num">'+String(i+1).padStart(2,'0')+'</span>':''}
  ${btn('detail:'+x.id,`<strong lang="en">${x.text}</strong><span>${x.cn}</span>`,'word')}
  ${sound(x)}${star(x)}</div>`).join('')
const due=()=>Object.keys(state.memory).filter(k=>!state.memory[k].skip&&state.memory[k].next<=day())
const stats=()=>Object.values(state.log).reduce((a,x)=>[a[0]+x.total,a[1]+x.right],[0,0])
function streak(){
  let n=day(),s=0
  if(!state.completed[n])n--
  while(state.completed[n--])s++
  return s
}
const week=()=>day()-(date(day()).getUTCDay()+6)%7
function weekly(){
  const days=Array.from({length:7},(_,i)=>i+week())
  const count=days.filter(d=>state.completed[d]).length
  return `<section class="card weekly"><div class="line"><h2>本周打卡</h2>${ico('calendar','calendar','学习日历')}</div>
  <div class="streak"><span class="fire">${I('flame',28,true)}</span>连续打卡 <strong>${streak()}</strong> 天</div>
  <div class="week">${days.map(d=>`<div class="${d===day()?'today':''} ${state.completed[d]?'done':''}">${weekdays[date(d).getUTCDay()]}<b>${state.completed[d]?I('check',18):d===day()?'<i></i>':''}</b></div>`).join('')}</div>
  <div class="line small"><span>本周进度</span><b>${count} / 7 天</b></div>${meter(count,7)}</section>`
}
function tab(a,t,on){return btn(a,t,'tab'+(on?' selected':''))}
function expressionList(t,home=false){
  return `<section class="card expressions"><div class="line"><h2>${home?(offset?'当日表达':'今日表达'):'主题表达'}</h2>
    <div class="tabs">${tab('list:phrases','短语 '+t.phrases.length,list==='phrases')}${tab('list:words','单词 '+t.words.length,list==='words')}</div></div>
    ${rows(t[list])}
    ${list==='words'||!home?primary('learn:'+t.id+':'+list,'开始'+(list==='phrases'?'短语':'单词')+'学习'):''}</section>`
}
function shortcut(a,i,title,copy,color){
  return btn(a,`<span class="tile ${color}">${I(i,22)}</span><span class="grow"><strong>${title}</strong><small>${copy}</small></span>${I('right',16)}`,'shortcut')
}
function quick(t){
  return `<section class="card quick"><h2>快捷练习</h2>
    ${shortcut('review','review','间隔复习',due().length?'有 '+due().length+' 项待复习':'按记忆曲线巩固表达','mint')}
    ${shortcut('flash','bolt','闪电测验','2 分钟 · 10 道混合题','gold')}
    ${shortcut('speak:'+t.id,'mic','口语翻译','看中文，说英文','lavender')}
    ${shortcut('chat:'+t.id,'chat','场景对话','在真实语境中练习','blue')}
    </section>`
}
function home(){
  const t=current(), n=day()+offset, done=state.completed[n]
  const draft=state.drafts['learn-'+t.id+'-phrases']
  return `<div class="line head"><h1>${offset?'往日学习':'今日学习'}</h1>
  <div class="date">${ico('prev','left','前一天')}${btn('calendar',pretty(n))}${btn('next',I('right'),'icon','后一天',offset===0)}${offset?btn('today','今天','link'):''}</div></div>
  <div class="grid">
    <section class="hero"><div class="heroCopy">
      <div class="tag">${I('sun',16,true)} ${offset?'往日':'今日'}主题 · ${t.category}</div>
      <h2>${t.name}</h2><p lang="en">${t.en}</p>
      <div class="meta">${I('clock',16)} 约 5 分钟 <em></em> 5 个短语 · 5 个单词</div>
      ${primary('learn:'+t.id+':phrases',draft?'继续学习':done?'再练一遍':'开始学习')}
    </div><img src="./cafe.svg" alt=""></section>
    ${weekly()}${expressionList(t,true)}${quick(t)}
  </div>`
}
function title(t,sub=''){return `<div class="head"><h1>${t}</h1>${sub?'<p>'+sub+'</p>':''}</div>`}
const empty=(msg,action='go:library',text='浏览内容库')=>`<div class="empty">${I('book',34)}<p>${msg}</p>${btn(action,text,'secondary')}</div>`
function searchbox(placeholder){
  return `<div class="search">${I('search')}<input type="search" id="search" value="${escape(query)}" placeholder="${placeholder}" aria-label="${placeholder}"></div>`
}
const filter=(k,options,v)=>`<div class="flex wrap">${options.map(o=>tab(k+':'+o,o,o===v)).join('')}</div>`
const matches=(...a)=>a.join(' ').toLowerCase().includes(query.toLowerCase().trim())
function library(){
  return title('内容库')+searchbox('搜索主题、短语或单词')+`<div class="line wrap filters">${filter('category',['全部',...new Set(topics.map(t=>t.category))],category)}
  ${filter('level',['全部','基础','进阶','挑战'],level)}</div><div id="results">${results()}</div>`
}
function results(){
  if(route==='vocab'){
    const arr=state.stars.map(k=>byId[k]).filter(x=>(vocab==='全部'||(x.word?'单词':'短语')===vocab)&&matches(x.text,x.cn))
    return arr.length?`<div class="card">${rows(arr)}<br>${primary('saved','练习收藏')}</div>`:empty(state.stars.length?'没有匹配的收藏':'点星标，收藏想记住的表达')
  }
  const group=topics.filter(t=>(category==='全部'||category===t.category)&&(level==='全部'||level===t.level))
  const arr=group.filter(t=>matches(t.name,t.en,t.category))
  const list=items.filter(x=>query.trim()&&group.includes(topics[x.topic])&&matches(x.text,x.cn))
  return (arr.length?`<div class="catalog">${arr.map(t=>btn('go:topic/'+t.id,`<span class="pill">${t.category} · ${t.level}</span><h2>${t.name}</h2><p>${t.en}</p><div class="line">5 个短语 · 5 个单词 ${I('arrow')}</div>`,'card course')).join('')}</div>`:'')+(list.length?`<section class="card"><h2>相关表达</h2>${rows(list,false)}</section>`:'')||empty('未找到匹配的内容','clear','清空筛选')
}
function detail(x){
  modal(x.word?'单词详情':'短语详情',`<div class="example"><div class="line"><h2 lang="en">${x.text}</h2>${sound(x)}${star(x)}</div><p>${x.cn}</p></div>
  <b>语境例句</b><p class="sentence">${x.example} ${ico('example:'+x.id,'sound','朗读例句')}</p><p>${x.translation}</p>
  <div class="flex wrap">${btn('go:topic/'+x.topic,topics[x.topic].name,'secondary')}${btn('memory:'+x.id,state.memory[x.id]?(state.memory[x.id].skip?'恢复复习':'暂停复习'):'加入复习','secondary')}</div>`)
}
function practice(){
  return title('练习中心')+`<div class="grid"><section class="card"><h2>专项训练</h2>
    ${shortcut('choose:quiz','stack','主题测验','挑选一个场景，检验短语和单词','mint')}
    ${shortcut('wrong','flag','错题重练',state.wrong.length+' 项待巩固','gold')}
    ${shortcut('choose:speak','mic','口语翻译','自选主题 · 逐句对照','lavender')}
    ${shortcut('choose:chat','chat','场景对话','选择主题，和搭档轮流说英语','blue')}
    ${shortcut('history','clock','对话历史',state.chats.length+' 次练习','mint')}</section>
    ${quick(current(day()))}
    <section class="card"><h2>记忆计划</h2><p>复习间隔为 1、3、7、14、30 天。答错的表达会重新开始。</p>
    <div class="flex wrap">${btn('calendar','复习日历','secondary')}${btn('manage','管理复习 · '+Object.keys(state.memory).length,'secondary')}</div></section>
    <section class="card"><h2>新手体验</h2><p>试学两条表达，体验四个学习阶段，不计入打卡。</p>${primary('demo','开始体验')}</section></div>`
}
function calendar(){
  const d=date(day()),m=d.getUTCMonth()+month,y=d.getUTCFullYear()
  const first=Date.UTC(y,m,1)/86400000,end=Date.UTC(y,m+1,1)/86400000
  const selected=date(first)
  let html='<div class="line">'+ico('month:-1','left','上个月')+'<b>'+selected.getUTCFullYear()+' 年 '+(selected.getUTCMonth()+1)+' 月</b>'+ico('month:1','right','下个月')+'</div><div class="calendar">'
  html+=[...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('')+'<span></span>'.repeat((selected.getUTCDay()+6)%7)
  for(let i=first;i<end;i++){
    const count=Object.values(state.memory).filter(x=>!x.skip&&x.next===i).length
    html+=btn('date:'+i,(i-first+1)+(count?`<small>${count} 项</small>`:''),(i===day()?'now ':'')+(state.completed[i]?'checked':''),'',i>day()&&!count)
  }
  modal('学习日历',html+'</div><p>绿色表示已打卡，日期下方标注计划复习量。</p>'+btn('today','回到今天','secondary'))
}

function schedule(id,correct){
  const old=state.memory[id]
  const stage=correct?Math.min(4,(old?.stage??-1)+1):0
  state.memory[id]={stage,next:day()+[1,3,7,14,30][stage],skip:old?.skip||false}
}
const shuffle=arr=>{
  const a=[...arr]
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a
}
function record(id,ok){
  const log=state.log[day()]??={right:0,total:0}
  log.total++
  if(ok)log.right++
  state.wrong=state.wrong.filter(k=>k!==id)
  if(!ok)state.wrong.unshift(id)
}
const normalize=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const tokens=x=>x.word?[...x.text]:x.text.split(' ')
const modes=['read','meaning','usage','order']
const labels={read:'听与看',meaning:'理解',usage:'运用',order:'回忆',listen:'听音选义',translate:'口语翻译'}
const names={learn:'沉浸学习',demo:'体验课',flash:'闪电测验',quiz:'主题测验',review:'间隔复习',wrong:'错题重练',saved:'收藏测验',speak:'口语翻译'}
function start(mode,id=current(day()).id,part='phrases'){
  const t=topics[id],key=[mode,id,part].join('-')
  let arr=t[part]
  if(mode==='demo')arr=arr.slice(0,2)
  if(mode==='flash')arr=shuffle(items).slice(0,10)
  if(mode==='quiz')arr=shuffle([...t.phrases,...t.words])
  if(mode==='wrong')arr=state.wrong.map(k=>byId[k])
  if(mode==='saved')arr=state.stars.map(k=>byId[k])
  if(mode==='review')arr=due().map(k=>byId[k])
  const multi=mode==='learn'||mode==='demo'
  const questions=multi?modes.flatMap(m=>arr.map(x=>[x.id,m])):arr.map((x,i)=>[x.id,mode==='speak'?'translate':['meaning','listen','order','usage'][i%4]])
  session=state.drafts[key]||{mode,key,id:+id,part,questions,idx:0,answers:[],until:mode==='flash'?Date.now()+120000:null}
  if(!session.questions.length){
    session=null
    return modal(names[mode],empty(mode==='review'?'暂时没有到期内容，完成学习后明天再来。':'目前没有可练习的条目。','go:library','选择主题'))
  }
  dialog.close()
  navigate('session/'+key)
}
function persist(){
  if(!session)return
  state.drafts[session.key]=session
  save()
}
function countdown(){
  clearInterval(timer)
  if(session?.until){
    const tick=()=>{
      const n=Math.ceil((session.until-Date.now())/1000)
      if(n<=0)return finish(true)
      $('#time').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
    }
    timer=setInterval(tick,500)
    tick()
  }
}
const currentItem=()=>byId[session.questions[session.idx][0]]
function question(autoplay=true){
  const s=session,x=currentItem(),m=s.questions[s.idx][1],len=s.questions.length
  const multi=['learn','demo'].includes(s.mode),answered=s.answers.length>s.idx
  const a=s.answers[s.idx],i=s.idx
  let content=''
  const tools=`<div class="flex">${sound(x)}${star(x)}</div>`
  if(m==='read'){
    content=`<div class="studyword"><h2>${x.text}</h2>${tools}<p>${x.cn}</p></div>
      <div class="example"><b>语境例句</b><p class="sentence">${x.example} ${ico('example:'+x.id,'sound','播放例句')}</p>${x.translation}</div>`
  }else if(m==='order'){
    if(!s.pieces){
      const original=tokens(x)
      s.pieces=shuffle(original)
      if(s.pieces.join('')===original.join(''))s.pieces.push(s.pieces.shift())
      s.chosen=[]
    }
    content=`<h2>${x.cn}</h2><p>按顺序选择${x.word?'字母':'词块'}，或用键盘输入。</p>
    <div class="assembly">${s.chosen.map((k,j)=>btn('undo:'+j,s.pieces[k],'chunk','撤回',answered)).join('')}</div>
    <div class="flex wrap pieces">${s.pieces.map((w,k)=>btn('piece:'+k,w,'chunk','',answered||s.chosen.includes(k))).join('')}</div>
    ${!answered?`<input id="typed" value="${escape(s.typed||'')}" placeholder="直接输入英文" autocomplete="off" lang="en" aria-label="拼写答案"><div class="line"><div>${btn('hint','提示','link')} ${btn('reveal','揭示答案','link')}</div>${primary('submit','确认答案')}</div>`:''}`
  }else if(m==='translate'){
    content=`<h2>${x.translation}</h2><p>请用英文说出这句话。也可以直接输入。</p>
      <div class="flex"><input id="typed" lang="en" value="${escape(s.typed||'')}" placeholder="Your answer" aria-label="英文翻译" ${answered?'disabled':''}>${answered?'':ico('dictate','mic','开始语音识别','speaker')}</div>
      ${!answered?'<p class="small">按参考句的用词匹配度反馈，其他译法也可能正确。</p><div class="line">'+btn('reveal','查看参考句','link')+primary('submit','提交翻译')+'</div>':''}`
  }else{
    const english=m==='usage'
    s.options??=shuffle([x,...shuffle(topics[x.topic][x.word?'words':'phrases'].filter(y=>y!==x)).slice(0,3)]).map(y=>y.id)
    const prompt=m==='listen'?btn('sound:'+x.id,I('sound',28)+' 播放发音','secondary'):english?x.cn:x.text
    content=`<h2>${prompt}</h2><p>${english?'选择对应的英文表达':'选择正确的中文意思'}</p><div class="choices">${s.options.map((id,j)=>btn('answer:'+id,`<span>${'ABCD'[j]}</span>${english?byId[id].text:byId[id].cn}`,
      'choice '+(answered?(id===x.id?'correct':a.input===id?'incorrect':''):''),'',answered)).join('')}</div>`
  }
  if(answered)content+=`<div class="feedback ${a.ok?'correct':'incorrect'}">
    <b>${m==='translate'?'参考词匹配度 '+a.score+'%':a.ok?'回答正确！':'再看看正确答案'}</b>
    <p class="sentence">${m==='translate'?x.example:x.text+' · '+x.cn} ${ico((m==='translate'?'example:':'sound:')+x.id,'sound','播放参考答案')}</p>
    ${m==='order'&&a.input?'<div>你的答案　'+escape(a.input)+'</div>':''}
    ${m==='translate'?'<small>重点表达　'+x.text+' · '+x.cn+'</small>':''}</div>`
  app.innerHTML=`<div class="narrow"><div class="line head">${ico('exit','x','退出练习')}<b>${names[s.mode]} · ${multi?'第 '+(1+modes.indexOf(m))+' 阶段 ':''}${labels[m]}</b>
   <b id="time">${s.until?'':(i+1)+' / '+len}</b></div>${meter(i+1,len)}
   <section class="card study">${content}
    ${answered||m==='read'?primary('advance',i===len-1?'查看结果':'继续'):''}</section>
    <p class="center small">${topics[x.topic].name} · ${x.word?'单词':'短语'} · 第 ${i+1} / ${len} 项</p></div>`
  persist()
  countdown()
  if(autoplay&&session&&!answered&&(m==='listen'||(m==='read'&&state.auto)))say(x.text)
}
function answer(input,skip=false){
  const s=session
  if(s.answers.length>s.idx)return
  const x=currentItem(),m=s.questions[s.idx][1]
  let ok=input===x.id,score=0
  if(m==='order')ok=normalize(input)===normalize(x.text)
  if(m==='translate'){
    const target=normalize(x.example).split(' '),words=normalize(input).split(' ')
    let hits=0
    for(const w of target){let i=words.indexOf(w);if(i!==-1){hits++;words.splice(i,1)}}
    score=Math.round(100*hits/(target.length+words.length))
    ok=score>=80
  }
  if(skip)ok=false
  s.answers.push({ok,input,score})
  if(s.mode!=='demo')record(x.id,ok)
  question(false)
}
function advance(){
  const s=session
  if(s.questions[s.idx][1]==='read')s.answers.push(null)
  if(s.answers.length<=s.idx)return
  stop()
  s.idx++
  for(const k of ['typed','pieces','chosen','options'])delete s[k]
  if(s.idx===s.questions.length)finish()
  else question()
}
function finish(expired=false){
  clearInterval(timer)
  stop()
  const s=session, wrong=new Set(),results=s.answers.filter(Boolean),learn=s.mode==='learn'
  s.questions.forEach(([id,m],i)=>{
    if(m==='read')return
    if(!s.answers[i]?.ok)wrong.add(id)
    if(expired&&!s.answers[i]){record(id,false);results.push({ok:false})}
  })
  const correct=results.filter(a=>a.ok).length
  if(s.mode!=='demo'){
    for(const id of wrong)if(!state.wrong.includes(id))state.wrong.push(id)
    if(learn||s.mode==='review'){
      for(const id of new Set(s.questions.map(q=>q[0]))){
        if(!learn||state.memory[id]?.last!==day()){
          schedule(id,!wrong.has(id))
          state.memory[id].last=day()
        }
      }
    }
    if(learn&&s.part==='phrases'&&s.id===current(day()).id)state.completed[day()]=true
    state.history.unshift({day:day(),name:names[s.mode],correct,total:results.length})
    state.history=state.history.slice(0,100)
  }
  delete state.drafts[s.key]
  save()
  session=null
  dialog.close()
  const done=learn&&s.part==='phrases'&&s.id===current(day()).id
  app.innerHTML=`<div class="narrow"><section class="card study center"><img class="avatar big" src="./cat.svg" alt="">
    <h1>${done?'今日打卡完成！':expired?'时间到！':'练习完成！'}</h1>
    <p>答对 ${correct} / ${results.length} 道 · 正确率 ${Math.round(correct/results.length*100)}%</p>
    ${s.mode==='speak'?'<p>平均参考词匹配度 '+Math.round(results.reduce((n,r)=>n+r.score,0)/results.length)+'%</p>':''}
    ${wrong.size?'<h3>建议再练</h3>'+rows([...wrong].map(id=>byId[id]),false):''}
    <div class="flex wrap center actions">${btn('go:home','返回首页','secondary')}${done?primary('learn:'+s.id+':words','加练单词'):primary('go:practice','练习中心')}</div>
    </section></div>`
  scrollTo(0,0)
}
function dictate(el){
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Speech)return toast('此浏览器没有语音识别，请用键盘输入。')
  if(recognition){stop();return}
  stop()
  const r=recognition=new Speech()
  r.lang=state.accent
  const field=$('#typed')
  r.onresult=e=>{field.value=e.results[0][0].transcript;field.dispatchEvent(new Event('input',{bubbles:true}))}
  r.onerror=e=>{if(e.error!=='aborted')toast('识别失败，请检查麦克风权限和网络或改用键盘。')}
  r.onend=()=>{el.classList.remove('playing');if(recognition===r)recognition=null}
  el.classList.add('playing')
  try{r.start()}catch{r.onend();toast('语音识别不可用，请输入英文。')}
}

function conversation(id,history=false){
  const t=topics[id],messages=chat.messages
  const i=messages.length
  const hits=messages.filter((msg,j)=>normalize(msg).includes(normalize(t.phrases[j].text))).length
  app.innerHTML=`<div class="narrow"><div class="line head">${ico('go:practice','left','返回练习')}<h2>${t.name} · 场景对话</h2>${ico('history','clock','对话历史')}</div>
  <section class="card"><div class="line"><b>情景跟练</b><span>目标表达 ${hits} / 5</span></div>
  <p class="small">按预设对话轮流练习。说出或输入英文，尝试用上目标表达。</p>
  <div class="conversation">${t.phrases.slice(0,i+1).map((x,j)=>`<div class="bubble">${x.prompt} ${ico('prompt:'+x.id,'sound','朗读')}</div>
    ${messages[j]?'<div class="bubble mine">'+escape(messages[j])+' '+ico('mine:'+j,'sound','回听')+'</div>':''}`).join('')}</div>
    ${i===5||history?`<p>本轮完成，使用了 ${hits} 条目标表达。</p>${primary('chat:'+id,'再练一遍')}`:
      `<details><summary>提示 · ${t.phrases[i].cn}</summary><p>${t.phrases[i].text} ${sound(t.phrases[i])}</p></details>
      <div class="flex reply"><input lang="en" id="typed" aria-label="对话回复" maxlength="300" placeholder="输入英文回复…">${ico('dictate','mic','语音输入','speaker')}${btn('send',I('arrow'),'primary','发送')}</div>`}</section></div>`
  if(i&&!history)window.scrollTo(0,document.body.scrollHeight)
}
function profile(){
  const [total,right]=stats(), learned=Object.keys(state.memory).length,days=Object.keys(state.completed).length
  const badges=[['初次打卡',days,1],['连续一周',streak(),7],['词汇收集家',learned,25],['练习达人',total,100],['大胆开口',state.chats.length,1],['月度里程碑',days,30]]
  return title('我的学习')+`<div class="grid">
  <div class="card"><div class="flex"><img class="avatar big" src="cat.svg" alt=""><h2 class="grow">${escape(state.name)}</h2>${ico('settings','settings','设置')}</div>
  <div class="metrics">${[[days,'累计打卡'],[learned,'已学表达'],[total,'累计答题'],[total?Math.round(right/total*100)+'%':'—','正确率']].map(([v,l])=>`<div><strong>${v}</strong>${l}</div>`).join('')}</div>
  <div class="flex wrap">${btn('settings','学习设置','secondary')}${btn('backup','数据备份','secondary')}${btn('install','安装到桌面','secondary')}</div>
  </div>${weekly()}
  <div class="card"><h2>成就墙</h2><div class="catalog badges">${badges.map(([n,a,b])=>`<div class="center ${a>=b?'unlocked':''}">${I('medal',35)}<b>${n}</b>${Math.min(a,b)} / ${b}</div>`).join('')}</div></div>
  <div class="card"><h2>最近练习</h2>${state.history.slice(0,6).map(x=>`<p class="line small">${pretty(x.day)}　${x.name} <b>${x.correct}/${x.total}</b></p>`).join('')||'<p>完成练习后，在这里查看成绩。</p>'}${btn('history','对话历史','link')}</div></div>`
}
function settings(){
  const select=(k,label,values)=>`<label class="line">${label}<select data-pref="${k}">${values.map(([v,t])=>`<option value="${v}" ${state[k]===v?'selected':''}>${t}</option>`).join('')}</select></label>`
  modal('学习设置',`<div class="preferences">
    ${apiBase?btn('account',signedIn()?'云端学习记录':'手机 / 邮箱验证码登录','secondary'):''}
    <label class="line">昵称<input id="name" maxlength="18" value="${escape(state.name)}"></label>
    ${select('theme','外观',[['light','浅色'],['dark','深色'],['system','跟随系统']])}
    ${select('accent','发音',[['en-US','美式英语'],['en-GB','英式英语']])}
    ${select('rate','朗读速度',[0.6,0.8,1,1.2,1.5].map(v=>[v,v+' ×']))}
    <label class="line">自动朗读<input type="checkbox" id="auto" ${state.auto?'checked':''}></label>
    <label class="line">每日提醒<input type="time" id="reminder" value="${state.reminder}"></label>
    <p class="small">提醒仅在网页打开时有效，清空时间即可关闭。语音识别可能由浏览器的在线语音服务处理。</p>
    <div class="flex wrap">${btn('backup','数据备份','secondary')}${btn('install','安装到桌面','secondary')}<a class="link" href="https://github.com/lyl9533/easy-english/issues/new" target="_blank" rel="noopener">意见反馈 ↗</a></div></div>`)
}
function theme(){
  document.documentElement.dataset.theme=state.theme==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):state.theme
}
function backup(){
  modal('学习数据',`<p>进度保存在此浏览器。备份包括昵称、答题记录与对话内容，不含未完成的练习草稿。换设备前请先导出并妥善保存。</p>
    ${btn('export','导出 JSON 备份','primary')}<p>导入将替换当前学习记录。</p><input type="file" id="import" accept=".json"> `)
}
const links=[['home','今日学习','home'],['library','内容库','book'],['practice','练习中心','bolt'],['vocab','生词本','star'],['profile','我的','user']]
function navigation(){
  const active=({topic:'library',session:'practice',chat:'practice'})[route]||route
  $('header').innerHTML=`<div class="bar">${btn('go:home','<span class="logo">e</span>Easy English','brand')}
    <nav>${links.map(([r,t,i])=>btn('go:'+r,I(i,19)+t,active===r?'active':'')).join('')}</nav>
    <div class="tools">${ico('find','search','搜索')}${ico('settings','settings','设置')}${btn('go:profile','<img src="./cat.svg" class="avatar" alt="">','icon','我的学习')}</div></div>`
}
function navigate(to){
  if(location.hash.slice(1)!==to)location.hash=to
  else render()
}
function render(){
  stop()
  clearInterval(timer)
  dialog.close()
  const [p,id]=location.hash.slice(1).split('/')
  const prev=route
  route=p||'home'
  if(prev!==route){query='';vocab='全部';category=level='全部';list='phrases'}
  const t=topics[Number(id)]
  navigation()
  scrollTo(0,0)
  if(route==='session'){
    session=session?.key===id?session:Object.hasOwn(state.drafts,id)?state.drafts[id]:null
    if(session)return question()
    return navigate('practice')
  }
  session=null
  if(route==='chat'&&t){
    if(!chat||chat.id!==t.id)chat={id:t.id,messages:[],day:day()}
    return conversation(t.id)
  }
  app.innerHTML=route==='library'?library():route==='topic'&&t?
    btn('go:library',I('left',16)+' 内容库','link')+title(t.name,t.en)+`<div class="grid">${expressionList(t)}${quick(t)}</div>`:
    route==='practice'?practice():route==='profile'?profile():route==='vocab'?title('生词本','已收藏 '+state.stars.length+' 个表达')+searchbox('搜索收藏的内容')+filter('vocab',['全部','短语','单词'],vocab)+'<div id="results">'+results()+'</div>':home()
}
function manage(){
  modal('管理复习',Object.keys(state.memory).map(id=>{
    const x=byId[id],r=state.memory[id]
    return `<div class="line manage"><div><b>${x.text}</b><small>${r.skip?'已暂停':r.next<=day()?'待复习':pretty(r.next)+' 复习'} · ${r.stage>=3?'已掌握':'巩固中'}</small></div>${btn('memory:'+id,r.skip?'恢复':'暂停','secondary')}</div>`
  }).join('')||'<p>学习完成后将自动加入复习计划。</p>')
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]')
  if(!el)return
  const [act,v,w]=el.dataset.do.split(':')
  const x=byId[v]
  switch(act){
    case 'go':if(v==='home')offset=0;dialog.close();navigate(v);break
    case 'close':dialog.close();break
    case 'find':navigate('library');setTimeout(()=>$('#search')?.focus(),80);break
    case 'settings':settings();break
    case 'prev':offset--;list='phrases';render();break
    case 'next':offset=Math.min(offset+1,0);list='phrases';render();break
    case 'calendar':month=0;calendar();break
    case 'month':month+=+v;calendar();break
    case 'date':if(+v>day()){
      modal(pretty(+v),rows(Object.keys(state.memory).filter(id=>!state.memory[id].skip&&state.memory[id].next===+v).map(id=>byId[id])))
      break
    }
    case 'today':offset=v?+v-day():0;list='phrases';navigate('home');break
    case 'list':list=v;render();break
    case 'category':category=v;render();break
    case 'level':level=v;render();break
    case 'vocab':vocab=v;render();break
    case 'clear':query='';category=level='全部';navigate('library');break
    case 'detail':detail(x);break
    case 'sound':say(x.text,el);break
    case 'example':say(x.example,el);break
    case 'prompt':say(x.prompt,el);break
    case 'mine':say(chat.messages[v],el);break
    case 'star':{
      const has=state.stars.includes(v)
      state.stars=has?state.stars.filter(id=>id!==v):[v,...state.stars]
      save()
      document.querySelectorAll('[data-do="star:'+v+'"]').forEach(b=>b.outerHTML=star(x))
      if(route==='vocab'){
        $('#results').innerHTML=results()
        $('.head p').textContent='已收藏 '+state.stars.length+' 个表达'
      }
      toast(has?'已取消收藏':'已加入生词本')
      break
    }
    case 'memory':{
      const r=state.memory[v]
      if(!r)schedule(v,false)
      else {r.skip=!r.skip;if(!r.skip)r.next=day()+1}
      save()
      if(dialog.querySelector('.manage'))manage()
      else {dialog.close();toast(state.memory[v].skip?'已暂停复习':'已安排明天复习')}
      break
    }
    case 'manage':manage();break
    case 'choose':modal('选择主题',topics.map(t=>btn(v+':'+t.id,t.name+I('right',16),'line option')).join(''));break
    case 'demo':case 'learn':case 'speak':case 'flash':case 'quiz':case 'wrong':case 'saved':case 'review':start(act,v,w);break
    case 'answer':answer(v);break
    case 'advance':advance();break
    case 'piece':session.chosen.push(+v);session.typed='';question(false);break
    case 'undo':session.chosen.splice(+v,1);question(false);break
    case 'hint':toast('开头是 '+tokens(currentItem())[0]);break
    case 'reveal':answer('',true);break
    case 'submit':{
      const item=currentItem()
      const input=$('#typed').value.trim()||session.chosen?.map(k=>session.pieces[k]).join(item.word?'':' ')
      if(!input)return toast('请先输入或选择答案。')
      answer(input);break
    }
    case 'exit':modal('退出练习？','<p>将自动保留进度。限时测验的计时会继续。</p><div class="flex">'+btn('close','继续练习','secondary')+btn('go:practice','保存并退出','primary')+'</div>');break
    case 'chat':chat=null;dialog.close();navigate('chat/'+v);break
    case 'dictate':dictate(el);break
    case 'send':{
      const text=$('#typed').value.trim()
      if(!/[a-z]/i.test(text))return toast('请先说出或输入英文。')
      chat.messages.push(text)
      if(chat.messages.length===5){
        state.chats.unshift(chat);state.chats=state.chats.slice(0,50);save()
      }
      conversation(chat.id)
      if(chat.messages.length<5){$('#typed').focus();if(state.auto)say(topics[chat.id].phrases[chat.messages.length].prompt)}
      break
    }
    case 'history':modal('对话历史',state.chats.map((c,i)=>btn('log:'+i,topics[c.id].name+'　'+pretty(c.day)+I('right',16),'line option')).join('')||'<p>结束五轮对话后会保存在这里。</p>');break
    case 'log':{
      const c=state.chats[v]
      modal(topics[c.id].name,c.messages.map((msg,j)=>'<p>'+topics[c.id].phrases[j].prompt+'</p><div class="bubble mine">'+escape(msg)+'</div>').join(''))
      break
    }
    case 'account':account();break
    case 'authCode':case 'authVerify':case 'upload':case 'pull':case 'aiSend':remote(act,el);break
    case 'logout':signOut();settings();break
    case 'ai':aiMessages=[];onlineChat();break
    case 'backup':backup();break
    case 'export':{
      const a=document.createElement('a')
      a.download='easy-english-'+day()+'.json'
      a.href=URL.createObjectURL(new Blob([JSON.stringify({...state,drafts:{}})],{type:'application/json'}))
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);break
    }
    case 'install':if(install){install.prompt();install=null}else modal('安装到桌面','<p>iPhone 请用 Safari 打开网站，轻点分享，再选择“添加到主屏幕”。</p><p>Android 或电脑请在浏览器菜单里选择“安装应用”或“添加到主屏幕”。</p>');break
  }
})
document.addEventListener('input',e=>{
  const field=e.target
  if(field.id==='search'){query=field.value;$('#results').innerHTML=results()}
  if(field.id==='typed'&&session&&!dialog.open){session.typed=field.value;persist()}
})
document.addEventListener('change',async e=>{
  const f=e.target
  if(f.dataset.pref){const k=f.dataset.pref;state[k]=k==='rate'?+f.value:f.value;theme()}
  else if(f.id==='name')state.name=f.value.trim()||'学习者'
  else if(f.id==='auto')state.auto=f.checked
  else if(f.id==='reminder'){
    state.reminder=f.value
    if(f.value&&'Notification'in window&&Notification.permission==='default')await Notification.requestPermission().catch(()=>{})
  }else if(f.id==='import'&&f.files[0]){
    try{
      const data=readBackup(await f.files[0].text())
      if(confirm('确认用备份替换当前学习记录？')){
        state=data;save();location.replace('#home');location.reload()
      }
    }catch{toast('备份格式不正确，未更改数据。')}
    return
  }else return
  save()
})
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.target.id==='typed')e.target.closest('main,dialog').querySelector('[data-do="submit"],[data-do="send"],[data-do="aiSend"]')?.click()
})
dialog.addEventListener('close',()=>{aiMessages=[];if(route==='profile')app.innerHTML=profile()})
window.addEventListener('hashchange',render)
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme)
let lastDay=day()
setInterval(()=>{
  if(day()!==lastDay){lastDay=day();if(route==='home')render()}
  if(state.reminder===new Date().toTimeString().slice(0,5)&&!state.completed[day()]&&state.reminded!==day()){
    state.reminded=day();save()
    toast('到时间了，开始今天的英语学习吧！')
    if('Notification'in window&&Notification.permission==='granted')try{new Notification('Easy English',{body:'今日主题 · '+current(day()).name})}catch{}
  }
},20000)
theme()
save()
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存暂不可用。'))

// Restore a portable record only after validating the complete file.
// In-progress sessions stay on the device that started them.
function readBackup(raw){
  if(raw.length>5000000)throw Error('size')
  const src=JSON.parse(raw),out=defaults()
  const check=ok=>{if(!ok)throw Error('format')}
  const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000000
  const validDay=n=>count(n)&&n<100000
  const validId=id=>typeof id==='string'&&Object.hasOwn(byId,id)
  const counts=o=>count(o.total)&&count(o.right)&&o.right<=o.total
  check(src.version===1&&validDay(src.start)&&typeof src.name==='string'&&src.name.length<=18)
  check(['light','system','dark'].includes(src.theme)&&['en-US','en-GB'].includes(src.accent))
  check([0.6,0.8,1,1.2,1.5].includes(src.rate)&&typeof src.auto==='boolean')
  check(typeof src.reminder==='string'&&/^(?:[0-2]\d:[0-5]\d)?$/.test(src.reminder))
  for(const k of ['start','name','theme','accent','rate','auto','reminder'])out[k]=src[k]
  for(const k of ['stars','wrong']){
    check(Array.isArray(src[k])&&src[k].every(validId))
    out[k]=[...new Set(src[k])]
  }
  for(const [id,r] of Object.entries(src.memory)){
    check(validId(id)&&count(r.stage)&&r.stage<5&&validDay(r.next)&&typeof r.skip==='boolean')
    out.memory[id]={stage:r.stage,next:r.next,skip:r.skip,last:validDay(r.last)?r.last:null}
  }
  for(const [d,done] of Object.entries(src.completed)){
    check(validDay(+d)&&done===true)
    out.completed[+d]=true
  }
  for(const [d,l] of Object.entries(src.log)){
    check(validDay(+d)&&counts(l))
    out.log[+d]={total:l.total,right:l.right}
  }
  out.history=src.history.map(h=>{
    check(validDay(h.day)&&Object.values(names).includes(h.name)&&counts({...h,right:h.correct}))
    return {day:h.day,name:h.name,total:h.total,correct:h.correct}
  })
  out.chats=src.chats.map(c=>{
    check(count(c.id)&&topics[c.id]&&validDay(c.day)&&Array.isArray(c.messages)&&c.messages.length===5)
    check(c.messages.every(m=>typeof m==='string'&&m.length<=1000))
    return {id:c.id,day:c.day,messages:c.messages}
  })
  return out
}

let aiMessages=[]
function account(){
  modal('学习账号',signedIn()?`
    <p>手动同步学习记录、偏好和对话历史。未完成的练习草稿不会上传。</p>
    <div class="flex wrap">${btn('upload','上传本机记录','secondary')}${btn('pull','恢复云端记录','secondary')}
    ${btn('ai','AI 场景对话','primary')}${btn('logout','退出账号','link')}</div>
    <p class="small">会话仅在当前页面有效。退出后本机记录仍然保留。</p>`:`
    <p>使用邮箱或含国际区号的手机号登录。</p>
    <input id="identifier" placeholder="邮箱或手机号" maxlength="254" autocomplete="username">
    <p>${btn('authCode','获取验证码','secondary')}</p>
    <input id="otp" placeholder="验证码" autocomplete="one-time-code" maxlength="12">
    <p>${btn('authVerify','验证并登录','primary')}</p>`)
}
function onlineChat(){
  modal('AI 对话 · '+current().name,`<p class="small">消息会发送给已配置的口语服务。关闭后不保留对话。</p>
    ${aiMessages.map(m=>'<div class="bubble '+(m.role==='user'?'mine':'')+'">'+escape(m.content)+'</div>').join('')}
    <div class="flex reply"><input id="typed" placeholder="输入英文" maxlength="500">
    ${ico('dictate','mic','开始语音输入','speaker')}${btn('aiSend','发送','primary')}</div>`)
  dialog.scrollTop=dialog.scrollHeight
}
async function remote(action,el){
  el.disabled=true
  try{
    if(action==='authCode'||action==='authVerify'){
      const identifier=$('#identifier').value.trim()
      if(!/^\+\d{7,15}$|^\S+@\S+\.\S+$/.test(identifier))return toast('请检查邮箱或手机号格式。')
      if(action==='authCode'){
        await callService('/auth/code',{identifier})
        toast('验证码已发送')
      }else{
        await callService('/auth/verify',{identifier,code:$('#otp').value.trim()})
        if(el.isConnected)account()
      }
    }else if(action==='upload'&&confirm('用本机数据覆盖云端记录？')){
      await callService('/progress/save',{record:{...state,drafts:{}}})
      toast('已上传学习记录')
    }else if(action==='pull'){
      const res=await callService('/progress/load',{})
      const record=readBackup(JSON.stringify(res.record))
      if(el.isConnected&&confirm('恢复云端数据将替换本机记录和草稿，是否继续？')){
        state=record;save();location.replace('#home');location.reload()
      }
    }else if(action==='aiSend'){
      const text=$('#typed').value.trim()
      if(!text)return
      const messages=[...aiMessages.slice(-20),{role:'user',content:text}]
      const {reply}=await callService('/conversation',{topic:current().en,messages})
      if(!el.isConnected||!dialog.open)return
      if(typeof reply!=='string')throw Error('Invalid reply')
      aiMessages=[...messages,{role:'assistant',content:reply}]
      onlineChat()
      if(state.auto)say(reply)
    }
  }catch{toast('操作未完成，请检查网络、账号和服务配置。')}
  finally{el.disabled=false}
}
