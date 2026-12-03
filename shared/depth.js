// The depth layer: what happens *between* the evenings — the hard moment, the pattern,
// and "what is my part in this cycle?" (muhasabah before judgement).
//
// Grounded in the research file ("Mawadda — research & product"):
//  • Gottman's Four Horsemen and their antidotes; flooding and the 20-minute break.
//  • Divorce is a system — a cycle two people enter together — not one person's fault.
//  • The >100% effect: each spouse sees all of their own effort and only part of the other's.
//  • The "unfinished transition" in roles, and shurut / shura as the way to renegotiate.
//  • PREP speaker–listener skills; Finkel's "suffocation" model.
//  • A "menu" of love rather than one love language (Impett et al., 2024).
//  • Safety first: never "detect", never notify, never ask someone who is afraid to look for their share.
//
// Same template tokens as the content bank: {pn} partner name, {u:m|f} my gender, {p:m|f} partner's gender.
// No AI: matching is transparent rules, and every word shown to a spouse was written by the other spouse.

const o = (ar, en) => ({ ar, en });

// ───────────────────────── The mirror: one hard moment, reflected privately ─────────────────────────

export const TOPICS = [
  { id: 'money', icon: '💰', ...o('المال', 'Money') },
  { id: 'inlaws', icon: '🏡', ...o('الأهل والحدود', 'Family & in-laws') },
  { id: 'roles', icon: '🧺', ...o('البيت والأدوار', 'Home & roles') },
  { id: 'phone', icon: '📱', ...o('الهاتف والوقت معاً', 'Phone & time together') },
  { id: 'words', icon: '💬', ...o('طريقة الكلام', 'How we spoke') },
  { id: 'appreciation', icon: '🤍', ...o('الشعور بعدم التقدير', 'Feeling unappreciated') },
  { id: 'closeness', icon: '🌙', ...o('القرب والمودّة', 'Closeness & affection') },
  { id: 'kids', icon: '🧸', ...o('الأولاد', 'The children') },
  { id: 'faith', icon: '🕌', ...o('الدين في بيتنا', 'Faith at home') },
  { id: 'trust', icon: '🔒', ...o('الثقة والغيرة', 'Trust & jealousy') },
  { id: 'promises', icon: '⏰', ...o('الوعود والمواعيد', 'Promises & lateness') },
  { id: 'other', icon: '✳️', ...o('شيءٌ آخر', 'Something else') },
];
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const FEELINGS = [
  { id: 'hurt', ...o('جرح', 'Hurt') },
  { id: 'anger', ...o('غضب', 'Anger') },
  { id: 'lonely', ...o('وحدة', 'Loneliness') },
  { id: 'unseen', ...o('أنّي غير مرئيّ', 'Unseen') },
  { id: 'disrespect', ...o('قلّة احترام', 'Disrespected') },
  { id: 'unfair', ...o('ظلم', 'Unfairness') },
  { id: 'worry', ...o('قلق', 'Worry') },
  { id: 'tired', ...o('إرهاق', 'Exhaustion') },
  { id: 'sad', ...o('حزن', 'Sadness') },
  { id: 'disappointed', ...o('خيبة', 'Disappointment') },
  { id: 'shame', ...o('إحراج', 'Embarrassment') },
  { id: 'confused', ...o('حيرة', 'Confusion') },
];
export const NEEDS = [
  { id: 'heard', ...o('أن أُسمَع', 'To be heard') },
  { id: 'appreciated', ...o('أن أُقدَّر', 'To be appreciated') },
  { id: 'respect', ...o('الاحترام', 'Respect') },
  { id: 'share', ...o('المشاركة في الحِمل', 'Sharing the load') },
  { id: 'reassure', ...o('الطمأنينة', 'Reassurance') },
  { id: 'close', ...o('القرب', 'Closeness') },
  { id: 'space', ...o('مساحة وهدوء', 'Space and calm') },
  { id: 'fair', ...o('الإنصاف', 'Fairness') },
  { id: 'trust', ...o('الثقة', 'Trust') },
  { id: 'priority', ...o('أن أكون أولوية', 'To be a priority') },
  { id: 'apology', ...o('اعتذار', 'An apology') },
  { id: 'plan', ...o('خطة واضحة', 'A clear plan') },
];
export const FEELING_BY_ID = Object.fromEntries(FEELINGS.map((f) => [f.id, f]));
export const NEED_BY_ID = Object.fromEntries(NEEDS.map((f) => [f.id, f]));

// Gottman's Four Horsemen — both spouses do all four. Each with its antidote.
export const HORSEMEN = [
  {
    id: 'criticism', icon: '🗡️',
    ...o('النقد الجارح', 'Criticism'),
    what: o('مهاجمة الشخص بدل المشكلة.', 'Attacking the person instead of the problem.'),
    signs: o('«أنت دائماً…»، «أنت أبداً…»، وصف طبعه بدل الموقف.', '"You always…", "You never…", describing their character instead of the moment.'),
    antidote: o('البداية اللطيفة', 'The gentle start-up'),
    antidoteHow: o('ابدأ بنفسك لا به: «أشعر بـ… حين… وأحتاج…». موقفٌ واحد، بلا «دائماً».', 'Start with you, not them: "I feel… when… and I need…". One situation, no "always".'),
    reflection: o('«الكلمة الطيبة صدقة» (متفق عليه).', '"A good word is charity." (Bukhari & Muslim)'),
  },
  {
    id: 'contempt', icon: '🙄',
    ...o('الاستهزاء والازدراء', 'Contempt'),
    what: o('السخرية والتهكّم وإدارة العينين، والشعور بأنني أفضل منه. أقوى منبّئ بالانفصال.', 'Sarcasm, mockery, eye-rolling, feeling superior. The strongest predictor of divorce.'),
    signs: o('تنهيدة استخفاف، نكتة جارحة، «طبعاً… كالعادة».', 'A dismissive sigh, a cutting joke, "Of course… as usual."'),
    antidote: o('ثقافة التقدير', 'A culture of appreciation'),
    antidoteHow: o('تذكّر فضائله عمداً، وقل واحدةً منها بصوتٍ عالٍ كل يوم.', 'Deliberately recall their virtues, and say one out loud every day.'),
    reflection: o('«لا يَفرَكْ مؤمنٌ مؤمنة، إن كره منها خُلُقاً رضي منها آخر» (مسلم).', '"Let no believing man hate a believing woman; if he dislikes one trait, he will be pleased with another." (Muslim)'),
  },
  {
    id: 'defensiveness', icon: '🛡️',
    ...o('التبرير والهجوم المضاد', 'Defensiveness'),
    what: o('الردّ على الشكوى بشكوى، أو لعب دور الضحية.', 'Answering a complaint with a complaint, or playing the innocent victim.'),
    signs: o('«نعم، لكن أنت…»، «لم أفعل شيئاً»، شرح الأعذار قبل الفهم.', '"Yes, but you…", "I did nothing wrong", explaining before understanding.'),
    antidote: o('تحمّل جزءٍ من المسؤولية', 'Taking some responsibility'),
    antidoteHow: o('ولو جزءاً صغيراً: «معك حقّ في هذه النقطة، وهذا جزئي».', 'Even a small part: "You\'re right about this — that part is mine."'),
    reflection: o('«حاسِبوا أنفسكم قبل أن تُحاسَبوا» (أثرٌ عن عمر بن الخطاب).', '"Take account of yourselves before you are taken to account." (attributed to Umar ibn al-Khattab)'),
  },
  {
    id: 'stonewalling', icon: '🧱',
    ...o('الانسحاب والصمت', 'Stonewalling'),
    what: o('الإغلاق: صمت، انشغال بالهاتف، مغادرة الغرفة. غالباً لأن الجسد «غمرته» المشاعر.', 'Shutting down: silence, the phone, leaving the room. Often because the body is flooded.'),
    signs: o('وجهٌ جامد، «لا يهمّ»، خروج بلا كلمة.', 'A blank face, "Whatever", walking out without a word.'),
    antidote: o('استراحة مُعلَنة ثم عودة', 'An announced break — then return'),
    antidoteHow: o('«أحتاج عشرين دقيقة لأهدأ، وسأعود». ثم عُد فعلاً.', '"I need twenty minutes to calm down, and I\'ll come back." Then really come back.'),
    reflection: o('«إذا غضب أحدكم وهو قائمٌ فليجلس» (أبو داود). تهدئة الجسد سُنّة.', '"If one of you becomes angry while standing, let him sit down." (Abu Dawud) Calming the body is sunnah.'),
  },
];
export const HORSEMAN_BY_ID = Object.fromEntries(HORSEMEN.map((h) => [h.id, h]));

// How I usually move when it gets heavy. The cycle is described from *my* side only —
// the app never claims to know what the other felt.
export const PATTERNS = [
  {
    id: 'pursue', ...o('أُلِحّ لنحلّها الآن', 'I push to sort it out now'),
    cycle: o('حين أُلِحّ، قد {p:يشعر|تشعر} {pn} بالحصار {p:فيبتعد|فتبتعد} أكثر… فأُلِحّ أكثر.', 'When I push, {pn} may feel cornered and pull away further… so I push harder.'),
    breaker: o('أبطئ. أسأل: «متى يناسبك أن نتكلم؟» وأبدأ بلطف وبوقتٍ قصير.', 'Slow down. Ask, "When would be a good time to talk?" — then start gently, and keep it short.'),
  },
  {
    id: 'withdraw', ...o('أصمت وأحتاج مساحة', 'I go quiet and need space'),
    cycle: o('حين أصمت لأهدأ، قد {p:يقرأ|تقرأ} {pn} صمتي لامبالاة، {p:فيُلِحّ|فتُلِحّ}… فأنسحب أكثر.', 'When I go quiet to calm down, {pn} may read it as not caring, and push… so I withdraw further.'),
    breaker: o('أُعلن الاستراحة وموعد العودة بدل أن أختفي: «أحتاج عشرين دقيقة، ثم نكمل».', 'Announce the break and when I\'ll return instead of disappearing: "I need twenty minutes, then let\'s continue."'),
  },
  {
    id: 'attack', ...o('أرفع صوتي وأردّ بقوة', 'I raise my voice and hit back'),
    cycle: o('حين أردّ بقوة، يرتفع التوتر عندنا معاً، ويضيع الموضوع الأصلي، ونخرج كلانا مجروحَين.', 'When I hit back, the heat rises on both sides, the real topic gets lost, and we both walk away hurt.'),
    breaker: o('أخفض صوتي عمداً، أجلس، وأتمسّك بموضوعٍ واحد فقط.', 'Lower my voice on purpose, sit down, and hold on to one topic only.'),
  },
  {
    id: 'appease', ...o('أتنازل بسرعة لأُنهي الأمر', 'I give in fast just to end it'),
    cycle: o('حين أتنازل بسرعة، ينتهي الخلاف في الظاهر، لكن ما لم يُقَل يتراكم ويعود لاحقاً أثقل.', 'When I give in fast, the fight ends on the surface — but what went unsaid piles up and returns heavier.'),
    breaker: o('أقول جملةً صادقةً واحدة عمّا أحتاجه. احتياجي مهمٌّ أيضاً.', 'Say one honest sentence about what I need. My needs matter too.'),
  },
];
export const PATTERN_BY_ID = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));

// Asked first, privately. Answers are never saved or sent anywhere.
// Any "yes" turns the exercise off: someone who is afraid is never asked to look for their share.
export const SAFETY_QS = [
  o('هل {u:تشعر|تشعرين} أحياناً بالخوف من {pn}؟', 'Do you sometimes feel afraid of {pn}?'),
  o('هل {p:آذاك|آذتك} {pn} جسدياً، أو {p:هدّدك|هدّدتك}؟', 'Has {pn} ever hurt you physically, or threatened you?'),
  o('هل {p:يتحكّم|تتحكّم} {pn} في مالك أو هاتفك أو خروجك أو تواصلك مع أهلك؟', 'Does {pn} control your money, phone, going out, or contact with your family?'),
];

// The parts of a mirror that can be shared — each one only if its author ticks it.
export const SHARE_SECTIONS = ['facts', 'feelings', 'story', 'part', 'ask'];
export const TEXT_MAX = 600;

// After both have shared: a structured, skills-based conversation (PREP speaker–listener + shura).
export const REPAIR_GUIDE = [
  { icon: '🕯️', ...o('اختارا وقتاً هادئاً، واجلسا. الهاتف بعيداً. ابدآ بـ«بسم الله».', 'Choose a calm time and sit down. Phones away. Begin with "Bismillah".') },
  { icon: '🎙️', ...o('دور المتكلّم: يتكلّم عن نفسه («أنا شعرت…») بجملٍ قصيرة، دون اتهام.', 'Speaker: talks about themselves ("I felt…") in short sentences, without blame.') },
  { icon: '👂', ...o('دور المستمع: يعيد ما سمعه بكلماته — «فهمتُ أنك… صحيح؟» — بلا ردّ ولا دفاع الآن.', 'Listener: repeats back in their own words — "So you felt… is that right?" — no answering, no defending yet.') },
  { icon: '🔁', ...o('تبادلا الدورين. لا حلول قبل أن يشعر كلاكما أنه سُمِع.', 'Swap roles. No solutions until you both feel heard.') },
  { icon: '🪞', ...o('كلٌّ منكما يقول جملةً واحدة: «الجزء الذي أتحمّله هو…».', 'Each of you says one sentence: "The part I own is…".') },
  { icon: '🤝', ...o('شورى صغيرة: اتفاقٌ واحدٌ صغير تجرّبانه أسبوعاً، ثم تعودان إليه.', 'A small shura: one small agreement to try for a week — then come back to it.') },
  { icon: '🤍', ...o('اختما بدعاء، أو شكر، أو لمسةٍ حانية.', 'Close with a du\'a, a thank-you, or a gentle touch.') },
];
export const FLOODING_NOTE = o(
  'إن تسارع النبض وارتفع الصوت: توقّفا. استراحة عشرين دقيقة (لا تفكير في الخلاف خلالها)، ثم عودة. هذا ليس هروباً، بل احترامٌ للحديث.',
  'If hearts race and voices rise: stop. Take twenty minutes (not rehearsing the argument), then come back. That isn\'t running away — it\'s respecting the conversation.',
);
export const EFFORT_NOTE = o(
  'حين يقدّر كلُّ زوجٍ نصيبه من الجهد، يتجاوز المجموع ١٠٠٪ بكثير: كلٌّ منا يرى كل ما يفعله — حتى الخفيّ منه — وجزءاً فقط مما يفعله الآخر. شعورك صادق، و{p:شعوره|شعورها} صادقٌ أيضاً.',
  'When each spouse estimates their share of the effort, the total comes to far more than 100%: each of us sees everything we do — even the invisible — and only part of what the other does. Your feeling is real, and so is theirs.',
);

// ───────────────────────── "A case like yours" ─────────────────────────
// Illustrative couples composed from common patterns in the research — not real people,
// and never other users' stories. Each shows the cycle from both sides, without a villain.

const C = (id, names, topics, horsemen, patterns, title, story, cycle, helped, reflection) => ({
  id, names, topics, horsemen, patterns, title, story, cycle, helped, reflection,
});

export const CASES = [
  C('c01', o('أحمد ومريم', 'Ahmad & Mariam'), ['money', 'roles'], ['criticism', 'defensiveness'], ['pursue', 'withdraw'],
    o('الراتب الذي لا يتكلّم عنه أحد', 'The salary nobody talks about'),
    o('مريم تعمل وتدفع نصف الإيجار. حين أراد أحمد شراء سيارة قال: «أنا رجل البيت، القرار لي». سمعت مريم سلطةً بلا مشاركة في الحِمل. وحين ذكّرته بما تدفعه، سمع أحمد طعناً في رجولته. كلاهما كان مُتعَباً، وكلاهما كان يقيس الآخر بنصف «النص القديم».',
      'Mariam works and pays half the rent. When Ahmad wanted to buy a car he said, "I\'m the man of the house — it\'s my call." Mariam heard authority without a share of the load. When she reminded him what she pays, Ahmad heard an attack on his manhood. Both were exhausted, and both were measuring the other by half of the "old script".'),
    [o('تذكر مريم مساهمتها', 'Mariam mentions her contribution'), o('يسمع أحمد: «لستَ رجلاً بما يكفي»', 'Ahmad hears: "You\'re not man enough"'), o('يردّ: «القرار لي»', 'He answers: "It\'s my decision"'), o('تشعر أن جهدها مُحي، فتنتقد', 'She feels her effort erased, and criticises')],
    [o('سمّى كلٌّ منهما «النص القديم» الذي يحاسب به الآخر.', 'Each named the "old script" they were measuring the other by.'),
      o('كتبا اتفاقاً بسيطاً: مصاريف مشتركة، ومالٌ خاص لكلٍّ منهما، والقرارات الكبيرة بالشورى.', 'They wrote a simple agreement: shared expenses, personal money for each, big decisions by shura.'),
      o('صار أحمد يقول: «شكراً لأنك تحملين هذا معي».', 'Ahmad began saying, "Thank you for carrying this with me."')],
    o('﴿وَأَمْرُهُمْ شُورَىٰ بَيْنَهُمْ﴾ (الشورى: ٣٨). والقوامة في أكثر التفاسير مسؤوليةٌ ورعاية، لا تسلّط.', '"…and whose affairs are by mutual consultation" (42:38). In most interpretations, qiwamah is responsibility and care, not control.')),

  C('c02', o('يوسف وهبة', 'Yusuf & Heba'), ['inlaws'], ['defensiveness', 'stonewalling'], ['pursue', 'withdraw'],
    o('بين أمّه وبيته', 'Between his mother and his home'),
    o('تزورهما والدة يوسف دون موعد، وتعلّق على طبخ هبة. تشتكي هبة، فيدافع يوسف: «هي تقصد الخير». تشعر هبة أنها وحيدة في بيتها. يوسف يشعر أنه ممزّق بين اثنتين يحبّهما، فيصمت ويتهرّب من الحديث كله.',
      'Yusuf\'s mother visits without calling and comments on Heba\'s cooking. Heba complains; Yusuf defends: "She means well." Heba feels alone in her own home. Yusuf feels torn between two women he loves — so he goes quiet and avoids the whole subject.'),
    [o('تشتكي هبة من الزيارة', 'Heba complains about the visit'), o('يدافع يوسف عن أمّه', 'Yusuf defends his mother'), o('تشعر هبة بالوحدة فتُلِحّ', 'Heba feels alone and pushes'), o('يشعر يوسف بالحصار فينسحب', 'Yusuf feels cornered and withdraws')],
    [o('توقّف يوسف عن الدفاع وقال: «معك حق، هذا مؤلم. أنا معك».', 'Yusuf stopped defending and said, "You\'re right, that hurts. I\'m with you."'),
      o('اتفقا معاً على حدٍّ لطيف (الاتصال قبل الزيارة)، وأبلغه يوسف لأهله بنفسه.', 'They agreed on one kind boundary together (call before visiting), and Yusuf told his own family himself.'),
      o('صارت هبة تتكلّم عن الموقف، لا عن شخص حماتها.', 'Heba spoke about the situation, not about her mother-in-law as a person.')],
    o('«خيركم خيركم لأهله، وأنا خيركم لأهلي» (الترمذي). برّ الوالدين لا يتعارض مع حماية البيت.', '"The best of you are the best to their families, and I am the best of you to my family." (Tirmidhi) Honouring parents does not conflict with protecting your home.')),

  C('c03', o('خالد ونور', 'Khaled & Nour'), ['phone', 'closeness'], ['criticism', 'contempt', 'stonewalling'], ['attack', 'withdraw'],
    o('شاشتان في غرفةٍ واحدة', 'Two screens in one room'),
    o('كل مساء، كلٌّ منهما على هاتفه. قالت نور: «تحبّ هاتفك أكثر مني». ضحك خالد ساخراً: «وأنتِ على إنستغرام طول اليوم». ثم صمت الاثنان. لم يكن الخلاف عن الهاتف حقاً، بل عن الاشتياق.',
      'Every evening, each on their own phone. Nour said, "You love your phone more than me." Khaled laughed mockingly: "And you\'re on Instagram all day." Then both went silent. It was never really about the phone — it was about missing each other.'),
    [o('تشعر نور بالوحدة فتنتقد', 'Nour feels lonely and criticises'), o('يردّ خالد بسخرية', 'Khaled answers with sarcasm'), o('يصمت الاثنان', 'Both go silent'), o('تكبر المسافة في المساء التالي', 'The distance grows the next evening')],
    [o('سلّة للهواتف نصف ساعة بعد العشاء.', 'A phone basket for half an hour after dinner.'),
      o('انتبها لـ«محاولات التواصل» الصغيرة («انظر إلى هذا!») وصارا يلتفتان إليها.', 'They noticed the small "bids" for connection ("Look at this!") and started turning towards them.'),
      o('قالت نور حاجتها بدل الاتهام: «أشتاق إليك في المساء».', 'Nour said the need instead of the accusation: "I miss you in the evenings."')],
    o('«إنّ لأهلك عليك حقّاً» (البخاري).', '"Your family has a right over you." (Bukhari)')),

  C('c04', o('سامي وريم', 'Sami & Reem'), ['appreciation', 'roles'], ['defensiveness', 'criticism'], ['attack'],
    o('كلانا يفعل أكثر', 'We both do more'),
    o('سامي يعمل ساعاتٍ طويلة، وريم تدير البيت والأولاد وتعمل نصف دوام. في كل خلاف يبدأ العدّ: «أنا أفعل كذا وكذا». كلاهما صادق، وكلاهما يرى كل ما يفعله، وجزءاً فقط مما يفعله الآخر.',
      'Sami works long hours; Reem runs the home and the kids and works part-time. Every argument turns into counting: "I do this and this." Both are telling the truth — each sees everything they do, and only part of what the other does.'),
    [o('يشعر أحدهما بالتعب فيشتكي', 'One feels exhausted and complains'), o('يسمع الآخر: «أنت لا تفعل شيئاً»', 'The other hears: "You do nothing"'), o('يردّ بقائمة ما يفعله', 'They answer with their own list'), o('يشعر الأول أنه لم يُرَ', 'The first feels unseen')],
    [o('كتب كلٌّ منهما ما يحمله من الجهد الخفيّ: التخطيط، والقلق، وكظم الغيظ.', 'Each wrote down the invisible load they carry: planning, worrying, holding back anger.'),
      o('قرأ كلٌّ منهما قائمة الآخر، واكتشف أشياء لم يكن يراها.', 'Each read the other\'s list and discovered things they had never seen.'),
      o('اتفقا على «شكراً لشيءٍ لم أكن أراه» مرةً كل أسبوع.', 'They agreed on one "thank you for something I didn\'t see" every week.')],
    o('﴿وَلَا تَنسَوُا الْفَضْلَ بَيْنَكُمْ﴾ (البقرة: ٢٣٧). و«من لا يشكر الناس لا يشكر الله» (الترمذي).', '"And do not forget graciousness between you" (2:237). "Whoever does not thank people does not thank Allah." (Tirmidhi)')),

  C('c05', o('طارق وأسماء', 'Tareq & Asmaa'), ['roles'], ['criticism', 'defensiveness'], ['pursue', 'withdraw'],
    o('«أنا أساعدك»', '"But I help you"'),
    o('أسماء تعمل دواماً كاملاً وتحمل معظم أعمال البيت. طارق «يساعد حين يُطلب منه». تشعر أسماء أنها مديرة البيت وحدها: تتذكّر وتخطّط وتطلب. ويشعر طارق أنه يُنتقد رغم أنه يساعد.',
      'Asmaa works full-time and carries most of the housework. Tareq "helps when asked". Asmaa feels like the home\'s only manager: she remembers, plans, and asks. Tareq feels criticised even though he helps.'),
    [o('تطلب أسماء للمرة الثالثة', 'Asmaa asks for the third time'), o('يشعر طارق بالانتقاد', 'Tareq feels criticised'), o('يساعد متأخراً أو على مضض', 'He helps late or reluctantly'), o('تشعر أنها وحدها تحمل البيت', 'She feels she carries the home alone')],
    [o('انتقلا من «المساعدة» إلى «الملكيّة»: تولّى طارق مهمتين كاملتين، بما فيها تذكّرهما.', 'They moved from "helping" to "owning": Tareq took two tasks completely — including remembering them.'),
      o('تركت أسماء طريقة التنفيذ له دون تصحيح.', 'Asmaa let him do them his way, without correcting.'),
      o('تذكّرا معاً هدي النبي ﷺ في البيت.', 'Together they remembered the Prophet\'s ﷺ way at home.')],
    o('سُئلت عائشة: ما كان النبي ﷺ يصنع في بيته؟ قالت: «كان يكون في مهنة أهله» (البخاري).', 'Aisha was asked what the Prophet ﷺ did at home. She said: "He used to serve his family." (Bukhari)')),

  C('c06', o('بلال وأمل', 'Bilal & Amal'), ['words'], ['contempt', 'stonewalling'], ['attack', 'withdraw'],
    o('«اهدئي، أنتِ تبالغين»', '"Calm down, you\'re overreacting"'),
    o('بدأ الأمر بشيءٍ صغير. قال بلال: «اهدئي، أنتِ تبالغين». شعرت أمل أنها صُغّرت فرفعت صوتها، فخرج بلال من البيت دون كلمة. عاد بعد ساعتين وكأن شيئاً لم يكن، وبقي الجرح.',
      'It started with something small. Bilal said, "Calm down, you\'re overreacting." Amal felt belittled and raised her voice, and Bilal left the house without a word. He came back two hours later as if nothing had happened — and the hurt stayed.'),
    [o('يستخفّ بلال بمشاعرها', 'Bilal dismisses her feelings'), o('ترفع أمل صوتها', 'Amal raises her voice'), o('يغادر بلال دون كلمة', 'Bilal leaves without a word'), o('يعودان وكأن شيئاً لم يكن… ويبقى الجرح', 'They carry on as if nothing happened… and the hurt stays')],
    [o('ألغيا عبارة «أنت تبالغ» واستبدلاها بـ«ساعدني أفهم».', 'They dropped "you\'re overreacting" and replaced it with "help me understand".'),
      o('صار الخروج مُعلَناً بموعد عودة: «سأعود بعد عشرين دقيقة».', 'Leaving became announced, with a return time: "I\'ll be back in twenty minutes."'),
      o('بعد العودة: عشر دقائق لإكمال الحديث بهدوء، لا لتجاهله.', 'After returning: ten minutes to finish the conversation calmly — not to skip it.')],
    o('«ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب» (متفق عليه).', '"The strong one is not the one who overcomes others, but the one who controls himself when angry." (Bukhari & Muslim)')),

  C('c07', o('مازن ودعاء', 'Mazen & Duaa'), ['closeness'], ['stonewalling', 'criticism'], ['pursue', 'withdraw'],
    o('بعد الطفل الأول', 'After the first baby'),
    o('بعد ولادة طفلهما ابتعدا. مازن يشعر أنه مرفوض، فيعبس ويصمت. دعاء مُنهكة، وتشعر أنها صارت «أمّاً» فقط ولم يعد أحد يراها، ويثقلها شعورٌ بالذنب والضغط.',
      'After their baby was born they drifted apart. Mazen feels rejected, so he sulks and goes quiet. Duaa is exhausted, feels she has become "only a mother" whom nobody sees anymore, and carries guilt and pressure.'),
    [o('يشعر مازن بالرفض', 'Mazen feels rejected'), o('يعبس ويصمت', 'He sulks and goes quiet'), o('تشعر دعاء بالضغط والذنب', 'Duaa feels pressure and guilt'), o('تبتعد أكثر', 'She pulls further away')],
    [o('تحدّثا عن القرب خارج غرفة النوم: عناقٌ طويل عند الباب، ولمسةٌ بلا مطالب.', 'They talked about closeness outside the bedroom: a long hug at the door, touch with no demands.'),
      o('تولّى مازن ليلتين في الأسبوع مع الطفل لتنام دعاء.', 'Mazen took two nights a week with the baby so Duaa could sleep.'),
      o('قال كلٌّ منهما حاجته بلطف، دون لوم.', 'Each said what they needed, gently and without blame.')],
    o('﴿هُنَّ لِبَاسٌ لَّكُمْ وَأَنتُمْ لِبَاسٌ لَّهُنَّ﴾ (البقرة: ١٨٧). سترٌ ودفءٌ وقربٌ من الطرفين.', '"They are a garment for you and you are a garment for them" (2:187). Covering, warmth and closeness — from both sides.')),

  C('c08', o('حسن وسارة', 'Hassan & Sarah'), ['kids'], ['criticism', 'defensiveness'], ['attack'],
    o('أمام الأولاد', 'In front of the children'),
    o('تمنع سارة ابنهما من شيء، فيقول حسن أمامه: «اتركيه، إنه طفل». تشعر سارة أن كلمتها مُحيت. ويشعر حسن أنها قاسية، ويخاف أن يكبر ابنه وهو يخاف من أهله.',
      'Sarah says no to their son, and Hassan says in front of him: "Leave him, he\'s just a child." Sarah feels her word has been erased. Hassan feels she\'s harsh, and fears his son will grow up afraid of his parents.'),
    [o('تضع سارة حدّاً', 'Sarah sets a limit'), o('يلغيه حسن أمام الطفل', 'Hassan overrides it in front of the child'), o('تنتقد سارة أسلوبه', 'Sarah criticises his parenting'), o('يدافع حسن ويتّهمها بالقسوة', 'Hassan defends and calls her harsh')],
    [o('لا خلاف أمام الأولاد؛ الحديث لاحقاً على انفراد.', 'No disagreeing in front of the kids; talk later, in private.'),
      o('قال كلٌّ منهما ما يخاف منه: هو من الخوف، وهي من الفوضى.', 'Each named their fear: his of fear, hers of chaos.'),
      o('اتفقا على ثلاث قواعد للبيت يقفان خلفها معاً.', 'They agreed on three house rules they both stand behind.')],
    o('«كلّكم راعٍ وكلّكم مسؤولٌ عن رعيّته» (متفق عليه).', '"Each of you is a shepherd, and each of you is responsible for his flock." (Bukhari & Muslim)')),

  C('c09', o('إياد ورنا', 'Iyad & Rana'), ['faith'], ['criticism', 'contempt'], ['pursue', 'withdraw'],
    o('الموعظة التي أبعدت', 'The reminder that pushed away'),
    o('يشعر إياد أنه مسؤول عن إيمان البيت، فيذكّر رنا بالصلاة كل يوم بنبرة المعلّم. تشعر رنا أنها تُحاكَم، فتبتعد عن الحديث في الدين أصلاً. كلاهما يحبّ الله، وكلاهما شعر أنه لم يُفهم.',
      'Iyad feels responsible for the faith of the home, so he reminds Rana about prayer every day in a teacher\'s tone. Rana feels judged, and stops talking about faith at all. Both love Allah — and both felt misunderstood.'),
    [o('يذكّر إياد بنبرةٍ عالية', 'Iyad reminds in a lecturing tone'), o('تشعر رنا بالمحاكمة', 'Rana feels judged'), o('تنسحب من الحديث', 'She withdraws from the subject'), o('يقلق إياد أكثر فيُلِحّ', 'Iyad worries more and pushes')],
    [o('استبدلا الموعظة بالدعوة: صلاة مشتركة أحياناً، بلا محاضرات.', 'They replaced the lecture with an invitation: praying together sometimes, no sermons.'),
      o('شارك كلٌّ منهما ما يعنيه الإيمان له، دون تقييم.', 'Each shared what faith means to them, without judging.'),
      o('بدأ إياد يذكر ما يحبّه في دين رنا.', 'Iyad began noticing what he admires in Rana\'s faith.')],
    o('«يسّروا ولا تعسّروا، وبشّروا ولا تنفّروا» (متفق عليه).', '"Make things easy, not hard; give good news, and do not drive people away." (Bukhari & Muslim)')),

  C('c10', o('زياد وهالة', 'Ziad & Hala'), ['trust'], ['criticism', 'defensiveness'], ['pursue', 'withdraw'],
    o('الهاتف المقلوب على الطاولة', 'The phone turned face-down'),
    o('لاحظت هالة أن زياد يقلب هاتفه، ويتحدّث مع زميلةٍ في وقتٍ متأخر. صارت تتفقّد هاتفه وتسأل بنبرة اتهام. شعر زياد أنه مُتَّهم، فأخفى أكثر. الخوف عندها يولّد الاتهام، والاتهام عنده يولّد الإخفاء.',
      'Hala noticed Ziad turning his phone face-down and chatting late with a female colleague. She began checking his phone and asking in an accusing tone. Ziad felt accused, so he hid more. Her fear fed accusation; his feeling accused fed hiding.'),
    [o('تخاف هالة', 'Hala is afraid'), o('تسأل بنبرة اتهام وتتفقّد', 'She accuses and checks'), o('يشعر زياد بالاتهام', 'Ziad feels accused'), o('يخفي أكثر، فيزداد خوفها', 'He hides more, so her fear grows')],
    [o('قدّم زياد الشفافية طوعاً، لا تحت الاتهام.', 'Ziad offered transparency voluntarily, not under accusation.'),
      o('تكلّمت هالة عن خوفها، لا عن تهمة.', 'Hala spoke about her fear, not about an accusation.'),
      o('اتفقا معاً على حدود التواصل في العمل وعلى الإنترنت.', 'They agreed together on boundaries for work and online contact.')],
    o('﴿اجْتَنِبُوا كَثِيرًا مِّنَ الظَّنِّ﴾ (الحجرات: ١٢)، والأمانة بين الزوجين تُحفَظ من الطرفين.', '"Avoid much suspicion" (49:12) — and trust between spouses is guarded from both sides.')),

  C('c11', o('كريم وياسمين', 'Kareem & Yasmin'), ['promises'], ['criticism', 'defensiveness', 'contempt'], ['attack'],
    o('«سأكون هناك في السابعة»', '"I\'ll be there at seven"'),
    o('يعد كريم ويتأخّر، أو ينسى. تقول ياسمين: «أنت لا تفي بكلمتك أبداً». يشعر كريم أن لا شيء مما يفعله يكفي، فيدافع أو يحوّلها إلى نكتة، فتشعر أنها ليست مهمّة.',
      'Kareem promises and then runs late, or forgets. Yasmin says, "You never keep your word." Kareem feels nothing he does is ever enough, so he defends or turns it into a joke — and she feels unimportant.'),
    [o('يتأخّر كريم', 'Kareem is late'), o('تقول ياسمين «أبداً»', 'Yasmin says "never"'), o('يدافع أو يسخر', 'He defends or jokes it off'), o('تشعر أنها ليست أولوية', 'She feels she isn\'t a priority')],
    [o('صار كريم يَعِد بأقلّ، ويفي بما يَعِد.', 'Kareem started promising less — and keeping what he promised.'),
      o('رسالةٌ قصيرة حين يتأخّر: «سأتأخّر ٢٠ دقيقة، آسف».', 'A short text when late: "Running 20 minutes late, sorry."'),
      o('صارت ياسمين تلاحظ حين يفي، وتقول ذلك.', 'Yasmin started noticing when he kept his word — and saying so.')],
    o('﴿وَأَوْفُوا بِالْعَهْدِ ۖ إِنَّ الْعَهْدَ كَانَ مَسْئُولًا﴾ (الإسراء: ٣٤).', '"And fulfil every commitment — commitments will be asked about" (17:34).')),

  C('c12', o('رامي ولينا', 'Rami & Lina'), ['inlaws', 'trust'], ['criticism', 'stonewalling'], ['pursue', 'withdraw'],
    o('أسرارنا عند أمها', 'Our secrets at her mother\'s'),
    o('بعد كل خلاف تتصل لينا بأمها وتحكي التفاصيل. يشعر رامي أن بيته مكشوف، فيرفض الحديث. تشعر لينا أن من الطبيعي أن تطلب السند، وأن رامي لا يسمعها أصلاً، فتتصل أكثر.',
      'After every argument Lina calls her mother and tells her the details. Rami feels his home is exposed, so he refuses to talk. Lina feels it\'s natural to seek support — and that Rami doesn\'t listen anyway — so she calls more.'),
    [o('يقع الخلاف', 'An argument happens'), o('تحكي لينا لأمها', 'Lina tells her mother'), o('يشعر رامي بالانكشاف فينغلق', 'Rami feels exposed and shuts down'), o('تحتاج لينا سنداً فتتصل أكثر', 'Lina needs support and calls more')],
    [o('اتفقا على ما يبقى داخل البيت.', 'They agreed on what stays inside the home.'),
      o('اختارت لينا شخصاً واحداً موثوقاً (أو مستشاراً) بدل الجميع.', 'Lina chose one trusted person (or a counsellor) instead of everyone.'),
      o('صار رامي أول من تأتي إليه، لأنه صار يسمع.', 'Rami became the first person she comes to — because he started listening.')],
    o('﴿فَابْعَثُوا حَكَمًا مِّنْ أَهْلِهِ وَحَكَمًا مِّنْ أَهْلِهَا﴾ (النساء: ٣٥). إشراك الأهل في القرآن منظَّمٌ، عادل، ومن الطرفين معاً.', '"Appoint an arbiter from his family and an arbiter from hers" (4:35). In the Qur\'an, involving family is structured, fair, and from both sides together.')),

  C('c13', o('آدم ورشا', 'Adam & Rasha'), ['closeness', 'phone', 'appreciation'], ['stonewalling'], ['withdraw', 'appease'],
    o('لا نتشاجر… ولا نتكلّم', 'We don\'t fight… we just don\'t talk'),
    o('لا صراخ في بيت آدم ورشا. كلٌّ منهما يتجنّب الخلاف ويتنازل بسرعة. لكن المسافة كبرت بهدوء، حتى صارا كزميلي سكن مهذّبين. ما لم يُقَل تراكم.',
      'There is no shouting in Adam and Rasha\'s home. Each avoids conflict and gives in quickly. But the distance grew quietly, until they were like polite roommates. What went unsaid piled up.'),
    [o('ينزعج أحدهما ولا يقول', 'One is upset and says nothing'), o('يتنازل ليحفظ الهدوء', 'They give in to keep the peace'), o('يتراكم الصمت', 'The silence piles up'), o('تكبر المسافة بهدوء', 'The distance quietly grows')],
    [o('عشر دقائق كل يوم: «كيف حالك حقاً؟» بلا هواتف.', 'Ten minutes every day: "How are you, really?" — no phones.'),
      o('قال كلٌّ منهما شيئاً صغيراً صادقاً كان يؤجّله.', 'Each said one small, honest thing they had been putting off.'),
      o('طقوسٌ صغيرة مشتركة: قهوة الصباح، ونزهة الجمعة.', 'Small shared rituals: morning coffee, a Friday walk.')],
    o('﴿وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً﴾ (الروم: ٢١). المودّة تُسقى كل يوم.', '"…and He placed between you affection and mercy" (30:21). Affection is watered daily.')),
];

// Transparent matching: same topic, same horsemen, same movement. Returns [{ case, score, why }].
export function matchCases({ topic, horsemen = [], pattern } = {}, limit = 3) {
  return CASES.map((c) => {
    const why = [];
    let score = 0;
    if (topic && c.topics.includes(topic)) { score += 3; why.push('topic'); }
    const h = horsemen.filter((x) => c.horsemen.includes(x));
    if (h.length) { score += 2 * h.length; why.push('horsemen'); }
    if (pattern && c.patterns.includes(pattern)) { score += 2; why.push('pattern'); }
    return { case: c, score, why, horsemen: h };
  }).sort((a, b) => b.score - a.score || a.case.id.localeCompare(b.case.id)).slice(0, limit);
}

// ───────────────────────── Understanding each other (two-sided, revealed together) ─────────────────────────

// A menu, not a "language": everyone needs all five, in different amounts.
export const LOVE_MENU = [
  { id: 'words', icon: '💬', ...o('كلماتٌ تُطمئن', 'Words that reassure'),
    example: o('كان ﷺ ينادي عائشة: «يا عائش» (البخاري).', 'He ﷺ called Aisha by a tender nickname: "Ya A\'ish" (Bukhari).'),
    tryIt: o('{u:قل|قولي} لـ{pn} جملة تقديرٍ محدّدة عن شيءٍ {p:فعله|فعلته} هذا الأسبوع.', 'Tell {pn} one specific thing you appreciated this week.') },
  { id: 'time', icon: '⏳', ...o('وقتٌ حاضر', 'Present time'),
    example: o('سابق النبي ﷺ عائشة (أبو داود).', 'The Prophet ﷺ raced Aisha (Abu Dawud).'),
    tryIt: o('عشرون دقيقة مع {pn} بلا هواتف، على ما {p:يحبّه|تحبّه}.', 'Twenty phone-free minutes with {pn}, doing something they enjoy.') },
  { id: 'gifts', icon: '🎁', ...o('لفتةٌ تقول: تذكّرتُك', 'A gesture that says "I thought of you"'),
    example: o('«تهادَوا تحابّوا» (الأدب المفرد).', '"Exchange gifts and you will love one another." (al-Adab al-Mufrad)'),
    tryIt: o('شيءٌ صغير لا يكلّف كثيراً، لكنه يقول: كنتَ في بالي.', 'Something small that costs little but says: you were on my mind.') },
  { id: 'help', icon: '🧺', ...o('مساعدةٌ تخفّف الحِمل', 'Help that lightens the load'),
    example: o('«كان يكون في مهنة أهله» (البخاري).', '"He used to serve his family." (Bukhari)'),
    tryIt: o('{u:خذ|خذي} عن {pn} مهمةً كاملة هذا الأسبوع، دون أن {p:يطلب|تطلب}.', 'Take one whole task off {pn}\'s plate this week, without being asked.') },
  { id: 'close', icon: '🤍', ...o('قربٌ ولمسةٌ حانية', 'Closeness and gentle touch'),
    example: o('كان ﷺ يشرب من موضع فم عائشة من الإناء (مسلم).', 'He ﷺ drank from the very spot where Aisha had drunk (Muslim).'),
    tryIt: o('عناقٌ طويل عند الوداع واللقاء، بلا مناسبة.', 'A long hug when leaving and returning — for no reason.') },
];
export const LOVE_BY_ID = Object.fromEntries(LOVE_MENU.map((l) => [l.id, l]));

// Load & roles: who carries it now, and who should. Reveals the >100% effect and the
// "unfinished transition" — the topics worth a shura conversation.
export const LOAD_ITEMS = [
  { id: 'earn', kind: 'visible', ...o('الكسب والرزق', 'Earning the income') },
  { id: 'bills', kind: 'visible', ...o('إدارة المال والفواتير', 'Managing money & bills') },
  { id: 'cook', kind: 'visible', ...o('الطبخ', 'Cooking') },
  { id: 'clean', kind: 'visible', ...o('التنظيف والغسيل', 'Cleaning & laundry') },
  { id: 'shop', kind: 'visible', ...o('مشتريات البيت', 'Household shopping') },
  { id: 'kids', kind: 'visible', ...o('رعاية الأولاد اليومية', 'Daily care of the children') },
  { id: 'plan', kind: 'invisible', ...o('التخطيط للأسبوع والمواعيد', 'Planning the week & appointments') },
  { id: 'notice', kind: 'invisible', ...o('الانتباه لما يحتاجه البيت قبل أن يُطلب', 'Noticing what home needs before anyone asks') },
  { id: 'family', kind: 'invisible', ...o('تذكّر مناسبات العائلة وواجباتها', 'Remembering family occasions & duties') },
  { id: 'worry', kind: 'invisible', ...o('القلق على المال والمستقبل', 'Worrying about money & the future') },
  { id: 'school', kind: 'invisible', ...o('متابعة دراسة الأولاد وصحتهم', 'Following the kids\' school & health') },
  { id: 'mood', kind: 'invisible', ...o('تهدئة التوتر والجوّ العام في البيت', 'Calming tension — the mood of the home') },
  { id: 'restraint', kind: 'invisible', ...o('كظم الغيظ للحفاظ على الهدوء', 'Holding back anger to keep the peace') },
  { id: 'faith', kind: 'invisible', ...o('الحياة الإيمانية في البيت', 'The faith life of the home') },
];
export const LOAD_WHO = ['me', 'both', 'them', 'na'];

// A private self-reflection inspired by Gottman's research — not a diagnostic test.
// 1 = rarely … 4 = almost always.
export const STYLE_ITEMS = [
  { id: 's1', h: 'criticism', ...o('في الخلاف أقول «أنت دائماً…» أو «أنت أبداً…».', 'In a disagreement I say "You always…" or "You never…".') },
  { id: 's2', h: 'criticism', ...o('أتكلّم عن طبع {pn} بدل الموقف نفسه.', 'I talk about {pn}\'s character instead of the situation itself.') },
  { id: 's3', h: 'criticism', ...o('أفتح موضوع المشكلة وأنا {u:غاضب|غاضبة}.', 'I bring up a problem while I\'m still angry.') },
  { id: 's4', h: 'contempt', ...o('أستعمل السخرية أو التهكّم حين أنزعج.', 'I use sarcasm or mockery when I\'m upset.') },
  { id: 's5', h: 'contempt', ...o('أتنهّد باستخفاف أو أدير عينيّ وأنا أسمع {pn}.', 'I sigh dismissively or roll my eyes while {pn} is talking.') },
  { id: 's6', h: 'contempt', ...o('أشعر في داخلي أنني أفضل من {pn} في هذه النقطة.', 'Inside, I feel I\'m better than {pn} on this point.') },
  { id: 's7', h: 'defensiveness', ...o('حين {p:يشتكي|تشتكي} {pn}، أردّ فوراً بشكوى مقابلة.', 'When {pn} complains, I immediately answer with a complaint of my own.') },
  { id: 's8', h: 'defensiveness', ...o('أشرح لماذا لم يكن خطئي قبل أن أفهم ما {p:يقصده|تقصده}.', 'I explain why it wasn\'t my fault before I understand what they mean.') },
  { id: 's9', h: 'defensiveness', ...o('أشعر أنني الضحية في معظم خلافاتنا.', 'I feel I\'m the victim in most of our arguments.') },
  { id: 's10', h: 'stonewalling', ...o('أصمت أو أنشغل بالهاتف حتى ينتهي الكلام.', 'I go silent or get busy with my phone until the talk is over.') },
  { id: 's11', h: 'stonewalling', ...o('أغادر الغرفة دون أن أقول متى سأعود.', 'I leave the room without saying when I\'ll be back.') },
  { id: 's12', h: 'stonewalling', ...o('أشعر أن جسدي «يغلي» فلا أستطيع التفكير.', 'My body feels like it\'s "boiling" and I can\'t think.') },
  { id: 'p1', h: 'pursue', ...o('أحتاج أن نحلّ الخلاف الآن، ولا أحتمل التأجيل.', 'I need us to resolve it now — I can\'t stand postponing.') },
  { id: 'p2', h: 'withdraw', ...o('أحتاج وقتاً وحدي قبل أن أستطيع الكلام.', 'I need time alone before I\'m able to talk.') },
];
export const STYLE_SCALE = [
  o('نادراً', 'Rarely'), o('أحياناً', 'Sometimes'), o('كثيراً', 'Often'), o('غالباً دائماً', 'Almost always'),
];

// Relationship pulse — the 3-item Kansas Marital Satisfaction scale (Schumm et al., 1986), 1–7.
// Private: only the owner ever sees their own trend.
export const PULSE_ITEMS = [
  o('ما مدى رضاك عن زواجك؟', 'How satisfied are you with your marriage?'),
  o('ما مدى رضاك عن {pn} {p:زوجاً|زوجةً}؟', 'How satisfied are you with {pn} as your spouse?'),
  o('ما مدى رضاك عن علاقتك بـ{pn}؟', 'How satisfied are you with your relationship with {pn}?'),
];
export const PULSE_ENDS = [o('غير {u:راضٍ|راضية} إطلاقاً', 'Not at all satisfied'), o('{u:راضٍ|راضية} جداً', 'Extremely satisfied')];

// ───────────────────────── Validation (shared by server and client) ─────────────────────────

const str = (v) => (typeof v === 'string' ? v.trim().slice(0, TEXT_MAX) : '');
const subset = (arr, allowed, max = 6) => (Array.isArray(arr) ? [...new Set(arr.filter((x) => allowed.has(x)))].slice(0, max) : []);
const FEEL_IDS = new Set(FEELINGS.map((f) => f.id));
const NEED_IDS = new Set(NEEDS.map((f) => f.id));

// The shared part of a mirror: only the sections its author ticked.
export function cleanShare(input) {
  const out = {};
  if (!input || typeof input !== 'object') return null;
  if (str(input.facts)) out.facts = str(input.facts);
  const feelings = subset(input.feelings, FEEL_IDS);
  const needs = subset(input.needs, NEED_IDS);
  if (feelings.length || needs.length) { out.feelings = feelings; out.needs = needs; }
  if (str(input.story)) out.story = str(input.story);
  if (str(input.part)) out.part = str(input.part);
  if (str(input.ask)) out.ask = str(input.ask);
  return Object.keys(out).length ? out : null;
}

export const EXERCISE_KINDS = ['love', 'load'];
export function cleanExercise(kind, input) {
  if (!input || typeof input !== 'object') return null;
  if (kind === 'love') {
    const mine = {};
    for (const l of LOVE_MENU) {
      const v = Number(input.mine?.[l.id]);
      if (!Number.isInteger(v) || v < 1 || v > 5) return null;
      mine[l.id] = v;
    }
    const guess = subset(input.guess, new Set(LOVE_MENU.map((l) => l.id)), 2);
    if (guess.length !== 2) return null;
    return { mine, guess };
  }
  if (kind === 'load') {
    const now = {}; const ideal = {};
    for (const it of LOAD_ITEMS) {
      const n = input.now?.[it.id];
      if (!LOAD_WHO.includes(n)) return null;
      now[it.id] = n;
      if (n !== 'na') {
        const i = input.ideal?.[it.id];
        if (!['me', 'both', 'them'].includes(i)) return null;
        ideal[it.id] = i;
      }
    }
    return { now, ideal };
  }
  return null;
}

// From my frame to my spouse's frame and back: their "me" is my "them".
export const flipWho = (w) => (w === 'me' ? 'them' : w === 'them' ? 'me' : w);
