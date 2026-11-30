// Download / export helpers: HTML file, plain-text/Markdown copy, JSON data (for later editing), print.

function slug(str) {
  return String(str || 'CV').trim().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '') || 'CV';
}

function todayStamp() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadHtmlFile(data) {
  const html = renderCV(data);
  downloadBlob(html, `CV_${slug(data.personal.fullName)}_${todayStamp()}.html`, 'text/html');
}

function buildMarkdown(d) {
  let md = `# ${d.personal.fullName}\n`;
  if (d.personal.jobTitle) md += `${d.personal.jobTitle}\n\n`;
  const contact = [d.personal.email, d.personal.phone, d.personal.location, d.personal.linkedin, d.personal.website].filter(Boolean);
  if (contact.length) md += contact.join(' | ') + '\n\n';
  if (d.summary.text) md += `## תקציר\n${d.summary.text}\n\n`;
  if (d.experience.length) {
    md += `## ניסיון תעסוקתי\n`;
    d.experience.forEach(e => {
      md += `### ${e.title}${e.company ? ' - ' + e.company : ''} (${e.start || ''} - ${e.present ? 'היום' : (e.end || '')})\n`;
      (e.bullets || []).filter(b => b.trim()).forEach(b => md += `- ${b}\n`);
      if (e.tools) md += `כלים: ${e.tools}\n`;
      md += `\n`;
    });
  }
  if (d.education.length) {
    md += `## השכלה\n`;
    d.education.forEach(e => md += `- ${e.degree}${e.institution ? ' - ' + e.institution : ''} ${e.dates ? '(' + e.dates + ')' : ''}\n`);
    md += `\n`;
  }
  if (d.skills.hardSkills) md += `## כישורים\n${d.skills.hardSkills}\n\n`;
  const langs = (d.skills.languages || []).filter(l => l.name).map(l => `${l.name}${l.level ? ' (' + l.level + ')' : ''}`).join(', ');
  if (langs) md += `## שפות\n${langs}\n\n`;
  if (d.skills.certifications) md += `## הסמכות\n${d.skills.certifications}\n\n`;
  if (d.extras.projects) md += `## פרויקטים\n${d.extras.projects}\n\n`;
  if (d.extras.volunteer) md += `## התנדבות\n${d.extras.volunteer}\n\n`;
  if (d.extras.awards) md += `## פרסים ופרסומים\n${d.extras.awards}\n\n`;
  if (d.extras.referencesLine) md += `המלצות זמינות לפי בקשה.\n`;
  return md;
}

function downloadTextFile(data) {
  downloadBlob(buildMarkdown(data), `CV_${slug(data.personal.fullName)}_${todayStamp()}.md`, 'text/markdown');
}

function downloadJsonData(data) {
  downloadBlob(JSON.stringify(data, null, 2), `CV_DATA_${slug(data.personal.fullName)}_${todayStamp()}.json`, 'application/json');
}

function printCV(data) {
  const html = renderCV(data);
  const w = window.open('', '_blank');
  if (!w) { alert('הדפדפן חסם חלון קופץ - אפשרי חלונות קופצים כדי להדפיס.'); return; }
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.onload = () => w.print();
}
