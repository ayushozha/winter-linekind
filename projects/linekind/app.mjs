import {sample,parse,words,cue,queue,clock,modes,Rehearsal,toCsv} from './model.mjs'

const $=id=>document.getElementById(id)
const two=i=>String(i).padStart(2,'0')
const now=()=>performance.now()
const selectors=['full','first','initials']
let talk=structuredClone(sample),focus=2,stars=new Set([1,4]),mode=0
let last=null,run=null,log=[]
const starSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.5 3.3 6.8 7.4 1-5.4 5.2 1.3 7.5-6.6-3.6-6.6 3.6 1.3-7.5-5.4-5.2 7.4-1Z"/></svg>'
const ids=()=>queue(talk.lines,stars,$('only').checked)
function node(tag,style='',text=''){
  const el=document.createElement(tag)
  el.className=style
  el.textContent=text
  return el
}
function toggle(id){
  if(!stars.delete(id))stars.add(id)
  if(!stars.size)$('only').checked=false
  plan()
}
function linePicker(){
  const list=$('lines')
  list.replaceChildren()
  talk.lines.forEach((line,id)=>{
    const item=node('div','item')
    const open=node('button','line')
    open.id='line-'+id
    open.title=line
    open.append(node('span','num',two(id+1)),node('span','snippet',line))
    open.onclick=()=>{
      focus=id
      if($('only').checked&&!stars.has(id))$('only').checked=false
      plan()
      if(matchMedia('(max-width:790px)').matches)$('workspace').scrollIntoView({block:'start'})
    }
    const star=node('button','flag')
    star.innerHTML=starSvg
    star.id='flag-'+id
    star.setAttribute('aria-label','Star line '+(id+1))
    star.onclick=()=>toggle(id)
    item.append(open,star)
    list.append(item)
  })
}
function phrase(value,initials=false,mark=false){
  const p=node('p',value.length>116?'long':value.length>72?'medium':'')
  if(initials)p.classList.add('initial')
  if(mark&&value===sample.lines[2]){
    p.append('One brought a ',node('mark','','bus ticket'),' from her first week in town.')
  }else p.textContent=value
  $('prompt').replaceChildren(p)
}
function stage(active,summary=false){
  $('workspace').classList.toggle('focus',active)
  $('library').hidden=$('mainnav').hidden=active
  $('exit').hidden=!active
  $('selection').hidden=$('star').hidden=active
  $('stageArea').hidden=summary
  $('summary').hidden=!summary
  $('elapsed').hidden=$('controls').hidden=!active||summary
}
function printCards(){
  $('printSheet').replaceChildren()
  for(const i of ids()){
    const card=node('article')
    card.append(node('h3','',talk.title+'   /   '+two(i+1)),node('p','',cue(talk.lines[i],mode||1)),node('p','',talk.lines[i]))
    $('printSheet').append(card)
  }
}
function plan(){
  run=null
  stage(false)
  const group=ids()
  if(!group.includes(focus))focus=group[0]
  $('only').disabled=stars.size===0
  $('title').textContent=talk.title
  const wc=words(talk.lines.join(' ')).length
  $('stats').textContent=talk.lines.length+' line'+(talk.lines.length===1?'':'s')+'    /    '+wc+' word'+(wc===1?'':'s')
  $('counter').textContent='Line '+two(focus+1)+' / '+two(talk.lines.length)
  $('previous').hidden=!last
  $('star').setAttribute('aria-pressed',stars.has(focus))
  $('star').setAttribute('aria-label','Star line '+(focus+1))
  $('scope').textContent=group.length+' line'+(group.length===1?'':'s')+' in this take · No microphone'
  phrase(cue(talk.lines[focus],mode),mode===2,!mode)
  selectors.forEach((id,i)=>$(id).setAttribute('aria-pressed',i===mode))
  talk.lines.forEach((line,id)=>{
    const button=$('line-'+id)
    button.setAttribute('aria-current',id===focus?'true':'false')
    button.parentElement.classList.toggle('current',id===focus)
    $('flag-'+id).setAttribute('aria-pressed',stars.has(id))
  })
  printCards()
}
function time(){
  if(run&&run.status!=='done')$('elapsed').textContent=clock(run.elapsed(now()))
}
function practice(){
  if(!run)return
  stage(true)
  const {status,id}=run
  const paused=status==='paused',answer=status==='revealed'
  $('counter').textContent='Line '+two(id+1)+' · '+(run.records.length+1)+' of '+run.ids.length
  $('before').hidden=answer
  $('after').hidden=!answer
  $('pause').textContent=paused?'Resume':'Pause'
  $('reveal').disabled=paused
  $('reveal').textContent=run.mode?'Reveal line':'Check myself'
  $('instruction').textContent=paused?'Your timer is paused.':answer?'How did that feel? You decide.':
    run.mode?'Say the full line from this cue.':'Read this line aloud at your own pace.'
  phrase(paused?'Paused':cue(talk.lines[id],answer?0:run.mode),run.mode===2&&!answer&&!paused)
  time()
}
function start(group){
  run=new Rehearsal(group,mode,(last?.lap||0)+1,now())
  practice()
  window.scrollTo(0,0)
  $('reveal').focus({preventScroll:true})
}
function rate(rating){
  run.rate(rating,now())
  if(run.status==='done'){
    log.push(...run.records)
    last=run
    report()
  }else{
    practice()
    $('reveal').focus({preventScroll:true})
  }
}
function report(){
  stage(true,true)
  run=null
  const count=last.records.length,n=last.retry.length
  $('take').textContent='Take '+two(last.lap)
  $('headline').textContent=n?n+' line'+(n===1?'':'s')+' to revisit':'All lines marked ready'
  $('summaryText').textContent=(count-n)+' of '+count+' marked ready · '+modes[last.mode]+' · Self-check'
  const rows=$('results')
  rows.replaceChildren()
  for(const record of last.records){
    const ok=record.rating==='ready'
    const row=node('div','row'+(ok?'':' miss'))
    row.append(node('span','','Line '+two(record.line)),node('span','',record.seconds.toFixed(2)+' s'),
      node('span','rating',ok?'Ready':'Try again'))
    rows.append(row)
  }
  $('retry').textContent=n?'Retry '+n+' line'+(n===1?'':'s'):'Practice again'
  $('headline').focus()
}
function draft(source){
  $('talk').value=source.title
  $('script').value=source.lines.join('\n')
  $('error').textContent=''
}
$('edit').onclick=()=>{draft(talk);$('editor').showModal()}
$('sample').onclick=()=>draft(sample)
$('draft').onsubmit=e=>{
  e.preventDefault()
  try{talk=parse($('talk').value,$('script').value)}
  catch(err){$('error').textContent=err.message;return}
  focus=0;stars.clear();mode=0;last=null;log=[]
  $('only').checked=false
  $('editor').close()
  linePicker()
  plan()
}
$('only').onchange=plan
$('star').innerHTML=starSvg
$('star').onclick=()=>toggle(focus)
selectors.forEach((id,i)=>$(id).onclick=()=>{mode=i;plan()})
$('begin').onclick=()=>start(ids())
$('pause').onclick=()=>{
  run.status==='paused'?run.resume(now()):run.pause(now())
  practice()
}
$('reveal').onclick=()=>{
  run.reveal(now())
  practice()
  $('ready').focus({preventScroll:true})
}
$('ready').onclick=()=>rate('ready')
$('repeat').onclick=()=>rate('repeat')
$('retry').onclick=()=>{mode=last.mode;start(last.retry.length?last.retry:last.ids)}
$('exit').onclick=()=>{plan();$('begin').focus({preventScroll:true})}
$('previous').onclick=report
$('help').onclick=()=>$('guide').showModal()
$('print').onclick=()=>window.print()
$('save').onclick=()=>{
  const a=node('a')
  a.href=URL.createObjectURL(new Blob([toCsv(log)],{type:'text/csv;charset=utf-8'}))
  a.download='linekind-times.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
for(const b of document.querySelectorAll('.quit'))b.onclick=()=>b.closest('dialog').close()
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&run?.status==='active'){
    run.pause(now())
    practice()
  }
})
setInterval(time,250)
linePicker()
plan()
