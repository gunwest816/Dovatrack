let handles={},syncing=false
const help={sk:'Документы → My Games → Skyrim Special Edition → Saves',bg:"AppData → Local → Larian Studios → Baldur’s Gate 3 → PlayerProfiles",wi:'Документы → The Witcher 3 → gamesaves',cp:'Сохранённые игры → CD Projekt Red → Cyberpunk 2077',de:'AppData → LocalLow → ZAUM Studio → Disco Elysium → SaveGames'}
let dbOpen=new Promise(resolve=>{try{let q=indexedDB.open('dovatrack-public-folders',1);q.onupgradeneeded=()=>q.result.createObjectStore('folders');q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null)}catch{resolve(null)}})
async function dbFolder(key,val){
let db=await dbOpen;if(!db)return
return new Promise(resolve=>{let o=db.transaction('folders','readwrite').objectStore('folders'),op=val===undefined?o.get(key):val?o.put(val,key):o.delete(key);op.onsuccess=()=>resolve(op.result);op.onerror=()=>resolve(null)})
}
function display(key,state){
let saved=Object.fromEntries(state.entries),rows=state.entries.map(([k,s])=>row(k,'Из файла',s))
if(key==='sk')rows=skAPI.items.flatMap(t=>t.keys.map((k,i)=>row(k,skAPI.cats[t.c],saved[k]||0,(t.quest||t.name)+(t.words?' · '+t.words[i]:''),[t.place,skAPI.brief(t),t.hint].filter(Boolean).join(' · '))))
data[key]=combine({id:key,rows,meta:state.meta,time:state.time,folder:help[key]})
}
function redraw(key){if(id===key)screenGame();else nav()}
for(let k of Object.keys(games)){
let saved=JSON.parse(storage.getItem('state:'+k)||'null')
display(k,saved||{entries:[],meta:'Сохранение не подключено'})
}
screenGame()
let match={sk:/\.ess$/i,bg:/\.lsv$/i,cp:/^metadata.*\.json$/i,wi:/\.sav$/i,de:/\.ntwtf\.zip$/i}
async function newest(dir,key,depth=0){
let best
for await(let entry of dir.values()){
let f
if(entry.kind==='directory'&&depth<5)f=await newest(entry,key,depth+1)
else if(entry.kind==='file'&&match[key].test(entry.name))f=await entry.getFile()
if(f&&(!best||best.lastModified<f.lastModified))best=f
}return best}
async function useFile(k,f){
if(!f||f.size>110000000||!match[k].test(f.name))throw Error('Нет подходящего файла. '+help[k])
let b=new Uint8Array(await f.arrayBuffer()),res=await readGame(k,k==='de'?await discoBytes(b):b)
if(k==='wi'&&!res.rows.length)throw Error('Журнал пуст')
let state={time:new Date(f.lastModified).toISOString(),meta:res.meta,entries:res.rows.filter(a=>k!=='sk'||a.s).map(a=>[a.k,a.s])}
storage.setItem('state:'+k,JSON.stringify(state));display(k,state);redraw(k)
}
async function scan(force=false){
if(syncing)return;syncing=true;$('#refresh').disabled=true
let checked=0,issues=[]
try{
for(let [k,h] of Object.entries(handles)){
try{
if(await h.queryPermission({mode:'read'})!=='granted')throw Error('Подтвердите доступ к папке')
let file=await newest(h,k)
if(!file)throw Error('Нет файлов в выбранной папке')
if(force||new Date(data[k].time).getTime()!==file.lastModified)await useFile(k,file)
checked++
}catch(err){issues.push(games[k][0]+' · '+err.message)}
}
$('#clock').textContent=issues.length?'Проверьте папки':checked?'Проверено '+new Date().toLocaleTimeString('ru-RU'):'Папки не подключены'
$('#clock').title=issues.join(' / ')
$('#mode').textContent=handles[id]?'Синхронизация · '+checked+'/5':'Автосинхронизация';essStatus()
if(force&&issues.length)alert(issues.join('\n'))
}finally{syncing=false;$('#refresh').disabled=false}
}
$('#refresh').onclick=async()=>{
if(!handles[id]){$('#settings').click();return}
try{await handles[id].requestPermission({mode:'read'});await scan(true)}catch{alert('Выберите папку в настройках')}
}
$('#settings').onclick=()=>{$('#where').textContent=games[id][0]+' · '+help[id]+(handles[id]?' · Выбрано: '+handles[id].name:'');$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#pick').onclick=async()=>{let k=id
try{
if(!window.showDirectoryPicker)throw Error('Выбор папки доступен в Chrome или Edge. Можно выбрать отдельный файл.')
let dir=await showDirectoryPicker({mode:'read',id:'dovatrack'+k})
let f=await newest(dir,k);await useFile(k,f);handles[k]=dir;await dbFolder(k,dir);$('dialog').close();scan()
}catch(e){if(e.name!=='AbortError')alert(e.message)}}
$('#auto').onclick=async()=>{delete handles[id];await dbFolder(id,null);$('dialog').close();scan()}
$('#file').onchange=async e=>{try{let f=e.target.files[0];if(f){await useFile(id,f);$('dialog').close()}}catch{alert('Не удалось прочитать файл. Для Cyberpunk выберите metadata.9.json из папки сохранения.')}e.target.value=''}
$('#backup').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,values:storage.exportData()})],{type:'application/json'}));a.download='Dovatrack-2.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('#restore').onchange=e=>{let f=e.target.files[0];if(!f)return;f.text().then(txt=>{let obj=JSON.parse(txt);if(obj.version===1)return importOld(obj);if(obj.version!==2||!obj.values)throw Error();let entries=Object.entries(obj.values).filter(([k,v])=>typeof v==='string'&&/^(mark:|sk:|bg:|de:|cp:|wi:|state:|tab:|profile:|omit:|snow$|safe$|game$)/.test(k))
for(let [k,v] of entries){if(k.startsWith('state:')){let x=JSON.parse(v);if(!Array.isArray(x.entries)||x.entries.some(a=>!Array.isArray(a)||typeof a[0]!=='string'||![0,1,2].includes(a[1])))throw Error()}if(k.startsWith('mark:')&&!['0','1'].includes(v))throw Error()}
if(confirm('Обновить отметки и заметки из копии?')){for(let [k,v] of entries)storage.setItem(k,v);location.reload()}}).catch(()=>alert('Проверьте файл резервной копии'))}
;(async()=>{for(let k of Object.keys(games)){let h=await dbFolder(k);if(h)handles[k]=h}scan();setInterval(()=>scan(),15000)})()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)scan()});
