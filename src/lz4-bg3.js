function lz4(input,size){
const out=new Uint8Array(size);let p=0,w=0;
function length(v){if(v===15){let t;do{if(p>=input.length)throw Error();t=input[p++];v+=t}while(t===255)}return v}
while(p<input.length){const token=input[p++],n=length(token>>4);if(p+n>input.length||w+n>size)throw Error();out.set(input.subarray(p,p+n),w);p+=n;w+=n;if(p===input.length)break;
const off=input[p++]|input[p++]<<8,k=length(token&15)+4;if(!off||off>w||w+k>size)throw Error();for(let i=0;i<k;i++,w++)out[w]=out[w-off]}
if(w!==size)throw Error();return out}

﻿const dv=b=>new DataView(b.buffer,b.byteOffset,b.length),utf=new TextDecoder(),str=b=>utf.decode(b).replace(/\0+$/,'');
function block4(b,out,w){
let i=0;function len(n){if(n===15){let c;do{if(i>=b.length)throw Error('LZ4');c=b[i++];n+=c}while(c===255)}return n}
while(i<b.length){let t=b[i++],n=len(t>>4);out.set(b.subarray(i,i+n),w);w+=n;i+=n;if(i===b.length)break;let d=b[i++]|b[i++]<<8,m=len(t&15)+4;if(d>w||!d||w+m>out.length)throw Error('LZ4');while(m--){out[w]=out[w-d];w++}}return w}
function framed(b,n){
if(n>128e6)throw Error('LSF');let v=dv(b),o=new Uint8Array(n),p=7+(b[4]&8?8:0),w=0;
while(p+4<=b.length){let z=v.getUint32(p,true);p+=4;if(!z)break;let size=z&2147483647,seg=b.subarray(p,p+size);if(z>>>31){o.set(seg,w);w+=size}else w=block4(seg,o,w);p+=size+(b[4]&16?4:0)}
if(w!==n)throw Error('LSF '+w+'/'+n);return o}
function journal(b){
let v=dv(b),u=i=>v.getUint32(i,true),p=64;
function section(i){if(u(i)>180e6)throw Error();let raw=u(i),n=u(i+4)||raw,seg=b.subarray(p,p+n);p+=n;return u(i+4)?i===16?lz4(seg,raw):framed(seg,raw):seg}
if(u(60)===1||u(16)>8e6)throw Error('Версия LSF');
let names=section(16),nodes=dv(section(32)),attrs=dv(section(40)),values=section(48),table={},nv=dv(names);
for(let i=0,j=4;i<nv.getUint32(0,true);i++){let n=nv.getUint16(j,true);j+=2;for(let k=0;k<n;k++){let l=nv.getUint16(j,true);j+=2;table[i*65536+k]=str(names.subarray(j,j+l));j+=l}}
let hits={},ids=new Set();
for(let j=0;j<nodes.byteLength;j+=12)if(/^(Quest|Journal)/.test(table[nodes.getUint32(j,true)]))ids.add(j/12);
for(let j=0,off=0;j<attrs.byteLength;j+=12){let owner=attrs.getInt32(j+8,true),l=attrs.getUint32(j+4,true)>>>6;
if(ids.has(owner)){let h=hits[owner]??={node:table[nodes.getUint32(owner*12,true)],parent:nodes.getInt32(owner*12+8,true)},k=table[attrs.getUint32(j,true)];h[k]=l===1?values[off]:str(values.subarray(off,off+l))}
off+=l}for(let q of Object.values(hits))if(q.node==='Quest')q.key=hits[nodes.getInt32(q.parent*12+8,true)]?.MapKey;return hits
}
function bgRead(b){
let v=dv(b),pos=v.getUint32(8,true),n=v.getUint32(pos,true),len=v.getUint32(pos+4,true);
if(str(b.subarray(0,4))!=='LSPK'||v.getUint32(4,true)!==18||n>10000)throw Error('Ожидается LSPK 18');
let t=lz4(b.subarray(pos+8,pos+8+len),272*n),tv=dv(t),out={};
for(let i=0;i<t.length;i+=272){let name=str(t.subarray(i,i+256));if(!['Globals.lsf','SaveInfo.json'].includes(name))continue;
let off=tv.getUint32(i+256,true),z=tv.getUint32(i+264,true),size=tv.getUint32(i+268,true);if(size>100e6)throw Error('Размер LSF');let seg=b.subarray(off,off+z),c=t[i+263]&15;
let raw=c===3?fzstd.decompress(seg,new Uint8Array(size)):c===2?lz4(seg,size):seg;
if(name==='Globals.lsf')out.log=journal(raw);else out.info=JSON.parse(str(raw))}
return out
}
