try {
  var s = loadState();
  navigate(s.onboardingDone ? 'home' : 'onboarding');
} catch(e) {
  document.getElementById('app').innerHTML =
    '<div style="padding:2rem;font-family:monospace;color:#e08080;background:#0e1a12;min-height:100vh">' +
    '<div style="font-size:1.1rem;margin-bottom:1rem">Boot error: ' + e.message + '</div>' +
    '<pre style="color:#9a9690;white-space:pre-wrap">' + (e.stack||'') + '</pre>' +
    '<button onclick="resetState()" style="margin-top:1rem;padding:.5rem 1rem;background:#1e3e30;color:#6aaa7e;border:none;border-radius:8px;cursor:pointer">Reset data</button>' +
    '</div>';
}