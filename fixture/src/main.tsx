import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {daySky,ink,world,type Star} from './geometry';
import './style.css';

const width=240,height=120,wide=width*2;
const mode:string='baseline';
const base=import.meta.env.BASE_URL+'sky/';
const direction=[350,352,354,356,358,0,2,4,6,8,10,12,120];
let inspector=0;
function inspect(star:Star,centre:number,canvas:CanvasRenderingContext2D,offset:number,periodic:boolean){
  inspector++;
  const delta=periodic?((star.longitude-centre*4+world*2+world/2)%world)-world/2:star.longitude-centre*4;
  const x=delta+wide/2-offset;
  if(x<-3||x>=canvas.canvas.width+3)return;
  canvas.fillStyle=ink[star.ink];canvas.fillRect(x-3,star.height-3,7,7);
}
function clear(c:CanvasRenderingContext2D){c.fillStyle=daySky;c.fillRect(0,0,c.canvas.width,height);}
function App(){
 const [v,setV]=useState('A'),[bearing,setBearing]=useState(350);
 const [catalogue,setCatalogue]=useState<{version:string;rows:Star[]}>();
 const [actual,setActual]=useState(''),[work,setWork]=useState(0);
 const left=useRef<HTMLCanvasElement>(null),right=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
   let current=true;
   fetch(base+v+'.json').then(r=>r.json()).then(rows=>{
     if(current)setCatalogue({version:v,rows});
   });
   return()=>{current=false};
 },[v]);
 useEffect(()=>{
   if(!catalogue||catalogue.version!==v)return;
   const a=left.current!.getContext('2d')!,b=right.current!.getContext('2d')!;
   clear(a);clear(b);inspector=0;
   for(const dot of catalogue.rows)inspect(dot,bearing,a,0,false);
   for(const dot of catalogue.rows)inspect(dot,bearing,b,240,false);
   setWork(inspector);setActual(v+'/'+bearing);
 },[v,bearing,catalogue]);
 return <main data-ready={actual}>
   <h1>双幕星图放映</h1>
   <nav><label>接缝朝向 <select id="centre" value={bearing} onChange={e=>setBearing(+e.target.value)}>{direction.map(n=><option key={n}>{n}</option>)}</select></label>
   <label>星表 <select id="edition" value={v} onChange={e=>setV(e.target.value)}><option>A</option><option>B</option></select></label></nav>
   <div className="screens"><canvas id="left-screen" width={width} height={height} ref={left}/><canvas id="right-screen" width={width} height={height} ref={right}/></div>
   <p>已显示 <output id="shown">{actual}</output></p>
   <output id="checks">{work}</output>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
