function combine(x){
let game=x.id,all=(x.rows||[]).map(a=>game==='cp'&&a.k==='q303'&&!a.s&&a.t==='Спящий агент'?{...a,k:'q303_baron'}:a),byID=new Map(all.map(a=>[a.k,a])),list=catalog[game]||[],names=new Map(list.map(a=>[a.t.toLowerCase(),a]))
let rows=list.map(a=>({...a,s:byID.get(a.k)?.s||0,seen:byID.has(a.k)}))
let known=new Set(rows.map(a=>a.k)),num=0,police=0
const regions={bls:'Пустоши',cct:'Центр',hey:'Хейвуд',pac:'Пасифика',std:'Санто-Доминго',wat:'Уотсон',wbr:'Уэстбрук'},districts={se1:'восток',se5:'юг',cpz:'Площадь Корпораций',dtn:'Деловой квартал',gle:'Глен',rey:'Виста-дель-Рей',spr:'Уэллспрингс',cvi:'Побережье',wwd:'Западный Ветер',arr:'Арройо',rcr:'Ранчо Коронадо',kab:'Кабуки',lch:'Маленький Китай',nid:'Нортсайд',hil:'Чартер-Хилл',jpn:'Джапан-таун',nok:'Норт-Оук'}
for(let a of all){
if(known.has(a.k))continue
if(game==='sk'){rows.push({...a,collect:/^c(2|3|6)_/.test(a.k),seen:!!a.s});continue}
if(game==='cp'&&a.k.startsWith('ma_')){
let p=a.k.split('_'),r=regions[p[1]]||'Найт-Сити',z=districts[p.at(-2)]||r
rows.push({...a,t:z+' · происшествие № '+p.at(-1),d:r+' · '+z+'. Завершение вызова подтверждено в журнале полицейских событий.',g:'Сводка NCPD',seen:true});police++;continue}
let match=names.get(a.t.toLowerCase())
if(match&&match.k.startsWith('manual.')){let y=rows.find(v=>v.k===match.k);y.s=a.s;y.seen=true;continue}
let t=Object.hasOwn(dict,a.k)?dict[a.k]:null
if(!t||rows.some(v=>v.t===t)) {num++;continue}
rows.push({...a,t,d:'Запись из журнала сохранения.',seen:true,g:'Из сохранения'})
}
x.unmapped=num;x.police=police;x.rows=rows
for(let a of rows){a.original=a.s;a.markKey='mark:'+game+':'+a.k;let val=storage.getItem(a.markKey);a.custom=val!==null;if(a.custom)a.s=Number(val)}
recount(x);return x
}
function recount(x){x.n=x.rows.filter(a=>a.s===1).length}
