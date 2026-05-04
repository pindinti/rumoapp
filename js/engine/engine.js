
const STATE_KEY = 'rumo_state_v2';
function defaultState() {
  return { user:null, entries:[], checkins:[], missions:{}, tools:{}, goals:[], onboardingDone:false };
}
function loadState()  { try { return JSON.parse(localStorage.getItem(STATE_KEY)) || defaultState(); } catch { return defaultState(); } }
function saveState(s) { localStorage.setItem(STATE_KEY, JSON.stringify(s)); }
function resetState() { localStorage.removeItem(STATE_KEY); location.reload(); }

function calcStageScore(state) {
  const stage = state.user?.stage || 1;
  const ms    = MISSIONS['stage'+stage] || [];
  const done  = ms.filter(m => state.missions[m.id]?.status==='done').length;
  const mPct  = ms.length > 0 ? (done/ms.length)*45 : 0;
  const sPct  = Math.min((state.user?.streak||0)/14,1)*25;
  const ePct  = Math.min(new Set((state.entries||[]).map(e=>e.date?.slice(0,10))).size/10,1)*20;
  const cPct  = Math.min((state.checkins||[]).length/7,1)*10;
  return Math.round(mPct+sPct+ePct+cPct);
}
function checkStageAdvance(state) {
  const score = calcStageScore(state);
  const stage = state.user.stage;
  if (stage >= 4) return state;
  const keyMs = (MISSIONS['stage'+stage]||[]).filter(m=>m.key);
  const keyDone = keyMs.every(m => state.missions[m.id]?.status==='done');
  if (score >= 75 && keyDone) {
    state.user.stage += 1;
    state.user.stageScore = 0;
    showToast('🎉 Stage '+state.user.stage+': '+STAGE_LABELS[state.user.stage].title+'!');
  } else { state.user.stageScore = score; }
  return state;
}
function updateStreak(state) {
  const today = new Date().toISOString().slice(0,10);
  if (!state.user) return state;
  if (state.user.lastCheckin === today) return state;
  const yesterday = new Date(Date.now()-86400000).toISOString().slice(0,10);
  state.user.streak = state.user.lastCheckin===yesterday ? (state.user.streak||0)+1 : 1;
  state.user.lastCheckin = today;
  return state;
}
function recommendTools(state) {
  const stage = state.user?.stage||1, score = state.user?.stageScore||0, recs = {};
  if (stage===1||score<30)  recs.lantern = 'Most useful for you right now';
  if (stage>=2||score>=30)  recs.map     = 'See where your money goes';
  if (stage>=3||score>=60)  recs.compass = 'Choose your weekly focus';
  if (stage>=4)             recs.vision  = 'Plan and project your goals';
  return recs;
}
function getActiveMissions(state) {
  const stage  = state.user?.stage||1;
  const all    = MISSIONS['stage'+stage]||[];
  const undone = all.filter(m => state.missions[m.id]?.status!=='done');
  if ((state.user?.streak||0)<2) {
    const rec = undone.find(m=>m.type==='recovery');
    if (rec) return [rec,...undone.filter(m=>m.id!==rec.id)].slice(0,3);
  }
  return undone.slice(0,3);
}
function completeMission(id, state) {
  const m = Object.values(MISSIONS).flat().find(x=>x.id===id);
  if (!m) return state;
  state.missions[id] = { status:'done', completedAt:new Date().toISOString() };
  state.user.stageScore = (state.user.stageScore||0)+m.xp;
  state = checkStageAdvance(state);
  showToast('✅ '+m.title+' (+'+m.xp+' XP)');
  return state;
}
function weeklyInsight(state) {
  const entries = state.entries||[];
  const cutoff  = new Date(Date.now()-7*86400000).toISOString().slice(0,10);
  const week    = entries.filter(e=>e.date>=cutoff);
  const totalOut= week.filter(e=>e.type==='expense').reduce((s,e)=>s+Number(e.amount),0);
  const totalIn = week.filter(e=>e.type==='income').reduce((s,e)=>s+Number(e.amount),0);
  const cats    = {};
  week.filter(e=>e.type==='expense').forEach(e=>{ cats[e.category]=(cats[e.category]||0)+Number(e.amount); });
  const topCat  = Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];
  const out = [];
  if (totalIn>0)  out.push('$'+totalIn.toFixed(2)+' came in this week.');
  if (totalOut>0) out.push('$'+totalOut.toFixed(2)+' went out.');
  if (topCat)     out.push('Biggest category: <strong>'+topCat[0]+'</strong> ($'+topCat[1].toFixed(2)+').');
  if (totalIn>0&&totalOut>0) {
    const diff = totalIn-totalOut;
    out.push(diff>=0?'You kept <strong>$'+diff.toFixed(2)+'</strong> more than you spent.':'You spent <strong>$'+Math.abs(diff).toFixed(2)+'</strong> more than you received.');
  }
  if (out.length===0) out.push('No entries this week yet. Log one expense to get started.');
  return out;
}
