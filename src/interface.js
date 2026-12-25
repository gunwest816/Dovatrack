const motion=matchMedia('(prefers-reduced-motion: reduce)').matches,state={safe:storage.safe!=='off',snow:storage.snow!=='off'&&(!motion||storage.snow==='on')},data={},titlesByGame={
sk:'The Elder Scrolls V: Skyrim',bg:"Baldur’s Gate 3",cp:'Cyberpunk 2077',wi:'Ведьмак 3 · Дикая Охота',de:'Disco Elysium'}
const sets={
bg:['Наутилоид','Основной сюжет','Спутники','Роща','Дикие земли','Подземье','Перевал','Акт II','Ривингтон','Нижний город','Финал','Реликвии','Клоун Капля','Формы кузни'],
wi:['Основной сюжет','Белый Сад','Велен','Новиград','Скеллиге','Заказы','Каэр Морхен','Каменные сердца','Кровь и вино','Гвинт','Карты героев','Реликвии','Снаряжение','Места силы'],
cp:['Пролог','Основной сюжет','Финал','Phantom Liberty','Личные линии','Побочные','Таро города','Таро DLC','Вещи Джонни','Заказы','События','Киберпсихи','Оружие','Сводка NCPD'],
de:['Дневник','Расследование','Мартинез','Броня','Личные вещи','Кабинет мыслей','Все задания']}
const compare=(a,b)=>a.localeCompare(b,'ru'),norm=s=>s.toLowerCase().replaceAll('ё','е').trim()
let id=Object.hasOwn(games,storage.game||'')?storage.game:'sk',serial=Promise.resolve(),items=[],cats=[],titles=[],cat=0,filter=0,opened='',note='',revealed='',timer,lastGame='',profileName=storage.getItem('profile:'+id)||'Игрок'
let cardIcons={bg:[0,7,1,5,12,10,8,9,5,12,1,3,2,6],wi:[0,5,12,11,9,1,10,8,3,7,13,2,6,4],cp:[7,0,8,9,2,11,13,3,6,1,12,4,1,5],de:[7,0,12,2,6,4,11]}
let storageKey=t=>'omit:'+id+':'+t.id,excluded=t=>storage.getItem(storageKey(t))==='1',done=t=>t.units.every(a=>a.s===1),score=arr=>arr.reduce((n,t)=>n+(excluded(t)?0:t.units.filter(a=>a.s===1).length),0),total=arr=>arr.reduce((n,t)=>n+(excluded(t)?0:t.units.length),0)
const player=()=>({name:profileName}),save=()=>{storage.snow=state.snow?'on':'off';storage.safe=state.safe?'on':'off'}
const skPlaces=regions.slice()
const grouped=Object.fromEntries(Object.entries(catalog).map(([k,a])=>[k,[...new Set(a.map(v=>v.g))]]))
function prepare(){
let records=data[id]?.rows||[],byKey=new Map(records.map(v=>[v.k,v]))
cats=id==='sk'?skAPI.cats:sets[id];titles=id==='sk'?skAPI.titles:cats.slice()
if(id==='sk'){
items=skAPI.items.map(t=>({...t,units:t.keys.map(k=>byKey.get(k)||{s:0,k}),collect:[2,3,6].includes(t.c)||t.group==='Чёрные книги'}))
}else{
items=records.map((a,i)=>{
let j=grouped[id].indexOf(a.g),c=id==='wi'?[0,0,0,1,2,3,4,5,6,7,8,8,9,10,11,12,12,12,13,12,12,12,12][j]:j
if(a.g==='Сводка NCPD')c=13
if(!(c>=0))c=id==='bg'?1:id==='cp'?10:0
let place=a.g.split(' · ').at(-1)
if(id==='cp'&&a.g==='Заказы фиксеров')place=a.d.split(' · ')[0]
if(a.g==='Сводка NCPD')place=a.t.split(' · ')[0]
if(id==='de')place=a.collect?a.g:'Мартинез'
if(id==='wi'&&a.g.startsWith('Сюжет'))place='Основная история'
return {c,id:a.k,group:a.g,name:a.t,brief:a.d,place,keys:[a.k],units:[a],collect:a.collect,miss:a.s===2||/Финал|Финальные пути|Происхождение/.test(a.g)}
}).sort((a,b)=>a.c-b.c||compare(a.group,b.group))
if(id==='de')cats=[...sets.de]
for(let c=0;c<cats.length;c++){let group=items.filter(t=>t.c===c);if(group.length&&group.every(t=>t.group===group[0].group))titles[c]=group[0].group}
}
let counters={}
for(let [n,t] of items.entries()){t.index=n;t.ordinal=(counters[t.c]||0)+1;counters[t.c]=t.ordinal}
regions=id==='sk'?skPlaces:[...new Set(items.map(t=>t.place))].sort(compare)
}
function essStatus(){
let x=data[id]||{},when=x.time?new Date(x.time).toLocaleString('ru-RU'):''
$('#essBar').hidden=false
$('#essLabel').textContent=(id==='sk'?profileName+' · ':'')+(x.meta||x.error||titlesByGame[id])
$('#essDetails').textContent='Отчёт импорта · '+(x.rows||[]).filter(a=>a.original===1).length+' →'
if(!isNative)$('#mode').textContent=handles[id]?'Папка подключена':'Автосинхронизация';$('#essLabel').title=when;$('#essDetails').title=when
$('#where').textContent=titlesByGame[id]+' · '+(x.folder||'')+' '+(x.file||'')
$('#essButton').textContent=isNative?'Обновить':'Импорт '+({sk:'.ess',wi:'.sav',cp:'.json',bg:'.lsv',de:'.zip'})[id]
$('#syncButton').textContent=isNative?'Настройки':(typeof handles!=='undefined'&&handles[id]?'Настройки папки':'Подключить Saves')
}
function screenGame(){
let change=lastGame!==id
if(change){
lastGame=id;profileName=storage.getItem('profile:'+id)||'Игрок'
cat=Number(storage.getItem('tab:'+id)??0)||0;filter=0;closeRows();q.value=''
$('#games').value=id;$('#gameLabel').textContent=titlesByGame[id];document.body.dataset.game=id
document.body.style.setProperty('--ice',id==='sk'?'#9db4c0':palette[id][2])
if(id==='sk')landscape();else $('#scene').innerHTML=art(id).replace('xMaxYMid slice','none')
q.placeholder=id==='sk'?'Поиск по Скайриму':'Поиск по игре'
}
prepare();if(cat>=cats.length)cat=0
let selected=change?'':region.value
region.innerHTML=[id==='sk'?'Все регионы':'Все разделы',...regions.slice().sort(compare)].map(v=>'<option>'+esc(v)+'</option>').join('')
if(regions.includes(selected))region.value=selected
render()
}
function nav(){if(id===lastGame)essStatus()}
function closeRows(){opened=note=revealed=''}
function render(){overview();draw()}
function label(t){return state.safe&&t.collect&&!done(t)&&revealed!==t.id?cats[t.c]+' № '+t.ordinal:(t.quest?t.quest+' · ':'')+t.name}
function classicRow(t){
let a=t.units[0],k=t.index,checked=done(t),editing=note===t.id,show=opened===t.id,txt=label(t),visible=!state.safe||checked||revealed===t.id,own=storage.getItem(id+':'+a.k)||'',status=excluded(t)?'Исключено':a.s===2?'Провалено':a.custom?'Вручную':''
let brief=visible?'<span class="brief">'+esc(t.brief)+(t.hint&&t.brief!==t.hint&&!t.brief.endsWith(t.hint)?'<span class="questHint">'+esc(t.hint)+'</span>':'')+'</span>':''
return '<article data-id="'+k+'" class="'+(excluded(t)?'excluded':'')+'"><div class="row"><button class="check '+(checked?'done':'')+'" data-act="check" aria-label="Отметить '+esc(txt)+'" aria-pressed="'+checked+'"><span class="box"></span></button><button class="topic" data-act="open" aria-expanded="'+show+'"><span class="name '+(checked?'done':'')+'">'+esc(txt)+(status?' <span class="tag">'+status+'</span>':'')+brief+'</span>'+(t.miss&&visible?'<span class="gold">'+icon('warn')+'</span>':'')+(visible?'<span class="place">'+icon('pin')+esc(t.place)+'</span>':'')+'</button><button data-act="note" class="icon '+(editing||own?'gold':'')+'" title="Личная заметка">'+icon('note')+'</button><button data-act="open" class="icon '+(show?'open':'')+'" title="Подробнее">'+icon('down')+'</button></div>'+
(t.words?'<div class="words">'+t.units.map((u,j)=>'<button class="'+(u.s===1?'done':'')+'" data-act="'+j+'"><span class="box"></span>'+(visible?esc(t.words[j]):'Слово '+(j+1))+'</button>').join('')+'</div>':'')+
(show?'<div class="detail">'+(!checked&&state.safe?'<button data-act="reveal">'+icon('eye')+(visible?'Скрыть подсказку':'Раскрыть только этот пункт')+'</button>':'')+'<button data-act="omit">'+(excluded(t)?'Вернуть в прогресс':'Исключить из прогресса')+'</button>'+(t.units.some(a=>a.custom)?'<button data-act="reset">Вернуть данные сохранения</button>':'')+'</div>':'')+(editing?'<div class="detail"><label>Личная заметка<textarea maxlength="500" rows="2">'+esc(own)+'</textarea></label><button data-act="note">Готово</button></div>':'')+'</article>'
}
function draw(){
mapStats();let query=norm(q.value),global=!!query||(id==='sk'&&cat===13),skipped=items.filter(excluded).length
$('#route').innerHTML=(state.safe?'<b>Без спойлеров.</b> До завершения квеста видно только его название. ':'')+(skipped?'Исключено у персонажа — '+skipped+'.':'')
$('#regionLabel').textContent=region.value
$('h1').textContent=query?'Результаты поиска':id==='sk'&&cat===13&&region.selectedIndex?region.value:titles[cat]
let visible=items.filter(t=>(global||inCat(t,cat))&&(!query||norm([label(t),t.group,t.place,...(!state.safe||done(t)?[t.brief,t.hint]:[])].join(' ')).includes(query))&&(!region.selectedIndex||region.value===t.place)&&[!excluded(t),!excluded(t)&&!done(t),!excluded(t)&&done(t),!excluded(t)&&(id==='wi'?t.units[0].s===2:t.miss),excluded(t)][filter])
let prev='',html=''
for(let t of visible){let group=(global?cats[t.c]+(t.group?' · ':''):'')+t.group
if(group&&prev!==group){let a=items.filter(v=>v.c===t.c&&v.group===t.group)
html+='<div class="group">'+esc(group)+' <span class="count">'+score(a)+' / '+total(a)+'</span>'+(!global&&a.length>1?'<button data-act="group" data-item="'+t.index+'">'+(filter===4?'Вернуть группу':'Исключить группу')+'</button>':'')+'</div>';prev=group}
html+=classicRow(t)}
list.innerHTML=html||'<div class="detail">Нет подходящих пунктов. <button data-act="clear">Сбросить фильтры</button></div>'
}
const inCat=(t,j)=>id==='de'&&j===6?!t.collect:t.c===j
function clearFilters(){q.value='';region.selectedIndex=0;filter=0;closeRows();render()}
$('nav').onclick=e=>{let b=e.target.closest('button');if(!b)return;cat=+b.dataset.cat;storage.setItem('tab:'+id,cat);clearFilters()
if(cat===13&&id==='sk'){zoom=1;resizePaper();viewport.scrollLeft=paper.offsetWidth*.45-viewport.clientWidth/2;mapNode.scrollIntoView({block:'start',behavior:motion?'instant':'smooth'})}
if(!motion)list.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220)}
$('.filters').onclick=e=>{let b=e.target.closest('button');if(b){filter=+b.dataset.filter;closeRows();render()}}
q.oninput=region.onchange=()=>{closeRows();draw()}
function changeMark(a,value){
a.s=value;a.custom=a.original!==value
if(a.custom)storage.setItem(a.markKey,String(value));else storage.removeItem(a.markKey)
}
list.oninput=e=>{if(e.target.tagName==='TEXTAREA'){let t=items[e.target.closest('article').dataset.id];storage.setItem(id+':'+t.units[0].k,e.target.value)}}
list.onclick=e=>{
let b=e.target.closest('button');if(!b)return;let act=b.dataset.act
if(act==='clear')return clearFilters()
let t=items[b.dataset.item??b.closest('article')?.dataset.id];if(!t)return
if(act==='group'||act==='omit'){
let group=act==='group'?items.filter(v=>v.group===t.group&&v.c===t.c):[t],restore=act==='group'?filter===4:excluded(t)
for(let a of group)if(restore)storage.removeItem(storageKey(a));else storage.setItem(storageKey(a),'1')
closeRows()
}else if(act==='check'){let val=done(t)?0:1;for(let a of t.units)changeMark(a,val)}
else if(act==='reset')for(let a of t.units)changeMark(a,a.original)
else if(act==='open'){opened=opened===t.id?'':t.id;revealed=''}
else if(act==='reveal')revealed=revealed===t.id?'':t.id
else if(act==='note')note=note===t.id?'':t.id
else if(t.words)changeMark(t.units[+act],t.units[+act].s?0:1)
recount(data[id]);render();if(note&&act==='note')list.querySelector('textarea')?.focus()
}
safe.onclick=()=>{state.safe=!state.safe;closeRows();save();render()}
$('#games').innerHTML=Object.entries(titlesByGame).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')
$('#games').onchange=e=>{id=storage.game=e.target.value;screenGame();scrollTo(0,0)}
$('#jump').onclick=()=>$('nav').scrollIntoView({behavior:motion?'instant':'smooth'})
window.addEventListener('scroll',()=>$('#jump').hidden=$('nav').getBoundingClientRect().bottom>0)
$('#profile').onclick=$('#syncButton').onclick=()=>$('#settings').click()
$('#essDetails').onclick=()=>{let x=data[id];$('#report').textContent='Отмечено по сохранению — '+x.rows.filter(a=>a.original===1).length+'. '+(x.time?new Date(x.time).toLocaleString('ru-RU'):'')+(x.unmapped?' · Без привязки — '+x.unmapped:'');$('#settings').click()}
$('#essButton').onclick=()=>$(isNative?'#refresh':'#file').click()
$('#quickExport').onclick=$('#exp').onclick=()=>$('#backup').click()
$('#quickImport').onclick=$('#imp').onclick=()=>$('#restore').click()
$('#refreshNow').onclick=()=>$('#refresh').click()
$('#rename').onclick=()=>{let n=$('#nickname').value.trim();if(n){profileName=n;storage.setItem('profile:'+id,n);overview()}dlg.close()}
dlg.addEventListener('close',()=>$('#report').textContent='')
$('#settings').addEventListener('click',()=>$('#nickname').value=profileName)
