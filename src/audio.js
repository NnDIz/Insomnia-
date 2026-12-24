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
    step: () => tone(90, .07, .05, "triangle", 0, 50),
    door: () => tone(180, .5, .06, "sawtooth", 0, 70),
    creak: pan => tone(260, .8, .025, "sawtooth", pan, 190),
    anomaly: pan => tone(700, 1.2, .03, "sine", pan, 660),
    watcher: pan => tone(55, 2.5, .15, "sine", pan, 52),
    crawler: pan => tone(1400, .15, .04, "square", pan, 300),
    mimic: pan => tone(330, .6, .05, "triangle", pan, 660),
    hit: () => tone(400, .9, .2, "sawtooth", 0, 40)
  };
  root.Sound = { start, play: (name, pan = 0) => sounds[name](pan), pause: () => ac && ac.suspend() };
})(this);
