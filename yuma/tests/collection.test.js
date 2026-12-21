import test from 'node:test'
import assert from 'node:assert/strict'
import {projects} from '../dist/catalog.js'
import {initial,restore,coins,blank} from '../dist/model.js'
import {patterns,attempt} from '../dist/rehearsal.js'
import {chartGuide,studioProjects} from '../dist/studio-collection.js'
import {advice,patternIndex,categoryIndex,totals} from '../dist/explore.js'
import {choices,results,groups} from '../dist/shelf.js'
import {collections} from '../dist/plan.js'
import {readFileSync} from 'node:fs'

test('Şema, ilmek provası ve gerçek sıranın her tekrarı aynı deseni verir',()=>{
 const charts=new Set()
 for(const [i,p] of studioProjects.entries()){
  assert.equal(p,projects[78+i])
  assert.ok(collections.some(c=>c.includes(78+i)))
  assert.deepEqual(p.repeat,patterns[p.sample].rows)
  assert.equal(p.face.length,8)
  const file=readFileSync('dist/assets/'+p.photo+'.webp')
  assert.equal(file.toString('ascii',8,12),'WEBP')
  charts.add(p.face.join(''))
  for(let n=1;n<=p.rows;n++){
   const row=p.sequence(n),r=(n-3)%8
   assert.equal(row.length,p.count)
   if(n<=2||n>p.rows-2){
    assert.equal(row,(p.type?'S':'D').repeat(p.count))
    assert.equal(chartGuide(p,n,false),'')
    continue
   }
   const front=p.face[7-r]
   for(let j=2;j<p.count-2;j++){
    const pos=(j-2)%8,raised=front[r%2?pos:7-pos]==='1'
    assert.equal(row[j],p.type?(raised?'Y':'S'):raised===Boolean(r%2)?'D':'T')
   }
   for(const left of [false,true]){
    const chart=chartGuide(p,n,left)
    assert.ok(chart.includes('--line:'+(7-r)))
    assert.ok(chart.includes((!left===!(r%2))?'←':'→'))
   }
  }
 }
 assert.equal(charts.size,72)
})
test('32 desenli yedeği açarken puanlar, sayaç, favori ve ders ilerlemesi korunur',()=>{
 const s=initial(false)
 s.saved=[77];s.work[77]=blank(77);s.work[77].row=2
 for(const k of patterns[31].order)attempt(s,31,k)
 attempt(s,29,patterns[29].order[0])
 const legacy={...s,drills:s.drills.slice(0,32)}
 const after=restore(JSON.stringify(legacy))
 assert.deepEqual(after,s)
 assert.equal(coins(after),coins(s))
 assert.throws(()=>restore(JSON.stringify({...legacy,mastered:[32]})))
})
test('Kütüphane kısayolları tam katalogdaki içerik sayılarıyla eşleşir',()=>{
 const s=initial(false)
 assert.equal(results(s,'all','şema',choices()).length,72)
 assert.equal(patternIndex(s).match(/data-act="drill:/g).length,patterns.length)
 assert.equal(advice().match(/class="adviceEntry"/g).length,24)
 assert.equal(categoryIndex().match(/data-act="pickGroup:/g).length,groups.length)
 for(const count of [150,104,14,24])assert.ok(totals(true).includes('<b>'+count+'</b>'))
})
