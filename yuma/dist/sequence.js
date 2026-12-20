// Stable project IDs. Tokens follow the order of work after turning the piece.
// Each token yields one counted stitch. B consumes two, A reuses a base.
// Use the summary counter for shapes whose construction cannot be expressed here.
const tile=(motif,count)=>motif.repeat(count/motif.length)
const knit=(n,c)=>tile('D',c)
const rib=(n,c)=>tile('DT',c)
const seed=(n,c)=>tile(n%2?'DT':'TD',c)
const moss=(n,c)=>seed(Math.ceil(n/2),c)
const tight=(n,c)=>tile('S',c)
const half=(n,c)=>tile('Y',c)
const widen=(n,c)=>'SA'+tile('S',c-2)
const sequences={
 0:knit,1:rib,2:tight,3:knit,
 4:(n,c)=>n===28?'S'.repeat(9)+'ZZZ'+'S'.repeat(9):tight(n,c),
 5:tight,6:rib,7:(n,c)=>'B'+tile('D',c-1),8:half,9:widen,
 12:seed,13:(n,c)=>tile('DDDTTT',c),
 14:(n,c)=>n<=66?tile('DDTT',c):tile(n%2?'B':'T',c),
 15:(n,c)=>{const r=(n-1)%44+1;return r<=8||r>40?tile('DDTT',c):moss(r-8,c)},
 16:(n,c)=>tile((n-1)%6<3?'DDDTTT':'TTTDDD',c),
 17:n=>{
  const block=(n%2===1)!==((n-1)%16>=8)?'DDDDDDTTTTTT':'TTTTTTDDDDDD'
  return 'DDD'+block.repeat(6)+block.slice(0,6)+'DDD'
 },
 18:(n,c)=>tile(n%2?'D':'T',c),20:rib,
 21:(n,c)=>tile((n-1)%8<4?'DDTT':'TTDD',c),
 23:(n,c)=>n<=4||n>68||n%2?knit(n,c):'DDD'+tile('T',c-6)+'DDD',
 27:seed,29:moss,33:widen,
 39:tight,40:(n,c)=>tile('Sİ',c),41:(n,c)=>tile('SY',c),42:tight,
 44:(n,c)=>n%2?tight(n,c):half(n,c),46:tight,47:half,
 48:knit,49:knit,50:knit,51:knit,52:knit,53:knit
}
export function attachSequence(p,i){
 if(sequences[i])p.sequence=n=>sequences[i](n,p.countAt?.(n)??p.count)
}

const lessons={D:2,T:3,B:11,S:7,A:13,Y:12,İ:8,Z:6}
const names={D:'Düz ör',T:'Ters ör',B:'İki ilmeği birlikte düz ör',S:'Sık iğne yap',A:'Aynı yere bir tane daha yap',Y:'Yarım trabzan yap',İ:'İkili trabzan yap',Z:'Bir zincir çek'}
export const stripe=n=>Math.floor((n-1)/2)%2?'yeşil':'krem'
const intro=(id,n,code)=>{
 if(id===33&&(n-1)%12===0)return (n>1?'Önceki flamayı sabitle. 2 zincir çek. ':'')+'Tığdan ikinci zincire bat.'
 if(n===1)return code==='Y'?'Tığdan üçüncü zincire bat.':'Tığdaki halkayı sayma. İkinci zincire bat.'
 return (code==='Y'?'2':'1')+' zincir çekip dön. Dönüş zincirini sayma. İlk ilmeğe bat.'
}
function crochetTip(id,n,k,code,total){
 if(code==='Z')return 'Düğme boşluğu için zincir '+(k-8)+' / 3. Örgünün içine batma.'
 if(code==='A')return 'Az önce battığın yere tekrar bat. Bir sık iğne daha yap.'
 if(id===4&&n===28&&k===12)return 'Üç taban ilmeğini atla. Dördüncüye bat.'
 if(id===4&&n===29&&k>=9&&k<=11)return 'Deliğin içine sık iğne yap. Bu boşlukta '+(k-8)+' / 3.'
 if(id===4&&n===29&&k===12)return 'Delikten sonraki ilk sık iğnenin iki telinin altına gir.'
 if(id===5&&k===total-1&&n%2===0&&n<24)return 'Son iki halkayı '+stripe(n+1)+' iple birlikte çek. Yeni renk hazır.'
 if(k===0)return intro(id,n,code)
 const first=n===1||id===33&&(n-1)%12===0
 const place=first?'bir sonraki zincire':'sıradaki V’nin iki telinin altına'
 return (code==='S'?'İp dolamadan ':'Bir kez ip dola, ')+place+' bat.'
}
function knitTip(id,n,k,code,prev){
 if(k===0&&((id===15&&n===45)||(id===20&&n===73)))return 'İlk parçayı kapat. İkinci parça için '+(id===15?36:56)+' ilmek at. İpi arkada tut.'
 const start=k===0&&n>1?'Örgüyü çevir. ':''
 if(code==='B')return start+'İp arkada. İlk iki halkaya birlikte gir. Tek ilmek çıkacak.'
 if(k&&prev!==code&&prev!=='B')return 'İpi iki şişin arasından '+(code==='T'?'öne getir.':'arkaya al.')+' Şişe dolama.'
 return start+(code==='T'?'İpi önde tut.':'İpi arkada tut.')+' Sıradaki halkaya gir.'
}
const checkpoints={
 4:{12:'Ön yüz bitti. Kat yerini işaretle.',24:'Arka yüz bitti. Sırada kapak var.',28:'Düğmenin açıklıktan geçeceğini kontrol et.'},
 12:{24:'Bandı hafifçe esnet. Eni yaklaşık 10 cm mi?'},
 14:{70:'İlmekleri kapatma. Büzmek için şişte bırak.'},
 21:{88:'Kat yerini işaretle.'},27:{42:'Kat yerini işaretle.'},
 29:{20:'İğneliğin yarısı burada. Kat yerini işaretle.'},39:{36:'Tabanı işaretle.'},40:{30:'Cebin alt kenarını işaretle.'},
 41:{45:'Kat yerini işaretle.'},42:{16:'Tabanı işaretle.'},
 60:{17:'Kat yerini işaretle.'},61:{14:'Çiçek için 8. ilmeğe işaret tak.'},
 62:{6:'Şeridi bileğinde dene. Sıkıyorsa daha kalın şişle yeniden başla.'},
 65:{1:'Kaleme sar. Uzun kenarların rahatça buluşması gerek.'}
}
export function nextStitch(p,id,w){
 const n=w.row+1,order=p.sequence(n),count=order.length,k=w.stitches??0
 const done=k===count,code=order[k]
 const countTip=p.type?'Üst kenardaki V’leri say. Tığdaki halka sayılmaz.':'Dolu şişteki halkaları say. Kenarlar da dahil.'
 const tip=done?[p.checks?.[n]??checkpoints[id]?.[n],n===w.total?p.measure:''].filter(Boolean).join(' ')||countTip:
  p.type?crochetTip(id,n,k,code,count):knitTip(id,n,k,code,order[k-1])
 const marker=id===5?(stripe(n)==='yeşil'?'Yeşil ip':'Krem ip'):id===33?Math.ceil(n/12)+'. flama':
  p.parts?Math.ceil(n/(w.total/p.parts))+'. parça':''
 return {order,count,done,code,k,tip,marker,lesson:lessons[code],title:done?count+' ilmek var mı?':names[code]}
}
