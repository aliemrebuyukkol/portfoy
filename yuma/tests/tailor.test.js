import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,restore} from '../dist/model.js'
import {measure,instruction,estimate,validNotebook,readPattern} from '../dist/tailor.js'
const scarf={width:20,length:150,stitches:18,rows:26,weight:5,ball:100,band:0,tool:0,palette:0,title:'Atkım',row:0,note:''}

test('Ölçü ve ip miktarı, %10 pay ve yukarı yuvarlama',()=>{
 assert.deepEqual(measure(scarf),{count:36,total:390,yarn:[{color:'Çam',grams:165,balls:2}]})
 assert.match(instruction(scarf),/36 ilmek at/)
 assert.match(estimate({...scarf,weight:0}),/tart/)
})
test('Tığda dönüş zinciri işlenen ilmek sayısına katılmaz',()=>{
 const p={...scarf,tool:1}
 assert.match(instruction(p),/37 zincir.*36 sık iğne/)
 assert.match(instruction({...p,row:2}),/Dönüş zincirini sayma/)
 assert.match(instruction({...p,row:390}),/uçları gizle/)
})
test('Yarım kalan şeridin ipi doğru renge eklenir',()=>{
 const p={...scarf,stitches:10,rows:10,width:10,length:25,weight:10,band:10}
 assert.deepEqual(measure(p).yarn.map(x=>x.grams),[17,11])
 assert.match(instruction({...p,row:9}),/1 sıra kaldı/)
 assert.match(instruction({...p,row:10}),/Renk değiştir. Keten/)
 assert.match(instruction({...p,row:20}),/Renk değiştir. Çam/)
 assert.doesNotMatch(instruction({...p,row:20}),/kaldı/)
})
test('Geçersiz ölçü, sıfır gramlık yumak ve tek şerit reddedilir',()=>{
 for(const bad of [{width:0},{band:10,length:5,rows:20},{ball:0},{rows:2.5},{palette:4},{weight:NaN}])assert.equal(measure({...scarf,...bad}),null)
 const data=new Map(Object.entries({...scarf,weight:''}))
 assert.equal(readPattern(data).weight,0)
})
test('Eski ve yeni yedekler açılır. Bozuk sayaç ve fazla kayıt reddedilir',()=>{
 const s=initial(false)
 assert.deepEqual(restore(JSON.stringify(s)),s)
 s.notebook=[{...scarf,row:390,note:'5 mm'}]
 assert.deepEqual(restore(JSON.stringify(s)),s)
 assert.ok(validNotebook(Array(24).fill(scarf)))
 assert.ok(!validNotebook(Array(25).fill(scarf)))
 s.notebook[0].row++
 assert.throws(()=>restore(JSON.stringify(s)))
})
