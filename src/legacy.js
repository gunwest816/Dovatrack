function importOld(obj){
let p=obj.profiles?.[obj.active]
if(!p||!p.done||typeof p.name!=='string'||!confirm('Добавить отметки, исключения и заметки из профиля «'+p.name+'» в Skyrim?'))return
for(let t of skAPI.items){
if(p.omit?.[t.id]===true)storage.setItem('omit:sk:'+t.id,'1')
let msg=p.notes?.[t.id];if(typeof msg==='string'&&msg)storage.setItem('sk:'+t.keys[0],msg.slice(0,500))
for(let key of t.keys)if(p.done[key]===true)storage.setItem('mark:sk:'+key,'1')
}
storage.setItem('profile:sk',p.name.slice(0,35));storage.game='sk';location.reload()
}
