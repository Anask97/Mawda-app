// Mawadda content bank — shared by server (selection) and client (rendering).
//
// Template tokens (rendered per viewer by shared/render.js):
//   {pn}            partner's name          {un}  viewer's own name
//   {u:masc|fem}    form chosen by the VIEWER's gender (who is reading)
//   {p:masc|fem}    form chosen by the PARTNER's gender (who is being talked about)
//
// Every item is bilingual. Nothing here is ever sent to an AI or rewritten by one.

export const CHAPTER_SIZE = 5; // evenings-together needed to complete a chapter

export const CHAPTERS = [
  {
    id: 'communication', icon: '🕊️',
    ar: 'التواصل', en: 'Communication',
    subAr: 'أن نُصغي لبعضنا حقاً', subEn: 'Learning to truly hear each other',
    sequence: ['guess', 'quickfire', 'scenario', 'appreciation', 'guess'],
  },
  {
    id: 'knowing', icon: '🔍',
    ar: 'نتعارف من جديد', en: 'Knowing Each Other',
    subAr: 'فضولٌ لا ينتهي تجاه من نحب', subEn: 'Endless curiosity about the one you love',
    sequence: ['guess', 'memory', 'quickfire', 'guess', 'dua'],
  },
  {
    id: 'appreciation', icon: '🎁',
    ar: 'الامتنان', en: 'Appreciation',
    subAr: 'أن نرى الجميل ونقوله', subEn: 'Seeing the good — and saying it',
    sequence: ['appreciation', 'guess', 'memory', 'quickfire', 'appreciation'],
  },
  {
    id: 'family', icon: '🏡',
    ar: 'الأهل والحدود', en: 'In-laws & Boundaries',
    subAr: 'برٌّ بالأهل، وبيتٌ له حرمته', subEn: 'Honoring family, protecting home',
    sequence: ['scenario', 'guess', 'quickfire', 'scenario', 'dua'],
  },
  {
    id: 'challenges', icon: '⛰️',
    ar: 'حين تشتدّ الأيام', en: 'Facing Challenges',
    subAr: 'فريقٌ واحد في وجه المشكلة', subEn: 'One team against the problem',
    sequence: ['scenario', 'guess', 'appreciation', 'memory', 'scenario'],
  },
  {
    id: 'spark', icon: '✨',
    ar: 'شرارة المودّة', en: 'Keeping the Spark',
    subAr: 'مرحٌ ولطفٌ ولفتاتٌ صغيرة', subEn: 'Play, tenderness and small gestures',
    sequence: ['guess', 'quickfire', 'memory', 'appreciation', 'guess'],
  },
  {
    id: 'faith', icon: '🌙',
    ar: 'إيمانٌ يجمعنا', en: 'Faith Together',
    subAr: 'بيتٌ يقرّبنا إلى الله', subEn: 'A home that draws us closer to Allah',
    sequence: ['dua', 'guess', 'memory', 'quickfire', 'dua'],
  },
];

export const OPEN_GARDEN = {
  id: 'open', icon: '🌿', ar: 'الحديقة المفتوحة', en: 'The Open Garden',
  subAr: 'كل الفصول، ممزوجةً كل مساء', subEn: 'Every chapter, mixed fresh each evening',
};

export const ROUND_TYPES = {
  guess:        { ar: 'خمّنّي',            en: 'Guess Me',        icon: '💭' },
  quickfire:    { ar: 'هذا أم ذاك؟',        en: 'This or That',    icon: '⚡' },
  scenario:     { ar: 'ماذا لو…؟',          en: 'Scenario Card',   icon: '🃏' },
  memory:       { ar: 'دروب الذكريات',      en: 'Memory Lane',     icon: '📜' },
  appreciation: { ar: 'هدية امتنان',        en: 'Appreciation Toss', icon: '🎁' },
  dua:          { ar: 'تبادل الدعاء',       en: 'Du\'a Exchange',  icon: '🤲' },
};

const o = (ar, en) => ({ ar, en });

// ───────────────────────────── GUESS ME ─────────────────────────────
// opts present → pick-one (auto-match). No opts → open answer, the author
// themselves says whether the guess about them landed.
const GUESS = [
  // Communication
  { id: 'g01', ch: 'communication',
    ar: 'ما الشيء الصغير الذي {p:يفعله|تفعله} {pn} ويُشعرك بالحب؟',
    en: 'What\'s one small thing {pn} does that makes you feel loved?' },
  { id: 'g02', ch: 'communication',
    ar: 'ما الشيء الذي {u:تتمنى|تتمنين} أن {p:يسألك|تسألك} {pn} عنه أكثر؟',
    en: 'What\'s one thing you wish {pn} asked you about more often?' },
  { id: 'g03', ch: 'communication',
    ar: 'حين يُزعجك أمرٌ ما، ما الذي {u:تحتاجه|تحتاجينه} أولاً؟',
    en: 'When something\'s bothering you, what do you need first?',
    opts: [o('حضنٌ قبل أي كلام', 'A hug before any words'), o('أن يُصغى إليّ دون نصائح', 'To be listened to — no advice'),
      o('قليلٌ من الوقت وحدي', 'A little time alone'), o('أن نحلّها معاً', 'To solve it together')] },
  { id: 'g04', ch: 'communication',
    ar: 'ما أفضل وقتٍ لحديثٍ جادّ معك؟',
    en: 'What\'s the best time for a serious talk with you?',
    opts: [o('صباحاً مع القهوة', 'Morning, over coffee'), o('بعد الغداء', 'After lunch'),
      o('مساءً حين يهدأ البيت', 'Evening, once the house is calm'), o('آخر الليل، جنباً إلى جنب', 'Late at night, side by side')] },
  // Knowing each other
  { id: 'g05', ch: 'knowing',
    ar: 'ماذا كان انطباعك الأول عن {pn} حين التقيتما؟',
    en: 'What did you think of {pn} the first time you met?' },
  { id: 'g06', ch: 'knowing',
    ar: 'يوم الجمعة المثالي بالنسبة لك هو…',
    en: 'Your perfect Friday looks like…',
    opts: [o('غداءٌ عائلي يطول لساعات', 'A family lunch that lasts for hours'), o('رحلةٌ خارج المدينة', 'A trip out of the city'),
      o('البقاء في البيت بلا أي خطط', 'Staying home, no plans at all'), o('لقاء الأصدقاء', 'Seeing friends')] },
  { id: 'g07', ch: 'knowing',
    ar: 'ما ذكرى من طفولتك ما زالت تُضحكك؟',
    en: 'What\'s a childhood memory that still makes you smile?' },
  { id: 'g08', ch: 'knowing',
    ar: 'لو كان لديك عصرٌ كاملٌ لنفسك فقط، ماذا {u:تفعل|تفعلين}؟',
    en: 'A whole free afternoon, just for you. What do you do?',
    opts: [o('أنام… أخيراً', 'Sleep — finally'), o('أقرأ أو أتعلّم شيئاً', 'Read or learn something'),
      o('أطبخ طبقاً جديداً', 'Cook something new'), o('أخرج للمشي', 'Go out walking')] },
  { id: 'g09', ch: 'knowing',
    ar: 'ما الحلم الذي لم {u:تقله|تقوليه} بصوتٍ عالٍ كثيراً؟',
    en: 'What\'s a dream you haven\'t said out loud much?' },
  { id: 'g10', ch: 'knowing',
    ar: 'طعامك المفضّل بعد يومٍ طويل؟',
    en: 'Your comfort food after a long day?',
    opts: [o('شيءٌ كانت تطبخه أمي', 'Something my mother used to make'), o('أي طبقٍ فيه أرز', 'Anything with rice'),
      o('شيءٌ حلو', 'Something sweet'), o('بسيط: خبزٌ وجبنةٌ وشاي', 'Simple — bread, cheese and tea')] },
  // Appreciation
  { id: 'g11', ch: 'appreciation',
    ar: 'متى {u:شعرتَ|شعرتِ} خلال الشهر الماضي أن {pn} {p:يساندك|تساندك} أكثر من أي وقت؟',
    en: 'When in the last month did you feel most supported by {pn}?' },
  { id: 'g12', ch: 'appreciation',
    ar: 'ما الصفة في {pn} التي {u:تُعجَب|تُعجَبين} بها بصمت؟',
    en: 'What\'s a quality in {pn} that you quietly admire?' },
  { id: 'g13', ch: 'appreciation',
    ar: 'أي نوعٍ من الشكر يصل إلى قلبك أعمق؟',
    en: 'Which kind of thank-you lands deepest for you?',
    opts: [o('كلماتٌ تُقال بصوتٍ مسموع', 'Words said out loud'), o('مفاجأةٌ صغيرة', 'A small surprise'),
      o('مساعدةٌ دون أن أطلب', 'Help without me asking'), o('حضنٌ طويلٌ دافئ', 'A long, warm hug')] },
  { id: 'g14', ch: 'appreciation',
    ar: 'ما الشيء الذي {p:يفعله|تفعله} {pn} ولا يلاحظه أحد… سواك؟',
    en: 'What does {pn} do that nobody else notices — but you do?' },
  // Family
  { id: 'g15', ch: 'family',
    ar: 'في التجمّعات العائلية الكبيرة، {u:تكون|تكونين} غالباً…',
    en: 'At big family gatherings, you\'re usually…',
    opts: [o('في المطبخ أساعد', 'In the kitchen, helping'), o('مع الأطفال', 'With the kids'),
      o('في حديثٍ طويل مع الكبار', 'Deep in talk with the elders'), o('أعدّ الدقائق بهدوء 😄', 'Quietly counting the minutes 😄')] },
  { id: 'g16', ch: 'family',
    ar: 'ما التقليد العائلي من طفولتك الذي {u:تتمنى|تتمنين} أن يكون في بيتنا؟',
    en: 'What\'s one tradition from your childhood you\'d love our home to have?' },
  { id: 'g17', ch: 'family',
    ar: 'كم مرةً تبدو زيارة الأهل مناسبةً لك؟',
    en: 'How often feels right for family visits?',
    opts: [o('كل أسبوع — أمرٌ مقدّس', 'Every week — it\'s sacred'), o('كل أسبوعين', 'Every two weeks'),
      o('مرةً في الشهر، لكن زيارةٌ طويلة', 'Monthly, but long visits'), o('حين يأتي الأمر بشكلٍ طبيعي', 'Whenever it feels natural')] },
  { id: 'g18', ch: 'family',
    ar: 'ما الأمر في عائلتك الذي {u:تتمنى|تتمنين} أن {p:يفهمه|تفهمه} {pn} أكثر؟',
    en: 'What\'s something about your family you wish {pn} understood better?' },
  // Challenges
  { id: 'g19', ch: 'challenges',
    ar: 'بعد خلاف، ما الذي يُعيدك أسرع؟',
    en: 'After an argument, what brings you back fastest?',
    opts: [o('اعتذارٌ صادق', 'A sincere apology'), o('مزحةٌ خفيفة تكسر الجليد', 'A light joke to break the ice'),
      o('وقتٌ لأهدأ أولاً', 'Time to cool down first'), o('أن نتحدث حتى النهاية', 'Talking it all the way through')] },
  { id: 'g20', ch: 'challenges',
    ar: 'ما المرحلة الصعبة التي تجاوزتماها معاً {u:وتفخر|وتفخرين} بها؟',
    en: 'What\'s a hard season you two got through that you\'re proud of?' },
  { id: 'g21', ch: 'challenges',
    ar: 'حين {u:تكون|تكونين} تحت الضغط، {u:تميل|تميلين} إلى…',
    en: 'When you\'re stressed, you tend to…',
    opts: [o('الصمت', 'Go quiet'), o('الانشغال بالتنظيف أو الإصلاح', 'Get busy cleaning or fixing things'),
      o('الحاجة إلى الكلام', 'Need to talk it out'), o('شيءٍ من العصبية', 'Get a little short-tempered')] },
  { id: 'g22', ch: 'challenges',
    ar: 'ما الذي {p:يستطيع|تستطيع} {pn} فعله في أصعب أيامك، ويساعدك أكثر مما {p:يظن|تظن}؟',
    en: 'What can {pn} do on your hardest days that helps more than {p:he|she} knows?' },
  // Spark
  { id: 'g23', ch: 'spark',
    ar: 'سهرتكما المثالية معاً؟',
    en: 'Your idea of a perfect date night?',
    opts: [o('عشاءٌ في مكانٍ جديد', 'Dinner somewhere new'), o('مشوارٌ بالسيارة وحديثٌ طويل', 'A drive and a long talk'),
      o('نطبخ معاً في البيت', 'Cooking together at home'), o('نزهةٌ تحت النجوم', 'A walk under the stars')] },
  { id: 'g24', ch: 'spark',
    ar: 'ما الإطراء من {pn} الذي ما زلت {u:تتذكره|تتذكرينه}؟',
    en: 'What\'s a compliment from {pn} you still remember?' },
  { id: 'g25', ch: 'spark',
    ar: 'أي لفتةٍ صغيرة تُذيب قلبك أكثر؟',
    en: 'Which small gesture melts you the most?',
    opts: [o('رسالةٌ مخبّأة في مكانٍ غير متوقع', 'A note hidden somewhere unexpected'), o('أن نمسك أيدينا في الطريق', 'Holding hands while we walk'),
      o('أن يصلني الشاي دون أن أطلب', 'Tea brought to me without asking'), o('رسالةٌ في منتصف النهار', 'A message in the middle of the day')] },
  { id: 'g26', ch: 'spark',
    ar: 'ما اللحظة التي ضحكتَ فيها مع {pn} من قلبك أكثر من أي وقت؟',
    en: 'What moment made you laugh hardest with {pn}?' },
  // Faith
  { id: 'g27', ch: 'faith',
    ar: 'في أي عبادةٍ {u:تشعر|تشعرين} أنك أقرب إلى الله؟',
    en: 'In which act of worship do you feel closest to Allah?',
    opts: [o('قيام الليل في السكون', 'Night prayer in the quiet'), o('تلاوة القرآن', 'Reciting Quran'),
      o('الدعاء في السجود', 'Du\'a in sujood'), o('صدقة السرّ', 'Giving in secret')] },
  { id: 'g28', ch: 'faith',
    ar: 'ما الدعاء الذي {u:تتمنى|تتمنين} أن {p:يدعوه|تدعوه} {pn} لك هذا الأسبوع؟',
    en: 'What\'s a du\'a you\'d love {pn} to make for you this week?' },
  { id: 'g29', ch: 'faith',
    ar: 'ليالي رمضان في بيت أحلامك…',
    en: 'Ramadan nights in your dream home look like…',
    opts: [o('التراويح معاً', 'Taraweeh together'), o('مائدة إفطارٍ عامرة مع العائلة', 'A full iftar table with family'),
      o('سحورٌ هادئ لشخصين', 'A quiet suhoor for two'), o('عملٌ تطوعي معاً', 'Volunteering together')] },
  { id: 'g30', ch: 'faith',
    ar: 'ما العادة الإيمانية التي {u:تتمنى|تتمنين} أن نبنيها معاً؟',
    en: 'What\'s one habit of faith you\'d love us to build together?' },
];

// ───────────────────────────── QUICKFIRE ─────────────────────────────
// kind 'likely' → "Who's more likely…" (pick a person)
// kind 'tot'    → This or That (pick yours, guess theirs)
const L = (id, ch, ar, en) => ({ id, ch, kind: 'likely', ar, en });
const T = (id, ch, ar, en, a, b) => ({ id, ch, kind: 'tot', ar, en, a, b });
const QUICK = [
  L('q01', 'communication', 'مَن يعتذر أولاً؟', 'Who apologizes first?'),
  L('q02', 'spark', 'مَن الأقرب لأن يبكي في حفل زفاف؟', 'Who\'s more likely to cry at a wedding?'),
  L('q03', 'any', 'مَن يصمد أسبوعاً في القرية بلا هاتف؟', 'Who\'d survive a week in the village with no phone?'),
  L('q04', 'any', 'مَن ينام أولاً في منتصف الفيلم؟', 'Who falls asleep first during a movie?'),
  L('q05', 'appreciation', 'مَن يتذكّر المناسبات أكثر؟', 'Who remembers the special dates better?'),
  L('q06', 'any', 'مَن الطبّاخ الأمهر… بصراحة؟', 'Who\'s the better cook — honestly?'),
  L('q07', 'any', 'مَن يضيع حتى والخريطة مفتوحة؟', 'Who gets lost even with the map open?'),
  L('q08', 'any', 'مَن قد يتبنّى كل قطةٍ في الشارع؟', 'Who would adopt every stray cat?'),
  L('q09', 'any', 'مَن يستغرق وقتاً أطول في الاستعداد للخروج؟', 'Who takes longer to get ready?'),
  L('q10', 'spark', 'مَن الأقرب لتدبير مفاجأة؟', 'Who\'s more likely to plan a surprise?'),
  L('q11', 'any', 'مَن يقول «خمس دقائق بعد» كل صباح؟', 'Who says "five more minutes" every morning?'),
  L('q12', 'any', 'مَن يضحك على نكتته قبل أن يُكملها؟', 'Who laughs at their own joke before finishing it?'),
  L('q13', 'family', 'مَن المفضّل عند أطفال العائلة؟', 'Who do the kids in the family love more?'),
  L('q14', 'appreciation', 'مَن يتنازل عن آخر قطعة؟', 'Who gives away the last piece?'),
  L('q15', 'faith', 'مَن يدندن الأناشيد أثناء الطبخ؟', 'Who hums nasheeds while cooking?'),
  L('q16', 'family', 'مَن يتصل بأهله أولاً عند خبرٍ سعيد؟', 'Who calls family first with good news?'),
  L('q17', 'family', 'مَن يحفظ الهدوء في التجمعات العائلية؟', 'Who keeps the peace at family gatherings?'),
  L('q18', 'any', 'مَن يتعكّر مزاجه من الجوع أولاً؟', 'Who gets "hangry" first?'),
  L('q19', 'challenges', 'مَن الأهدأ وقت الأزمات؟', 'Who stays calmer in a crisis?'),
  L('q20', 'challenges', 'مَن يحتاج حضناً بعد يومٍ صعب أكثر؟', 'Who needs a hug after a hard day more?'),
  L('q21', 'spark', 'مَن الأقرب لإرسال رسالةٍ لطيفةٍ فجأة؟', 'Who\'s more likely to send a sweet message out of nowhere?'),
  L('q22', 'spark', 'مَن يحجز رحلةً فجأة دون تخطيط؟', 'Who would book a trip on a whim?'),
  L('q23', 'knowing', 'مَن يتذكّر ماذا كان يرتدي الآخر في أول لقاء؟', 'Who remembers what the other wore the first time you met?'),
  L('q24', 'challenges', 'مَن يسامح أسرع؟', 'Who forgives faster?'),
  L('q25', 'any', 'مَن يحزم حقيبةً ضخمة لرحلة يومين؟', 'Who over-packs for a two-day trip?'),
  L('q26', 'faith', 'مَن يذكّر الآخر بالدعاء أكثر؟', 'Who reminds the other to make du\'a more?'),
  L('q27', 'communication', 'مَن يقول «لا شيء» وهو يقصد «كل شيء»؟', 'Who says "nothing" when they mean "everything"?'),
  L('q28', 'knowing', 'مَن يعرف أسماء جيران الحيّ كلهم؟', 'Who knows every neighbor\'s name?'),
  T('q29', 'any', 'شاي أم قهوة في المساء؟', 'Tea or coffee in the evening?', o('شاي', 'Tea'), o('قهوة', 'Coffee')),
  T('q30', 'any', 'البحر أم الجبل؟', 'Sea or mountains?', o('البحر', 'Sea'), o('الجبل', 'Mountains')),
  T('q31', 'spark', 'الشروق أم الغروب؟', 'Sunrise or sunset?', o('الشروق', 'Sunrise'), o('الغروب', 'Sunset')),
  T('q32', 'any', 'أكل البيت أم المطاعم؟', 'Home cooking or eating out?', o('أكل البيت', 'Home cooking'), o('المطاعم', 'Eating out')),
  T('q33', 'knowing', 'نخطّط لكل شيء أم نترك الأمور تجري؟', 'Plan everything or go with the flow?', o('نخطّط', 'Plan it'), o('نترك الأمور', 'Go with the flow')),
  T('q34', 'any', 'المطر أم الشمس؟', 'Rain or sunshine?', o('المطر', 'Rain'), o('الشمس', 'Sunshine')),
  T('q35', 'communication', 'مكالمةٌ طويلة أم رسائلُ قصيرة لطيفة؟', 'A long call or short sweet texts?', o('مكالمة طويلة', 'Long call'), o('رسائل قصيرة', 'Short texts')),
  T('q36', 'knowing', 'صباحيّ أم ليليّ؟', 'Early bird or night owl?', o('صباحيّ', 'Early bird'), o('ليليّ', 'Night owl')),
  T('q37', 'any', 'حلوٌ أم مالح؟', 'Sweet or salty?', o('حلو', 'Sweet'), o('مالح', 'Salty')),
  T('q38', 'any', 'رحلةٌ بالسيارة أم بالطائرة؟', 'Road trip or flight?', o('بالسيارة', 'Road trip'), o('بالطائرة', 'Flight')),
  T('q39', 'communication', 'نتحدث الآن أم بعد أن نهدأ ونرتاح؟', 'Talk it out now, or after we\'ve rested?', o('الآن', 'Now'), o('بعد أن نرتاح', 'After resting')),
  T('q40', 'appreciation', 'هديةٌ مفاجئة أم نختارها معاً؟', 'A surprise gift or one we choose together?', o('مفاجأة', 'Surprise'), o('نختارها معاً', 'Choose together')),
  T('q41', 'appreciation', 'كلمة ثناء أم يدٌ تساعد؟', 'Words of praise or a helping hand?', o('كلمة ثناء', 'Words of praise'), o('يد تساعد', 'A helping hand')),
  T('q42', 'family', 'عيدٌ عائلي صاخب أم عيدٌ هادئ؟', 'A big family Eid or a quiet one?', o('صاخب', 'Big & lively'), o('هادئ', 'Quiet')),
  T('q43', 'family', 'نسكن قرب الأهل أم أبعد قليلاً؟', 'Live near family, or a little farther?', o('قرب الأهل', 'Near family'), o('أبعد قليلاً', 'A little farther')),
  T('q44', 'spark', 'سهرةٌ في البيت أم خارجه؟', 'A night in or a night out?', o('في البيت', 'Night in'), o('خارج البيت', 'Night out')),
  T('q45', 'any', 'كنافة أم بوظة؟', 'Kunafa or ice cream?', o('كنافة', 'Kunafa'), o('بوظة', 'Ice cream')),
  T('q46', 'spark', 'صورٌ قديمة أم مغامراتٌ جديدة؟', 'Old photos or new adventures?', o('صور قديمة', 'Old photos'), o('مغامرات جديدة', 'New adventures')),
  T('q47', 'faith', 'نقرأ القرآن بصوتنا أم نستمع لتلاوة؟', 'Recite Quran aloud or listen to a recitation?', o('نقرأ', 'Recite'), o('نستمع', 'Listen')),
  T('q48', 'faith', 'عمرةٌ في رمضان أم في موسمٍ هادئ؟', 'Umrah in Ramadan or in a quiet season?', o('في رمضان', 'In Ramadan'), o('موسم هادئ', 'Quiet season')),
  T('q49', 'challenges', 'نصلحها بأنفسنا أم نتصل بمختص؟', 'Fix it ourselves or call someone?', o('بأنفسنا', 'Ourselves'), o('مختص', 'Call someone')),
  T('q50', 'communication', 'نفضفض أولاً أم نحلّ أولاً؟', 'Vent first or solve first?', o('نفضفض', 'Vent first'), o('نحلّ', 'Solve first')),
  T('q51', 'challenges', 'ندّخر أم ننفق على ذكرى جميلة؟', 'Save it, or spend it on a memory?', o('ندّخر', 'Save it'), o('ذكرى جميلة', 'Make a memory')),
  T('q52', 'knowing', 'كتابٌ أم فيلم؟', 'A book or a film?', o('كتاب', 'A book'), o('فيلم', 'A film')),
];

// ───────────────────────────── SCENARIOS ─────────────────────────────
const SCENARIO = [
  { id: 's01', ch: 'communication',
    ar: '{u:تلاحظ|تلاحظين} أن {pn} {p:صامتٌ|صامتةٌ} طوال المساء. ماذا {u:تفعل|تفعلين}؟',
    en: 'You notice {pn} has been quiet all evening. What do you do?',
    opts: [o('أُعدّ الشاي وأترك مساحة', 'Make tea and give some space'), o('أسأل بلطف: «يومٌ صعب؟ أنا هنا»', 'Ask gently: "Rough day? I\'m here."'),
      o('أخفّف الجوّ بشيءٍ مرح', 'Lighten the mood with something fun')] },
  { id: 's02', ch: 'communication',
    ar: '{u:أنت|أنتِ} في منتصف حكاية، و{p:يمسك|تمسك} {pn} الهاتف. ماذا {u:تفعل|تفعلين}؟',
    en: 'You\'re mid-story and {pn} picks up the phone. What do you do?',
    opts: [o('أتوقف وأنتظر بابتسامة', 'Pause and wait with a smile'), o('أمازح: «هل أنا أقل إثارةً من الهاتف؟»', 'Tease: "Am I less interesting than that?"'),
      o('أذكرها لاحقاً بهدوء: «أحب انتباهك حين أتحدث»', 'Later, calmly: "I love your full attention when I talk."')] },
  { id: 's03', ch: 'communication',
    ar: 'عادةٌ صغيرة لدى {pn} بدأت تُضايقك. ماذا {u:تفعل|تفعلين}؟',
    en: 'A small habit of {pn}\'s has started to bother you. What do you do?',
    opts: [o('أتغاضى، فهي صغيرة', 'Let it go — it\'s small'), o('أذكرها بخفّة وابتسامة', 'Mention it lightly, with a smile'),
      o('أختار لحظةً هادئة وأطلب ما أحتاجه', 'Pick a calm moment and ask for what I need')] },
  { id: 's04', ch: 'communication',
    ar: '{p:يشاركك|تشاركك} {pn} قلقاً يبدو لك صغيراً. ماذا {u:تفعل|تفعلين}؟',
    en: '{pn} shares a worry that seems small to you. What do you do?',
    opts: [o('أُصغي بالكامل، فهو مهمٌّ {p:عنده|عندها}', 'Listen fully — it matters to {p:him|her}'), o('أطمئن: «ستكون الأمور بخير»', 'Reassure: "It\'ll be fine."'),
      o('أسأل: «ما الذي يساعدك الآن؟»', 'Ask: "What would help right now?"')] },
  { id: 's05', ch: 'family',
    ar: 'تريد والدة أحدنا أن تزورنا كل جمعة. كيف نقرر معاً؟',
    en: 'One of our mothers wants to visit every Friday. How do we decide together?',
    opts: [o('أهلاً بها — الأهل أولاً', 'Yes — family comes first'), o('جمعةٌ لها وجمعةٌ لنا', 'Every other Friday, one kept for us'),
      o('نجلس ونقرر ما يناسبنا نحن الاثنين', 'Sit down and decide what works for both of us')] },
  { id: 's06', ch: 'family',
    ar: 'قريبٌ يقدّم نصائح لم نطلبها عن طريقة إدارة بيتنا.',
    en: 'A relative gives advice we didn\'t ask for about how we run our home.',
    opts: [o('نبتسم ونشكره، ونفعل ما اتفقنا عليه', 'Smile, thank them, do what we agreed'), o('نوضّح بلطف أننا قررنا معاً', 'Explain kindly that we decided together'),
      o('نتحدث لاحقاً كيف نردّ في المرة القادمة', 'Talk later about how we\'ll respond next time')] },
  { id: 's07', ch: 'family',
    ar: 'العيد قادم، وكلتا العائلتين تريدنا في اليوم الأول.',
    en: 'Eid is coming, and both families want us for the first day.',
    opts: [o('نتناوب كل عام', 'Alternate every year'), o('نقسم اليوم: صباحٌ هنا ومساءٌ هناك', 'Split the day — morning here, evening there'),
      o('نستضيف العائلتين عندنا', 'Host both families at ours')] },
  { id: 's08', ch: 'family',
    ar: 'أحد أفراد عائلتك قال شيئاً جارحاً عن {pn} أمامك.',
    en: 'Someone in your family says something hurtful about {pn} in front of you.',
    opts: [o('أدافع فوراً، بلطفٍ ووضوح', 'Speak up right away — kindly but clearly'), o('أغيّر الموضوع، ثم أتحدث مع أهلي على انفراد', 'Change the subject, then talk to my family privately'),
      o('أسأل {pn} بعدها كيف {p:يحب|تحب} أن أتصرف', 'Ask {pn} afterwards how {p:he|she}\'d like me to handle it')] },
  { id: 's09', ch: 'family',
    ar: 'قريبٌ يحتاج أن يستلف منا مبلغاً من المال.',
    en: 'A family member needs to borrow money from us.',
    opts: [o('نساعد — الأهل أهل', 'Help — family is family'), o('نساعد بمبلغٍ محدد نتفق عليه أولاً', 'Help with an amount we agree on first'),
      o('نقرر معاً بعد أن ننظر في ميزانيتنا', 'Decide together after looking at our budget')] },
  { id: 's10', ch: 'challenges',
    ar: 'نختلف على أمرٍ كبير، والأصوات بدأت ترتفع.',
    en: 'We disagree about something big, and voices start rising.',
    opts: [o('أقول: «لنأخذ عشر دقائق ونعود»', 'Say: "Let\'s take ten minutes and come back."'), o('أخفض صوتي عمداً', 'Lower my voice on purpose'),
      o('أقول: «أريد أن أفهمك… أعد لي ما تقصد؟»', 'Say: "I want to understand you — say it again?"')] },
  { id: 's11', ch: 'challenges',
    ar: 'المال ضيّقٌ هذا الشهر.',
    en: 'Money is tight this month.',
    opts: [o('نقتصد معاً بخطةٍ صغيرة', 'Cut back together with a small plan'), o('نجد متعةً مجانية نستمتع بها رغم ذلك', 'Find one free thing to enjoy anyway'),
      o('نجلس مع الأرقام في عطلة الأسبوع', 'Sit down with the numbers this weekend')] },
  { id: 's12', ch: 'challenges',
    ar: '{p:نسي|نسيت} {pn} أمراً مهماً بالنسبة لك.',
    en: '{pn} forgot something important to you.',
    opts: [o('أخبر{p:ه|ها} بصدق أن ذلك آلمني — دون لوم', 'Tell {p:him|her} honestly it hurt — without blame'), o('أتجاوز الأمر هذه المرة', 'Let it go this time'),
      o('أذكّر{p:ه|ها} بلطف ونضع تذكيراً معاً', 'Remind {p:him|her} warmly and set a reminder together')] },
  { id: 's13', ch: 'challenges',
    ar: 'أحدنا تلقّى عرض عملٍ في مدينةٍ أخرى.',
    en: 'One of us gets a job offer in another city.',
    opts: [o('نكتب الإيجابيات والسلبيات معاً', 'List the pros and cons together'), o('نصلّي الاستخارة ونستشير من نثق بهم', 'Pray istikhara and consult people we trust'),
      o('نزور المدينة قبل أن نقرر', 'Visit the city before deciding')] },
  { id: 's14', ch: 'challenges',
    ar: 'قلت كلمةً حادّة في لحظةٍ صعبة.',
    en: 'You said something sharp in a hard moment.',
    opts: [o('أعتذر بسرعةٍ وببساطة', 'Apologize quickly and simply'), o('أشرح ما كنت أشعر به، ثم أعتذر', 'Explain what I felt, then apologize'),
      o('أُصلحها بلفتةٍ لطيفة', 'Make it right with a kind gesture')] },
  { id: 's15', ch: 'spark',
    ar: 'مرّت أسابيع دون وقتٍ حقيقيٍّ لنا وحدنا.',
    en: 'It\'s been weeks since we had real time just for us.',
    opts: [o('نحجز موعداً هذا الأسبوع — بلا أعذار', 'Book a date this week — no excuses'), o('نُطفئ الهواتف لأمسيةٍ كاملة', 'Phones off for one whole evening'),
      o('نعود إلى مكان أول نزهةٍ لنا', 'Go back to the place of our first outing')] },
  { id: 's16', ch: 'faith',
    ar: 'صلاة الجماعة بيننا صارت تفوتنا كثيراً.',
    en: 'We keep missing praying together.',
    opts: [o('نختار صلاةً واحدة يومياً نصلّيها معاً دائماً', 'Choose one daily prayer we always pray together'), o('نضع تذكيراً لطيفاً مشتركاً', 'Set a gentle shared reminder'),
      o('نبدأ بليلة الجمعة — مرةً في الأسبوع', 'Start with Thursday night — once a week')] },
  { id: 's17', ch: 'faith',
    ar: 'قرارٌ كبير يقترب ونشعر بالحيرة.',
    en: 'A big decision is coming up and we feel unsure.',
    opts: [o('نصلّي الاستخارة معاً', 'Pray istikhara together'), o('نستشير حكيماً نثق به كلانا', 'Consult someone wise we both trust'),
      o('نكتب نوايانا ونتحدث فيها', 'Write down our intentions and talk them through')] },
];

// ───────────────────────────── MEMORY LANE ─────────────────────────────
const MEMORY = [
  { id: 'm01', ch: 'knowing', ar: 'رحلتنا الأولى معاً… ما الذي بقي في ذاكرتك منها؟', en: 'Our first trip together — what stayed with you most?' },
  { id: 'm02', ch: 'spark', ar: 'اللحظة التي {u:عرفتَ|عرفتِ} فيها أن {pn} {p:هو|هي} النصيب.', en: 'The moment you knew {pn} was the one.' },
  { id: 'm03', ch: 'appreciation', ar: 'ما أجمل لحظةٍ في أسبوعنا… بعينيك أنت؟', en: 'The best moment of our week — in your eyes?' },
  { id: 'm04', ch: 'spark', ar: '{u:صِف|صِفي} يوم زفافنا بثلاث كلمات.', en: 'Describe our wedding day in three words.' },
  { id: 'm05', ch: 'knowing', ar: 'وجبةٌ تشاركناها لن {u:تنساها|تنسيها} أبداً.', en: 'A meal we shared that you\'ll never forget.' },
  { id: 'm06', ch: 'spark', ar: 'مرةٌ ضحكنا فيها حتى دمعت أعيننا.', en: 'A time we laughed until we cried.' },
  { id: 'm07', ch: 'challenges', ar: 'يومٌ صعبٌ قرّبنا من بعضنا.', en: 'A hard day that brought us closer.' },
  { id: 'm08', ch: 'faith', ar: 'أول رمضان قضيناه معاً.', en: 'The first Ramadan we spent together.' },
  { id: 'm09', ch: 'spark', ar: 'مكانٌ يُشبهنا.', en: 'A place that feels like "us".' },
  { id: 'm10', ch: 'knowing', ar: 'كلمةٌ {p:قالها|قالتها} {pn} في بداياتنا وبقيت معك.', en: 'Something {pn} said early on that stayed with you.' },
  { id: 'm11', ch: 'family', ar: 'بيتنا الأول… ما الذي {u:تتذكره|تتذكرينه} منه؟', en: 'Our first home — what do you remember?' },
  { id: 'm12', ch: 'appreciation', ar: 'مرةٌ {u:شعرتَ|شعرتِ} فيها بالفخر بـ{pn}.', en: 'A time {pn} made you proud.' },
  { id: 'm13', ch: 'faith', ar: 'دعاءٌ استُجيب لنا.', en: 'A du\'a that was answered for us.' },
  { id: 'm14', ch: 'appreciation', ar: 'يومٌ عاديٌّ بسيط مع {pn} أحببته سرّاً.', en: 'An ordinary day with {pn} that you secretly loved.' },
  { id: 'm15', ch: 'communication', ar: 'أطرف سوء فهمٍ حصل بيننا.', en: 'The funniest misunderstanding we\'ve had.' },
  { id: 'm16', ch: 'faith', ar: 'صباح عيدٍ معاً لا يُنسى.', en: 'An Eid morning together you won\'t forget.' },
];

// ───────────────────────────── APPRECIATION TOSS ─────────────────────────────
const APPRECIATION = [
  { id: 'a01', ch: 'any', ar: '{u:اذكر|اذكري} شيئاً محدداً {p:فعله|فعلته} {pn} هذا الأسبوع ولاحظته.', en: 'Name one specific thing {pn} did this week that you noticed.' },
  { id: 'a02', ch: 'any', ar: 'شيءٌ {p:فعله|فعلته} {pn} مؤخراً وجعل البيت أخفّ.', en: 'Something {pn} did lately that made home feel lighter.' },
  { id: 'a03', ch: 'spark', ar: 'لحظةٌ هذا الأسبوع {p:جعلك|جعلتك} فيها {pn} {u:تبتسم|تبتسمين}.', en: 'A moment this week when {pn} made you smile.' },
  { id: 'a04', ch: 'appreciation', ar: 'جهدٌ من {pn} قلّما يُشكر عليه.', en: 'One effort of {pn}\'s that rarely gets thanked.' },
  { id: 'a05', ch: 'challenges', ar: 'موقفٌ {p:صبر|صبرت} فيه {pn} عليك مؤخراً.', en: 'A time {pn} was patient with you recently.' },
  { id: 'a06', ch: 'appreciation', ar: 'شيءٌ {p:يتحسّن|تتحسّن} فيه {pn}… وقد لاحظت.', en: 'Something {pn} is getting better at — and you\'ve noticed.' },
  { id: 'a07', ch: 'challenges', ar: 'صفةٌ في {pn} تُشعرك بالأمان.', en: 'A trait in {pn} that makes you feel safe.' },
  { id: 'a08', ch: 'communication', ar: '{u:اشكر|اشكري} {pn} على شيءٍ صغير ربما {p:نسيه|نسيته}.', en: 'Thank {pn} for something small {p:he|she} has probably forgotten.' },
  { id: 'a09', ch: 'family', ar: 'شيءٌ {p:فعله|فعلته} {pn} لعائلتك ولمس قلبك.', en: 'Something {pn} did for your family that touched you.' },
  { id: 'a10', ch: 'challenges', ar: 'كيف {p:حمل|حملت} {pn} لحظةً صعبةً بلطف.', en: 'How {pn} carried a hard moment with grace.' },
];

// ───────────────────────────── DU'A EXCHANGE ─────────────────────────────
const DUA = [
  { id: 'd01', ch: 'any', ar: '{u:اكتب|اكتبي} دعاءً قصيراً لـ{pn}… لما {p:يحمله|تحمله} هذا الأسبوع.', en: 'Write a short du\'a for {pn} — for whatever {p:he\'s|she\'s} carrying this week.' },
  { id: 'd02', ch: 'faith', ar: 'دعاءٌ لقلب {pn}.', en: 'A du\'a for {pn}\'s heart.' },
  { id: 'd03', ch: 'faith', ar: 'دعاءٌ لبيتنا.', en: 'A du\'a for our home.' },
  { id: 'd04', ch: 'family', ar: 'دعاءٌ لوالدَي {pn}.', en: 'A du\'a for {pn}\'s parents.' },
  { id: 'd05', ch: 'knowing', ar: 'دعاءٌ لأحلام {pn}.', en: 'A du\'a for {pn}\'s dreams.' },
  { id: 'd06', ch: 'any', ar: 'دعاءٌ لصحة {pn} {p:وقوّته|وقوّتها}.', en: 'A du\'a for {pn}\'s health and strength.' },
  { id: 'd07', ch: 'faith', ar: 'دعاءٌ لـ{pn} في الدنيا والآخرة.', en: 'A du\'a for {pn} in this life and the next.' },
  { id: 'd08', ch: 'appreciation', ar: 'دعاءُ شكرٍ… لأن {pn} في حياتك.', en: 'A du\'a of gratitude — for having {pn} in your life.' },
  { id: 'd09', ch: 'challenges', ar: 'دعاءٌ بالصبر والرحمة بيننا.', en: 'A du\'a for patience and mercy between us.' },
  { id: 'd10', ch: 'any', ar: 'دعاءٌ لعمل {pn} {p:وسعيه|وسعيها}.', en: 'A du\'a for {pn}\'s work and effort.' },
];

export const DUA_STARTERS = [
  o('اللهم احفظ{p:ه|ها} بعينك التي لا تنام…', 'O Allah, protect {p:him|her} with Your eye that never sleeps…'),
  o('اللهم اجعل{p:ه|ها} قرّة عينٍ لي، واجعلني قرّة عينٍ {p:له|لها}…', 'O Allah, make {p:him|her} the comfort of my eyes, and me of {p:his|hers}…'),
  o('يا رب ارزق{p:ه|ها} راحة البال و…', 'Ya Rabb, grant {p:him|her} peace of heart and…'),
  o('اللهم بارك {p:له|لها} في…', 'O Allah, bless {p:him|her} in…'),
];

// ───────────────────────────── GUIDANCE ─────────────────────────────
// One line beneath every prompt: a micro-tip or a short reflection.
const G = (id, ch, kind, ar, en) => ({ id, ch, kind, ar, en });
export const GUIDANCE = [
  // communication
  G('t01', 'communication', 'tip', 'قبل أن {u:تردّ|تردّي}، {u:جرّب|جرّبي} أن تعيد ما سمعته: «{p:تقصد|تقصدين} أن…»', 'Before replying, try reflecting back what you heard: "So you mean…"'),
  G('t02', 'communication', 'reflection', '«الكلمة الطيبة صدقة» ﷺ (متفق عليه). {u:تصدّق|تصدّقي} الليلة بكلمة.', '"A good word is charity" ﷺ (Bukhari & Muslim). Give one generously tonight.'),
  G('t03', 'communication', 'tip', '{u:اسأل|اسألي} سؤالاً واحداً أكثر من المعتاد؛ الفضول يُشعر الآخر بالحب.', 'Ask one more question than usual. Curiosity feels like love.'),
  G('t04', 'communication', 'tip', '{u:ابدأ|ابدئي} بـ«أشعر…» بدل «أنت دائماً…».', 'Start with "I feel…" instead of "You always…".'),
  G('t05', 'communication', 'tip', '{u:اقلب|اقلبي} الهاتف على وجهه حين {p:يتحدث|تتحدث} {pn}؛ الانتباه هدية.', 'Turn your phone face-down while {pn} talks. Attention is a gift.'),
  G('t06', 'communication', 'reflection', 'كان ﷺ إذا التفت التفت جميعاً (الشمائل). {u:أصغِ|أصغي} الليلة بكلّك.', 'When the Prophet ﷺ turned to someone, he turned fully (Shama\'il). Listen with all of you tonight.'),
  // knowing
  G('t07', 'knowing', 'tip', 'الإنسان يتغيّر دائماً؛ {u:ابقَ|ابقي} {u:فضولياً|فضولية} تجاه من {p:يصبح|تصبح} {pn}.', 'People keep growing. Stay curious about who {pn} is becoming.'),
  G('t08', 'knowing', 'reflection', '﴿وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً﴾ (الروم: ٢١)', '"He created for you from yourselves spouses that you may find tranquility in them, and placed between you affection and mercy." (30:21)'),
  G('t09', 'knowing', 'tip', 'التخمين الخاطئ هدية: يدلّك على ما يستحق أن {u:تسأل|تسألي} عنه.', 'A wrong guess is a gift — it shows you exactly where to get curious.'),
  G('t10', 'knowing', 'reflection', '﴿هُنَّ لِبَاسٌ لَّكُمْ وَأَنتُمْ لِبَاسٌ لَّهُنَّ﴾ (البقرة: ١٨٧): قربٌ ودفءٌ وسَترٌ لبعضكما.', '"They are a garment for you and you are a garment for them." (2:187) — closeness, warmth, covering each other.'),
  G('t11', 'knowing', 'tip', '{u:اسأل|اسألي} عن الشعور لا عن الحدث فقط: «كيف شعرت حينها؟»', 'Ask about feelings, not just events: "How did that feel?"'),
  G('t12', 'knowing', 'reflection', 'قال ﷺ عن خديجة: «إني قد رُزقتُ حبّها» (مسلم). الحبّ رزقٌ يستحق الشكر.', 'Of Khadijah, the Prophet ﷺ said: "I was blessed with her love." (Muslim) Love is a provision worth thanking Allah for.'),
  // appreciation
  G('t13', 'appreciation', 'reflection', '«من لا يشكر الناس لا يشكر الله» (أبو داود).', '"Whoever does not thank people does not thank Allah." (Abu Dawud)'),
  G('t14', 'appreciation', 'tip', '{u:كن|كوني} {u:محدداً|محددة}: «شكراً لأنك سخّنت لي الطعام» أعمق من «شكراً على كل شيء».', 'Be specific: "Thank you for warming my plate" lands deeper than "thanks for everything."'),
  G('t15', 'appreciation', 'reflection', '«لا يَفْرَكْ مؤمنٌ مؤمنة، إن كره منها خُلُقاً رضي منها آخر» (مسلم). {u:ابحث|ابحثي} اليوم عن الخُلُق الآخر.', '"Let no believer resent a believing spouse — if one trait displeases, another will please." (Muslim) Look for that other trait today.'),
  G('t16', 'appreciation', 'tip', '{u:قلها|قوليها} بصوتٍ مسموع؛ الامتنان الصامت هديةٌ لم تُفتح.', 'Say it out loud. Unspoken appreciation is a gift left wrapped.'),
  G('t17', 'appreciation', 'reflection', '«تهادَوا تحابّوا» (الأدب المفرد).', '"Give gifts to one another, and you will love one another." (al-Adab al-Mufrad)'),
  G('t18', 'appreciation', 'tip', '{u:اشكر|اشكري} الجهد، لا النتيجة فقط.', 'Thank the effort, not only the result.'),
  // family
  G('t19', 'family', 'reflection', '﴿وَأَمْرُهُمْ شُورَىٰ بَيْنَهُمْ﴾ (الشورى: ٣٨): قرارٌ واحد من فريقٍ واحد.', '"And their affairs are by consultation among themselves." (42:38) One team, one decision.'),
  G('t20', 'family', 'tip', 'اتّفقا على الحدود بينكما أولاً، ثم قدّماها معاً بلطف.', 'Agree on boundaries privately first — then present them together, kindly.'),
  G('t21', 'family', 'reflection', 'برّ الوالدين وحماية بيتكما لا يتعارضان. ﴿وَبِالْوَالِدَيْنِ إِحْسَانًا﴾ (الإسراء: ٢٣)', 'Honoring parents and protecting your home are not opposites. "And to parents, good treatment." (17:23)'),
  G('t22', 'family', 'tip', '{u:تحدّث|تحدّثي} عن أهل {pn} بالخير، خاصةً في {p:غيابه|غيابها}.', 'Speak well of {pn}\'s family — especially when {p:he|she}\'s not in the room.'),
  G('t23', 'family', 'reflection', '﴿وَلَا تَنسَوُا الْفَضْلَ بَيْنَكُمْ﴾ (البقرة: ٢٣٧)', '"And do not forget graciousness between you." (2:237)'),
  G('t24', 'family', 'tip', 'كلٌّ منكما هو الأقدر على الحديث مع أهله.', 'Each of you is the best person to talk with your own family.'),
  // challenges
  G('t25', 'challenges', 'reflection', '«ليس الشديد بالصُّرَعة، إنما الشديد الذي يملك نفسه عند الغضب» (متفق عليه).', '"The strong one is not who overpowers others, but who controls himself in anger." (Bukhari & Muslim)'),
  G('t26', 'challenges', 'tip', 'في لحظة التوتر، {u:اخفض|اخفضي} صوتك عمداً؛ فهو يدعو الآخر ليفعل مثلك.', 'In a heated moment, lower your voice on purpose. It invites the other to follow.'),
  G('t27', 'challenges', 'reflection', '﴿وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ﴾ (آل عمران: ١٣٤)', '"Those who restrain anger and pardon people — and Allah loves the doers of good." (3:134)'),
  G('t28', 'challenges', 'tip', 'أنتما معاً في مواجهة المشكلة، لا في مواجهة بعضكما.', 'It\'s the two of you against the problem — never against each other.'),
  G('t29', 'challenges', 'reflection', '«إذا غضب أحدكم فليسكت» (أحمد). الصمت هنا ليس هزيمة.', '"If one of you becomes angry, let him be silent." (Ahmad) A pause is not a defeat.'),
  G('t30', 'challenges', 'tip', 'محاولة الإصلاح قد تكون صغيرة: لمسة، مزحة، «{u:آسف|آسفة}، نبدأ من جديد؟»', 'A repair can be tiny: a touch, a joke, "I\'m sorry — can we start over?"'),
  G('t31', 'challenges', 'reflection', 'قالت خديجة للنبي ﷺ: «كلّا والله ما يُخزيك الله أبداً» (البخاري). السند يبدأ بالإيمان ببعضكما.', 'Khadijah told the Prophet ﷺ: "Never — by Allah, Allah will never disgrace you." (Bukhari) Support begins with believing in each other.'),
  // spark
  G('t32', 'spark', 'reflection', 'سابق النبي ﷺ عائشة (أبو داود). المرح بين الزوجين من السنّة.', 'The Prophet ﷺ raced Aisha (Abu Dawud). Playfulness between spouses is part of the sunnah.'),
  G('t33', 'spark', 'reflection', 'كان ﷺ يضع فاه على موضع فم عائشة من الإناء (مسلم). لفتاتٌ صغيرة… وحبٌّ كبير.', 'He ﷺ would drink from the very spot of the cup where Aisha drank (Muslim). Small gestures, great love.'),
  G('t34', 'spark', 'tip', 'الجديد يُقرّب. جرّبا شيئاً صغيراً جديداً معاً هذا الأسبوع.', 'Newness brings closeness. Try one tiny new thing together this week.'),
  G('t35', 'spark', 'tip', '{u:اجعل|اجعلي} لحظة الاستقبال عند الباب حقيقية: ترحيبٌ دافئ بلا عجلة.', 'Make the hello at the door a real one — warm and unhurried.'),
  G('t36', 'spark', 'reflection', '«تبسّمك في وجه أخيك لك صدقة» (الترمذي)، وأقرب الناس إليك أولى بها.', '"Your smile in your brother\'s face is charity." (Tirmidhi) And the one closest to you deserves it most.'),
  G('t37', 'spark', 'tip', '{u:امدح|امدحي} شيئاً لا يتعلق بالمظهر: اختياراً، أو طريقةً في التعامل.', 'Compliment something beyond looks — a choice, a way of being.'),
  // faith
  G('t38', 'faith', 'reflection', '«دعوة المرء المسلم لأخيه بظهر الغيب مستجابة… كلما دعا لأخيه بخير قال الملك: آمين، ولك بمثل» (مسلم).', '"A Muslim\'s du\'a for another in their absence is answered… an angel says: Ameen, and for you the same." (Muslim)'),
  G('t39', 'faith', 'reflection', '«خيركم خيركم لأهله، وأنا خيركم لأهلي» (الترمذي).', '"The best of you are the best to their families, and I am the best of you to my family." (Tirmidhi)'),
  G('t40', 'faith', 'reflection', 'سُئلت عائشة: ما كان النبي ﷺ يصنع في بيته؟ قالت: «كان يكون في مهنة أهله» (البخاري).', 'Aisha was asked what the Prophet ﷺ did at home. She said: "He would be in the service of his family." (Bukhari)'),
  G('t41', 'faith', 'reflection', '﴿رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ﴾ (الفرقان: ٧٤)', '"Our Lord, grant us from our spouses and offspring comfort to our eyes." (25:74)'),
  G('t42', 'faith', 'reflection', '﴿وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ﴾ (النساء: ١٩): العِشرة بالمعروف، كل يوم.', '"And live with them in kindness." (4:19) Kindness, every single day.'),
  G('t43', 'faith', 'reflection', 'في الحديبية أخذ النبي ﷺ برأي أم سلمة فكان الخير فيه (البخاري). الشورى تبدأ من البيت.', 'At Hudaybiyyah the Prophet ﷺ took Umm Salamah\'s advice, and it was wise (Bukhari). Shura begins at home.'),
  G('t44', 'faith', 'tip', 'صلّيا ركعتين معاً الليلة، ولو قصيرتين.', 'Pray two rak\'ahs together tonight — even short ones.'),
];

// ───────────────────────────── OFF-SCREEN NUDGES ─────────────────────────────
// Shown after a reveal. The real magic happens away from the screen.
const N = (id, types, ar, en) => ({ id, types, ar, en });
export const NUDGES = [
  N('n01', ['guess', 'memory'], 'الليلة مع الشاي، {u:اسأل|اسألي}{p:ه|ها} عمّا جعل تلك اللحظة مميزة… ثم {u:أنصت|أنصتي} فقط.', 'Tonight over tea, ask {p:him|her} what made that moment special — then just listen.'),
  N('n02', ['guess', 'quickfire', 'scenario'], '{u:اختر|اختاري} الإجابة التي فاجأتك أكثر، {u:وقل|وقولي}: «{p:احكِ|احكي} لي أكثر؟»', 'Pick the answer that surprised you most and ask: "Tell me more?"'),
  N('n03', ['guess', 'quickfire'], 'قبل النوم، {u:أخبر|أخبري}{p:ه|ها} بشيءٍ واحد عرفته عن{p:ه|ها} اليوم.', 'Before sleep, tell {p:him|her} one thing you learned about {p:him|her} today.'),
  N('n04', ['guess', 'quickfire', 'scenario', 'memory'], 'ضعا الهاتفين جانباً عشر دقائق، وتحدّثا عن إجاباتكما.', 'Put both phones away for ten minutes and talk about your answers.'),
  N('n05', ['guess'], '{u:اسأل|اسألي}{p:ه|ها}: «ما الذي أستطيع فعله هذا الأسبوع ليتكرر ذلك؟»', 'Ask {p:him|her}: "What could I do this week to make that happen more?"'),
  N('n06', ['guess', 'memory'], '{u:احكِ|احكي} القصة خلف إجابتك… الجزء الذي لم {u:تكتبه|تكتبيه}.', 'Share the story behind your answer — the part you didn\'t write.'),
  N('n07', ['quickfire'], 'على العشاء، خمّنا من جديد… بصوتٍ مسموع هذه المرة.', 'Over dinner, play a few more — out loud this time.'),
  N('n08', ['guess', 'appreciation'], '{u:اشكر|اشكري}{p:ه|ها} على إجابةٍ واحدة الليلة، وجهاً لوجه.', 'Thank {p:him|her} for one answer tonight, face to face.'),
  N('n09', ['quickfire', 'memory'], 'تمشّيا قليلاً معاً، وأكملا من حيث توقفت اللعبة.', 'Take a short walk together and pick up where the game left off.'),
  N('n10', ['guess'], '{u:اسأل|اسألي}{p:ه|ها}: «متى شعرت بهذا أول مرة؟»، ولا {u:تستعجل|تستعجلي} الجواب.', 'Ask {p:him|her}: "When did you first feel that way?" — and don\'t rush the answer.'),
  N('n11', ['appreciation'], '{u:قل|قولي}: «جزاك الله خيراً»… من القلب، وأنتما وجهاً لوجه.', 'Say "jazak Allahu khayran" — face to face, and mean every word.'),
  N('n12', ['dua'], 'قولا «آمين» لدعاء بعضكما الليلة.', 'Say "ameen" to each other\'s du\'a tonight.'),
  N('n13', ['scenario'], 'تحدّثا عمّا اختلفتما فيه… لا لتربحا، بل لتفهما.', 'Talk about where you differed — not to win, but to understand.'),
  N('n14', ['memory'], 'ابحثا عن صورةٍ من تلك الذكرى، وانظرا إليها معاً.', 'Find a photo from that memory and look at it together.'),
  N('n15', ['scenario'], 'اتفقا على جملةٍ واحدة تقولانها حين يحدث هذا فعلاً.', 'Agree on one sentence you\'ll say if this really happens.'),
  N('n16', ['appreciation', 'dua'], '{u:ضمّ|ضمّي}{p:ه|ها} دقيقةً كاملة دون كلام. يكفي.', 'Hold {p:him|her} for one full minute, no words. That\'s enough.'),
  N('n17', ['dua'], 'في سجدتك الليلة، {u:ادعُ|ادعي} {p:له|لها} بدعاءٍ لم {u:تكتبه|تكتبيه} هنا.', 'In sujood tonight, make a du\'a for {p:him|her} that you didn\'t write here.'),
];

// ───────────────────────────── REWRITE IT (private drill) ─────────────────────────────
export const REWRITE_EXAMPLES = [
  { from: o('أنت لا تساعد في المطبخ أبداً.', 'You never help in the kitchen.'),
    to: o('سأكون سعيداً جداً لو طبخنا معاً في عطلة الأسبوع؛ هذا يعني لي الكثير.', 'I\'d love it if we cooked together on weekends — it would mean a lot to me.') },
  { from: o('أنت دائماً على هاتفك.', 'You\'re always on your phone.'),
    to: o('أشتاق إليك في المساء. هل نجعل ما بعد العشاء وقتاً بلا هواتف؟', 'I miss you in the evenings. Could we keep after-dinner phone-free?') },
  { from: o('أنت لا تسمعني.', 'You never listen to me.'),
    to: o('حين أحكي عن يومي، يسعدني جداً أن تنظر إليّ. هل نجرّب ذلك الليلة؟', 'When I share my day, it means so much when you look up. Can we try that tonight?') },
  { from: o('أهلك عندنا طوال الوقت.', 'Your family is always here.'),
    to: o('أحب أهلك كثيراً. هل نُبقي أمسيةً واحدة في الأسبوع لنا وحدنا؟', 'I really love your family. Could we keep one evening a week just for us?') },
  { from: o('نسيت مرةً أخرى!', 'You forgot again!'),
    to: o('هذا التاريخ مهمٌّ بالنسبة لي. هل نضعه في تقويمنا نحن الاثنين؟', 'That date matters to me. Could we put it in both our calendars?') },
  { from: o('أغراضك في كل مكان.', 'Your things are everywhere.'),
    to: o('أشعر براحةٍ أكبر حين يكون البيت مرتباً. هل نرتّب أغراضنا قبل النوم؟', 'I feel calmer when the house is tidy. Could we each put our things away before bed?') },
  { from: o('أنت لا تقول شيئاً لطيفاً أبداً.', 'You never say anything nice.'),
    to: o('كلماتك اللطيفة تُبهج يومي كله. أحب أن أسمعها أكثر.', 'Your kind words light up my whole day. I\'d love to hear them more.') },
];

export const REWRITE_TEMPLATES = [
  o('أشعر بـ___ حين ___. هل يمكن أن ___؟', 'I feel ___ when ___. Would you be open to ___?'),
  o('سيعني لي الكثير لو ___.', 'It would mean a lot to me if ___.'),
  o('أشتاق إلى ___. هل نجرّب أن ___؟', 'I miss ___. Could we try ___?'),
  o('أقدّر حين ___. هل نفعل ذلك أكثر؟', 'I really appreciate it when ___. Could we do that more?'),
];

// ───────────────────────────── PRIVATE SPACE ─────────────────────────────
export const MUHASABAH = {
  q1: o('شيءٌ فعلته اليوم جعل البيت أسهل؟', 'One thing I did today that made home easier?'),
  q2: o('شيءٌ أستطيع إصلاحه غداً؟', 'One thing I could repair tomorrow?'),
};

// ───────────────────────────── INDEX ─────────────────────────────
export const BANK = { guess: GUESS, quickfire: QUICK, scenario: SCENARIO, memory: MEMORY, appreciation: APPRECIATION, dua: DUA };

export const ITEMS = Object.fromEntries(
  [...GUESS.map((x) => ({ ...x, type: 'guess' })),
   ...QUICK.map((x) => ({ ...x, type: 'quick' })),
   ...SCENARIO.map((x) => ({ ...x, type: 'scenario' })),
   ...MEMORY.map((x) => ({ ...x, type: 'memory' })),
   ...APPRECIATION.map((x) => ({ ...x, type: 'appreciation' })),
   ...DUA.map((x) => ({ ...x, type: 'dua' }))].map((x) => [x.id, x]),
);
export const GUIDANCE_BY_ID = Object.fromEntries(GUIDANCE.map((g) => [g.id, g]));
export const NUDGE_BY_ID = Object.fromEntries(NUDGES.map((n) => [n.id, n]));
export const CHAPTER_BY_ID = Object.fromEntries([...CHAPTERS, OPEN_GARDEN].map((c) => [c.id, c]));

export const QUICKFIRE_COUNT = 5;
