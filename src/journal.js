const dict = Object.fromEntries([...catalog.bg, ...catalog.de].map(({k, t}) => [k, t]))
Object.assign(dict, { ORI_Avatar_Gale: 'Гейл', ORI_Avatar_ShadowHeart: 'Шэдоухарт', ORI_Avatar_Wyll: 'Уилл' })
Object.assign(dict,{lwprologuebandittreasure:'Грязные деньги',lwprologuedeserterstash:'Золото дезертиров',lwprologuetemeriantreasure:'Темерские ценности',thlynxmq:'Снаряжение Школы Кота',sq305scoiatael:'Лесное чудовище',mh102arachas:'Пропавший брат',mh101cockatrice:'Клекотун',mh305doppler:'Неуловимый вор',mh306dao:'Дом с привидениями',mh103nightwraith:'Полуночница',mh104ekimma:'Тайна деревни Стёжки',mq1015lynch:'Суд Линча',dlcmq1058lyncwitcherfake:'Ведьмак-самозванец',hr101baron:'Скачки в Велене',q001beggining:'Каэр Морхен',q001yennsearch:'Сирень и крыжовник',q002griffin:'Бестия из Белого Сада',q002vizimapalace:'Аудиенция',q002bandits:'Происшествие в Белом Саду',q002healingwoman:'На смертном одре',mq0001battlefieldmother:'Пропавший без вести',mq0003freshwater:'Лихо у колодца',mq0004lockedshed:'Драгоценный груз',mq0005dwarfsmith:'Игра с огнём',mq0002thefield:'Сковородка как новая',th1001viper:'Снаряжение Школы Змеи',q101agent:'Нильфгаардский связной',q301dreamer:'Сон в большом городе',q201traveltoskellige:'Направляясь на Скеллиге',q601intro:'Первые ростки зла',sq104werewolf:'Дикое сердце',mq1019amatteroffaith:'Защитник веры',mq1023fakepapers:'Фальшивые бумаги',mq1022bordertroll:'Доброволец',mq3024youshallnotpass:'Ты не пройдёшь',q104lookingforwitch:'Охота на ведьму',baron:'Кровавый барон',family:'Дела семейные',q103firstreplacerciri:'История Цири. Король волков',q103ciriroom:'Комната Цири',sq108masterblacksmith:'Мечи и вареники',sq304armorsmith:'Мастер-бронник',cginnkeepers:'Гвинт с корчмарями',cgnomansland:'Гвинт. Веленские игроки',cgmetagatherall:'Собрать полную коллекцию',fistfightnomansland:'Кулаки ярости. Велен',fistfightsnovigrad:'Кулаки ярости. Новиград',q000:'Предыстория Ви',q001:'Последняя игра в спасателей',q003:'Низвержение в Мальстрём',q004:'Шерше ля фам',q005:'Пропуск в высшую лигу',q101:'Вечный сон',q103:'На перепутье',q104:'Пассажир',q105:'Кукольный домик',q110:'Человеческий фактор',q112:'Старые друзья',q301:'Неизвестная земля',q302:'Вся президентская рать',q303:'Спящий агент'})
function witch(b){
let v=dv(b),u=i=>v.getUint32(i,true),parts=[],bytes=0;
if(str(b.slice(0,8))!=='SNFHFZLC'||u(8)>5000)throw Error('Версия SAV')
for(let j=0;j<u(8);j++){let i=12+j*12,p=u(i),l=u(i+4),n=u(i+8);if((bytes+=n)>220e6)throw Error();parts.push(l===n?b.subarray(p,p+l):lz4(b.subarray(p+(str(b.slice(p,p+4))==='4ZLX'?8:0),p+l),n))}
let raw=new Uint8Array(bytes),o=0;for(let x of parts){raw.set(x,o);o+=x.length}
let s=new TextDecoder('windows-1252').decode(raw),view=dv(raw),word=i=>view.getUint16(i,true),start=s.lastIndexOf('CJournalManager'),names={},out=new Map()
if(start<0)throw Error('Журнал не найден')
for(let i=start-1,j=0;i<s.length&&j<60000;j++){let n=raw[i++]&127;if(!n)break;let name=s.slice(i,i+n);if(/^JS_|^flags$|^status$|^SJournalEntryStatus$/.test(name)&&!(name in names))names[name]=j;i+=n}
let paths=/\\quests\\([a-zA-Z0-9_-]+)\.journal/g,m;
while(m=paths.exec(s)){
let k=m[1].toLowerCase(),p=paths.lastIndex;if(!/^(q\d|sq\d|mq\d|th|mh\d|lw|cg|hr\d|dlcmq|fistfight|family$|baron$|sunken)/.test(k)||raw[p+6]!==1||s.slice(p+7,p+9)!=='VL')continue
let base=word(p+2)-names.flags;if(word(p+9)!==base+names.status)continue
let code=word(p+13)-base,status=code===names.JS_Active?0:code===names.JS_Success?1:code===names.JS_Failed?2:-1;
if(status<0||out.has(k))continue
out.set(k,row(k,/^(q\d|family|baron)/.test(k)?'Сюжет':/^mh/.test(k)?'Заказы':/^(th|lw|sunken)/.test(k)?'Сокровища':'Дополнительно',status))
}
return {rows:[...out.values()],meta:'Провалено · '+[...out.values()].filter(x=>x.s===2).length}
}
const row=(k,g,s,t=dict[k],d=k)=>({k,g,s:+s,t:t||k.replace(/^TASK\.|^.*?_SUB_|^ORI_COM_|^[A-Z]+_/g,'').replaceAll('_',' ').replace(/([a-z])([A-Z])/g,'$1 $2'),d})
async function readGame(id,b){
if(id==='wi')return witch(b)
if(id==='sk'){
let {ess,done}=await skAPI.parseESS(b)
return {meta:'Уровень '+ess.level+'  ·  Квестов в игре '+ess.metrics[0],rows:skAPI.items.flatMap(t=>t.keys.map((k,i)=>row(k,skAPI.cats[t.c],!!done[k],(t.quest||t.name)+(t.words?' · '+t.words[i]:''),[t.place,skAPI.brief(t),t.hint].filter(Boolean).join(' · '))))}
}
if(id==='bg'){
let {info,log}=bgRead(b),team=info['Active Party']?.Characters||[],rows=Object.values(log).filter(x=>x.node==='Quest'&&x.QuestUnlocked&&x.key&&!x.key.startsWith('HIDDEN_')).map(x=>row(x.key,x.key.includes('_SUB_')?'Подзадачи':x.key.startsWith('ORI_')?'Спутники':'Задания',/COMPLETION$/.test(x.ObjectiveID)))
return {meta:'Отряд · '+team.length+'   /   Уровень '+(team[0]?.Level||'—'),rows}
}
let data=JSON.parse(str(b))
if(id==='de'){
let a=data.aquiredJournalTasks,t=data.sunshineClockTimeHolder.time
return {meta:'День '+t.dayCounter+'  ·  '+Math.floor(t.dayMinutes/60)+':'+('0'+Math.floor(t.dayMinutes%60)).slice(-2),rows:Object.keys(a.TaskAquisitions).map(k=>row(k,'Дневник',!!a.TaskResolutions[k]))}
}
let c=data.Data.metadata,keys=new Set(c.finishedQuests.trim().split(/\s+/).filter(Boolean)),tracked=c.trackedQuestEntry?.match(/(?:^|\/)((?:sq|mq|q)\d+)(?:_|\/|$)/)?.[1]
let rows=[...keys].map(k=>{
let g=k.startsWith('ma_')?'NCPD':k.startsWith('sts_')?'Заказы':/^q\d/.test(k)?'Сюжет':'Дополнительно'
let r={wat:'Уотсон',wbr:'Уэстбрук',hey:'Хейвуд',std:'Санто-Доминго',bls:'Пустоши',pac:'Пасифика',cct:'Центр'}[k.split('_')[1]]
return row(k,g,1,dict[k]||(r?r+' · '+k.split('_').slice(2).join(' ').toUpperCase():k.toUpperCase()))
})
if(tracked&&!keys.has(tracked))rows.unshift(row(c.trackedQuestEntry.includes('/q303_baron/')?'q303_baron':tracked,'Текущая цель',0))
return {rows,meta:'Уровень '+c.level+'  ·  Репутация '+c.streetCred+'  ·  '+Math.floor(c.playTime/3600)+' ч'}
}
