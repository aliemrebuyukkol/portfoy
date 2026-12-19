import {handed} from './guides.js'

// Each task pins a frame in the illustrated view. Anchors identify exact
// contact points. Labels sit away from the thread to leave the stitch visible.
const join=[
 [.94,'İki ipin kesiştiği yer neresi?','Kesişimi {B} baş ve işaret parmaklarının arasında tut.','Küçük halkanın altına bak.',1,
  [245,95,'Halkanın üstü'],[292,246,'İki rengin buluştuğu yer'],[579,269,'Yumağa uzanan ip']],
 [.80,'Hangi parmaklar yeni kıvrımı yukarı çekiyor?','{A} baş ve işaret parmaklarınla uzun ipten küçük bir kıvrım çek.','Kısa ucu tutan el sabit kalır.',2,
  [65,320,'Kısa uç'],[248,263,'{B} başparmak'],[341,95,'{A} başparmak']],
 [.60,'Düğümü oturtmak için hangi ucu çekersin?','Kısa ucu hafifçe çek. Sonra uzun iple bolluğu ayarla.','Yumağa gitmeyen ucu takip et.',0,
  [70,318,'Yeşil uç'],[311,133,'Yeni halka'],[407,240,'Turuncu ip']]
]
const support=[151,185,'{B} başparmak'],hold=[460,215,'{A} başparmak']
const feed=[381,55,'{A} işaret parmağı'],old=[314,119,'Yeşil halka']
const tip=[259,82,'Koyu renkli şiş ucu'],wood=[210,152,'Ahşap şiş']
const hookGrip=[452,155,'{A} başparmak'],pinch=[258,252,'{B} başparmak']
const data={
 0:join,5:[
 [.93,'Hangi ip yumağa gidiyor?','Yeni ilmekleri uzun iple yapacaksın. Kısa ucu sonradan gizle.','İki rengin buluştuğu noktadan turuncu ipi izle.',2,...join[0].slice(5)],
 [.83,'Kıvrımı çekerken hangi başparmak sabit kalıyor?','{B} başparmağınla kesişimi tutarsan ilk halka dağılmaz.','Halkanın altındaki tutuşu bul.',1,...join[1].slice(5)],
 [.57,'Halka tığın neresine oturmalı?','Halkayı kancadan geçirip düz gövdeye kaydır.','Sapla kanca arasındaki düz bölüme bak.',1,
 [227,156,'Kanca'],[309,166,'Altın renkli gövde'],[480,181,'{A} başparmak']]],
 1:[
 [.94,'Yeni ilmek için hangi halkaya girersin?','İlk düğüm {B} şişte kalır. {A} şişi onun içinden geçir.','Şişteki tek yeşil halkayı bul.',1,support,old,hold],
 [.49,'İpi şişin çevresine hangi parmak taşıyor?','{A} işaret parmağınla ipi bir kez dola.','Turuncu ipin eline değdiği en yüksek noktayı bul.',2,wood,[306,87,'Şişlerin kesişimi'],feed],
 [.96,'Yeni ilmeği hangi şişte bırakacaksın?','Yeni ilmeği {B} şişe geçir, ilk halkayı da koru.','İki halkanın yan yana kaldığı şişi izle.',0,wood,[413,173,'Koyu şiş'],[465,80,'{A} işaret parmağı']]
 ],
 2:[
 [.92,'Düz örgüde hangi şiş arkaya geçiyor?','{A} şişin ucu ön bacağın altından arkaya geçer.','Hareket eden koyu renkli ucu ara.',1,support,tip,hold],
 [.49,'İpi dolamak için hangi parmağı kaldırırsın?','İngiliz yönteminde ipi {A} işaret parmağın taşır.','İpi taşıyan parmağa bak.',2,wood,[304,92,'Yeni halka'],feed],
 [.96,'Bıraktığın eski ilmek nerede?','Yeşil halka artık ahşap şişten çıktı. Yeni halka {A} şişte.','Şişin altındaki yeşil kıvrımı ara.',1,[199,141,'Ahşap şiş'],[305,198,'Aşağı inen halka'],[376,97,'Turuncu halka']]
 ],
 3:[
 [.91,'Ön tarafta kalması gereken ip hangisi?','İpi iki şiş arasından kendine doğru al.','Yumağa bağlı ipi işaret parmağından itibaren izle.',2,support,[253,158,'Eski ilmekler'],[350,130,'Turuncu ip']],
 [.46,'Yeni halka nerede oluşuyor?','Öndeki ipi {A} şişe dola ve yeni halkayı arkaya it.','Koyu renkli şişin ucuna yakın yere bak.',1,wood,[310,95,'Şiş ucundaki dolama'],hold],
 [.99,'Ters ilmeğin yatay çıkıntısı nerede?','Yeni ilmeğin altındaki küçük kabartıyı parmak ucunla kontrol et.','Örgünün sana bakan yüzüne bak.',0,[307,235,'Alttaki turuncu kıvrım'],[373,111,'Yeni ilmek'],[165,148,'Ahşap şiş']]
 ],
 6:[
 [.96,'İpin gerginliğini hangi parmak ayarlıyor?','{B} işaret parmağını hafifçe kaldır. İp rahatça kayabilsin.','Tığı tutmayan elde yükselen parmağa bak.',0,[137,59,'{B} işaret parmağı'],pinch,hookGrip],
 [.52,'Turuncu ip tığın neresine takılmalı?','Kancayı ipin altına getir. İpi kancanın oyuğuna al.','Tığın kıvrık ucuna bak.',1,[153,51,'{B} işaret parmağı'],[224,94,'Kanca oyuğu'],[337,85,'Eski halka']],
 [.97,'Zincir sayısına hangi halkayı katmazsın?','Tığın üstündeki canlı halkayı sayma. Altındaki V’leri say.','Tığın gövdesinde kalan tek halkayı bul.',2,[141,64,'İpi taşıyan parmak'],[274,247,'İlk zincir'],[335,134,'Tığdaki halka']]
 ],
 7:[
 [.95,'Tığa en yakın zinciri atlayınca nereye batarsın?','İkinci V’nin içinden geç. Tığdaki canlı halkayı sayma.','Altın renkli ucun girdiği yeri bul.',1,[139,54,'İpi tutan parmak'],[253,229,'Kancanın altındaki V'],[374,207,'Gövde üzerindeki halka']],
 [.98,'İki halkayı nerede sayarsın?','Tığın gövdesinde iki halka var. Yeni ipi ikisinden birlikte geçir.','Kancanın hemen gerisindeki iki halkayı ara.',1,[144,53,'İşaret parmağı'],[341,109,'Altın renkli gövde'],[258,278,'Başparmak']],
 [.99,'Kapatınca tığda kalan tek halka nerede?','Tığın gövdesinde tek ilmek kaldı. Şimdi sıradaki V’ye geç.','Turuncu kıvrımın tığı sardığı yere bak.',2,[139,64,'İpi tutan parmak'],[270,252,'Zincirin tabanı'],[342,122,'Tığın üzerindeki halka']]
 ],
 11:[
 [.93,'Hangi iki ilmeği birlikte örüyorsun?','Ahşap şişin ucuna en yakın iki halkaya birlikte gir.','Ahşap şişin sivri ucuna en yakın çifti bul.',1,[168,156,'Tutuşa yakın halkalar'],[295,135,'Uca en yakın iki ilmek'],[442,220,'Koyu şişin gövdesi']],
 [.97,'İki ilmekten çıkan yeni halka nerede?','İki eski halkanın içinden tek bir yeni halka çek.','Koyu şişteki turuncu kıvrımı bul.',2,support,[269,149,'Yeşil ilmekler'],[365,138,'Turuncu ilmek']],
 [.96,'Birlikte bıraktığın iki halka nerede?','İki eski ilmeği aynı anda kaydır. Toplam ilmek sayısı bir azalır.','Ahşap şişin ucunun hemen altına bak.',0,[284,211,'Aşağı inen yeşil çift'],[373,93,'Turuncu ilmek'],[174,147,'Şişteki ilmekler']]
 ]
}
export const handIds=Object.keys(data).map(Number)
export const hasHands=id=>handIds.includes(id)
export function question(id,step,left){
 const [at,title,why,hint,correct,...anchors]=data[id][step]
 const local=t=>handed(t,left)
 return {at,title:local(title),why:local(why),hint:local(hint),correct,
  points:anchors.map(([x,y,label])=>({x:left?640-x:x,y,label:local(label)}))}
}
export const gripTotal=handIds.length*3
export const won=(s,id,step)=>s.grips.includes(id*3+step)
export const gripCount=(s,id)=>[0,1,2].filter(k=>won(s,id,k)).length
export function completeGrip(s,id,step){
 if(!hasHands(id)||![0,1,2].includes(step)||won(s,id,step))return 0
 s.grips.push(id*3+step)
 return 5
}

// Each step has two speech-length cues. For mirrored practice only the
// named hands change. The arrow is mirrored by the canvas transform.
const tie=[
 ['Kısa ucu {B} elde tut','Kesişimi iki parmağınla sıkıştır'],
 ['{B} elin sabit kalsın','{A} elinle kıvrımı yukarı çek'],
 ['Halkayı gövdeye geçir','{B} elinle kısa ucu çek']
]
const wind=['{A} işaret parmağınla ipi dola','Şişin ucuyla halkayı öne çek']
const cast=['İp {A} işaret parmağında','İlk halkanın içinden gir']
const cues={
 0:tie,5:tie,
 1:[cast,wind,['Yeni ilmeği {B} şişe aktar','{A} şişi geri çek']],
 2:[['{B} başparmağınla örgüyü sabitle','{A} şişi arkaya geçir'],wind,['Yeni halkayı {A} şişte tut','{B} şişi eski ilmekten çıkar']],
 3:[['{A} elinle ipi öne al','{A} şişi önden geçir'],['Öndeki ipi şişe dola','Yeni halkayı arkaya it'],['Eski ilmeği {B} şişten çıkar','Yatay çıkıntıya bak']],
 6:[['Düğümün altını {B} elle tut','{B} işaret parmağını kaldır'],['Kancayı ipin altına getir','{A} elinle tığı hafifçe çevir'],['İpi tek halkanın içinden çek','Halkayı gövdeye kaydır']],
 7:[['Zinciri {B} elle sabitle','İkinci V’ye bat'],['{B} işaret parmağınla ipi yönlendir','Tığı geri çek, iki halka say'],['{A} elinle kancayı çevir','İki halkayı birlikte kapat']],
 11:[['İki ilmeği {B} şişin ucuna getir','İki ilmeğe birlikte gir'],wind,['Tek yeni halkayı {A} şişte tut','İki eski ilmeği birlikte bırak']]
}
export function handCue(id,step,left,progress){
 return handed(cues[id][step][progress<.5?0:1],left)
}
