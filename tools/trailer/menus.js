// the menu shots: same idea as play.js, for the shop. setup runs in real time, then every frame is 1/60 s
const { HORSES } = await import('/src/data/horses.js'); window.HH = HORSES; window.sounds = []; let F = 0, o = null; const A = Object.getPrototypeOf(async () => {}).constructor;
window.ready = async (q) => { app.view.quiet = true; window.F_ = app.flow; await new A('F', 'V', 'HH', 'wait', q.setup)(app.flow, app.view, HH, (t) => new Promise((r) => setTimeout(r, t))); await new Promise((r) => setTimeout(r, 1800)); o = q; app.manual = true; freeze(); F = 0; for (let i = 0; i < (q.from || 0); i++) next(); };
window.next = () => { const e = o.ev?.[F]; if (e) new Function('F', 'V', 'HH', e)(app.flow, app.view, HH); app.step(1 / 60); advance(1000 / 60); F++; }; window.report = () => '{}';
