function art(id){
let seed=219,rand=()=>((seed=seed*16807%2147483647)/2147483647),rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),path=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+opacity+'"/>',rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',circ=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
let [sky,base,light]=palette[id],dark='#0c1019',s='<svg viewBox="0 0 800 280" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset=".65" stop-color="'+base+'"/><stop offset="1" stop-color="'+sky+'"/></linearGradient><linearGradient id="fog"><stop stop-color="#0e121a"/><stop offset=".6" stop-color="#0e121a" stop-opacity=".12"/><stop offset="1" stop-color="#0e121a" stop-opacity="0"/></linearGradient></defs>'+rect(0,0,800,280,'url(#sky)')+rep(115,()=>circ(rand()*800,rand()*160,rand()*.85,light))
s+=circ(580,103,83,light+'12')+circ(580,103,70,light+'20')+circ(580,103,56,light)
if(id==='cp'||id==='de'){
if(id==='cp')s+=rep(10,i=>rect(500,98+i*6,160,1+i*.38,base))
s+=rep(3,j=>rep(34,i=>{let x=i*25,y=110+rand()*108+j*32-(i===27?80:0)+(id==='de'?48:0),c=[sky+'88',sky,dark][j];return rect(x,y,26,290,c)+rect(x+4,y-9,12,12,c)+rect(x+9,y-rand()*38,1,50,c)+rep(10,k=>rand()<.5?rect(x+5,y+k*9+3,rand()*16,2,id==='cp'&&i%2?'#00eaff':light):'')}))
if(id==='de')s+=path('M657 280L686 40H691L719 280H705L688 82L670 280ZM520 90L740 43V65L520 96ZM523 90L686 26L739 44L686 30ZM548 93H550V163H548Z',dark)
else s+=path('M330 256L800 176V190L330 263Z M610 226H622V280H610Z M748 202H764V280H748Z',dark)
}else{
for(let j=0;j<3;j++){
let x=-30,y=120+j*47
for(let i=0;i<10;i++){let z=x+55+rand()*60,h=y-rand()*65+12,edge=rep(14,k=>'L'+(x+(z-x)*k/14)+' '+(y+(h-y)*k/14-rand()*7))
s+=path('M'+x+' '+y+edge+'L'+z+' '+h+'l130 144v130H'+x+'Z',[sky+'77',sky+'d0',dark][j])+path('M'+x+' '+y+edge+'L'+z+' '+h+'l-15 25 1 -8 -30 27 8 -17Z',light,j===2?.12:.39);x=z;y=125+j*47+rand()*24}
}
if(id==='bg')s+=rep(11,i=>{let x=516+i*15,y=45+Math.abs(i-5)*17+rand()*38;return path('M'+x+' 233V'+y+'l10 -42 10 42V230Z',dark)+rect(x+7,y+5,2,18,light)})
s+=rep(86,()=>{let x=rand()*800,y=215+rand()*94,h=rand()*95+25;return rep(6,i=>path('M'+x+' '+(y-h+i*h*.12)+'l'+(-h*(i+2)*.023)+' '+h*.36+'h'+h*(i+2)*.046+'Z',dark))+rect(x-1,y-22,2,75,dark)})
if(id==='wi')s+='<g transform="rotate(13 600 105)">'+path('M596 0H604V79L655 66V76L609 94L600 265L591 94L545 76V66L596 79Z',dark)+path('M600 97L606 97L600 232Z',light)+'</g>'
}
s+=rep(16,()=>rect(rand()*730,rand()*200,70+rand()*190,rand()*2,light+'25'))+rect(0,0,800,280,'url(#fog)')
return s+'</svg>'}
