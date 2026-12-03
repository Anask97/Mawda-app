// Gentle sensory feedback: a soft synthesized chime and light haptics.
// Both are optional and remembered per device.

const KEY = 'mawadda.prefs';
export function getPrefs() {
  try { return { sound: true, haptics: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { sound: true, haptics: true }; }
}
export function setPrefs(p) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...getPrefs(), ...p })); } catch { /* private mode */ }
}

let ctx;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function bell(ac, freq, at, dur = 1.6, gain = 0.06) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(ac.destination);
  for (const [mult, amp] of [[1, 1], [2.01, 0.35], [3.02, 0.12]]) {
    const o = ac.createOscillator();
    const og = ac.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(at);
    o.stop(at + dur);
  }
}

export function chime(kind = 'soft') {
  if (!getPrefs().sound) return;
  try {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + 0.01;
    if (kind === 'bloom') {
      [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => bell(ac, f, t + i * 0.11, 2.2, 0.05));
    } else if (kind === 'seal') {
      bell(ac, 392, t, 1.2, 0.05);
      bell(ac, 587.33, t + 0.09, 1.4, 0.04);
    } else if (kind === 'gift') {
      [523.25, 659.25, 783.99].forEach((f, i) => bell(ac, f, t + i * 0.08, 1.8, 0.045));
    } else {
      bell(ac, 880, t, 1.4, 0.035);
    }
  } catch { /* audio is a nicety */ }
}

export function haptic(kind = 'tap') {
  if (!getPrefs().haptics || !navigator.vibrate) return;
  const patterns = { tap: 8, seal: [10, 30, 14], bloom: [12, 40, 18, 40, 26], gift: [14, 50, 14] };
  try { navigator.vibrate(patterns[kind] || 8); } catch { /* ignore */ }
}
