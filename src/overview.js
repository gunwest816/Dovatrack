const safe=$('#safe'),snow=$('#snow'),profile=$('#profile'),q=$('input[type=search]'),region=$('#region'),list=$('#list'),dlg=$('dialog');
$('#searchField').insertAdjacentHTML('afterbegin',icon('search'));$('#locationField').insertAdjacentHTML('afterbegin',icon('pin'));$('#locationField').insertAdjacentHTML('beforeend',icon('down'));
function overview(){essStatus();
for(let [el,k] of [[safe,'safe'],[snow,'snow']]){el.classList.toggle('on',state[k]);el.setAttribute('aria-pressed',state[k])}
safe.title=state.safe?'Без спойлеров · включено':'Без спойлеров · выключено';safe.setAttribute('aria-label',safe.title);safe.innerHTML=icon('eye')+'<span>Без спойлеров</span><div class="toggle"></div>';if(!state.safe)safe.querySelector('path').setAttribute('d',paths.eye.split('M3 3L21 21')[0]);snow.innerHTML=icon('snow');
profile.innerHTML=icon('user')+'<span>'+esc(player().name)+'</span>'+icon('down');profile.title='Персонаж · '+player().name;
let n=score(items),max=total(items),pct=!max?0:n===max?100:Math.min(99.9,Math.round(1000*n/max)/10);
$('#metric').innerHTML='<strong>'+pct+'<small>%</small></strong><span><b>'+n+'</b> из <b>'+max+'</b> выполнено</span>';$('#fill').style.width=100*n/(max||1)+'%';
$('nav').innerHTML=cats.map((label,j)=>{let a=items.filter(t=>inCat(t,j)),v=score(a),m=total(a);return '<button data-cat="'+j+'" aria-pressed="'+(cat===j)+'" class="'+(cat===j?'active ':'')+(m&&v===m?'done':'')+'">'+icon(id==='sk'?j:cardIcons[id][j])+label+'<span class="count">'+(id==='sk'&&j===13?'13 меток':'<b>'+v+'</b> / '+m)+'</span></button>'}).join('');
$('.filters').innerHTML=['Все','Не выполнено','Выполнено',id==='wi'?'Провалено':'Можно пропустить','Исключено'].map((v,j)=>'<button data-filter="'+j+'" aria-pressed="'+(j===filter)+'" class="'+(j===filter?'active':'')+'">'+(j===3?icon('warn'):'')+v+'</button>').join('')
}
