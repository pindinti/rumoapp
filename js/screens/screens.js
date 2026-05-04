
// ══════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════
registerScreen('onboarding',(app)=>{
  let step=0;const ans={};
  const steps=[
    ()=>`<div class="screen-center"><div class="landscape-wrap">${getLandscapeSVG(1)}</div><h1 class="serif" style="margin-bottom:.5rem">You don't need to have everything under control.</h1><p class="sub">Just take the next step — at your own pace, on your own path.</p><button class="btn btn-primary" onclick="goStep(1)">Start my journey</button><button class="btn btn-ghost" style="margin-top:.5rem;width:100%" onclick="skipOnboarding()">Skip — explore the app</button></div>`,
    ()=>`<div class="screen-center"><p class="step-label">1 of 5 — How you feel</p><h2>How do you feel about money?</h2><div class="choice-grid">${[['avoider','😰','I avoid looking at it'],['reactive','😬','I look but lose track'],['curious','🤔','I want to get organised'],['intentional','🎯','I\'m already building']].map(([v,e,l])=>`<button class="choice-btn ${ans.feeling===v?'selected':''}" onclick="pick('feeling','${v}',this)"><span style="font-size:1.4rem">${e}</span><br><span style="font-size:.82rem">${l}</span></button>`).join('')}</div><div style="display:flex;gap:.6rem;margin-top:1.2rem;width:100%"><button class="btn btn-ghost" style="flex:1" onclick="goStep(0)">← Back</button><button class="btn btn-primary" style="flex:2;margin-top:0" id="cont1" onclick="goStep(2)" ${!ans.feeling?'disabled':''}>Continue</button></div></div>`,
    ()=>`<div class="screen-center"><p class="step-label">2 of 5 — Your blocker</p><h2>What weighs on you most?</h2><div class="choice-grid">${[['anxiety','Anxiety about numbers'],['disorg','Disorganisation'],['inconsist','Hard to stay consistent'],['decisions','Difficulty deciding'],['future','Planning ahead']].map(([v,l])=>`<button class="choice-btn ${ans.blocker===v?'selected':''}" onclick="pick('blocker','${v}',this)">${l}</button>`).join('')}</div><div style="display:flex;gap:.6rem;margin-top:1.2rem;width:100%"><button class="btn btn-ghost" style="flex:1" onclick="goStep(1)">← Back</button><button class="btn btn-primary" style="flex:2;margin-top:0" id="cont2" onclick="goStep(3)" ${!ans.blocker?'disabled':''}>Continue</button></div></div>`,
    ()=>`<div class="screen-center"><p class="step-label">3 of 5 — Your focus</p><h2>What's your initial focus?</h2><div class="choice-grid">${[['see','See my financial picture'],['habit','Build consistency'],['decide','Make better decisions'],['build','Build toward a goal']].map(([v,l])=>`<button class="choice-btn ${ans.focus===v?'selected':''}" onclick="pick('focus','${v}',this)">${l}</button>`).join('')}</div><div style="display:flex;gap:.6rem;margin-top:1.2rem;width:100%"><button class="btn btn-ghost" style="flex:1" onclick="goStep(2)">← Back</button><button class="btn btn-primary" style="flex:2;margin-top:0" id="cont3" onclick="goStep(4)" ${!ans.focus?'disabled':''}>Continue</button></div></div>`,
    ()=>`<div class="screen-center"><p class="step-label">4 of 5 — Commitment</p><h2>One small daily action.</h2><p class="sub">When's a good time for a reminder?</p><div style="display:flex;gap:.6rem;justify-content:center;flex-wrap:wrap;margin:1.25rem 0">${[['08:00','Morning'],['12:00','Midday'],['19:00','Evening'],['21:00','Night']].map(([v,l])=>`<button class="choice-btn ${ans.time===v?'selected':''}" onclick="pick('time','${v}',this)" style="width:5.5rem">${l}<br><small class="muted">${v}</small></button>`).join('')}</div><div style="display:flex;gap:.6rem;width:100%"><button class="btn btn-ghost" style="flex:1" onclick="goStep(3)">← Back</button><button class="btn btn-primary" style="flex:2;margin-top:0" id="cont4" onclick="goStep(5)" ${!ans.time?'disabled':''}>I'm in</button></div></div>`,
    ()=>`<div class="screen-center"><p class="step-label">5 of 5 — Your first tool</p><div style="font-size:4rem;margin-bottom:.75rem">🪔</div><h2>Your first tool: the Lantern</h2><p class="sub">"You don't need to see everything.<br>Just the next step."</p><p class="sub muted" style="margin-top:.5rem">Reduces overwhelm. Shows you exactly what matters right now.</p><button class="btn btn-primary" onclick="finishOnboarding()">Begin my journey</button><button class="btn btn-ghost" style="margin-top:.5rem;width:100%" onclick="goStep(4)">← Back</button></div>`,
  ];
  function render(){
    app.innerHTML=`<div class="onboarding-wrap">${steps[step]()}</div>`;
    window.pick=(k,v,el)=>{ans[k]=v;document.querySelectorAll('.choice-btn').forEach(b=>b.classList.remove('selected'));el.classList.add('selected');const c=document.querySelector('#cont'+step);if(c)c.removeAttribute('disabled');};
  }
  window.goStep=(n)=>{step=n;render();};
  window.skipOnboarding=()=>{let s=loadState();if(!s.user)s.user={name:'Explorer',profile:'avoider',stage:1,stageScore:0,streak:0,lastCheckin:null,answers:{}};s.onboardingDone=true;saveState(s);navigate('home');};
  window.finishOnboarding=()=>{let s=loadState();const sm={avoider:1,reactive:2,curious:2,intentional:3};s.user={name:'Explorer',profile:ans.feeling||'avoider',stage:sm[ans.feeling]||1,stageScore:0,streak:0,lastCheckin:null,answers:ans};s.onboardingDone=true;saveState(s);navigate('home');};
  render();
});

// ══════════════════════════════════════════
// HOME
// ══════════════════════════════════════════
registerScreen('home',(app)=>{
  let s=loadState();
  if(!s.onboardingDone){navigate('onboarding');return;}
  s=updateStreak(s);saveState(s);
  if(!s.user){navigate('onboarding');return;}
  const stage=s.user.stage||1,score=calcStageScore(s),missions=getActiveMissions(s),toolRecs=recommendTools(s),topTool=TOOLS.find(t=>toolRecs[t.id]),insights=weeklyInsight(s);
  app.innerHTML=`<div class="screen" style="padding-top:0">
    <div class="landscape-wrap">${getLandscapeSVG(stage)}</div>
    <div class="stage-badge"><span class="stage-num">Stage ${stage}</span><span class="stage-title">${STAGE_LABELS[stage].title}</span><span class="score-badge" style="margin-left:auto">⚡ ${score} XP</span></div>
    <div class="progress-bar-wrap"><div class="progress-bar" style="width:${score}%"></div><span class="progress-label">${score}/100 to advance</span></div>
    <div class="streak-row"><span>🔥 ${s.user.streak||0}-day streak</span><button class="btn btn-ghost" onclick="navigate('checkin')">+ Daily check-in</button></div>
    <h3 class="section-title">Today's missions</h3>
    <div class="mission-cards">${missions.map(m=>`<div class="mission-card ${s.missions[m.id]?.status==='done'?'done':''}"><div class="mission-meta"><span class="mission-type ${m.type}">${m.type}</span><span class="mission-xp">+${m.xp} XP</span></div><div class="mission-title">${m.title}</div><div class="mission-desc">${m.desc}</div>${s.missions[m.id]?.status!=='done'?`<button class="btn btn-small" onclick="markDone('${m.id}')">Mark complete</button>`:`<span class="done-label">✓ Done</span>`}</div>`).join('')}</div>
    <h3 class="section-title">This week</h3>
    <div class="card">${weeklyBarChart(s.entries||[])}</div>
    <h3 class="section-title">Weekly insight</h3>
    <div class="insight-box">${insights.map(i=>`<p>${i}</p>`).join('')}</div>
    ${topTool?`<h3 class="section-title">Recommended tool</h3><div class="tool-highlight" onclick="navigate('tools')"><span class="tool-icon">${topTool.icon}</span><div><div class="tool-name">${topTool.name}</div><div class="tool-rec">${toolRecs[topTool.id]}</div></div><span class="tool-arrow">→</span></div>`:''}
    <nav class="bottom-nav">
      <button onclick="navigate('home')"     class="nav-btn active">🏠<span>Home</span></button>
      <button onclick="navigate('log')"      class="nav-btn">📝<span>Log</span></button>
      <button onclick="navigate('history')"  class="nav-btn">📊<span>History</span></button>
      <button onclick="navigate('tools')"    class="nav-btn">🎒<span>Tools</span></button>
      <button onclick="navigate('progress')" class="nav-btn">🌱<span>Progress</span></button>
    </nav></div>`;
  window.markDone=(id)=>{let s2=loadState();s2=completeMission(id,s2);saveState(s2);navigate('home');};
});

// ══════════════════════════════════════════
// CHECK-IN
// ══════════════════════════════════════════
registerScreen('checkin',(app)=>{
  app.innerHTML=`<div class="screen"><button class="back-btn" onclick="navigate('home')">← Back</button><h2>Daily Check-in</h2><p class="sub">How are you feeling about your finances?</p>
    <div class="mood-row">${[['😟','Anxious'],['😕','Uneasy'],['😐','Neutral'],['🙂','Okay'],['😌','Calm']].map(([e,l],i)=>`<button class="mood-btn" onclick="selMood(${i+1},this)"><span class="emoji">${e}</span>${l}</button>`).join('')}</div>
    <div class="form-group"><label>Did you look at your finances today?</label><div class="toggle-row"><button id="lkY" class="toggle-btn" onclick="setT('looked',true)">Yes</button><button id="lkN" class="toggle-btn" onclick="setT('looked',false)">Not yet</button></div></div>
    <div class="form-group"><label>Did you spend money today?</label><div class="toggle-row"><button id="spY" class="toggle-btn" onclick="setT('spent',true)">Yes</button><button id="spN" class="toggle-btn" onclick="setT('spent',false)">No</button></div></div>
    <div class="form-group"><label>Approximate balance (optional)</label><input type="number" id="balI" class="text-input" placeholder="e.g. 1200"/></div>
    <div class="form-group"><label>Anything on your mind? (optional)</label><textarea id="noteI" class="text-input" placeholder="A word or two is fine..."></textarea></div>
    <button class="btn btn-primary" onclick="saveCi()">Save check-in</button></div>`;
  const ci={mood:null,looked:null,spent:null};
  window.selMood=(v,el)=>{ci.mood=v;document.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('selected'));el.classList.add('selected');};
  window.setT=(k,v)=>{ci[k]=v;if(k==='looked'){document.getElementById('lkY').classList.toggle('selected',v);document.getElementById('lkN').classList.toggle('selected',!v);}else{document.getElementById('spY').classList.toggle('selected',v);document.getElementById('spN').classList.toggle('selected',!v);}};
  window.saveCi=()=>{let s=loadState();s.checkins.push({id:Date.now(),mood:ci.mood,looked:ci.looked,spent:ci.spent,balance:document.getElementById('balI').value||null,note:document.getElementById('noteI').value||null,date:today()});s=updateStreak(s);saveState(s);showToast('✅ Check-in saved!');navigate('home');};
});

// ══════════════════════════════════════════
// LOG
// ══════════════════════════════════════════
registerScreen('log',(app)=>{
  const CATS=['Food','Transport','Housing','Health','Entertainment','Work','Savings','Transfer','Other'];
  app.innerHTML=`<div class="screen"><button class="back-btn" onclick="navigate('history')">← Back</button><h2>Log a Transaction</h2>
    <div class="type-toggle"><button id="tExp" class="toggle-btn selected" onclick="setType('expense',this)">Expense</button><button id="tInc" class="toggle-btn" onclick="setType('income',this)">Income</button></div>
    <div class="form-group"><label>Amount</label><input type="number" id="amtI" class="text-input" placeholder="0.00" min="0" step="0.01"/></div>
    <div class="form-group"><label>Date</label><input type="date" id="dateI" class="text-input" value="${today()}"/></div>
    <div class="form-group"><label>Category</label><div class="cat-grid">${CATS.map(c=>`<button class="cat-btn" onclick="selCat('${c}',this)">${c}</button>`).join('')}</div></div>
    <div class="form-group"><label>Note (optional)</label><input type="text" id="noteI" class="text-input" placeholder="e.g. groceries, rent..."/></div>
    <button class="btn btn-primary" onclick="saveEntry()">Save entry</button></div>`;
  let eType='expense',eCat=null;
  window.setType=(t,el)=>{eType=t;document.querySelectorAll('.type-toggle .toggle-btn').forEach(b=>b.classList.remove('selected'));el.classList.add('selected');};
  window.selCat=(c,el)=>{eCat=c;document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('selected'));el.classList.add('selected');};
  window.saveEntry=()=>{const amt=parseFloat(document.getElementById('amtI').value);const date=document.getElementById('dateI').value||today();if(!amt||amt<=0){showToast('Please enter a valid amount.');return;}let s=loadState();s.entries.push({id:Date.now(),type:eType,amount:amt,category:eCat||'Other',note:document.getElementById('noteI').value||'',date});saveState(s);showToast('✅ Saved!');navigate('history');};
});

// ══════════════════════════════════════════
// HISTORY
// ══════════════════════════════════════════
registerScreen('history',(app)=>{
  let activeFilter=null;
  const s=loadState();
  function render(){
    const entries=[...(s.entries||[])].sort((a,b)=>b.date.localeCompare(a.date));
    const cats=[...new Set(entries.map(e=>e.category))];
    const filtered=activeFilter?entries.filter(e=>e.category===activeFilter):entries;
    const grouped={};filtered.forEach(e=>{if(!grouped[e.date])grouped[e.date]=[];grouped[e.date].push(e);});
    const allExp=entries.filter(e=>e.type==='expense');
    const catTotal=activeFilter?allExp.filter(e=>e.category===activeFilter).reduce((s,e)=>s+Number(e.amount),0):0;
    const grandTotal=allExp.reduce((s,e)=>s+Number(e.amount),0);
    app.innerHTML=`<div class="screen">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
        <h2 style="margin-bottom:0">History</h2>
        <button class="btn btn-ghost" onclick="navigate('log')" style="white-space:nowrap">+ Add entry</button>
      </div>
      <div class="insight-box"><h4>📊 This week</h4>${weeklyInsight(s).map(i=>`<p>${i}</p>`).join('')}</div>
      <div class="card" style="margin-bottom:1rem">${weeklyBarChart(s.entries||[])}</div>
      <h3 class="section-title">Filter by category</h3>
      <div class="filter-row">
        <button class="filter-chip ${!activeFilter?'active':''}" onclick="setF(null)">All</button>
        ${cats.map(c=>`<button class="filter-chip ${activeFilter===c?'active':''}" onclick="setF('${c}')">${c}</button>`).join('')}
      </div>
      ${activeFilter?`<div class="card" style="margin-bottom:1rem">
        <div class="label" style="margin-bottom:.5rem">${activeFilter} breakdown</div>
        ${categoryDonut(entries.filter(e=>e.category===activeFilter),'expense')}
        <div style="margin-top:.75rem;display:flex;gap:1.5rem">
          <span class="muted">Category total: <strong style="color:var(--text1)">$${catTotal.toFixed(2)}</strong></span>
          <span class="muted">Share of expenses: <strong style="color:var(--green3)">${grandTotal?((catTotal/grandTotal)*100).toFixed(0):0}%</strong></span>
        </div>
      </div>`:`<div class="card" style="margin-bottom:1rem">
        <div class="label" style="margin-bottom:.5rem">All expenses by category</div>
        ${categoryDonut(entries,'expense')}
      </div>`}
      ${Object.keys(grouped).length===0?'<p class="muted" style="padding:.5rem 0">No entries yet. Tap + Add entry to start.</p>':''}
      ${Object.entries(grouped).map(([date,items])=>`<div class="history-group"><div class="history-date">${dateLabel(date)}</div>${items.map(e=>`<div class="history-row"><span class="history-cat">${e.category}</span><span class="history-note">${e.note||''}</span><span class="history-amt ${e.type}">${e.type==='income'?'+':'-'}$${fmt(e.amount)}</span></div>`).join('')}</div>`).join('')}
      <nav class="bottom-nav">
        <button onclick="navigate('home')"     class="nav-btn">🏠<span>Home</span></button>
        <button onclick="navigate('log')"      class="nav-btn">📝<span>Log</span></button>
        <button onclick="navigate('history')"  class="nav-btn active">📊<span>History</span></button>
        <button onclick="navigate('tools')"    class="nav-btn">🎒<span>Tools</span></button>
        <button onclick="navigate('progress')" class="nav-btn">🌱<span>Progress</span></button>
      </nav></div>`;
    window.setF=(cat)=>{activeFilter=cat;render();};
  }
  window.setF=(cat)=>{activeFilter=cat;render();};
  render();
});

// ══════════════════════════════════════════
// TOOLS
// ══════════════════════════════════════════
registerScreen('tools',(app)=>{
  const s=loadState(),recs=recommendTools(s);
  app.innerHTML=`<div class="screen"><button class="back-btn" onclick="navigate('home')">← Back</button><h2>Your Tools</h2><p class="sub muted">All tools are always available. Highlighted = most useful right now.</p>
    <div class="tools-list">${TOOLS.map(t=>`<div class="tool-card card-hover ${recs[t.id]?'recommended':''}" onclick="navigate('tool_detail',{id:'${t.id}'})"><div class="tool-icon-lg">${t.icon}</div><div class="tool-info"><div class="tool-name">${t.name}</div><div class="tool-meaning">"${t.meaning}"</div><div class="tool-desc">${t.desc}</div>${recs[t.id]?`<span class="rec-badge">✦ ${recs[t.id]}</span>`:''}</div><span style="color:var(--green1);font-size:1.1rem;align-self:center">→</span></div>`).join('')}</div>
    <nav class="bottom-nav">
      <button onclick="navigate('home')"     class="nav-btn">🏠<span>Home</span></button>
      <button onclick="navigate('log')"      class="nav-btn">📝<span>Log</span></button>
      <button onclick="navigate('history')"  class="nav-btn">📊<span>History</span></button>
      <button onclick="navigate('tools')"    class="nav-btn active">🎒<span>Tools</span></button>
      <button onclick="navigate('progress')" class="nav-btn">🌱<span>Progress</span></button>
    </nav></div>`;
});

// ══════════════════════════════════════════
// TOOL DETAIL
// ══════════════════════════════════════════
registerScreen('tool_detail',(app,{id}={})=>{
  const s=loadState(),tool=TOOLS.find(t=>t.id===id);
  if(!tool){navigate('tools');return;}
  const entries=s.entries||[];
  let body='';

  if(id==='lantern'){
    const streak=s.user?.streak||0,nextM=getActiveMissions(s)[0];
    body=`<p class="sub">Shows exactly what matters right now. Nothing more.</p>
      <div class="insight-box" style="margin-top:1rem"><h4>Your current position</h4>
        <p>🔥 <strong>${streak}-day streak.</strong> ${streak<3?'Keep going — you\'re building consistency.':'Strong habit forming.'}</p>
        <p>Stage <strong>${s.user?.stage||1} — ${STAGE_LABELS[s.user?.stage||1].title}</strong> · ${calcStageScore(s)}/100 XP</p>
        ${nextM?`<p style="margin-top:.5rem">🎯 Next: <strong>${nextM.title}</strong></p>`:'<p>🎉 All missions done for this stage!</p>'}
      </div>
      <div class="insight-box"><h4>Active missions</h4>${getActiveMissions(s).length?getActiveMissions(s).map(m=>`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem"><span style="font-size:.88rem;color:var(--text2)">${m.title}</span><button class="btn btn-small" style="margin-top:0" onclick="markR('${m.id}','lantern')">Done</button></div>`).join(''):'<p class="muted">All missions complete! Head to Progress.</p>'}</div>`;
  }
  else if(id==='map'){
    const cats={};entries.forEach(e=>{if(e.type==='expense')cats[e.category]=(cats[e.category]||0)+Number(e.amount);});
    const sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
    const total=sorted.reduce((s,[,v])=>s+v,0);
    body=`<p class="sub">See where your money goes — categories, trends, and flow.</p>
      ${weeklyBarChart(entries)}
      <div style="margin-top:1rem"><div class="label" style="margin-bottom:.75rem">All-time by category</div>
      ${sorted.length?sorted.map(([cat,amt])=>`<div class="map-bar-row" style="margin-bottom:.5rem"><span class="map-cat">${cat}</span><div class="map-bar-bg"><div class="map-bar-fill" style="width:${total?(amt/total*100).toFixed(0):0}%"></div></div><span class="map-amt">$${fmt(amt)}</span><span class="muted" style="width:2.5rem;text-align:right">${total?(amt/total*100).toFixed(0):0}%</span></div>`).join(''):'<p class="muted">No expenses logged yet.</p>'}
      </div><div style="margin-top:1.25rem"><div class="label" style="margin-bottom:.5rem">Expense breakdown</div>${categoryDonut(entries,'expense')}</div>`;
  }
  else if(id==='compass'){
    const opts=['Reduce one category','Build consistency','Review last week','Make one decision','Set a spending limit','Save something this week'];
    body=`<p class="sub">One clear direction for the week. Pick one, commit to it.</p>
      <div class="compass-options">${opts.map(o=>`<button class="choice-btn" onclick="setFocus('${o}',this)">${o}</button>`).join('')}</div>
      <div id="cResult" style="display:none;margin-top:1rem"><div class="sim-result"><p id="cText" style="color:var(--green3);font-weight:600;font-size:1rem"></p><p class="muted" style="margin-top:.4rem">Check back at the end of the week.</p></div></div>`;
  }
  else if(id==='vision'){
    const goals=s.goals||[];
    const months=[...new Set(entries.map(e=>e.date?.slice(0,7)))];
    const mCount=Math.max(months.length,1);
    const avgExp=entries.filter(e=>e.type==='expense').reduce((a,e)=>a+Number(e.amount),0)/mCount;
    const avgInc=entries.filter(e=>e.type==='income').reduce((a,e)=>a+Number(e.amount),0)/mCount;
    const surplus=Math.max(0,avgInc-avgExp);
    body=`<p class="sub">Define where you're building toward. Track goals and project your future.</p>
      ${goals.length?goals.map(g=>{const pct=Math.min(((g.current||0)/g.target)*100,100);const mo=surplus>0?Math.ceil((g.target-(g.current||0))/surplus):'—';return`<div class="goal-card"><div class="goal-title">${g.title}</div><div class="goal-progress-wrap"><div class="goal-progress-bar" style="width:${pct.toFixed(0)}%"></div></div><div class="goal-meta">$${fmt(g.current||0)} of $${fmt(g.target)} · ${g.deadline||'No deadline'}</div>${surplus>0?`<p class="muted" style="margin-top:.4rem">~$${surplus.toFixed(0)}/mo surplus → reach in <strong style="color:var(--green3)">${mo} month${mo!==1?'s':''}</strong></p>`:''}<div style="display:flex;gap:.5rem;margin-top:.65rem"><button class="btn btn-small" onclick="addProg(${g.id})">+ Add progress</button><button class="btn btn-small" style="color:var(--rose2);border-color:var(--rose)" onclick="rmGoal(${g.id})">Remove</button></div></div>`;}).join(''):'<p class="muted" style="margin-bottom:1rem">No goals yet. Add one below.</p>'}
      <div class="card" style="margin-top:1rem"><h4 style="margin-bottom:.75rem">Impact simulator</h4><p class="sub muted">If I cut spending by this much per month:</p><div style="display:flex;gap:.5rem;margin-top:.6rem;align-items:center"><input type="number" id="simR" class="text-input" placeholder="e.g. 100" style="flex:1"/><select id="simM" class="text-input" style="flex:1">${[3,6,12,24].map(m=>`<option value="${m}">${m} months</option>`).join('')}</select><button class="btn btn-small" style="margin-top:0;white-space:nowrap" onclick="runSim()">Calculate</button></div><div id="simOut" style="display:none"></div></div>
      <div class="card" style="margin-top:1rem"><h4 style="margin-bottom:.75rem">Add a goal</h4><input type="text" id="gTitle" class="text-input" placeholder="e.g. Emergency fund"/><input type="number" id="gTarget" class="text-input" placeholder="Target amount ($)" style="margin-top:.5rem"/><input type="number" id="gCurrent" class="text-input" placeholder="Already saved (optional)" style="margin-top:.5rem"/><input type="text" id="gDeadline" class="text-input" placeholder="Deadline e.g. Dec 2026" style="margin-top:.5rem"/><button class="btn btn-primary" onclick="saveGoal()">Save goal</button></div>`;
  }

  app.innerHTML=`<div class="screen"><button class="back-btn" onclick="navigate('tools')">← Tools</button><div class="tool-header"><span class="tool-icon-xl">${tool.icon}</span><div><h2>${tool.name}</h2><p class="sub" style="font-style:italic">"${tool.meaning}"</p></div></div>${body}</div>`;

  window.setFocus=(o,el)=>{document.querySelectorAll('.compass-options .choice-btn').forEach(b=>b.classList.remove('selected'));el.classList.add('selected');document.getElementById('cResult').style.display='block';document.getElementById('cText').textContent='Your focus: '+o;};
  window.runSim=()=>{const r=parseFloat(document.getElementById('simR').value)||0;const m=parseInt(document.getElementById('simM').value)||6;const saved=calcSimulation(r,m);const o=document.getElementById('simOut');o.style.display='block';o.innerHTML=`<div class="sim-result"><span class="sim-big">$${Number(saved).toLocaleString()}</span><p>saved in <strong>${m} months</strong> by cutting $${r}/month.</p></div>`;};
  window.saveGoal=()=>{const t=document.getElementById('gTitle').value,tgt=parseFloat(document.getElementById('gTarget').value),cur=parseFloat(document.getElementById('gCurrent').value)||0,dl=document.getElementById('gDeadline').value;if(!t||!tgt){showToast('Please fill in name and target amount.');return;}let s2=loadState();if(!s2.goals)s2.goals=[];s2.goals.push({id:Date.now(),title:t,target:tgt,current:cur,deadline:dl});saveState(s2);showToast('🎯 Goal saved!');navigate('tool_detail',{id:'vision'});};
  window.addProg=(gid)=>{const amt=parseFloat(prompt('Amount to add toward this goal:')||'0');if(!amt||amt<=0)return;let s2=loadState();const g=s2.goals.find(x=>x.id===gid);if(g){g.current=Math.min((g.current||0)+amt,g.target);saveState(s2);}navigate('tool_detail',{id:'vision'});};
  window.rmGoal=(gid)=>{if(!confirm('Remove this goal?'))return;let s2=loadState();s2.goals=(s2.goals||[]).filter(x=>x.id!==gid);saveState(s2);navigate('tool_detail',{id:'vision'});};
  window.markR=(mid,tid)=>{let s2=loadState();s2=completeMission(mid,s2);saveState(s2);navigate('tool_detail',{id:tid});};
});

// ══════════════════════════════════════════
// PROGRESS
// ══════════════════════════════════════════
registerScreen('progress',(app)=>{
  const s=loadState(),stage=s.user?.stage||1,score=calcStageScore(s);
  const all=Object.entries(MISSIONS).flatMap(([k,ms])=>ms.map(m=>({...m,stageKey:k})));
  const done=all.filter(m=>s.missions[m.id]?.status==='done');
  app.innerHTML=`<div class="screen"><button class="back-btn" onclick="navigate('home')">← Back</button><h2>Your Progress</h2>
    <div class="landscape-wrap small">${getLandscapeSVG(stage)}</div>
    <div class="card" style="margin-bottom:1rem"><div class="label" style="margin-bottom:.6rem">Stage ${stage}: ${STAGE_LABELS[stage].title}</div><div class="progress-bar-wrap"><div class="progress-bar" style="width:${score}%"></div></div><span class="progress-label">${score}/100 XP to advance</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:.6rem;margin-bottom:1.25rem">
      <div class="card" style="text-align:center"><div style="font-size:1.5rem">🔥</div><div style="font-size:1.2rem;font-weight:700;color:var(--text1)">${s.user?.streak||0}</div><div class="muted">Streak</div></div>
      <div class="card" style="text-align:center"><div style="font-size:1.5rem">✅</div><div style="font-size:1.2rem;font-weight:700;color:var(--text1)">${done.length}</div><div class="muted">Missions</div></div>
      <div class="card" style="text-align:center"><div style="font-size:1.5rem">📝</div><div style="font-size:1.2rem;font-weight:700;color:var(--text1)">${(s.entries||[]).length}</div><div class="muted">Entries</div></div>
    </div>
    <h3 class="section-title">Journey map</h3>
    <div class="stage-map">${Object.entries(STAGE_LABELS).map(([n,info])=>`<div class="stage-node ${Number(n)===stage?'current':Number(n)<stage?'done':'locked'}" onclick="jumpStage(${n})"><span class="stage-dot">${Number(n)<stage?'✓':Number(n)===stage?'▶':'○'}</span><div><div style="font-weight:600;font-size:.92rem;color:var(--text1)">Stage ${n}: ${info.title}</div><div class="muted">${MISSIONS['stage'+n].filter(m=>s.missions[m.id]?.status==='done').length}/${MISSIONS['stage'+n].length} missions done</div></div></div>`).join('')}</div>
    <h3 class="section-title" style="margin-top:1.5rem">Completed missions (${done.length})</h3>
    ${done.length?`<div class="mission-cards">${done.map(m=>`<div class="mission-card done"><div class="mission-title">✓ ${m.title}</div><div class="mission-desc muted">${m.desc}</div></div>`).join('')}</div>`:'<p class="muted">No missions done yet. Head to Home.</p>'}
    <h3 class="section-title" style="margin-top:1.5rem">POC Navigation</h3>
    <div style="display:flex;flex-direction:column;gap:.5rem;margin-bottom:1.5rem">
      ${[1,2,3,4].map(n=>`<button class="btn btn-ghost" onclick="jumpStage(${n})">Jump to Stage ${n}: ${STAGE_LABELS[n].title}</button>`).join('')}
      <button class="btn btn-ghost" style="color:var(--rose2);border-color:var(--rose);margin-top:.25rem" onclick="if(confirm('Reset all app data?'))resetState()">🗑 Reset all data</button>
    </div>
    <nav class="bottom-nav">
      <button onclick="navigate('home')"     class="nav-btn">🏠<span>Home</span></button>
      <button onclick="navigate('log')"      class="nav-btn">📝<span>Log</span></button>
      <button onclick="navigate('history')"  class="nav-btn">📊<span>History</span></button>
      <button onclick="navigate('tools')"    class="nav-btn">🎒<span>Tools</span></button>
      <button onclick="navigate('progress')" class="nav-btn active">🌱<span>Progress</span></button>
    </nav></div>`;
  window.jumpStage=(n)=>{let s2=loadState();s2.user.stage=n;s2.user.stageScore=0;saveState(s2);showToast('Jumped to Stage '+n+': '+STAGE_LABELS[n].title);navigate('progress');};
});
