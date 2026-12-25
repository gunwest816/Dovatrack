function landscape(){
let seed=85,r=()=> (seed=seed*16807%2147483647)/2147483647;
let s='<svg viewBox="0 0 1440 390" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sky" cx=".71" cy=".32" r=".68"><stop stop-color="#cfdee1"/><stop offset=".33" stop-color="#738d9f"/><stop offset=".7" stop-color="#354c5e"/><stop offset="1" stop-color="#17222d"/></radialGradient><filter id="fog"><feTurbulence type="fractalNoise" baseFrequency=".005 .035" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 .85 0 0 0 0 .92 0 0 0 0 1 1 0 0 0 -.38"/></filter><filter id="grain"><feTurbulence baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><path id="pine" d="M0 0 -2 13 -1 12 -5 21 -2 19 -7 29 -3 27 -9 37 -4 34 -10 45 -5 42 -12 54 -2 51 0 62 2 51 12 54 5 42 10 45 4 34 9 37 3 27 7 29 2 19 5 21 1 12 2 13Z"/></defs><rect width="100%" height="100%" fill="url(#sky)"/><circle cx="1035" cy="102" r="67" fill="#eef7f4" opacity=".26"/>';
for(let j=0;j<180;j++)s+='<circle cx="'+r()*1440+'" cy="'+r()*150+'" r="'+r()+'" fill="white" opacity="'+r()*.6+'"/>';
function line(x,y,X,Y,a=1){
 if(X-x<2)return [[x,y]];
 let m=(x+X)/2,n=(y+Y)/2+(r()-.5)*Math.pow(X-x,.76)*a;
 return [...line(x,y,m,n,a),...line(m,n,X,Y,a)]
}
function ridge(points,base,light,shade,trees=0){
let p=[];
for(let i=2;i<points.length;i+=2)p.push(...line(...points.slice(i-2,i+2),trees?.35:1.15));
s+='<path fill="'+base+'" d="M0 390L'+p.join(' ')+' 1440 390Z"/>';
for(let j=0;j<p.length-10;j++){
 let [x,y]=p[j], [X,Y]=p[j+9],h=12+r()*87,dx=(X>x&&Y<y?-1:1)*h*(.23+r()*.92);
 if(trees){let z=trees*(.1+r()**3);s+='<use href="#pine" fill="'+base+'" transform="translate('+x+' '+(y-49*z)+') scale('+z+')"/>';continue}
 let c=Y<y?light:shade;
 s+='<path opacity="'+(.18+r()*.55)+'" fill="'+c+'" d="M'+p.slice(j,j+10).join(' ')+' l'+dx+' '+h+' '+(-dx*.52)+' '+(-h*.65)+' '+dx*.25+' '+h*.09+'Z"/>';
}
}
ridge([0,167,360,105,470,153,610,68,651,104,719,50,829,131,887,95,966,164,1100,125,1214,62,1290,128,1440,54],'#758a99','#d2e0e7','#455c6c');
s+='<rect width="100%" height="300" filter="url(#fog)" opacity=".9"/>';
ridge([0,205,413,171,502,121,547,147,659,90,728,135,773,110,884,195,953,174,1037,221,1140,165,1205,138,1280,74,1335,115,1440,40],'#455d70','#b8ccda','#263e53');
s+='<rect width="100%" height="350" filter="url(#fog)" opacity=".8"/>';
ridge([0,120,150,165,402,204,520,167,568,189,660,146,754,215,956,257,1077,226,1155,192,1200,197,1343,104,1440,126],'#293f51','#6a8597','#172a3a');
ridge([0,190,480,220,620,189,857,263,1080,254,1300,186,1440,159],'#273c4a','','',.45);
s+='<rect y="180" width="100%" height="180" filter="url(#fog)"/>';
ridge([0,147,190,221,480,260,662,226,900,296,1070,268,1210,239,1440,176],'#152530','','',.85);
ridge([0,190,400,260,612,291,820,336,1230,286,1440,219],'#0c161e','','',1.7);
s+='<g fill="#101b24" transform="translate(1010 119) rotate(-9) scale(.92)"><path d="M-37 0Q-68 -34 -83 -54L-119 -70 -104 -69 -143 -91 -128 -88 -167 -108 -132 -102 -137 -106 -75 -86 -82 -92 -42 -74 -27 -78 -32 -70 11 -17 5 4Q-24 -22 -43 -27Q-49 -49 -74 -46Q-85 -60 -104 -61L-88 -49Q-64 -29 -61 -18Z"/><path d="M-12 -4Q16 -28 58 -62L67 -78 68 -68 114 -81 102 -75 163 -83 147 -77 217 -79 178 -70 189 -69 138 -59 148 -57 109 -49Q77 -38 61 -6L51 -8Q56 -24 37 -13Q25 -16 11 5Z"/><path d="M-71 -12L-61 -17 -51 -17 -59 -21 -45 -18 -47 -23 -38 -17Q-20 -7 -12 -12L-17 -20 -6 -13 -6 -19 3 -11 8 -16 12 -9Q33 -9 47 9Q77 39 119 24C174 2 188 38 150 55Q166 43 163 33Q158 18 124 31Q79 51 39 22L27 20 32 29 24 34 22 40 20 34 15 36 20 29 13 17 -1 11 -13 15 -23 12 -19 21 -24 24 -25 19 -32 17 -24 5 -12 4Q-32 1 -44 -9L-53 -9 -64 -6 -61 -10Z"/><path d="M-28 -51 -86 -79 -31 -62ZM53 -43 120 -67 70 -47Z" fill="#415260" opacity=".4"/></g>';
for(let j=0;j<8;j++)s+='<path d="M-8 -3Q-2 -3 0 0Q4 -4 9 -3Q3 -2 0 2Z" fill="#243440" transform="translate('+(783+r()*119)+' '+(75+r()*65)+') scale('+(.3+r()*.52)+')"/>';
$('#scene').innerHTML=s+'<rect width="100%" height="100%" filter="url(#grain)" opacity=".09" style="mix-blend-mode:overlay"/></svg>'
}

const paths={
eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M3 3L21 21',
snow:'M12 1V23M2 6L22 18M2 18L22 6M9 3L12 6 15 3M9 21L12 18 15 21M2 10L6 8 6 4M18 20V16L22 14M2 14L6 16V20M18 4V8L22 10',
user:'M3 22Q3 15 12 15T21 22ZM17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
down:'M5 9L12 16 19 9',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15L22 22',
pin:'M12 22Q4 14 4 9a8 8 0 1 1 16 0Q20 14 12 22ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
note:'M13 5H4V21H20V12M9 16L10 12 20 2 23 5 13 15ZM17 5L20 8',
warn:'M12 2L23 21H1ZM12 9V14M12 17V18',
0:'M12 1L21 11 12 23 3 11ZM12 4L6 11 11 18 8 11 11 8 15 10 11 11 14 14 12 19 18 11Z',
1:'M2 2L6 3 19 16 16 19 3 6ZM22 2L18 3 13 8M16 11L21 6 22 2M10 13L5 18 6 19 12 14M13 21L21 13M3 13L11 21M2 22L6 18M18 18L22 22',
2:'M3 5L12 1 21 5 19 16 12 23 5 16ZM4 7L10 10 12 7 14 10 20 7M6 10L10 12 7 12ZM18 10L14 12 17 12ZM12 8V15L9 17 12 16 15 17 12 15M9 19H15M7 4L12 7 17 4',
3:'M1 3L8 9 12 2 16 9 23 3 20 13 12 22 4 13ZM1 3L8 14 12 22 16 14 23 3M4 13L8 14 12 8 16 14 20 13M12 8V22',
4:'M2 5L7 8 5 19 9 22 7 16 10 7 5 3ZM11 2L15 5 12 16 15 21 14 14 18 5ZM19 3L22 6 19 15 20 19 17 16Z',
5:'M1 12L12 2 23 12 12 5ZM4 10V21H20V10M9 21V14L12 11 15 14V21M6 4L17 14M18 4L7 14',
6:'M2 10V7Q2 4 5 4H19Q22 4 22 7V10ZM2 10V20H22V10M6 4V20M18 4V20M10 10V14H14V10M2 17H22'};
const icon=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(+k>=0?.95:1.6)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg></i>';
;
Object.assign(paths,{7:'M6 3H21Q24 4 21 8H18M18 20V6Q18 3 21 3M6 3Q3 3 3 6V18M3 16H15Q13 21 17 21H5Q1 20 3 16M7 7H14M7 10H14M7 13H11',8:'M12 1V5M2 12H6M18 12H22M5 5L8 8M16 8L19 5M12 6L18 10 17 16 12 23 7 16 6 10ZM12 9V19M9 12H15',9:'M1 3L8 7 12 2 16 7 23 3 20 14 12 23 4 14ZM4 6L8 13 12 10 16 13 20 6M8 13L12 20 16 13M12 3V10',10:'M1 20L4 8 12 2 20 8 23 20ZM7 20V14L9 10 12 9 15 10 17 14V20M3 14H7M17 14H21M12 2V9M5 8L9 11M19 8L15 11',11:'M2 5H22V19H2ZM2 5L12 14 22 5M2 19L9 11M22 19L15 11M14 13A2 2 0 1 1 10 13 2 2 0 1 1 14 13',12:'M1 20L9 5 13 12 17 6 23 20ZM6 11L9 13 11 10M10 18L13 12M15 10L18 12 19 10M14 3H18M16 1V5',13:'M2 5L9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22M4 13L7 10M17 12L20 9M17 9L20 12'});;
let regions='Вайтран|Рифтен|Виндхельм|Солитьюд|Маркарт|Винтерхолд|Морфал|Данстар|Фолкрит|Солстхейм|Высокий Хротгар|Хелген|Скайрим'.split('|')
