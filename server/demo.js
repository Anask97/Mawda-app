// A demo couple so anyone can feel the ritual alone: a little history in the
// garden (including a resting stretch), a memory in Our Story, a gift waiting,
// and tonight's card already played by the "partner" — so the reveal happens
// the moment you play. You can switch sides from Settings.

import crypto from 'node:crypto';
import { q, tx } from './db.js';
import { addDays, clock, dayKey } from './time.js';
import { planRound } from './game.js';
import { ITEMS } from '../shared/content.js';

const T = {
  me: { ar: 'عمر', en: 'Omar' },
  her: { ar: 'ليلى', en: 'Layla' },
  g02: {
    meA: { ar: 'عن أحلامي في العمل… أحب أن أحكي عنها', en: 'My work dreams — I love talking about them.' },
    meG: { ar: 'عن طفولتها وبيت جدّتها', en: 'Her childhood and her grandmother\'s house.' },
    herA: { ar: 'عن طفولتي وبيت جدّتي', en: 'My childhood and my grandmother\'s house.' },
    herG: { ar: 'عن كرة القدم 😄', en: 'Football 😄' },
  },
  a01: {
    me: { ar: 'حين أعددتِ لي الفطور قبل سفري المبكر، رغم تعبك.', en: 'When you made me breakfast before my early trip, even though you were exhausted.' },
    her: { ar: 'حين أصلحتَ باب المطبخ دون أن أطلب، وأنت تدندن طوال الوقت.', en: 'When you fixed the kitchen door without me asking — humming the whole time.' },
  },
  m01: {
    me: { ar: 'ضعنا في الطريق إلى الشاطئ… وضحكنا أكثر مما سبحنا.', en: 'We got lost on the way to the beach — and laughed more than we swam.' },
    her: { ar: 'الشاي على الشرفة في الصباح الأول، وذلك الهدوء.', en: 'Tea on the balcony that first morning, and that quiet.' },
  },
  tonight: {
    herA: { ar: 'حين تُحضر لي الشاي دون أن أطلب، وتتذكر كيف أحبه بالضبط.', en: 'When you bring me tea without asking — and remember exactly how I like it.' },
    herG: { ar: 'حين أنتظره بالعشاء دافئاً مهما تأخر.', en: 'When I keep dinner warm for him, however late he gets home.' },
  },
  repair: {
    facts: { ar: 'أمس بعد العشاء جلسنا ساعة، كلٌّ منا على هاتفه. قلتُ: «أنت دائماً على الهاتف»، فقلتَ: «وأنتِ أيضاً»، ثم صمتنا.', en: 'Last night after dinner we sat for an hour, each on our phone. I said "You\'re always on your phone", you said "So are you", and then we went quiet.' },
    part: { ar: 'بدأتُ بـ«أنت دائماً» بدل أن أقول إنني أشتاق إليك.', en: 'I started with "you always" instead of saying that I miss you.' },
    ask: { ar: 'أشعر بالوحدة في المساء أحياناً، وأحتاج نصف ساعةٍ لنا بلا هواتف بعد العشاء.', en: 'I sometimes feel lonely in the evenings, and I need half an hour just for us — phones away — after dinner.' },
  },
  dua: {
    ar: 'اللهم احفظه بعينك التي لا تنام، واجعل تعبه في ميزان حسناته، وارزقه راحة البال 🤍',
    en: 'O Allah, protect him with Your eye that never sleeps, count every tiring day among his good deeds, and grant him peace of heart 🤍',
  },
};

export function createDemoCouple(db, { lang = 'ar', tz = 'UTC' } = {}) {
  const L = (o) => o[lang];
  const now = clock.now();
  const tag = crypto.randomBytes(4).toString('hex');
  const junk = crypto.randomBytes(24).toString('hex');

  return tx(db, () => {
    const mkUser = (name, gender) => Number(q.run(db,
      'INSERT INTO users (username, name, gender, pass_hash, lang, is_demo, created_at) VALUES (?,?,?,?,?,1,?)',
      `demo_${gender}_${tag}`, name, gender, `demo$${junk}`, lang, now).lastInsertRowid);
    const me = mkUser(L(T.me), 'm');
    const her = mkUser(L(T.her), 'f');
    const today = dayKey(tz, now);
    const cid = Number(q.run(db, 'INSERT INTO couples (user_a, user_b, tz, chapter, is_demo, created_at) VALUES (?,?,?,?,1,?)',
      me, her, tz, 'communication', now - 13 * 86400000).lastInsertRowid);
    q.run(db, 'UPDATE users SET couple_id = ?, last_seen_day = ? WHERE id IN (?, ?)', cid, today, me, her);
    const couple = () => q.get(db, 'SELECT * FROM couples WHERE id = ?', cid);

    const addRound = (offset, forced, mine, hers, opts = {}) => {
      const key = addDays(today, offset);
      const p = planRound(db, couple(), forced);
      const ts = now + offset * 86400000;
      const rid = Number(q.run(db, `INSERT INTO rounds (couple_id, day_key, chapter, type, items, tip, nudge, created_at, completed_at)
        VALUES (?,?,?,?,?,?,?,?,?)`, cid, key, p.chapter, p.type, JSON.stringify(p.items), p.tip, p.nudge, ts,
      hers && mine ? ts : null).lastInsertRowid);
      if (mine) q.run(db, 'INSERT INTO entries (round_id, user_id, payload, verdict, created_at) VALUES (?,?,?,?,?)',
        rid, me, JSON.stringify(mine), opts.myVerdict || null, ts);
      if (hers) q.run(db, 'INSERT INTO entries (round_id, user_id, payload, verdict, created_at) VALUES (?,?,?,?,?)',
        rid, her, JSON.stringify(hers), opts.herVerdict || null, ts);
      return { rid, p, ts, key };
    };
    const quickPicks = (items) => items.map((id) => (ITEMS[id].kind === 'likely'
      ? { who: Math.random() < 0.5 ? 'me' : 'partner' }
      : { mine: Math.random() < 0.5 ? 'a' : 'b', guess: Math.random() < 0.5 ? 'a' : 'b' }));

    // Chapter 1 — Communication (complete)
    addRound(-12, { chapter: 'communication', type: 'guess', items: ['g03'] }, { answer: 1, guess: 0 }, { answer: 0, guess: 1 });
    const qf = planRound(db, couple(), { chapter: 'communication', type: 'quickfire' });
    addRound(-11, { chapter: 'communication', type: 'quickfire', items: qf.items }, { picks: quickPicks(qf.items) }, { picks: quickPicks(qf.items) });
    addRound(-10, { chapter: 'communication', type: 'scenario', items: ['s01'] }, { answer: 1, guess: 0, note: '' }, { answer: 0, guess: 1, note: '' });
    const ap = addRound(-9, { chapter: 'communication', type: 'appreciation', items: ['a01'] }, { text: L(T.a01.me) }, { text: L(T.a01.her) });
    q.run(db, `INSERT INTO gifts (couple_id, from_user, to_user, kind, text, round_id, deliver_at, opened_at, created_at)
               VALUES (?,?,?,?,?,?,?,?,?), (?,?,?,?,?,?,?,?,?)`,
    cid, me, her, 'appreciation', L(T.a01.me), ap.rid, ap.ts, ap.ts, ap.ts,
    cid, her, me, 'appreciation', L(T.a01.her), ap.rid, ap.ts, ap.ts, ap.ts);
    addRound(-8, { chapter: 'communication', type: 'guess', items: ['g02'] },
      { answer: L(T.g02.meA), guess: L(T.g02.meG) }, { answer: L(T.g02.herA), guess: L(T.g02.herG) },
      { myVerdict: 'new', herVerdict: 'yes' });
    for (const [kind, ref, off] of [['blooms', '1', -12], ['chapter', 'communication', -8]]) {
      q.run(db, 'INSERT INTO milestones (couple_id, kind, ref, day_key, created_at) VALUES (?,?,?,?,?)', cid, kind, ref, addDays(today, off), now + off * 86400000);
    }
    q.run(db, "INSERT INTO seen (user_id, key) VALUES (?, 'm:chapter:communication'), (?, 'm:chapter:communication')", me, her);

    // Chapter 2 — Knowing each other (in progress), then a resting stretch.
    addRound(-6, { chapter: 'knowing', type: 'guess', items: ['g06'] }, { answer: 2, guess: 0 }, { answer: 0, guess: 2 });
    addRound(-5, { chapter: 'knowing', type: 'memory', items: ['m01'] }, { text: L(T.m01.me), story: true }, { text: L(T.m01.her), story: true });
    q.run(db, "UPDATE couples SET chapter = 'knowing' WHERE id = ?", cid);

    // Tonight: she has already played (the reveal opens as soon as you do).
    addRound(0, { chapter: 'knowing', type: 'guess', items: ['g01'] }, null, { answer: L(T.tonight.herA), guess: L(T.tonight.herG) });

    // A du'a she wrote for him, waiting wrapped in the gift box.
    q.run(db, `INSERT INTO gifts (couple_id, from_user, to_user, kind, text, deliver_at, created_at) VALUES (?,?,?,?,?,?,?)`,
      cid, her, me, 'dua', L(T.dua), now - 60000, now - 3600000);

    // Between us: she chose to invite him to a calm conversation, and answered two exercises.
    const rid = Number(q.run(db, 'INSERT INTO repairs (couple_id, opener_id, topic, created_at) VALUES (?,?,?,?)', cid, her, 'phone', now - 5400000).lastInsertRowid);
    q.run(db, 'INSERT INTO repair_shares (repair_id, user_id, payload, created_at) VALUES (?,?,?,?)', rid, her, JSON.stringify({
      facts: L(T.repair.facts), feelings: ['lonely', 'unseen'], needs: ['close', 'priority'], part: L(T.repair.part), ask: L(T.repair.ask),
    }), now - 5400000);
    const herExercise = (kind, payload) => {
      const ex = Number(q.run(db, 'INSERT INTO exercises (couple_id, kind, created_at) VALUES (?,?,?)', cid, kind, now - 86400000).lastInsertRowid);
      q.run(db, 'INSERT INTO exercise_entries (exercise_id, user_id, payload, created_at) VALUES (?,?,?,?)', ex, her, JSON.stringify(payload), now - 86400000);
    };
    herExercise('love', { mine: { words: 4, time: 5, gifts: 2, help: 4, close: 3 }, guess: ['help', 'words'] });
    const load = { earn: 'them', bills: 'them', cook: 'me', clean: 'me', shop: 'both', kids: 'na', plan: 'me', notice: 'me', family: 'me', worry: 'them', school: 'na', mood: 'me', restraint: 'both', faith: 'both' };
    const ideal = Object.fromEntries(Object.entries(load).filter(([, v]) => v !== 'na').map(([k]) => [k, ['cook', 'family'].includes(k) ? 'me' : 'both']));
    herExercise('load', { now: load, ideal });

    return { meId: me, partnerId: her, coupleId: cid };
  });
}
