$('#startup').onchange=e=>post(e.target.checked?'startup-on':'startup-off')
$('#refresh').onclick=()=>{$('#refresh').disabled=true;post('scan')}
$('#settings').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close();$('#quit').onclick=()=>post('exit')
for(let k of ['pick','auto'])$('#'+k).onclick=()=>post(k+'/'+id)
chrome.webview.addEventListener('message',e=>{serial=serial.then(async()=>{
let x=e.data;if('startup' in x){$('#startup').checked=x.startup;return}if(x.tick){$('#clock').textContent='Проверено '+new Date().toLocaleTimeString('ru-RU');$('#refresh').disabled=false;$('#mode').textContent='Автосинхронизация';return}
try{if(!x.error){let b=Uint8Array.fromBase64?Uint8Array.fromBase64(x.payload):Uint8Array.from(atob(x.payload),c=>c.charCodeAt(0));Object.assign(x,await readGame(x.id,b));x.n=x.rows.filter(a=>a.s===1).length;if(!x.rows.length&&x.id==='wi')throw Error('Нет записей')}}
catch(err){x.error='Формат сохранения не распознан';post('debug '+String(err))}
delete x.payload;data[x.id]=combine(x);if(id===x.id)screenGame();else nav()

}).catch(e=>console.error(e))})
for(let key of Object.keys(games))data[key]=combine({id:key});screenGame();post('ready')
$('#backup').onclick=()=>post('backup:'+JSON.stringify({version:2,values:storage.exportData()}))
$('#restore').onchange=e=>{let f=e.target.files[0];if(!f)return;f.text().then(txt=>{let obj=JSON.parse(txt);if(obj.version===1)return importOld(obj);if(obj.version!==2||!obj.values)throw Error();let entries=Object.entries(obj.values).filter(([k,v])=>typeof v==='string'&&/^(mark:|sk:|bg:|de:|cp:|wi:|state:|tab:|profile:|omit:|snow$|safe$|game$)/.test(k))
for(let [k,v] of entries){if(k.startsWith('state:')){let x=JSON.parse(v);if(!Array.isArray(x.entries)||x.entries.some(a=>!Array.isArray(a)||typeof a[0]!=='string'||![0,1,2].includes(a[1])))throw Error()}if(k.startsWith('mark:')&&!['0','1'].includes(v))throw Error()}
if(confirm('Обновить отметки и заметки из копии?')){for(let [k,v] of entries)storage.setItem(k,v);location.reload()}}).catch(()=>alert('Проверьте файл резервной копии'))}
;
