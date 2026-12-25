let canvas=$('canvas'),ctx=canvas.getContext('2d'),flakes=[],raf,last;
function weather(){
cancelAnimationFrame(raf);canvas.width=innerWidth;canvas.height=innerHeight;
if(!state.snow)return;
flakes=Array.from({length:Math.floor(innerWidth/9)},()=>[Math.random()*innerWidth,Math.random()*innerHeight,Math.random()*1.4+.35,Math.random()*6]);
last=performance.now();raf=requestAnimationFrame(fall)}
function fall(time){let d=Math.min(45,time-last)/1000;last=time;ctx.clearRect(0,0,canvas.width,canvas.height);for(let f of flakes){f[1]+=d*(9+13*f[2]);f[0]+=d*(6+Math.sin(time/2000+f[3])*10);if(f[1]>innerHeight)f[1]=0;if(f[0]>innerWidth)f[0]=0;ctx.fillStyle='rgba(223,241,255,'+(.15+f[2]*.23)*(f[1]>350?.39:1)+')';ctx.beginPath();ctx.arc(f[0],f[1],f[2],0,7);ctx.fill()}raf=requestAnimationFrame(fall)}
snow.onclick=()=>{state.snow=!state.snow;weather();overview();save()};window.onresize=weather;
const mapNode=$('#atlas'),viewport=$('#viewport'),paper=$('#paper');
const pins=[[433,292],[762,427],[709,232],[285,120],[108,295],[648,111],[351,197],[489,114],[333,437],[880,66],[560,353],[449,416],[846,314]];
let zoom=1;
function atlas(){
let seed=215,rand=()=> (seed=seed*16807%2147483647)/2147483647;
let outline='M8 244 58 197 78 154 105 141 97 119 135 67 167 61 185 80 237 64 265 98 309 104 283 136 317 160 347 122 382 124 389 83 432 77 476 115 508 89 550 112 550 82 572 55 612 86 659 72 709 111 686 134 741 151 724 181 701 198 769 158 800 201 780 236 829 254 800 312 839 347 898 374 928 430 892 480 808 497 741 477 644 504 551 468 513 437 452 486 382 480 325 502 236 451 207 391 139 402 83 345 34 341Z M791 99 826 52 841 14 878 19 903 8 928 29 945 68 929 104 882 129 836 110Z';
let s=`<svg viewBox="0 0 960 520" width="100%" height="100%" aria-hidden="true"><defs><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" stroke="#96b7c8" stroke-width=".55" fill="none"/></pattern><clipPath id="land"><path d="${outline}"/></clipPath><radialGradient id="relief"><stop stop-color="#485657"/><stop offset="1" stop-color="#24343b"/></radialGradient></defs><rect width="960" height="520" fill="#101e28"/><path d="${outline}" fill="url(#relief)" stroke="#5e7c84" stroke-width="2"/><g clip-path="url(#land)">`;
for(let i=0;i<95;i++)s+='<ellipse cx="'+rand()*960+'" cy="'+rand()*520+'" rx="'+(15+rand()*90)+'" ry="'+(8+rand()*45)+'" fill="none" stroke="#b7cfca" opacity=".075"/>';
s+='<g stroke="#142b39" stroke-width="5" fill="none"><path d="M103 264Q115 345 196 269T273 193L291 135M314 389Q425 378 430 311T568 275Q645 292 688 229L722 179M624 427Q673 374 643 335T684 240M367 198L346 140"/><path stroke-width="19" d="M660 421Q711 403 752 430M295 384L355 382"/></g>';
for(let i=0;i<640;i++){
let x=rand()*960,y=rand()*515,z=.35+rand()*.7;
s+='<path transform="translate('+x+' '+y+') scale('+z+')" fill="#13272a" opacity=".48" d="M0 -11L-4 -3 -2 -3 -6 4 6 4 2 -3 4 -3Z"/>'}
for(let [x,y,len,angle] of [[15,225,22,.15],[80,320,18,.38],[217,414,21,.33],[377,466,25,-.04],[526,450,29,.08],[365,224,20,-.05],[428,362,22,-.2],[545,295,12,.15],[489,180,23,-.18],[745,249,13,.65],[811,80,9,-.22],[85,161,16,-.44],[222,320,8,-.85],[657,363,13,.08]]){
for(let i=0;i<len;i++){let z=rand()*.83+.46;s+='<g transform="translate('+(x+i*12)+' '+(y+angle*i*12+rand()*34)+') scale('+z+')"><path d="M-19 13L0 -18 22 13 3 7Z" fill="#17252c" stroke="#75898a" stroke-width=".7"/><path d="M-19 13L0 -18 -4 -3 3 7 -6 3Z" fill="#61757a"/><path d="M-8 -5L0 -18 10 -4 2 -9 0 -4 -3 -9Z" fill="#a4b9bb"/></g>'}}
s+=`<path fill="none" stroke="#cebd97" stroke-width="1.5" opacity=".7" stroke-dasharray="5 5" d="M108 295L194 287 269 310 433 292 529 256 610 258 709 232 648 111M433 292L414 337 449 416 333 437 252 361 269 310M433 292L351 197 285 120M351 197L489 114 567 205 709 232 712 303 762 427 611 418 560 353 449 416M285 120L191 204 108 295"/></g><rect width="960" height="520" fill="url(#grid)" opacity=".18"/><path d="M712 209Q805 179 866 98" fill="none" stroke="#92b8d2" stroke-dasharray="3 6"/><g transform="translate(67 65)" stroke="#99b7c7" fill="none"><circle r="24"/><path d="M0 -36L7 -6 32 0 7 6 0 36 -7 6 -32 0 -7 -6Z"/><path d="M0 -36V0L-7 -6Z" fill="#bfd1d7"/><text y="-41" fill="#bad1dc" stroke="none" text-anchor="middle" font-family="Georgia">С</text></g><text x="337" y="45" fill="#7996a6" font-size="14" letter-spacing="5" font-family="Georgia">МОРЕ ПРИЗРАКОВ</text></svg>`;
paper.innerHTML=s+pins.map(([x,y],i)=>'<button class="marker" data-region="'+i+'" style="left:'+x/9.6+'%;top:'+y/5.2+'%"><span>'+(i===12?'Без привязки':regions[i])+'</span><small></small></button>').join('');
}
function mapStats(){
mapNode.hidden=id!=='sk'||cat!==13;if(mapNode.hidden)return;
paper.querySelectorAll('button').forEach((b,i)=>{let a=items.filter(t=>t.place===regions[i]);b.lastChild.textContent=score(a)+' / '+total(a);b.classList.toggle('chosen',region.value===regions[i]);b.setAttribute('aria-pressed',region.value===regions[i])});
$('#allPlaces').textContent=region.selectedIndex?'Все регионы':'Весь мир';
}
function resizePaper(){paper.style.width=Math.max(780,viewport.clientWidth)*zoom+'px'}
function zoomMap(step){
let x=(viewport.scrollLeft+viewport.clientWidth/2)/paper.offsetWidth,y=(viewport.scrollTop+viewport.clientHeight/2)/paper.offsetHeight;
zoom=Math.min(2.5,Math.max(1,zoom+step));resizePaper();viewport.scrollLeft=x*paper.offsetWidth-viewport.clientWidth/2;viewport.scrollTop=y*paper.offsetHeight-viewport.clientHeight/2;
}
function choosePlace(i){region.value=regions[i];if(i===-1)region.selectedIndex=0;closeRows();draw()}
paper.onclick=e=>{let b=e.target.closest('button');if(b&&!dragged)choosePlace(+b.dataset.region)};
let drag=null,dragged=false;
viewport.onpointerdown=e=>{dragged=false;if(e.pointerType==='mouse'&&!e.target.closest('button')){viewport.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,viewport.scrollLeft,viewport.scrollTop]}};
viewport.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];dragged=Math.abs(dx)+Math.abs(dy)>3;viewport.scrollLeft=drag[2]-dx;viewport.scrollTop=drag[3]-dy};
viewport.onpointerup=viewport.onpointercancel=()=>{drag=null};
$('#plus').onclick=()=>zoomMap(.25);$('#minus').onclick=()=>zoomMap(-.25);$('#allPlaces').onclick=()=>choosePlace(-1);
atlas();new ResizeObserver(()=>{if(cat===13)resizePaper()}).observe(viewport);
