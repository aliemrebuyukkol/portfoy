import {validSupplies} from './supplies.js'
import {validNotebook} from './tailor.js'
import {validPlan} from './plan.js'
import {validSetup} from './foundation.js'
import {validMini,lastStage} from './mini-steps.js'
import {newRow,validRow} from './row.js'
import {firstState,validFirst} from './first.js'
import {hasHands,gripTotal} from './grips.js'
import {patterns} from './rehearsal.js'
import {projects,lessons,stitchGoal,adjustable} from './catalog.js'
export const endingSteps=p=>p.finishSteps??p.end.split(/(?<=\.)\s+(?=[A-ZİÜÖÇŞĞ])/u)
const endingCount=p=>endingSteps(p).length
export const key='yuma.v1'
export function stamp(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function week(now=new Date()){
  return Array.from({length:7},(_,i)=>{
    const d=new Date(now)
    d.setDate(now.getDate()-(now.getDay()+6)%7+i)
    return stamp(d)
  })
}
export function blank(i){
  return {...(projects[i].mini?{stage:0}:{}),row:0,stitches:0,total:projects[i].rows,note:'',ended:false,mark:null}
}
export function initial(demo=true){
  const days=week().filter(x=>x<=stamp())
  return {
    demo,making:false, row:newRow(),first:firstState(), name:demo?'Elif':'',left:false,track:0,goal:4,
    days:demo?days.filter((_,i)=>i===0||i===2||i===4):[],
    learned:demo?[0,1]:[], saved:[], owned:[], placed:[],current:0,
    work:demo?{0:{...blank(0),row:8}}:{}, lessonSteps:{}, drills:patterns.map(()=>0), mastered:[], grips:[]
  }
}
export const decor=[['Işık zinciri',80],['Uçuşan kelebekler',120],['Akşam ışığı',150]]
export const completed=s=>Object.values(s.work).filter(x=>x.ended).length
export const coins=s=>60+s.row.won.length*30+s.first.done.length*20+s.grips.length*5+s.mastered.length*20+s.learned.length*30+completed(s)*100-s.owned.reduce((v,i)=>v+decor[i][1],0)
export function track(s){
  if(!s.days.includes(stamp()))s.days.push(stamp())
}
export function finishLesson(s,i){
  track(s)
  delete s.lessonSteps[i]
  if(s.learned.includes(i))return 0
  s.learned.push(i)
  return 30
}
export function move(w,n){
  if(w.ended||!Number.isInteger(n))return
  const next=Math.max(0,Math.min(n,w.total))
  if(w.row!==next){w.stitches=0;delete w.finishAt}
  w.row=next
}
export function finish(s,id){
  const w=s.work[id]
  if(!w||w.ended||w.row!==w.total)return 0
  if(projects[id].mini){
    if(w.stage!==lastStage(projects[id]))return 0
    w.date=stamp()
  }
  track(s)
  w.ended=true
  return 100
}
export function toggle(list,id){
  if(list.includes(id))list.splice(list.indexOf(id),1)
  else list.push(id)
}
export function furnish(s,i){
  if(!s.owned.includes(i)){
    if(coins(s)<decor[i][1])return false
    s.owned.push(i)
  }
  toggle(s.placed,i)
  return true
}
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max
const ids=(a,max)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>valid(i,max))
export function restore(raw){
  const s=JSON.parse(raw)
  if(s?.constructor===Object&&s.drills===undefined&&s.mastered===undefined){
    s.drills=patterns.map(()=>0);s.mastered=[]
  }
  // Previous releases had eight or thirty-two samples. Validate old IDs before extending.
  if(Array.isArray(s?.drills)&&[8,32].includes(s.drills.length)&&ids(s.mastered,s.drills.length)){
    s.drills.push(...Array(patterns.length-s.drills.length).fill(0))
  }
  if(s?.constructor===Object&&s.grips===undefined)s.grips=[]
  if(s?.constructor===Object&&s.first===undefined)s.first=firstState()
  if(s?.constructor===Object&&s.row===undefined)s.row=newRow()
  if(s?.constructor===Object&&s.making===undefined)s.making=false
  const ok=s && (s.notebook===undefined||validNotebook(s.notebook))&&validSupplies(s)&&validPlan(s)&&validRow(s.row)&&validFirst(s.first)&&!(s.row.active&&s.first.active)&& typeof s.name==='string'&&s.name.length<=24 && typeof s.left==='boolean' &&
    typeof s.demo==='boolean'&&valid(s.track,2)&&valid(s.goal,8)&&s.goal>0&&
    typeof s.making==='boolean'&&(!s.making||(!s.row.active&&!s.first.active&&projects[s.current]?.mini&&s.work?.[s.current]))&&
    valid(s.current,projects.length)&&Array.isArray(s.days)&&s.days.every(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x))&&
    ids(s.grips,lessons.length*3)&&s.grips.length<=gripTotal&&s.grips.every(n=>hasHands(Math.floor(n/3)))&&
    ids(s.mastered,patterns.length)&&Array.isArray(s.drills)&&s.drills.length===patterns.length&&
    s.drills.every((n,i)=>valid(n,patterns[i].order.length+1)&&(n<patterns[i].order.length||s.mastered.includes(i)))&&
    ids(s.saved,projects.length)&&ids(s.learned,lessons.length)&&ids(s.owned,decor.length)&&
    ids(s.placed,decor.length)&&s.placed.every(i=>s.owned.includes(i))&&
    s.work?.constructor===Object && Object.entries(s.work).every(([k,w])=>
      valid(+k,projects.length)&&String(+k)===k&&w&&valid(w.total,10000)&&w.total>0&&
      (!projects[k].mini||validMini(w,projects[k]))&&
      (w.byOne===undefined||!!projects[k].sequence&&typeof w.byOne==='boolean')&&
      validSetup(projects[k],+k,w)&&
      (w.ready===undefined||!projects[k].mini&&typeof w.ready==='boolean'&&(w.ready||w.row===0&&!w.stitches))&&
      (w.finishAt===undefined||!projects[k].mini&&w.row===w.total&&valid(w.finishAt,endingCount(projects[k])))&&
      (adjustable(+k)||w.total===projects[k].rows)&&
      valid(w.row,w.total+1)&&valid(w.stitches??0,stitchGoal(projects[k],w)+1)&&typeof w.ended==='boolean'&&(!w.ended||w.row===w.total)&&
      (w.mark===null||valid(w.mark,w.total+1))&&typeof w.note==='string'&&w.note.length<=1500
    )&&s.lessonSteps?.constructor===Object&&Object.entries(s.lessonSteps).every(([k,v])=>valid(+k,lessons.length)&&valid(v,4))&&coins(s)>=0
  if(!ok)throw Error('Geçersiz Yuma kaydı')
  return s
}
