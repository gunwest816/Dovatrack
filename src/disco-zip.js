async function discoBytes(b){
let v=dv(b),p=b.length-22,word=i=>v.getUint16(i,true),num=i=>v.getUint32(i,true)
while(p>0&&num(p)!==0x06054b50&&p>b.length-66000)p--
let count=word(p+10),i=num(p+16)
for(let j=0;j<count;j++){
if(num(i)!==0x02014b50)throw Error('Архив')
let n=word(i+28),name=str(b.subarray(i+46,i+46+n))
if(name.endsWith('.2nd.ntwtf.json')){
let k=num(i+42),start=k+30+word(k+26)+word(k+28),data=b.subarray(start,start+num(i+20))
if(word(i+10)===0)return data
if(word(i+10)!==8||num(i+24)>4e7)throw Error('ZIP')
let out=new Uint8Array(num(i+24)),pos=0,r=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
for(;;){let {done,value}=await r.read();if(done)break;out.set(value,pos);pos+=value.length}
return out
}
i+=46+n+word(i+30)+word(i+32)
}throw Error('Дневник не найден')
}
