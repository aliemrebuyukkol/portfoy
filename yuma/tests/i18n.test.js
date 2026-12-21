import test from 'node:test'
import assert from 'node:assert/strict'
import {SUPPORTED_LANGS,detectLang,isRTL,translateText,langOptions} from '../dist/i18n.js'
import {offerControls} from '../dist/paywall.js'

test('14 hedef dil desteklenir ve Arapça RTL olarak işaretlenir',()=>{
 assert.equal(SUPPORTED_LANGS.length,14)
 for(const code of ['tr','en','de','fr','es','it','nl','ja','ko','zh-Hans','ar','pl','sv','ru']){
  assert.ok(SUPPORTED_LANGS.includes(code),`Missing ${code}`)
 }
 assert.equal(isRTL('ar'),true)
 assert.equal(isRTL('en'),false)
 assert.equal(detectLang('de-DE'),'de')
 assert.equal(detectLang('zh-CN'),'zh-Hans')
 assert.equal(detectLang('ar-SA'),'ar')
 assert.match(langOptions('ja'),/value="ja" selected/)
})

test('Ödeme duvarı ve temel gezinme metinleri tüm 13 ek dilde çevrilir',()=>{
 for(const lang of SUPPORTED_LANGS.filter(x=>x!=='tr')){
  for(const key of ['Ana sayfa','Dersler','Tarifler','Atölyem','Satın alımları geri yükle','Kullanım koşulları','Gizlilik politikası']){
   const out=translateText(key,lang)
   assert.notEqual(out,key,`${lang} missing translation for ${key}`)
  }
  assert.notEqual(translateText('İlk ay $0.99 ile başla',lang),'İlk ay $0.99 ile başla')
  assert.notEqual(translateText('Aylık plana göre yılda %58 indirim',lang),'Aylık plana göre yılda %58 indirim')
 }
})

test('Paywall geri yükleme, gizlilik politikası ve kullanım koşulları bağlantılarını içerir',()=>{
 const html=offerControls({
  ios:true,plus:false,selected:'annual',busy:false,storeStatus:'',
  offers:[{id:'annual',price:'$24.99',amount:24.99,currency:'USD',intro:'$0.99'}]
 })
 assert.match(html,/data-act="syncPlus"/)
 assert.match(html,/data-act="legal:privacy"/)
 assert.match(html,/data-act="legal:terms"/)
})
