// Renders the final CV as a self-contained HTML string for each of the 5 styles.
// Pure functions: take the data object, return a full <html> document string.

function esc(str) {
  return String(str || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function splitList(str) {
  return String(str || '').split(',').map(s => s.trim()).filter(Boolean);
}

function escLines(str) {
  return esc(str).split('\n').filter(Boolean).map(l => `<p>${l}</p>`).join('');
}

function dateRange(entry) {
  const start = esc(entry.start);
  const end = entry.present ? 'היום' : esc(entry.end);
  return [start, end].filter(Boolean).join(' - ');
}

function bulletsHtml(bullets) {
  const items = (bullets || []).map(b => b.trim()).filter(Boolean);
  if (!items.length) return '';
  return `<ul>${items.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
}

function experienceBlockHtml(exp) {
  return exp.map(e => `
    <div class="entry">
      <div class="entry-head">
        <strong>${esc(e.title)}</strong>${e.company ? ' - ' + esc(e.company) : ''}
        <span class="entry-dates">${dateRange(e)}${e.location ? ' | ' + esc(e.location) : ''}</span>
      </div>
      ${bulletsHtml(e.bullets)}
      ${e.tools ? `<div class="entry-tools">כלים: ${esc(e.tools)}</div>` : ''}
    </div>`).join('');
}

function educationBlockHtml(edu) {
  return edu.map(e => `
    <div class="entry">
      <strong>${esc(e.degree)}</strong>${e.institution ? ' - ' + esc(e.institution) : ''}
      ${e.dates ? `<span class="entry-dates">${esc(e.dates)}</span>` : ''}
    </div>`).join('');
}

function languagesHtml(langs) {
  return (langs || []).filter(l => l.name).map(l => `${esc(l.name)}${l.level ? ' (' + esc(l.level) + ')' : ''}`).join(', ');
}

function extrasHtml(extras) {
  let out = '';
  if (extras.projects) out += `<div class="section"><h3>פרויקטים</h3>${escLines(extras.projects)}</div>`;
  if (extras.volunteer) out += `<div class="section"><h3>התנדבות</h3>${escLines(extras.volunteer)}</div>`;
  if (extras.awards) out += `<div class="section"><h3>פרסים ופרסומים</h3>${escLines(extras.awards)}</div>`;
  if (extras.referencesLine) out += `<p class="references-line">המלצות זמינות לפי בקשה.</p>`;
  return out;
}

function printPageBreakCss(pageLength) {
  if (pageLength !== 'two') return '';
  return `@media print { .page-break { page-break-before: always; } }`;
}

function docShell(title, lang, styleCss, bodyHtml) {
  const dir = lang === 'en' ? 'ltr' : 'rtl';
  return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'he'}" dir="${dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<style>${styleCss}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

// 1. Modern Minimal
function renderModernMinimal(d) {
  const css = `
    body{font-family:Segoe UI,Arial,sans-serif;color:#1f2430;max-width:760px;margin:40px auto;line-height:1.55;padding:0 20px}
    h1{font-size:1.9rem;margin:0;color:#2563eb}
    .headline{color:#444;margin:2px 0 14px;font-size:1.05rem}
    .contact{font-size:.85rem;color:#555;margin-bottom:20px}
    .contact span{margin-inline-end:12px}
    h3{font-size:1.05rem;color:#2563eb;border-bottom:2px solid #2563eb;padding-bottom:4px;margin-top:24px}
    .entry{margin:10px 0}
    .entry-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
    .entry-dates{color:#666;font-size:.85rem}
    .entry-tools{color:#666;font-size:.85rem;margin-top:2px}
    ul{margin:6px 0;padding-inline-start:20px}
    ${printPageBreakCss(d.format.pageLength)}
  `;
  const body = `
    <h1>${esc(d.personal.fullName)}</h1>
    <div class="headline">${esc(d.personal.jobTitle)}</div>
    <div class="contact">
      ${d.personal.email ? `<span>${esc(d.personal.email)}</span>` : ''}
      ${d.personal.phone ? `<span>${esc(d.personal.phone)}</span>` : ''}
      ${d.personal.location ? `<span>${esc(d.personal.location)}</span>` : ''}
      ${d.personal.linkedin ? `<span>${esc(d.personal.linkedin)}</span>` : ''}
      ${d.personal.website ? `<span>${esc(d.personal.website)}</span>` : ''}
    </div>
    ${d.summary.text ? `<h3>תקציר</h3><p>${esc(d.summary.text)}</p>` : ''}
    ${d.experience.length ? `<h3>ניסיון תעסוקתי</h3>${experienceBlockHtml(d.experience)}` : ''}
    ${d.education.length ? `<h3 class="${d.format.pageLength === 'two' ? 'page-break' : ''}">השכלה</h3>${educationBlockHtml(d.education)}` : ''}
    ${d.skills.hardSkills ? `<h3>כישורים</h3><p>${esc(d.skills.hardSkills)}</p>` : ''}
    ${languagesHtml(d.skills.languages) ? `<h3>שפות</h3><p>${languagesHtml(d.skills.languages)}</p>` : ''}
    ${d.skills.certifications ? `<h3>הסמכות</h3><p>${esc(d.skills.certifications)}</p>` : ''}
    ${extrasHtml(d.extras)}
  `;
  return docShell(`${d.personal.fullName} - CV`, d.format.outputLanguage, css, body);
}

// 2. Classic Professional (ATS-friendly, black & white, no tables/graphics)
function renderClassicProfessional(d) {
  const css = `
    body{font-family:Georgia,"Times New Roman",serif;color:#000;max-width:720px;margin:40px auto;line-height:1.5;padding:0 20px}
    h1{font-size:1.7rem;margin:0;text-align:center}
    .headline{text-align:center;margin:4px 0 10px}
    .contact{text-align:center;font-size:.85rem;margin-bottom:16px}
    hr{border:none;border-top:1px solid #000;margin:14px 0}
    h3{font-size:1rem;text-transform:uppercase;letter-spacing:1px;margin-top:18px;margin-bottom:6px}
    .entry{margin:8px 0}
    .entry-head{display:flex;justify-content:space-between;flex-wrap:wrap}
    ul{margin:4px 0;padding-inline-start:20px}
    ${printPageBreakCss(d.format.pageLength)}
  `;
  const body = `
    <h1>${esc(d.personal.fullName)}</h1>
    <div class="headline">${esc(d.personal.jobTitle)}</div>
    <div class="contact">${[d.personal.email, d.personal.phone, d.personal.location, d.personal.linkedin, d.personal.website].filter(Boolean).map(esc).join(' | ')}</div>
    <hr>
    ${d.summary.text ? `<h3>תקציר מקצועי</h3><p>${esc(d.summary.text)}</p>` : ''}
    ${d.experience.length ? `<h3>ניסיון תעסוקתי</h3>${experienceBlockHtml(d.experience)}` : ''}
    ${d.education.length ? `<h3 class="${d.format.pageLength === 'two' ? 'page-break' : ''}">השכלה</h3>${educationBlockHtml(d.education)}` : ''}
    ${d.skills.hardSkills ? `<h3>כישורים</h3><p>${esc(d.skills.hardSkills)}</p>` : ''}
    ${languagesHtml(d.skills.languages) ? `<h3>שפות</h3><p>${languagesHtml(d.skills.languages)}</p>` : ''}
    ${d.skills.certifications ? `<h3>הסמכות</h3><p>${esc(d.skills.certifications)}</p>` : ''}
    ${extrasHtml(d.extras)}
  `;
  return docShell(`${d.personal.fullName} - CV`, d.format.outputLanguage, css, body);
}

// 3. Creative Sidebar
function renderCreativeSidebar(d) {
  const css = `
    body{font-family:Segoe UI,Arial,sans-serif;margin:0;color:#1f2430}
    .wrap{display:flex;min-height:100vh}
    .sidebar{flex:0 0 30%;background:#1f2430;color:#fff;padding:28px 20px}
    .sidebar h1{font-size:1.4rem;margin:0 0 4px}
    .sidebar .headline{color:#9fb3ff;margin-bottom:16px}
    .sidebar img{width:100%;max-width:140px;border-radius:50%;margin-bottom:16px;display:block}
    .sidebar .contact div{font-size:.85rem;margin-bottom:6px}
    .sidebar h3{font-size:.9rem;text-transform:uppercase;letter-spacing:1px;color:#9fb3ff;margin-top:20px;border-top:1px solid #3a4050;padding-top:10px}
    .main{flex:1;padding:28px 26px;line-height:1.55}
    .main h3{font-size:1.05rem;color:#1f2430;border-bottom:2px solid #1f2430;padding-bottom:4px;margin-top:22px}
    .entry{margin:10px 0}
    .entry-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
    .entry-dates{color:#666;font-size:.85rem}
    ul{margin:6px 0;padding-inline-start:20px}
    @media print{.wrap{display:block}.sidebar{width:100%}}
    ${printPageBreakCss(d.format.pageLength)}
  `;
  const body = `
    <div class="wrap">
      <div class="sidebar">
        ${d.personal.includePhoto && d.personal.photoDataUrl ? `<img src="${d.personal.photoDataUrl}" alt="תמונה">` : ''}
        <h1>${esc(d.personal.fullName)}</h1>
        <div class="headline">${esc(d.personal.jobTitle)}</div>
        <div class="contact">
          ${d.personal.email ? `<div>✉ ${esc(d.personal.email)}</div>` : ''}
          ${d.personal.phone ? `<div>☎ ${esc(d.personal.phone)}</div>` : ''}
          ${d.personal.location ? `<div>📍 ${esc(d.personal.location)}</div>` : ''}
          ${d.personal.linkedin ? `<div>🔗 ${esc(d.personal.linkedin)}</div>` : ''}
          ${d.personal.website ? `<div>🌐 ${esc(d.personal.website)}</div>` : ''}
        </div>
        ${d.skills.hardSkills ? `<h3>כישורים</h3><div>${splitList(d.skills.hardSkills).join(', ')}</div>` : ''}
        ${languagesHtml(d.skills.languages) ? `<h3>שפות</h3><div>${languagesHtml(d.skills.languages)}</div>` : ''}
        ${d.skills.certifications ? `<h3>הסמכות</h3><div>${esc(d.skills.certifications)}</div>` : ''}
      </div>
      <div class="main">
        ${d.summary.text ? `<h3>תקציר</h3><p>${esc(d.summary.text)}</p>` : ''}
        ${d.experience.length ? `<h3>ניסיון תעסוקתי</h3>${experienceBlockHtml(d.experience)}` : ''}
        ${d.education.length ? `<h3 class="${d.format.pageLength === 'two' ? 'page-break' : ''}">השכלה</h3>${educationBlockHtml(d.education)}` : ''}
        ${extrasHtml(d.extras)}
      </div>
    </div>
  `;
  return docShell(`${d.personal.fullName} - CV`, d.format.outputLanguage, css, body);
}

// 4. Elegant Executive
function renderElegantExecutive(d) {
  const css = `
    body{font-family:Georgia,'Playfair Display',serif;color:#1a1a2e;max-width:760px;margin:44px auto;line-height:1.6;padding:0 24px;background:#fdfcf9}
    h1{font-size:2rem;margin:0;letter-spacing:1px;color:#0b1f3a}
    .headline{color:#b8923f;margin:4px 0 14px;letter-spacing:.5px}
    .contact{font-size:.85rem;color:#555;margin-bottom:18px}
    .contact span{margin-inline-end:14px}
    h3{font-size:.95rem;letter-spacing:2px;text-transform:uppercase;color:#b8923f;border-bottom:1px solid #b8923f;padding-bottom:4px;margin-top:26px}
    .entry{margin:10px 0}
    .entry-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
    .entry-dates{color:#777;font-size:.85rem;font-style:italic}
    ul{margin:6px 0;padding-inline-start:20px}
    ${printPageBreakCss(d.format.pageLength)}
  `;
  const body = `
    <h1>${esc(d.personal.fullName)}</h1>
    <div class="headline">${esc(d.personal.jobTitle)}</div>
    <div class="contact">
      ${[d.personal.email, d.personal.phone, d.personal.location, d.personal.linkedin, d.personal.website].filter(Boolean).map(esc).map(s => `<span>${s}</span>`).join('')}
    </div>
    ${d.summary.text ? `<h3>תקציר מנהלים</h3><p>${esc(d.summary.text)}</p>` : ''}
    ${d.experience.length ? `<h3>ניסיון תעסוקתי</h3>${experienceBlockHtml(d.experience)}` : ''}
    ${d.education.length ? `<h3 class="${d.format.pageLength === 'two' ? 'page-break' : ''}">השכלה</h3>${educationBlockHtml(d.education)}` : ''}
    ${d.skills.hardSkills ? `<h3>כישורים</h3><p>${esc(d.skills.hardSkills)}</p>` : ''}
    ${languagesHtml(d.skills.languages) ? `<h3>שפות</h3><p>${languagesHtml(d.skills.languages)}</p>` : ''}
    ${d.skills.certifications ? `<h3>הסמכות</h3><p>${esc(d.skills.certifications)}</p>` : ''}
    ${extrasHtml(d.extras)}
  `;
  return docShell(`${d.personal.fullName} - CV`, d.format.outputLanguage, css, body);
}

// 5. Tech Compact (with CSS skill bars)
function skillBarsHtml(hardSkills) {
  const skills = splitList(hardSkills);
  if (!skills.length) return '';
  // Deterministic pseudo-level per skill so bars aren't all identical/blank.
  return `<div class="skillbars">${skills.map((s, i) => {
    const level = 70 + ((i * 7) % 30);
    return `<div class="skillbar"><span>${esc(s)}</span><div class="bar"><div class="fill" style="width:${level}%"></div></div></div>`;
  }).join('')}</div>`;
}

function renderTechCompact(d) {
  const css = `
    body{font-family:'Consolas','Segoe UI',monospace,sans-serif;color:#10151c;max-width:760px;margin:24px auto;line-height:1.4;padding:0 20px;font-size:.92rem}
    h1{font-size:1.6rem;margin:0;color:#10151c}
    .headline{color:#16a34a;margin:2px 0 10px;font-weight:bold}
    .contact{font-size:.8rem;color:#444;margin-bottom:14px}
    .contact span{margin-inline-end:10px}
    h3{font-size:.95rem;text-transform:uppercase;letter-spacing:1px;background:#10151c;color:#22c55e;padding:4px 8px;margin-top:16px}
    .entry{margin:6px 0 10px}
    .entry-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
    .entry-dates{color:#666;font-size:.8rem}
    ul{margin:4px 0;padding-inline-start:18px}
    .skillbars{display:grid;grid-template-columns:1fr 1fr;gap:6px 16px}
    .skillbar span{display:block;font-size:.8rem;margin-bottom:2px}
    .bar{background:#e5e7eb;border-radius:4px;height:8px;overflow:hidden}
    .fill{background:#22c55e;height:100%}
    ${printPageBreakCss(d.format.pageLength)}
  `;
  const body = `
    <h1>${esc(d.personal.fullName)}</h1>
    <div class="headline">${esc(d.personal.jobTitle)}</div>
    <div class="contact">
      ${[d.personal.email, d.personal.phone, d.personal.location, d.personal.linkedin, d.personal.website].filter(Boolean).map(esc).map(s => `<span>${s}</span>`).join('')}
    </div>
    ${d.summary.text ? `<h3>תקציר</h3><p>${esc(d.summary.text)}</p>` : ''}
    ${d.skills.hardSkills ? `<h3>כישורים</h3>${skillBarsHtml(d.skills.hardSkills)}` : ''}
    ${d.experience.length ? `<h3>ניסיון תעסוקתי</h3>${experienceBlockHtml(d.experience)}` : ''}
    ${d.education.length ? `<h3 class="${d.format.pageLength === 'two' ? 'page-break' : ''}">השכלה</h3>${educationBlockHtml(d.education)}` : ''}
    ${languagesHtml(d.skills.languages) ? `<h3>שפות</h3><p>${languagesHtml(d.skills.languages)}</p>` : ''}
    ${d.skills.certifications ? `<h3>הסמכות</h3><p>${esc(d.skills.certifications)}</p>` : ''}
    ${extrasHtml(d.extras)}
  `;
  return docShell(`${d.personal.fullName} - CV`, d.format.outputLanguage, css, body);
}

const STYLE_RENDERERS = {
  1: renderModernMinimal,
  2: renderClassicProfessional,
  3: renderCreativeSidebar,
  4: renderElegantExecutive,
  5: renderTechCompact
};

function renderCV(data) {
  const renderer = STYLE_RENDERERS[data.style] || renderModernMinimal;
  return renderer(data);
}
