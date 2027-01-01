// Музыка игры: своя мелодия, играется прямо в браузере (без файлов, работает без интернета).
'use strict';
const Music = (() => {
  const BEAT = 60 / 72, BAR = BEAT * 4;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  // Fmaj7 G6 Em7 Am7 Dm9 G7sus Cmaj7 C6
  const CHORDS = [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [57, 60, 64, 67],
    [50, 53, 57, 64], [55, 60, 62, 65], [48, 52, 55, 59], [48, 52, 55, 57]];
  // по тактам: [доля, нота]
  const THEME_A = [
    [[0, 76], [1.5, 81], [2, 79], [3, 76]], [[0, 74], [2, 79], [3, 76]],
    [[0, 79], [1, 76], [2.5, 74]], [[0, 76], [2, 72]],
    [[0, 74], [1, 77], [2, 81], [3.5, 79]], [[0, 79], [2, 74]],
    [[0, 76], [0.5, 79], [1, 84]], [[2, 79]]];
  const THEME_B = [
    [[0, 84], [1, 81], [2, 79], [2.5, 81]], [[0, 83], [2, 79]],
    [[0, 79], [1, 83], [2, 86], [3, 83]], [[0, 84], [2, 81]],
    [[0, 81], [1.5, 77], [3, 76]], [[0, 74], [1, 79], [2, 83]],
    [[0, 84], [2, 79], [3, 76]], [[0, 72]]];

  function note(ac, out, midi, t, dur, vol, type, attack, detune = 0) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = hz(midi); o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    for (const target of out) g.connect(target);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // общий выход с мягким эхом
  function rig(ac) {
    const bus = ac.createGain(), soft = ac.createBiquadFilter(), echo = ac.createDelay(1), back = ac.createGain(), damp = ac.createBiquadFilter();
    soft.type = 'lowpass'; soft.frequency.value = 1100;
    damp.type = 'lowpass'; damp.frequency.value = 2400;
    echo.delayTime.value = BEAT * 0.75; back.gain.value = 0.34;
    soft.connect(bus);
    echo.connect(damp).connect(back).connect(echo);
    damp.connect(bus);
    bus.connect(ac.destination);
    return { bus, soft, echo };
  }

  function playBar(ac, r, i, t) {
    const chord = CHORDS[i % 8];
    // тёплый фон
    for (const m of chord) for (const d of [-5, 5]) note(ac, [r.soft], m, t, BAR * 1.25, 0.017, 'triangle', 0.9, d);
    // бас
    note(ac, [r.bus], chord[0] - 12, t, BEAT * 2.2, 0.07, 'sine', 0.06);
    note(ac, [r.bus], chord[0] - 12, t + BEAT * 2, BEAT * 1.9, 0.045, 'sine', 0.06);
    // тихий перебор
    for (let k = 0; k < 4; k++) note(ac, [r.bus], chord[(k * 2 + 1) % chord.length] + 12, t + BEAT * (k + 0.5), 0.9, 0.012, 'sine', 0.01);
    // мелодия: тема А, тема Б, пауза для отдыха
    const part = Math.floor(i / 8) % 3;
    if (part === 2) return;
    for (const [beat, m] of (part ? THEME_B : THEME_A)[i % 8]) {
      const at = t + beat * BEAT;
      note(ac, [r.bus, r.echo], m, at, 1.6, 0.055, 'sine', 0.008);
      note(ac, [r.bus], m + 19, at, 0.25, 0.008, 'sine', 0.004); // «звон» калимбы
    }
  }

  let ac = null, live = null, timer = 0, next = 0, bar = 0, wanted = false;

  function context() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
    } catch (e) { ac = null; }
    return ac;
  }

  function tick() {
    if (!ac || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + 0.1;
    while (next < ac.currentTime + 1.2) { playBar(ac, live, bar++, next); next += BAR; }
  }

  function start() {
    if (timer || !context()) return;
    live = rig(ac);
    live.bus.gain.setValueAtTime(0.0001, ac.currentTime);
    live.bus.gain.exponentialRampToValueAtTime(1.7, ac.currentTime + 1.5);
    next = ac.currentTime + 0.1; bar = 0;
    timer = setInterval(tick, 200); tick();
  }

  function stop() {
    if (!timer) return;
    clearInterval(timer); timer = 0;
    const old = live.bus;
    old.gain.setValueAtTime(old.gain.value, ac.currentTime);
    old.gain.linearRampToValueAtTime(0, ac.currentTime + 0.4);
    setTimeout(() => old.disconnect(), 500);
  }

  // браузер разрешает звук только после касания
  function unlock() { if (wanted) { context(); start(); } }
  function set(on) { wanted = on; if (!on) stop(); else if (ac) start(); }

  for (const e of ['pointerdown', 'pointerup', 'click']) addEventListener(e, unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {});
  });

  return { context, set, rig, playBar, BAR, playing: () => !!timer };
})();
