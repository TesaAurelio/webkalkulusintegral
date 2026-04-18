/* ================================================================
   VISUALIZER.JS — Canvas Lacing, 3D Shoe, Chart.js Graphs
   Sawtooth FIXED: horizontal per baris + diagonal bergantian (pola N)
================================================================ */
'use strict';

function karoBar(ctx,y,w,h){
  const c=['#8B1A1A','#C8960C','#F5EDD6','#C8960C','#8B1A1A'];
  for(let i=0;i*9<w;i++){ctx.fillStyle=c[i%c.length];ctx.fillRect(i*9,y,9,h);}
}

/* ================================================================
   2D LACING DIAGRAM
================================================================ */
function drawLacing(id,p,method){
  const cv=document.getElementById(id); if(!cv)return;
  const ctx=cv.getContext('2d');
  const CW=cv.width,CH=cv.height;
  ctx.clearRect(0,0,CW,CH);
  ctx.fillStyle='#040100'; ctx.fillRect(0,0,CW,CH);

  const mx=72,my=44, pW=CW-mx*2, pH=CH-my*2;
  const n=p.holes, sY=n>1?pH/(n-1):pH;
  const Lx=mx, Rx=CW-mx;

  karoBar(ctx,0,CW,5); karoBar(ctx,CH-5,CW,5);

  // Shoe silhouette
  ctx.strokeStyle='rgba(200,150,12,0.13)'; ctx.lineWidth=1;
  ctx.setLineDash([3,5]); ctx.strokeRect(Lx-24,my-20,pW+48,pH+40);
  ctx.setLineDash([]);

  // Guide lines
  ctx.strokeStyle='rgba(200,150,12,0.055)'; ctx.lineWidth=0.5;
  ctx.beginPath();
  ctx.moveTo(Lx,my-12);ctx.lineTo(Lx,my+pH+12);
  ctx.moveTo(Rx,my-12);ctx.lineTo(Rx,my+pH+12);
  ctx.stroke();

  const holes=[];
  for(let i=0;i<n;i++) holes.push({lx:Lx,rx:Rx,y:my+i*sY});

  const cols={criss:'#C8960C',military:'#E05555',sawtooth:'#E8B820'};
  const col=cols[method]||'#C8960C';

  ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.lineWidth=2.5; ctx.strokeStyle=col;
  ctx.shadowColor=col; ctx.shadowBlur=9;

  /* CRISS-CROSS */
  if(method==='criss'){
    ctx.beginPath(); ctx.moveTo(holes[0].lx,holes[0].y); ctx.lineTo(holes[0].rx,holes[0].y); ctx.stroke();
    for(let i=0;i<n-1;i++){
      const h0=holes[i],h1=holes[i+1];
      ctx.beginPath(); ctx.moveTo(h0.lx,h0.y); ctx.lineTo(h1.rx,h1.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(h0.rx,h0.y); ctx.lineTo(h1.lx,h1.y); ctx.stroke();
    }

  /* MILITARY */
  } else if(method==='military'){
    ctx.beginPath(); ctx.moveTo(holes[0].rx,holes[0].y);
    for(let i=1;i<n;i++) ctx.lineTo(holes[i].rx,holes[i].y);
    ctx.stroke();
    for(let i=0;i<n;i++){
      ctx.beginPath(); ctx.moveTo(holes[i].lx,holes[i].y); ctx.lineTo(holes[i].rx,holes[i].y); ctx.stroke();
    }

  /* SAWTOOTH — horizontal per baris + diagonal bergantian (pola N) */
  } else {
    for(let i=0;i<n-1;i++){
      const h0=holes[i],h1=holes[i+1];
      // Horizontal di baris i
      ctx.beginPath(); ctx.moveTo(h0.lx,h0.y); ctx.lineTo(h0.rx,h0.y); ctx.stroke();
      // Diagonal bergantian
      if(i%2===0){
        ctx.beginPath(); ctx.moveTo(h0.rx,h0.y); ctx.lineTo(h1.lx,h1.y); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(h0.lx,h0.y); ctx.lineTo(h1.rx,h1.y); ctx.stroke();
      }
    }
    const ht=holes[n-1];
    ctx.beginPath(); ctx.moveTo(ht.lx,ht.y); ctx.lineTo(ht.rx,ht.y); ctx.stroke();
  }

  ctx.shadowBlur=0;

  /* EYELETS */
  for(let i=0;i<n;i++){
    [holes[i].lx,holes[i].rx].forEach(ex=>{
      ctx.beginPath(); ctx.arc(ex,holes[i].y,6.8,0,Math.PI*2);
      ctx.fillStyle='rgba(200,150,12,0.1)'; ctx.fill();
      ctx.strokeStyle=col; ctx.lineWidth=1.3; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex,holes[i].y,3,0,Math.PI*2);
      ctx.fillStyle='#8B1A1A'; ctx.fill();
    });
  }

  /* LABELS */
  ctx.fillStyle='rgba(200,150,12,0.38)'; ctx.font='11px Crimson Pro, serif';
  ctx.textAlign='center';
  const nm={criss:'Criss-Cross Lacing',military:'Military (Straight) Lacing',sawtooth:'Sawtooth Lacing'};
  ctx.fillText(nm[method],CW/2,CH-10);
  ctx.textAlign='left'; ctx.fillText('n='+n,8,17);
  ctx.textAlign='right'; ctx.fillText('W='+p.lebar+'cm',CW-8,17);
}

/* ================================================================
   3D SHOE
================================================================ */
function drawShoe3D(cid,p,method){
  const el=document.getElementById(cid); if(!el)return;
  const mc={criss:'#C8960C',military:'#E05555',sawtooth:'#E8B820'};
  const col=mc[method]||'#C8960C';
  const n=p.holes;
  el.innerHTML=`
  <style>
    .sc3 {width:330px;height:300px;perspective:920px;position:relative;margin:0 auto;}
    .sb  {width:330px;height:300px;position:relative;transform-style:preserve-3d;
          transform:rotateX(14deg) rotateY(-24deg) rotateZ(2deg);
          transition:transform 0.6s ease;}
    .sb:hover{transform:rotateX(18deg) rotateY(-34deg) rotateZ(3deg);}
    .ss {position:absolute;bottom:12px;left:12px;width:292px;height:44px;
         background:linear-gradient(160deg,#3E1C08 0%,#1C0800 60%,#0E0400 100%);
         border-radius:0 0 42px 18px;
         transform:rotateX(64deg) translateZ(-8px);transform-origin:bottom center;
         box-shadow:0 12px 32px rgba(0,0,0,0.9);border:1px solid rgba(200,150,12,0.14);}
    .su {position:absolute;bottom:48px;left:8px;width:302px;height:196px;
         background:linear-gradient(140deg,#2E1400 0%,#220F00 35%,#1A0800 70%,#0F0500 100%);
         border-radius:28px 58px 20px 10px/48px 78px 28px 18px;
         border:1px solid rgba(200,150,12,0.2);
         box-shadow:inset 0 2px 10px rgba(200,150,12,0.06),inset -4px 0 18px rgba(0,0,0,0.5),0 6px 22px rgba(0,0,0,0.7);
         overflow:hidden;}
    .su::before{content:'';position:absolute;inset:0;
         background:repeating-linear-gradient(45deg,transparent 0,transparent 3px,rgba(200,150,12,0.022) 3px,rgba(200,150,12,0.022) 4px);
         border-radius:inherit;}
    .su::after{content:'';position:absolute;top:8px;left:16px;width:110px;height:55px;
         background:radial-gradient(ellipse,rgba(200,150,12,0.09) 0%,transparent 70%);border-radius:50%;}
    .stg{position:absolute;top:26px;left:50%;transform:translateX(-50%);
         width:86px;height:124px;
         background:linear-gradient(180deg,#3E1A00 0%,#1C0900 100%);
         border-radius:12px 12px 8px 8px;border:1px solid rgba(200,150,12,0.16);z-index:2;}
    .sheel{position:absolute;right:7px;top:50%;transform:translateY(-50%);
         width:22px;height:94px;
         background:repeating-linear-gradient(0deg,#8B1A1A 0,#8B1A1A 8px,#C8960C 8px,#C8960C 16px,#F5EDD6 16px,#F5EDD6 24px,#C8960C 24px,#C8960C 32px);
         border-radius:4px;opacity:0.55;}
    .stoe{position:absolute;bottom:0;right:0;width:98px;height:66px;
         background:linear-gradient(135deg,#2C1300 0%,#0F0500 100%);
         border-radius:0 42px 18px 0;border-left:1px solid rgba(200,150,12,0.09);}
    .sside{position:absolute;bottom:46px;left:0;width:320px;height:18px;
         background:linear-gradient(90deg,#3E1A00 0%,#1C0900 100%);
         border-radius:0 0 0 10px;
         transform:rotateX(-64deg) translateY(10px);transform-origin:top center;
         border-bottom:1px solid rgba(200,150,12,0.22);}
    .sshad{position:absolute;bottom:0;left:16px;width:280px;height:18px;
         background:radial-gradient(ellipse,rgba(0,0,0,0.8) 0%,transparent 70%);filter:blur(9px);}
    .slz {position:absolute;top:16px;left:50%;transform:translateX(-50%);width:138px;height:158px;z-index:3;}
    .slz svg{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible;}
  </style>
  <div class="sc3">
    <div class="sshad"></div>
    <div class="sb">
      <div class="ss"></div>
      <div class="sside"></div>
      <div class="su">
        <div class="sheel"></div>
        <div class="stoe"></div>
        <div class="stg"></div>
        <div class="slz">
          <svg viewBox="0 0 138 158" xmlns="http://www.w3.org/2000/svg">
            ${laceSVG(n,method,col,138,158)}
          </svg>
        </div>
      </div>
    </div>
  </div>`;
}

function laceSVG(n,method,col,W,H){
  const lx=17,rx=W-17,ty=12,by=H-12;
  const sY=n>1?(by-ty)/(n-1):(by-ty);
  const holes=[];
  for(let i=0;i<n;i++) holes.push({lx,rx,y:ty+i*sY});
  const sa=`stroke="${col}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.92"`;
  let lines='',dots='';

  if(method==='criss'){
    lines+=`<line x1="${holes[0].lx}" y1="${holes[0].y}" x2="${holes[0].rx}" y2="${holes[0].y}" ${sa}/>`;
    for(let i=0;i<n-1;i++){
      const h0=holes[i],h1=holes[i+1];
      lines+=`<line x1="${h0.lx}" y1="${h0.y}" x2="${h1.rx}" y2="${h1.y}" ${sa}/>`;
      lines+=`<line x1="${h0.rx}" y1="${h0.y}" x2="${h1.lx}" y2="${h1.y}" ${sa}/>`;
    }
  } else if(method==='military'){
    for(let i=0;i<n-1;i++) lines+=`<line x1="${holes[i].rx}" y1="${holes[i].y}" x2="${holes[i+1].rx}" y2="${holes[i+1].y}" ${sa}/>`;
    for(let i=0;i<n;i++) lines+=`<line x1="${holes[i].lx}" y1="${holes[i].y}" x2="${holes[i].rx}" y2="${holes[i].y}" ${sa}/>`;
  } else {
    for(let i=0;i<n-1;i++){
      const h0=holes[i],h1=holes[i+1];
      lines+=`<line x1="${h0.lx}" y1="${h0.y}" x2="${h0.rx}" y2="${h0.y}" ${sa}/>`;
      if(i%2===0) lines+=`<line x1="${h0.rx}" y1="${h0.y}" x2="${h1.lx}" y2="${h1.y}" ${sa}/>`;
      else        lines+=`<line x1="${h0.lx}" y1="${h0.y}" x2="${h1.rx}" y2="${h1.y}" ${sa}/>`;
    }
    const ht=holes[n-1];
    lines+=`<line x1="${ht.lx}" y1="${ht.y}" x2="${ht.rx}" y2="${ht.y}" ${sa}/>`;
  }

  for(let i=0;i<n;i++){
    const h=holes[i];
    [h.lx,h.rx].forEach(ex=>{
      dots+=`<circle cx="${ex}" cy="${h.y}" r="5.5" fill="rgba(200,150,12,0.1)" stroke="${col}" stroke-width="1"/>`;
      dots+=`<circle cx="${ex}" cy="${h.y}" r="2.3" fill="#8B1A1A"/>`;
    });
  }
  return lines+dots;
}

/* ================================================================
   CHART.JS
================================================================ */
const CI={};
const CB={
  responsive:true,maintainAspectRatio:false,
  plugins:{
    legend:{labels:{color:'rgba(245,237,214,0.65)',font:{family:'Crimson Pro, serif',size:11},boxWidth:10,padding:10}},
    tooltip:{backgroundColor:'rgba(10,3,0,0.96)',borderColor:'rgba(200,150,12,0.35)',borderWidth:1,
      titleColor:'#C8960C',bodyColor:'#F5EDD6',
      titleFont:{family:'Cinzel, serif',size:11},bodyFont:{family:'Crimson Pro, serif',size:12}}
  },
  scales:{
    x:{ticks:{color:'rgba(200,150,12,0.52)',font:{family:'Crimson Pro, serif',size:10}},
       grid:{color:'rgba(200,150,12,0.07)'},border:{color:'rgba(200,150,12,0.18)'}},
    y:{ticks:{color:'rgba(200,150,12,0.52)',font:{family:'Crimson Pro, serif',size:10}},
       grid:{color:'rgba(200,150,12,0.07)'},border:{color:'rgba(200,150,12,0.18)'}}
  }
};
const xT=t=>({display:true,text:t,color:'rgba(200,150,12,0.42)',font:{size:10}});
const yT=t=>({display:true,text:t,color:'rgba(200,150,12,0.42)',font:{size:10}});
function kill(id){ if(CI[id]){CI[id].destroy();delete CI[id];} }

function buildCharts(p){
  const sc=window.SC;
  const n=p.holes,W=p.lebar;
  const usable=p.panjang*0.72;
  const dRow=n>1?usable/(n-1):usable;

  /* ── 1. CRISS-CROSS PATH ── */
  kill('chartC');{
    const pts=[{x:0,y:0},{x:W,y:0}];
    for(let i=0;i<n-1;i++){
      const y0=+(i*dRow).toFixed(2),y1=+((i+1)*dRow).toFixed(2);
      pts.push({x:W,y:y0},{x:0,y:y1},{x:NaN,y:NaN});
      pts.push({x:0,y:y0},{x:W,y:y1},{x:NaN,y:NaN});
    }
    const el=document.getElementById('chartC');
    if(el) CI['chartC']=new Chart(el,{type:'scatter',
      data:{datasets:[{label:'Lintasan Criss-Cross',data:pts,borderColor:'#C8960C',
        backgroundColor:'rgba(200,150,12,0.07)',showLine:true,tension:0,
        pointRadius:3,pointBackgroundColor:'#8B1A1A',borderWidth:2.2,spanGaps:false}]},
      options:{...CB,scales:{x:{...CB.scales.x,title:xT('Lebar W (cm)')},y:{...CB.scales.y,title:yT('Panjang (cm)')}}}});
  }

  /* ── 2. MILITARY PATH ── */
  kill('chartM');{
    const pts=[];
    for(let i=0;i<n;i++) pts.push({x:W,y:+(i*dRow).toFixed(2)});
    pts.push({x:NaN,y:NaN});
    for(let i=0;i<n;i++){
      const y=+(i*dRow).toFixed(2);
      pts.push({x:0,y},{x:W,y});
      if(i<n-1) pts.push({x:NaN,y:NaN});
    }
    const el=document.getElementById('chartM');
    if(el) CI['chartM']=new Chart(el,{type:'scatter',
      data:{datasets:[{label:'Lintasan Military',data:pts,borderColor:'#E05555',
        backgroundColor:'rgba(224,85,85,0.07)',showLine:true,tension:0,
        pointRadius:2,pointBackgroundColor:'#8B1A1A',borderWidth:2.2,spanGaps:false}]},
      options:{...CB,scales:{x:{...CB.scales.x,title:xT('Lebar W (cm)')},y:{...CB.scales.y,title:yT('Panjang (cm)')}}}});
  }

  /* ── 3. SAWTOOTH PATH (BENAR — pola N) ── */
  kill('chartS');{
    /*
     * Sawtooth benar:
     * Dari kiri bawah → horizontal ke kanan → diagonal bergantian ke baris berikut
     * Pola: kiri[i] → kanan[i] → kiri[i+1] (genap) atau kiri[i] → kanan[i] → kanan[i+1] (ganjil)
     */
    const pts=[{x:0,y:0}];
    for(let i=0;i<n-1;i++){
      const y0=+(i*dRow).toFixed(2),y1=+((i+1)*dRow).toFixed(2);
      pts.push({x:W,y:y0}); // horizontal
      if(i%2===0){ pts.push({x:0,y:y1}); }
      else        { pts.push({x:NaN,y:NaN},{x:W,y:y0},{x:0,y:y1}); }
    }
    pts.push({x:W,y:+((n-1)*dRow).toFixed(2)});
    const el=document.getElementById('chartS');
    if(el) CI['chartS']=new Chart(el,{type:'scatter',
      data:{datasets:[{label:'Lintasan Sawtooth',data:pts,borderColor:'#E8B820',
        backgroundColor:'rgba(232,184,32,0.07)',showLine:true,tension:0,
        pointRadius:3,pointBackgroundColor:'#8B1A1A',borderWidth:2.2,spanGaps:false}]},
      options:{...CB,scales:{x:{...CB.scales.x,title:xT('Lebar W (cm)')},y:{...CB.scales.y,title:yT('Panjang (cm)')}}}});
  }

  /* ── 4. BAR: Perbandingan ── */
  kill('chartCmp');{
    const rc=sc.calc(p,'criss'),rm=sc.calc(p,'military'),rs=sc.calc(p,'sawtooth');
    const el=document.getElementById('chartCmp');
    if(el) CI['chartCmp']=new Chart(el,{type:'bar',
      data:{labels:['Criss-Cross','Military','Sawtooth'],
        datasets:[
          {label:'Lacing (cm)',data:[rc.lacing,rm.lacing,rs.lacing].map(v=>+v.toFixed(1)),
           backgroundColor:['rgba(200,150,12,0.55)','rgba(224,85,85,0.55)','rgba(232,184,32,0.55)'],
           borderColor:['#C8960C','#E05555','#E8B820'],borderWidth:1,borderRadius:3},
          {label:'Total (cm)',data:[rc.fin,rm.fin,rs.fin].map(v=>+v.toFixed(1)),
           backgroundColor:['rgba(200,150,12,0.18)','rgba(224,85,85,0.18)','rgba(232,184,32,0.18)'],
           borderColor:['#C8960C','#E05555','#E8B820'],borderWidth:1,borderRadius:3}
        ]},
      options:{...CB,scales:{x:{...CB.scales.x},y:{...CB.scales.y,title:yT('Panjang (cm)')}}}});
  }

  /* ── 5. LINE: Total vs lubang ── */
  kill('chartH');{
    const hr=[3,4,5,6,7,8,9];
    const dC=[],dM=[],dS=[];
    hr.forEach(nh=>{
      const pp={...p,holes:nh};
      dC.push(+sc.calc(pp,'criss').fin.toFixed(1));
      dM.push(+sc.calc(pp,'military').fin.toFixed(1));
      dS.push(+sc.calc(pp,'sawtooth').fin.toFixed(1));
    });
    const el=document.getElementById('chartH');
    if(el) CI['chartH']=new Chart(el,{type:'line',
      data:{labels:hr.map(h=>h+' ps'),datasets:[
        {label:'Criss-Cross',data:dC,borderColor:'#C8960C',backgroundColor:'rgba(200,150,12,0.06)',fill:true,tension:0.3,pointRadius:4,pointBackgroundColor:'#C8960C',borderWidth:2},
        {label:'Military',   data:dM,borderColor:'#E05555',backgroundColor:'rgba(224,85,85,0.06)',fill:true,tension:0.3,pointRadius:4,pointBackgroundColor:'#E05555',borderWidth:2},
        {label:'Sawtooth',   data:dS,borderColor:'#E8B820',backgroundColor:'rgba(232,184,32,0.06)',fill:true,tension:0.3,pointRadius:4,pointBackgroundColor:'#E8B820',borderWidth:2}
      ]},
      options:{...CB,scales:{x:{...CB.scales.x},y:{...CB.scales.y,title:yT('Total (cm)')}}}});
  }

  /* ── 6. INTEGRAND f(m) ── */
  kill('chartI');{
    const mv=[]; for(let m=0;m<=3;m+=0.1) mv.push(+m.toFixed(1));
    const fv=mv.map(m=>+(Math.sqrt(1+m*m)).toFixed(4));
    const mC=dRow/W, fC=Math.sqrt(1+mC*mC);
    const el=document.getElementById('chartI');
    if(el) CI['chartI']=new Chart(el,{type:'line',
      data:{labels:mv,datasets:[
        {label:'√(1+m²)',data:fv,borderColor:'rgba(245,237,214,0.65)',backgroundColor:'rgba(245,237,214,0.04)',fill:true,tension:0.4,pointRadius:0,borderWidth:2},
        {label:'Criss/Sawtooth',data:mv.map(m=>Math.abs(m-mC)<0.06?fC:null),borderColor:'#C8960C',backgroundColor:'#C8960C',pointRadius:mv.map(m=>Math.abs(m-mC)<0.06?8:0),showLine:false},
        {label:'Military (m=0)',data:mv.map(m=>m<0.06?1:null),borderColor:'#E05555',backgroundColor:'#E05555',pointRadius:mv.map(m=>m<0.06?8:0),showLine:false}
      ]},
      options:{...CB,scales:{x:{...CB.scales.x,title:xT('m = dy/dx')},y:{...CB.scales.y,min:1,title:yT('√(1+m²)')}}}});
  }
}

window.VZ = { drawLacing, drawShoe3D, buildCharts };