// Renders a bilingual content template for one specific reader.
//
//   render(text, { viewer: {name, gender}, partner: {name, gender} })
//
//   {pn}  → partner's name, {un} → viewer's name
//   {u:masc|fem} → chosen by viewer gender, {p:masc|fem} → chosen by partner gender
//
// To show "how your spouse sees this prompt", call it with the roles swapped.

export function render(text, ctx) {
  if (!text) return '';
  const viewer = ctx?.viewer || {};
  const partner = ctx?.partner || {};
  return String(text)
    .replace(/\{([up]):([^|{}]*)\|([^{}]*)\}/g, (_, who, masc, fem) => {
      const g = who === 'u' ? viewer.gender : partner.gender;
      return g === 'f' ? fem : masc;
    })
    .replace(/\{pn\}/g, partner.name || '')
    .replace(/\{un\}/g, viewer.name || '');
}

export function pick(obj, lang) {
  if (!obj) return '';
  return obj[lang] ?? obj.ar ?? obj.en ?? '';
}
