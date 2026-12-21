import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {availablePlans,offerControls,paywallView} from '../dist/paywall.js'
const config=JSON.parse(readFileSync('ios/YumaPlans.storekit','utf8'))
const products=config.subscriptionGroups[0].subscriptions
const offers=availablePlans(products.map(p=>({id:p.productID.split('.').at(-1),amount:+p.displayPrice,price:'$'+p.displayPrice,currency:'USD',intro:'$'+p.introductoryOffer.displayPrice})))
const view={ios:true,plus:false,selected:'annual',offers,busy:false,storeStatus:''}
test('Üç dönem aynı yetki grubunda ve ilk ücret bir takvim ayını kapsıyor',()=>{
 assert.equal(config.subscriptionGroups.length,1)
 assert.equal(products.length,3)
 for(const [key,period,price] of [['annual','P1Y','24.99'],['monthly','P1M','4.99'],['weekly','P1W','1.99']]){
  const p=products.find(x=>x.productID==='com.buyukkol.yuma.plus.'+key)
  assert.equal(p.groupNumber,1)
  assert.equal(p.displayPrice,price)
  assert.equal(p.recurringSubscriptionPeriod,period)
  const intro=p.introductoryOffer
  assert.deepEqual([intro.subscriptionPeriod,intro.numberOfPeriods,intro.paymentMode,intro.displayPrice],['P1M',1,'payUpFront','0.99'])
 }
})
test('Seçili dönem ve yenileme tutarı görünür, video yereldir',()=>{
 const html=paywallView({},view)
 assert.match(html,/film-bloom.mp4/)
 assert.match(html,/İlk ay \$0.99/)
 assert.match(html,/\$24.99 \/ yıl/)
 assert.match(html,/%58/)
 assert.doesNotMatch(html,/ömür boyu|abonelik yok/i)
 assert.match(offerControls({...view,selected:'weekly'}),/her hafta otomatik/)
 assert.match(offerControls({...view,selected:'monthly'}),/her ay otomatik/)
})
test('Uygun olmayan hesaba tanıtım fiyatı veya yanlış para biriminde indirim gösterilmez',()=>{
 const local=offers.map(o=>({...o,intro:'',...o.id==='annual'?{currency:'TRY',price:'₺749,99'}:{}}))
 const html=offerControls({...view,offers:local})
 assert.doesNotMatch(html,/0.99|İlk ay|indirim/)
 assert.match(html,/₺749,99 \/ yıl/)
})
test('Eksik, eski veya çakışan fiyatla satış başlatılmaz',()=>{
 assert.deepEqual(availablePlans('₺199,99'),[])
 assert.deepEqual(availablePlans([offers[0],offers[0],{...offers[1],amount:NaN}]),[])
 for(const data of [{offers:[]},{busy:true},{plus:true},{ios:false}]){
  assert.doesNotMatch(offerControls({...view,...data}),/data-act="purchase"/)
 }
})
