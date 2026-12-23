// 앱 아이콘: 노란 배경 위 고슴도치 얼굴. node icons.js <출력 폴더>
const {createCanvas,ImageData}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),D=process.argv[2]+'/';fs.mkdirSync(D,{recursive:true});
const b=fs.readFileSync('i512.rgba'),S=Math.round(Math.sqrt(b.length/4)),m=createCanvas(S,S);m.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),S,S),0,0);
for(const [n,w,r,k] of [['icon-512',512,.2,.9],['icon-192',192,.2,.9],['apple-touch-icon',180,0,.86],['maskable-512',512,0,.74]]){const c=createCanvas(w,w),g=c.getContext('2d');g.beginPath();g.roundRect(0,0,w,w,w*r);g.fillStyle='#f4bd3f';g.fill();
 g.imageSmoothingQuality='high';const s=w*k;g.fillStyle='#d79a2266';g.beginPath();g.ellipse(w/2,w/2+s*.42,s*.36,s*.07,0,0,7);g.fill();g.drawImage(m,(w-s)/2,(w-s)/2,s,s);fs.writeFileSync(D+n+'.png',c.toBuffer('image/png'))}
