/* Звук синтезируется через Web Audio, файлов нет. */
(function (root) {
  "use strict";
  let ac, out;
  function tone(freq, len, vol, type = "sine", pan = 0, end = freq) {
    if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    p.pan.value = pan; o.connect(g).connect(p).connect(out); o.start(t); o.stop(t + len);
    o.onended = () => p.disconnect();
  }
  function start() {
    const Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx) return;
    if (!ac) { ac = new Ctx(); out = ac.createGain(); out.connect(ac.destination); tone(48, 1, .02); }
    ac.resume();
  }
  const sounds = {
    step: () => { tone(90, .07, .05, "triangle", 0, 50); tone(420, .035, .012, "sine", 0, 180); },
    jump: () => tone(180, .16, .035, "triangle", 0, 420),
    ladder: () => { tone(125, .22, .055, "triangle", 0, 85); tone(310, .28, .025, "sawtooth", 0, 170); },
    interact: () => { tone(520, .07, .025, "triangle", 0, 280); tone(180, .12, .018, "sine", 0, 110); },
    creak2: pan => { tone(410, .7, .025, "sawtooth", pan, 120); tone(95, .9, .04, "triangle", pan, 55); },
    whisper: pan => { tone(900, .32, .012, "sine", pan, 520); tone(640, .48, .009, "sine", pan, 300); },
    heartbeat: () => { tone(58, .12, .09, "sine", 0, 38); setTimeout(() => tone(52, .13, .07, "sine", 0, 34), 170); },
    door: () => tone(180, .5, .06, "sawtooth", 0, 70),
    creak: pan => tone(260, .8, .025, "sawtooth", pan, 190),
    anomaly: pan => { tone(700, 1.2, .03, "sine", pan, 660); tone(120, .9, .035, "triangle", pan, 42); },
    watcher: pan => tone(55, 2.5, .15, "sine", pan, 52),
    crawler: pan => tone(1400, .15, .04, "square", pan, 300),
    mimic: pan => tone(330, .6, .05, "triangle", pan, 660),
    stalker: pan => { tone(42, 2.2, .11, "sine", pan, 28); tone(760, .9, .012, "sawtooth", pan, 190); },
    distantSteps: pan => { tone(76, .11, .018, "triangle", pan, 43); tone(54, .09, .012, "sine", pan, 36); },
    falseDoor: pan => { tone(210, .85, .022, "sawtooth", pan, 65); tone(480, .3, .008, "sine", pan, 180); },
    breath: pan => { tone(165, .95, .018, "triangle", pan, 92); tone(710, .7, .006, "sine", pan, 390); },
    hit: () => { tone(400, .9, .2, "sawtooth", 0, 40); tone(65, .5, .15, "square", 0, 30); }
  };
  root.Sound = { start, play: (name, pan = 0) => sounds[name](pan), pause: () => ac && ac.suspend() };
})(this);
