
function showToast(msg,dur=3200){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t);}
  t.innerHTML=msg; t.classList.add('show');
  clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),dur);
}
const SCREENS={};
function registerScreen(name,fn){SCREENS[name]=fn;}
function navigate(screen,params={}){
  const app=document.getElementById('app');
  if(!app)return;
  app.innerHTML='';
  if(SCREENS[screen])SCREENS[screen](app,params);
  else app.innerHTML='<p style="padding:2rem">Screen not found: '+screen+'</p>';
}
function fmt(n){return Number(n).toFixed(2);}
function today(){return new Date().toISOString().slice(0,10);}
function dateLabel(d){
  const diff=Math.round((Date.now()-new Date(d))/86400000);
  if(diff===0)return'Today'; if(diff===1)return'Yesterday';
  return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}
function getLandscapeSVG(stage){
  const c={1:{sky:'#1a2f3a',gr:'#2d4a3e',ac:'#4a7c6f',lbl:'Trailhead',st:8,tr:3},
            2:{sky:'#1e3a2e',gr:'#3a5a42',ac:'#5a8a5e',lbl:'Clearing', st:5,tr:5},
            3:{sky:'#243b22',gr:'#4a6e44',ac:'#6b9e4e',lbl:'Open Field',st:3,tr:7},
            4:{sky:'#2a4a1a',gr:'#5a7e3a',ac:'#8ab04a',lbl:'Summit',   st:1,tr:9}}[stage]||{sky:'#1a2f3a',gr:'#2d4a3e',ac:'#4a7c6f',lbl:'Path',st:6,tr:3};
  const stars=Array.from({length:c.st},(_,i)=>`<circle cx="${20+i*35}" cy="${10+(i%3)*12}" r="1.2" fill="white" opacity=".7"/>`).join('');
  const trees=Array.from({length:c.tr},(_,i)=>{const x=20+i*(280/c.tr),h=18+(i%3)*8;return`<polygon points="${x},${85-h} ${x-8},85 ${x+8},85" fill="${c.ac}" opacity=".85"/>`;}).join('');
  return`<svg viewBox="0 0 300 100" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block"><rect width="300" height="100" fill="${c.sky}"/>${stars}<rect y="70" width="300" height="30" fill="${c.gr}"/>${trees}<text x="150" y="97" text-anchor="middle" font-size="6" fill="white" opacity=".4" font-family="sans-serif">${c.lbl}</text></svg>`;
}

const PALETTE=['#6aaa7e','#4a7c6f','#9ece9e','#c8903a','#e8b46a','#c06060','#7a9ece','#ae7ace','#ce9e5a','#5a9e9e'];

function donutChart(data,size=130){
  const total=data.reduce((s,d)=>s+d.value,0);
  if(!total)return'<svg width="'+size+'" height="'+size+'"></svg>';
  const r=size/2-10,cx=size/2,cy=size/2;
  let angle=-Math.PI/2,paths='';
  data.forEach((d,i)=>{
    const slice=(d.value/total)*2*Math.PI;
    const x1=cx+r*Math.cos(angle),y1=cy+r*Math.sin(angle);
    angle+=slice;
    const x2=cx+r*Math.cos(angle),y2=cy+r*Math.sin(angle);
    const large=slice>Math.PI?1:0;
    paths+=`<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z" fill="${d.color||PALETTE[i%PALETTE.length]}" opacity=".9"/>`;
  });
  paths+=`<circle cx="${cx}" cy="${cy}" r="${r*.52}" fill="#14201a"/>`;
  return`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${paths}</svg>`;
}

function categoryDonut(entries,type='expense'){
  const cats={};
  entries.filter(e=>e.type===type).forEach(e=>{cats[e.category]=(cats[e.category]||0)+Number(e.amount);});
  const sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
  const total=sorted.reduce((s,[,v])=>s+v,0);
  if(!total)return'<p class="muted" style="padding:.5rem 0">No '+type+' entries yet.</p>';
  const data=sorted.map(([label,value],i)=>({label,value,color:PALETTE[i%PALETTE.length]}));
  const legend=data.map(d=>`<div class="legend-row"><div class="legend-dot" style="background:${d.color}"></div><span>${d.label}</span><span class="legend-pct">${((d.value/total)*100).toFixed(0)}%</span></div>`).join('');
  return`<div class="donut-wrap">${donutChart(data,130)}<div class="donut-legend">${legend}</div></div>`;
}

function weeklyBarChart(entries){
  const days=[];
  for(let i=6;i>=0;i--){
    const d=new Date(Date.now()-i*86400000);
    const ds=d.toISOString().slice(0,10);
    const lbl=d.toLocaleDateString('en-US',{weekday:'short'}).slice(0,2);
    const inc=entries.filter(e=>e.date===ds&&e.type==='income').reduce((s,e)=>s+Number(e.amount),0);
    const exp=entries.filter(e=>e.date===ds&&e.type==='expense').reduce((s,e)=>s+Number(e.amount),0);
    days.push({lbl,inc,exp});
  }
  const max=Math.max(...days.map(d=>Math.max(d.inc,d.exp)),1);
  return`<div class="chart-wrap"><div class="label" style="margin-bottom:.5rem">Income vs Expenses — last 7 days</div><div class="bar-chart">${days.map(d=>`<div class="bar-col"><div style="display:flex;gap:2px;align-items:flex-end;flex:1;width:100%"><div class="bar-fill income" style="flex:1;height:${((d.inc/max)*100).toFixed(0)}%" title="+$${d.inc.toFixed(2)}"></div><div class="bar-fill expense" style="flex:1;height:${((d.exp/max)*100).toFixed(0)}%" title="-$${d.exp.toFixed(2)}"></div></div><div class="bar-label">${d.lbl}</div></div>`).join('')}</div><div style="display:flex;gap:1rem;margin-top:.4rem"><span style="font-size:.75rem;color:#6aaa7e">█ Income</span><span style="font-size:.75rem;color:#c06060">█ Expense</span></div></div>`;
}

function calcSimulation(red,months){return(red*months).toFixed(2);}
