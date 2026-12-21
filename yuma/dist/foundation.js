// Stable recipe IDs. Foundation length and first-row stitch count are
// different quantities (turning chains, mesh spaces, rings and increases).
const chains={
 2:23,4:22,5:25,8:12,9:2,
 30:4,31:4,32:4,33:2,34:4,35:9,36:4,37:5,
 38:49,39:41,40:17,41:37,42:37,43:58,44:9,45:4,46:7,47:6,
 54:2,55:2,56:2,57:2,58:2,59:2,63:15,64:6,65:9,
 72:15,73:17,74:11,75:19,76:12,77:25
}
export const joinRing=i=>[30,31,32,34,36,37].includes(i)
export function foundation(p,i){
 const hook=!!p.type
 const target=hook?(p.repeat?p.count+1:chains[i]):p.count
 const ring=joinRing(i)
 // Which chain to enter, counted from the hook, ignoring its live loop.
 const entry=!hook?null:ring?target:i===45?4:[8,47,76].includes(i)?3:2
 return {hook,target,ring,entry,unit:hook?'zincir':'ilmek',offset:hook?1:0}
}
// Undefined = material list, 0 = slip knot, positive = knot placed.
// Only the needle's slip knot is included in the displayed total.
export function validSetup(p,i,w){
 return w.setup===undefined||(!p.mini&&w.ready===false&&w.row===0&&!w.stitches&&
  Number.isInteger(w.setup)&&w.setup>=0&&w.setup<=foundation(p,i).target+Number(p.type))
}
export function setSetup(p,i,w,value){
 if(value===undefined||!validSetup(p,i,{...w,setup:value}))return false
 w.setup=value
 return true
}
export function setupLabel(p,i,w){
 if(w.setup===undefined)return 'Önce malzemelerini hazırla.'
 if(!w.setup)return 'İlk düğümü atalım.'
 const {offset,target,unit,ring}=foundation(p,i)
 if(w.setup===target+offset)return ring?'Zinciri halka yapalım.':target+' '+unit+' hazır. İlk sıraya geçelim.'
 return 'Hazırlık · '+(w.setup-offset)+' / '+target+' '+unit
}
