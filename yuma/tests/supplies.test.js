import assert from 'node:assert/strict'
import test from 'node:test'
import {initial,restore} from '../dist/model.js'
import {cents,putLot,consume,undoUse,costs,readLabor,validSupplies,inventory,journalView} from '../dist/supplies.js'
const data=x=>new Map(Object.entries(x))
const lot={yarn:'Keten · Krem',grams:250,unit:100,price:'89,50'}
function setup(){
 const s=initial(false)
 s.notebook=[{kind:'manual',title:'Atkı',total:60,row:2,lines:[],note:''}]
 assert.equal(putLot(s,data(lot),0),'')
 return [s,s.notebook[0]]
}
test('Kuruş ve Türkçe fiyat girişi',()=>{
 for(const v of ['89,50','89.5',' 89,5 '])assert.equal(cents(v),8950)
 for(const v of ['-1','1.333','1e5','1.000,50','∞'])assert.ok(Number.isNaN(cents(v)))
 assert.equal(cents(''),0)
})
test('Stok yetersizse işlem yapılmaz, geri alma iki kere stok eklemez',()=>{
 const [s,p]=setup()
 for(const n of [0,251,1.5,-1])assert.ok(consume(s,p,1,n))
 assert.equal(s.stock[0].grams,250)
 assert.equal(consume(s,p,1,250),'')
 assert.equal(s.stock[0].grams,0)
 assert.equal(undoUse(s,p,0),'')
 assert.ok(undoUse(s,p,0))
 assert.equal(s.stock[0].grams,250)
})
test('İplik fiyatı kullanım anında sabitlenir, emek ve satış farkı kuruş olarak hesaplanır',()=>{
 const [s,p]=setup()
 consume(s,p,1,75)
 putLot(s,data({...lot,grams:175,price:'100'}),1)
 p.labor=readLabor(data({minutes:90,rate:'150',sale:'500',extra:'12'}))
 assert.deepEqual(costs(p),{yarn:6713,labor:22500,extra:1200,total:30413,difference:19587})
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('Bozuk envanter ve fotoğraf referansları reddedilir',()=>{
 const [s,p]=setup()
 p.journal=[{text:'',row:2,date:'2026-12-20',photo:'../photo'}]
 assert.throws(()=>restore(JSON.stringify(s)))
 delete p.journal
 s.stock.push({...s.stock[0]})
 assert.equal(validSupplies(s),false)
 s.stock.pop()
 s.stock[0].grams=-1
 assert.throws(()=>restore(JSON.stringify(s)))
})
test('Günlük ve stok kullanıcı metnini HTML olarak çalıştırmaz',()=>{
 const [s,p]=setup()
 s.stock[0].name='<img onerror>'
 p.journal=[{text:'<script>',row:2,date:'2026-12-20'}]
 assert.match(inventory(s,false),/&lt;img onerror&gt;/)
 assert.match(journalView(p,true),/&lt;script&gt;/)
})
