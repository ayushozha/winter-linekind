import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,words,cue,queue,clock,Rehearsal,toCsv} from './model.mjs'

test('script keeps explicit boundaries and normalizes pasted whitespace',()=>{
  assert.deepEqual(parse('  Short talk ',' First  idea.\r\n  \rSecond\t idea. '),
    {title:'Short talk',lines:['First idea.','Second idea.']})
  assert.throws(()=>parse('','Opening'),/title/)
  assert.throws(()=>parse('Talk',' \n '),/1 to 24/)
  assert.throws(()=>parse('Talk',Array(25).fill('x').join('\n')),/1 to 24/)
  assert.throws(()=>parse('Talk','Valid\n'+'x'.repeat(181)),/Line 2/)
})
test('word boundaries treat contractions, compounds, accented letters and numbers as units',()=>{
  assert.deepEqual(words('We’ll take 22 hand-made café signs.'),['We’ll','take','22','hand-made','café','signs'])
  assert.equal(cue('Une étoile dans le ciel.',2),'U é d l c')
  assert.equal(cue('One brought a bus ticket.',1),'One brought …')
  assert.equal(cue('¡Hola!',0),'¡Hola!')
  assert.equal(cue('Two words',1),'Two …')
  assert.equal(cue('Single',1),'S…')
  assert.equal(cue('—',2),'…')
  assert.throws(()=>cue('hello',9),/cue mode/)
})
test('a starred queue is unique and follows script order',()=>{
  assert.deepEqual(queue(['a','b','c','d'],new Set([3,1]),true),[1,3])
  assert.deepEqual(queue(['a','b','c','d'],new Set([3,1]),false),[0,1,2,3])
  assert.throws(()=>new Rehearsal([],1,1,0))
  assert.throws(()=>new Rehearsal([0,0],1,1,0))
})
test('pausing and revealing exclude inactive time from exported prompt time',()=>{
  const run=new Rehearsal([1,4],1,1,1200)
  run.pause(2600)
  assert.equal(run.elapsed(23000),1400)
  run.pause(57000)
  run.reveal(63000)
  assert.equal(run.status,'paused')
  run.resume(70000)
  run.reveal(72700)
  run.pause(76000)
  assert.equal(run.elapsed(97000),4100)
  assert.deepEqual(run.rate('ready',98000),{lap:1,line:2,cue:'First words',seconds:4.1,rating:'ready'})
  assert.equal(run.id,4)
  assert.equal(run.elapsed(99050),1050)
})
test('cannot rate an unseen prompt or rate a line twice',()=>{
  const a=new Rehearsal([0],2,1,0)
  assert.throws(()=>a.rate('ready',500))
  a.reveal(810)
  assert.throws(()=>a.rate('maybe',1000))
  a.rate('repeat',1200)
  assert.equal(a.status,'done')
  assert.throws(()=>a.rate('ready',2200))
})
test('retry only uses missed lines and the summary CSV omits script content',()=>{
  const a=new Rehearsal([1,2,4],2,1,0)
  for(const [i,status] of ['ready','repeat','ready'].entries()){
    a.reveal(i*3000+1000)
    a.rate(status,i*3000+3000)
  }
  assert.deepEqual(a.retry,[2])
  const b=new Rehearsal(a.retry,2,2,10000)
  b.reveal(12500)
  b.rate('ready',14500)
  assert.deepEqual(b.retry,[])
  const rows=toCsv([...a.records,...b.records]).trim().split('\r\n')
  assert.equal(rows[0],'take,line,cue,seconds,self_rating')
  assert.equal(rows[2],'1,3,Initials,1.00,repeat')
  assert.equal(rows[4],'2,3,Initials,2.50,ready')
})
test('clock handles long prompts and fractional seconds',()=>{
  assert.equal(clock(0),'00:00')
  assert.equal(clock(61999),'01:01')
  assert.equal(clock(3661000),'61:01')
})
