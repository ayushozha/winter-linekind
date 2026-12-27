export const sample={
  title:'A pocket museum',
  lines:[
    'Every neighborhood has a museum small enough to fit in a pocket.',
    'We asked our neighbors to bring one object with a story.',
    'One brought a bus ticket from her first week in town.',
    'Another chose a key to a shop that closed years ago.',
    'We taped each story inside the lid of a matchbox.',
    'The whole museum fits on a windowsill, beside the morning train.'
  ]
}
export const modes=['Full line','First words','Initials']
export function parse(title,script){
  const name=title.trim()
  if(!name||name.length>60)throw Error('Give your talk a title of 1 to 60 characters.')
  const lines=script.split(/\r\n|\n|\r/).map(s=>s.trim().replace(/\s+/gu,' ')).filter(Boolean)
  if(lines.length===0||lines.length>24)throw Error('Use 1 to 24 lines of text.')
  const long=lines.findIndex(s=>s.length>180)
  if(long!==-1)throw Error('Line '+(long+1)+' is over 180 characters. Split it into shorter lines.')
  return {title:name,lines}
}
export function words(line){
  return line.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:[’'-][\p{L}\p{N}\p{M}]+)*/gu)||[]
}
export function cue(line,mode){
  if(mode===0)return line
  const tokens=words(line)
  if(tokens.length===0)return '…'
  if(mode===1){
    if(tokens.length===1)return Array.from(tokens[0])[0]+'…'
    return tokens.slice(0,Math.min(2,tokens.length-1)).join(' ')+' …'
  }
  if(mode===2)return tokens.map(w=>Array.from(w)[0]).join(' ')
  throw Error('Choose a cue mode.')
}
export function queue(lines,stars,only){
  return lines.map((_,i)=>i).filter(id=>!only||stars.has(id))
}
export function clock(ms){
  const total=Math.max(0,Math.floor(ms/1000))
  return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0')
}

// Time only the prompt, never the speaker's self-assessment or a paused interval.
export class Rehearsal{
  constructor(ids,mode,lap,now){
    if(!ids.length||new Set(ids).size!==ids.length||!modes[mode])throw Error('Select at least one line and a cue mode.')
    this.ids=ids.slice()
    this.mode=mode
    this.lap=lap
    this.records=[]
    this.start(now)
  }
  get id(){return this.ids[this.records.length]}
  get retry(){return this.records.filter(r=>r.rating==='repeat').map(r=>r.line-1)}
  start(now){this.status='active';this.startTime=now;this.spent=0}
  elapsed(now){return this.spent+(this.status==='active'?Math.max(0,now-this.startTime):0)}
  pause(now){
    if(this.status!=='active')return
    this.spent=this.elapsed(now)
    this.status='paused'
  }
  resume(now){
    if(this.status!=='paused')return
    this.status='active'
    this.startTime=now
  }
  reveal(now){
    if(this.status!=='active')return
    this.spent=this.elapsed(now)
    this.status='revealed'
  }
  rate(rating,now){
    if(this.status!=='revealed'||!['ready','repeat'].includes(rating))throw Error('Reveal the line and choose a rating.')
    const row={lap:this.lap,line:this.id+1,cue:modes[this.mode],seconds:Number((this.spent/1000).toFixed(2)),rating}
    this.records.push(row)
    if(this.records.length===this.ids.length)this.status='done'
    else this.start(now)
    return row
  }
}
export function toCsv(records){
  return ['take,line,cue,seconds,self_rating',...records.map(r=>[r.lap,r.line,r.cue,r.seconds.toFixed(2),r.rating].join(','))].join('\r\n')+'\r\n'
}
