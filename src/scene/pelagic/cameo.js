
import * as T from "three";
import {createWhale} from "./whale.js";
import {createOcean} from "./ocean.js";
import {createShoals} from "./shoals.js";
import {createAscii} from "./ascii.js";
import { WATERLINE } from "../pelagicTiming.ts";

export function cameo(onContextLoss) {
  const render=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true,powerPreference:"high-performance"});
  render.setClearColor(0,0);
  const lose=(event)=>{event.preventDefault();onContextLoss();};
  render.domElement.addEventListener("webglcontextlost",lose);
  const target=new T.WebGLRenderTarget(2,2,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const sea=new T.WebGLRenderTarget(2,2,{depthBuffer:false});
  const stage=new T.Scene(),sky=new T.Scene(), cam=new T.PerspectiveCamera(26,1,.1,120);
  const ocean=createOcean(stage,sky), shoals=createShoals(T,stage);
  const {swim,whale,getEye}=createWhale(stage);
  const ascii=createAscii(target,sea);
  let sw=0,sh=0,sd=0, incoming=[], shedding=[];
  const blend=document.createElement('canvas'), mask=document.createElement('canvas');
  const bctx=blend.getContext('2d'), mctx=mask.getContext('2d');
  if(!bctx||!mctx){render.dispose();render.forceContextLoss();throw new Error("Pelagic needs a canvas");}
  let maskPixels;
  const r=n=>{const v=Math.sin(n*12.9898+32.911)*43758.5453;return v-Math.floor(v)};
  const glyphs='xo:;|!=+%0#~';
  const smooth=(a,b,t)=>{const q=Math.min(1,Math.max(0,(t-a)/(b-a)));return q*q*(3-2*q)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const draw=(ctx,t,w,h,quietZones)=>{
    const rise=smooth(WATERLINE.enter,12.3,t), retreat=smooth(WATERLINE.recede,WATERLINE.leave,t);
    if(t<=WATERLINE.enter || t>=WATERLINE.leave)return;
    const narrow=w/h<.93;
    const inQuietZone=(x,y)=>quietZones.some(z=>x>=z.x&&x<=z.x+z.width&&y>=z.y&&y<=z.y+z.height);
    const reveal=rise*(1-retreat), immersion=1;
    // Preserve glyph edges without an unbounded DPR^2 cost on ultrawide displays.
    const dpr=Math.min(2,Math.max(1,ctx.canvas.width/w));
    if(w!==sw||h!==sh||dpr!==sd) {
      sw=w;sh=h;sd=dpr;
      const scale=Math.min(dpr,Math.sqrt(8_000_000/(w*h)),4480/w,4480/h);
      const rw=Math.max(2,Math.floor(w*scale)),rh=Math.max(2,Math.floor(h*scale));
      render.setSize(rw,rh,false);
      cam.aspect=w/h;
      incoming=[];shedding=[];
      blend.width=rw;blend.height=rh;bctx.setTransform(rw/w,0,0,rh/h,0,0);
      mask.width=Math.max(2,Math.ceil(w/7));mask.height=Math.max(2,Math.ceil(h/7));
      maskPixels=mctx.createImageData(mask.width,mask.height);
      cam.fov=2*Math.atan(((narrow?17.7:22.4)/cam.aspect)/42)*180/Math.PI;cam.updateProjectionMatrix();
      ascii.resize(w,h,Math.min(1.02,rw/w*1.5));
    }
    const age=(t-7.5)*.88;
    const assemblyStart=11.9, assemblyEnd=19.9, startHeight=.186, endHeight=.710;
    const build=Math.min(1,Math.max(0,(t-assemblyStart)/(assemblyEnd-assemblyStart)));
    const ceiling=t>assemblyEnd ? 1 : mix(startHeight,endHeight,build);
    const movement=Math.max(0,t-assemblyEnd), cutoff=60.5-assemblyEnd;
    // Slow into a short glide before the silhouette gives way to rain.
    const swimTime=movement>=cutoff ? cutoff-.9 : movement>cutoff-1.8 ? cutoff-1.8+.9*Math.sin((movement-cutoff+1.8)/1.8*Math.PI/2) : movement;
    const drain=smooth(60.5,65.0,t);
    const drainLine=mix(1.05,.18,drain);
    ascii.uniforms.uDrain.value=drainLine;
    ascii.uniforms.uBuild.value=ceiling;
    cam.position.set(narrow?-.2:-1.08,.12,21);
    cam.lookAt(0,0,0);
    ocean(age,cam.aspect,0,0,ascii.uniforms.uGrid.value);
    shoals(age,ascii.uniforms.uGrid.value,1);
    const ease=smooth(0,3.75,swimTime);
    swim(2.7+swimTime*.63*ease,0,1);
    whale.position.x+=(narrow?.12:4.25)+ease*(-(narrow?.73:1.45)*Math.sin(swimTime*.110)+.40*Math.sin(swimTime*.27))-.92*smooth(31,44,swimTime);
    whale.position.y-=(narrow?2.9:.43)+.32*Math.sin(swimTime*.183)*ease+.75*smooth(34,45,swimTime);
    render.setRenderTarget(sea);render.render(sky,cam);
    render.setRenderTarget(target);render.render(stage,cam);
    if(t<assemblyEnd && !incoming.length){
      const tw=target.width,th=target.height,b=new Uint8Array(tw*th*4);
      const keep=Math.min(1,(Math.max(130,Math.min(1600,1000*w/h,w)/5.5)*1.02/(tw/2))**2);
      render.readRenderTargetPixels(target,0,0,tw,th,b);
      for(let y=1;y<th-1;y+=2)for(let x=1;x<tw-1;x+=2){
        const j=(y*tw+x)*4, id=x+y*tw, z=r(id);
        if(b[j+3]<100||b[j+3]>229||z>.48*keep)continue;
        const yd=y/th, cellY=(1-yd)*h;
        const at=assemblyStart+(yd+.075*(r(id+17)-.5)-startHeight)/(endHeight-startHeight)*(assemblyEnd-assemblyStart);
        if(at<assemblyStart-.6 || at>assemblyEnd)continue;
        incoming.push({x:x/tw*w,y:cellY,at,fall:1.6+1.12*r(id+31),q:r(id+47),ch:glyphs[Math.floor(r(id+77)*glyphs.length)]});
      }
    }
    if(t>=60.5 && !shedding.length){
      const tw=target.width,th=target.height,b=new Uint8Array(tw*th*4);
      const keep=Math.min(1,(Math.max(130,Math.min(1600,1000*w/h,w)/5.5)*1.02/(tw/2))**2);
      render.readRenderTargetPixels(target,0,0,tw,th,b);
      for(let y=1;y<th-1;y+=2)for(let x=1;x<tw-1;x+=2){
        const j=(y*tw+x)*4,id=x+y*tw,z=r(id+89),lim=x/tw;
        if(b[j+3]<100||b[j+3]>229||z>.40*keep)continue;
        const end=lim+.087*(r(id+18)-.5), u=(1.05-end)/.87;
        let lo=0,hi=1;
        for(let k=0;k<10;k++){const m=(lo+hi)/2;if(m*m*(3-2*m)<u)lo=m;else hi=m;}
        shedding.push({x:lim*w,y:(1-y/th)*h,at:60.5+4.5*(lo+hi)/2,q:r(id+44),ch:glyphs[Math.floor(r(id+52)*glyphs.length)]});
      }
    }
    if(t<60.5 && shedding.length) shedding=[];
    const eye=getEye(cam);
    ascii.uniforms.uEye.value.set(.5+.5*eye.x,.5+.5*eye.y);
    render.setRenderTarget(null);render.render(ascii.scene,ascii.camera);
    const dest=ctx;
    // Only allocate a compositing pass when the moving waterline needs it.
    const needsMask=reveal<.999;
    if(needsMask){ctx=bctx;ctx.clearRect(0,0,w,h);}
    ctx.save();
    ctx.globalAlpha=immersion;ctx.drawImage(render.domElement,0,0,w,h);
    if(t>=9.2 && t<=assemblyEnd && incoming.length){
      ctx.font='400 8.6px "IBM Plex Mono", monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      for(const p of incoming){
        const eta=p.at-t;
        if(eta<=-.14 || eta>p.fall)continue;
        const progress=1-Math.max(eta,0)/p.fall;
        const y=p.y-Math.max(eta,0)*(94+p.q*82);
        if(y<2||y>h)continue;
        const settle=eta>0?1:Math.max(0,1+eta/.14);
        ctx.globalAlpha=immersion*settle*smooth(0,.21,progress)*(.36+.58*smooth(.47,1,progress));
        ctx.fillStyle=p.q>.72?"#d7f7ef":p.q>.31?"#79c5d0":"#487e9a";
        ctx.fillText(p.ch,p.x,y);
      }
    }
    const legible=ctx.createLinearGradient(0,0,w,0);
    legible.addColorStop(0,"rgba(11,20,24,.70)");
    legible.addColorStop(.30,"rgba(11,20,24,.53)");
    legible.addColorStop(.46,"rgba(11,20,24,.21)");
    legible.addColorStop(.65,"rgba(11,20,24,0)");
    legible.addColorStop(1,"rgba(11,20,24,0)");
    ctx.globalAlpha=immersion;ctx.fillStyle=legible;ctx.fillRect(0,0,w,h);
    const rails=ctx.createLinearGradient(0,0,0,h);
    rails.addColorStop(0,"rgba(12,20,22,.69)");
    rails.addColorStop(.15,"rgba(12,20,22,0)");
    rails.addColorStop(.82,"rgba(12,20,22,0)");
    rails.addColorStop(1,"rgba(12,20,22,.66)");
    ctx.fillStyle=rails;ctx.fillRect(0,0,w,h);
    if(narrow && quietZones.length){
      const copyGuard=ctx.createLinearGradient(0,0,0,h);
      copyGuard.addColorStop(.10,"rgba(12,20,22,.33)");
      copyGuard.addColorStop(.28,"rgba(12,20,22,.63)");
      copyGuard.addColorStop(.46,"rgba(12,20,22,0)");
      ctx.fillStyle=copyGuard;ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
    let edge=-1;
    if(needsMask){
      const data=maskPixels.data, mw=mask.width,mh=mask.height;
      edge=mix(-.17,1.18,reveal);
      for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){
        const fx=x/(mw-1),fy=y/(mh-1);
        const swell=.052*Math.sin(fx*8.9+t*1.07)+.027*Math.sin(fx*18.6-t*1.46);
        const jitter=(r(x*91+y*191)-.5)*.045;
        data[(y*mw+x)*4+3]=Math.round(255*smooth(-.19,.17,edge+swell-fy+jitter));
      }
      mctx.putImageData(maskPixels,0,0);
      ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    }
    dest.save();if(needsMask)dest.drawImage(blend,0,0,w,h);
    dest.font='400 9px "IBM Plex Mono", monospace';dest.textAlign='center';dest.textBaseline='middle';
    if(edge>=-.10&&edge<=1.08){
      const leaving=t>=63, strength=Math.sin(Math.PI*Math.max(0,Math.min(1,reveal)));
      // Bright glyphs track the moving boundary so the waterline shares the texture of the rain.
      for(let i=0;i<330;i++){
        const x=r(i*83+31)*w, fx=x/w,z=r(i*45+573);
        const wave=.052*Math.sin(fx*8.9+t*1.07)+.027*Math.sin(fx*18.6-t*1.46);
        const y=(edge+wave+(z-.5)*.10+(leaving?(.25*r(i+297)):0))*h;
        if(y<10||y>h-10||inQuietZone(x,y))continue;
        dest.globalAlpha=strength*(.12+.45*r(i+419));
        dest.fillStyle=z>.60?'#91d1d4':z>.32?'#5699a8':'#517f8a';
        dest.fillText(glyphs[Math.floor(r(i+753)*glyphs.length)],x,y);
      }
    }
    for(const p of shedding){
      const age=t-p.at;
      if(age<0||age>2.65)continue;
      const x=p.x+Math.sin(age*1.4)*p.q*7, y=p.y+(40+p.q*50)*age+31*age*age;
      if(y>h-10||inQuietZone(x,y))continue;
      dest.globalAlpha=(1-smooth(1.05,2.65,age))*(.37+p.q*.43);
      dest.fillStyle=p.q>.45?'#9dd9d9':'#588a98';dest.fillText(p.ch,x,y);
    }
    dest.restore();
  };
  return {draw, dispose(){
    render.domElement.removeEventListener('webglcontextlost',lose);
    const materials=new Set(), geometries=new Set();
    for(const scene of [stage,sky,ascii.scene]) scene.traverse(({material,geometry})=>{
      if(geometry)geometries.add(geometry);
      if(material)for(const mat of [material].flat())materials.add(mat);
    });
    for(const geometry of geometries)geometry.dispose();
    for(const material of materials)material.dispose();
    ascii.uniforms.uFont.value.dispose();
    target.dispose();sea.dispose();
    render.dispose();render.forceContextLoss();
  }};
}
