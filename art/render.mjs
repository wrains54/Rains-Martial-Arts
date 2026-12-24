import {chromium} from 'playwright';import fs from 'fs';
const only=process.argv[2]?.split(','),W=640,H=352,LW=512,LH=282;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,600)));
await p.setContent('<canvas id=c></canvas>');await p.addScriptTag({content:fs.readFileSync('shaders.js','utf8')});
await p.evaluate(()=>{const c=document.getElementById('c'),g=c.getContext('webgl2',{preserveDrawingBuffer:true});window.g=g;const q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 window.prep=(k,w,h)=>{c.width=w;c.height=h;g.viewport(0,0,w,h);const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.log(k+': '+g.getShaderInfoLog(o));return o};const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,SRC(k)));g.linkProgram(P);g.useProgram(P);const l=g.getAttribLocation(P,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.uniform2f(g.getUniformLocation(P,'R'),w,h);window.P=P};
 window.draw=t=>{g.uniform1f(g.getUniformLocation(P,'T'),t);g.drawArrays(g.TRIANGLES,0,3);return c.toDataURL('image/png').slice(22)}});
fs.mkdirSync('raw',{recursive:true});const ks=await p.evaluate(()=>Object.keys(S).map(k=>[k,S[k].live||0]));
for(const[k,n]of ks){if(only&&!only.includes(k))continue;const t0=Date.now();await p.evaluate(([k,w,h])=>prep(k,w,h),[k,n?LW:W,n?LH:H]);
 for(const f of fs.readdirSync('raw').filter(f=>f.startsWith(k+'_')))fs.unlinkSync('raw/'+f);
 const N=n||1;for(let i=0;i<N;i++)fs.writeFileSync(`raw/${k}_${String(i).padStart(3,'0')}.png`,Buffer.from(await p.evaluate(t=>draw(t),i/N),'base64'));console.log(k,N,((Date.now()-t0)/1000).toFixed(1)+'s')}
await b.close();
