const paths={
 home:'M3 10 12 3l9 7v9q0 2-2 2h-4v-7H9v7H5q-2 0-2-2Z',
 book:'M12 6c-3-2-6-2-10-1v14q5-1.8 10 1 5-2.8 10-1V5q-5-1.7-10 1v14',
 basket:'M2 10h20l-2.6 10H4.6ZM6 10l4-7m8 7-4-7M9 14v3m6-3v3',
 shop:'M4 11v10h16V11M2 9l2-6h16l2 6c0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0ZM10 21v-6h4v6',
 heart:'M12 21 3.8 13C-2 6 6 0 12 6c6-6 14 0 8.2 7Z',
 leaf:'M3 21q4-8 12-12M6 17C0 5 15 6 20 3c1 11-2 19-14 14Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h1m4 0h2',
 play:'M7 4q-1 0-1 1v14q0 2 2 1l12-7q1-1 0-2Z',
 edit:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Zm10-10 5 5',
 clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
 close:'M5 5l14 14M5 19 19 5',check:'m5 12 4.5 5L20 6',
 minus:'M4 12h16',plus:'M4 12h16M12 4v16',
 star:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10Z',
 needles:'m4 20 15-15M20 20 5 5M6 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M22 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 hook:'M3 21 16 5c4-5 8-1 4 2M5 21l7-9',
 yarn:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 10Q12 8 18 19M4 7q10-2 16 9M8 4q10 1 13 9M8 20q0-4 5-7m-2 8q1-4 4-6M5 17q0-3 4-6',
 sound:'M3 9v6h4l6 5V4L7 9ZM17 8q4 4 0 8m3-11q6 7 0 14',
 mark:'M6 21V3h12v18l-6-4Z', expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 1 1 16 0Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
 gift:'M3 8h18v4H3ZM5 12v9h14v-9M12 8v13M12 8C3 9 4 1 8 3q3 1 4 5c9 1 8-7 4-5q-3 1-4 5Z'
}
export function icon(name,n=20,fill=false){
 return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export const logo=`<svg aria-hidden="true" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1"><circle cx="20" cy="26" r="16.8"/><path d="M4 21q17 0 27 17M6 17q17 0 28 17M10 13Q27 14 36 29M10 39q2-8 10-13M15 42q1-7 9-13M21 42q1-5 6-9M6 35q2-7 9-11M32 14l6-8m-11 5 2-7M28 41c8-4 12 5 18-2"/><circle cx="39" cy="5" r="2" fill="currentColor"/><circle cx="29" cy="4" r="2" fill="currentColor"/></svg>`
export const sun=`<svg aria-hidden="true" viewBox="0 0 46 45" width="44" height="44" fill="none" stroke="#d28b31" stroke-width="2.5" stroke-linecap="round"><path d="M5 33q15-4 36 0M11 31C8 13 34 9 35 31M4 19l3 2m5-11 3 4m7-10v6m11-3-3 5m11 5-4 3m-26 18h20m-13 4h6"/></svg>`
export const wool=`<svg aria-hidden="true" viewBox="0 0 160 110" class="wool">
<path stroke="#b57650" stroke-width="4" stroke-linecap="round" d="M69 64 96 8M88 58l43-40"/><g fill="#b57650"><circle cx="96" cy="8" r="5"/><circle cx="131" cy="18" r="5"/></g>
<path d="M80 90C49 112 23 73 10 92S45 108 31 91" stroke="#c78576" fill="none" stroke-width="3"/>
<circle cx="93" cy="64" r="39" fill="#eca89a" stroke="#b9766b" stroke-width="2"/>
<g stroke="#b9766b" fill="none" stroke-width="2">
<path d="M56 51Q97 46 121 91M61 42Q99 39 126 84M69 34Q110 35 130 76M80 27Q116 32 132 64M57 79Q64 61 80 54M62 87Q70 67 89 59M69 95Q75 75 97 65M77 100Q83 81 105 72M87 103Q93 86 111 79M98 102Q102 93 116 86M54 67Q59 57 67 51"/>
</g><path d="M66 45q34 0 54 32M70 89q7-17 24-25M90 98q5-8 17-17" fill="none" stroke="#ffd7c5" stroke-linecap="round" stroke-width="3"/>
</svg>`
// All learning graphics are schematic. Direction is mirrored together with the written instructions.
export function diagram(i,step,left){
 const hook=i>=5
 const knot=i===0||i===5
 const count=knot?1:([1,6].includes(i)?step+1:4)
 const loops=Array.from({length:count},(_,j)=>`<path d="M${148-j*24} 104q-18-48 0-48q20 0 6 45"/>`).join('')
 return `<svg class="diagram" viewBox="0 0 320 160" aria-hidden="true"><g transform="${left?'translate(320) scale(-1 1)':''}">
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M12 135Q54 75 107 106T186 95Q232 91 299 122" stroke="#bd7567" stroke-width="6"/>
 ${!hook&&!knot?'<path stroke="#b68e61" stroke-width="9" d="M36 86 189 60"/>':''}
 <g fill="none" stroke="#c57d70" stroke-width="6">${knot?'<path d="M110 110c-73-108 125-95 65-13q-25 38-65 13"/>':loops}</g>
 <g class="tool" style="transform:translate(${step*6}px,${step*4}px)">
 ${knot&&!step?'':'<path d="M277 130 137 48'+(hook?'q-17-9-16 8':'')+'" stroke="#99643d" stroke-width="9"/><path d="M277 128 138 47" stroke="#e1b687" stroke-width="5"/>'}
 </g>
 ${step?'<path d="M130 101Q181 8 182 84Q175 107 211 112" stroke="#bd7567" stroke-width="6"/>':''}
 <circle cx="${[138,165,188][step]}" cy="74" r="37" stroke="#385c45" stroke-dasharray="3 5" stroke-width="2"/>
 </g></g></svg>`
}
