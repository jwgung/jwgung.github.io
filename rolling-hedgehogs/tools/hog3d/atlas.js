// f/*.rgba 프레임을 모아 hogs.webp, mom.webp로 만든다. 사용: node atlas.js <대상 폴더>
const {createCanvas}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),T=process.argv[2];
const sheet=(files,s,cols,out,q)=>{const c=createCanvas(s*cols,s*Math.ceil(files.length/cols)),g=c.getContext('2d');files.forEach((f,i)=>{const d=g.createImageData(s,s);d.data.set(fs.readFileSync(f));g.putImageData(d,(i%cols)*s,Math.floor(i/cols)*s)});fs.writeFileSync(T+'/'+out,c.toBuffer('image/webp',q));console.log(out,fs.statSync(T+'/'+out).size)};
sheet([0,1,2].flatMap(t=>Array.from({length:20},(_,n)=>`f/b${t}_${n}.rgba`)),192,10,'hogs.webp',86);
sheet(Array.from({length:15},(_,n)=>`f/m${n}.rgba`),320,5,'mom.webp',86);
