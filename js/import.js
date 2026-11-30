// Client-side, no-AI import helpers: extract raw text from an uploaded .docx or .pdf file
// (via mammoth.js / pdf.js, both running entirely in the browser), then use simple regex
// heuristics to auto-fill a few obvious fields (email, phone, LinkedIn, website).

if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
}

async function extractTextFromDocx(file) {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function extractTextFromPdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = '';
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    text += content.items.map(item => item.str).join(' ') + '\n';
  }
  return text;
}

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(\+?\d[\d\-\s()]{7,14}\d)/;
const LINKEDIN_RE = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-_/]+/i;
const WEBSITE_RE = /(https?:\/\/)?(www\.)?(github\.com|[a-zA-Z0-9-]+\.[a-zA-Z]{2,})\/[a-zA-Z0-9\-_./]*/i;

function guessContactInfo(text) {
  const email = (text.match(EMAIL_RE) || [])[0] || '';
  const phone = (text.match(PHONE_RE) || [])[0] || '';
  const linkedin = (text.match(LINKEDIN_RE) || [])[0] || '';
  // Look for a non-LinkedIn URL/website candidate, skipping the email's own domain.
  let website = '';
  const urlMatches = text.match(/https?:\/\/[^\s,;]+/g) || [];
  const nonLinkedin = urlMatches.find(u => !/linkedin\.com/i.test(u));
  if (nonLinkedin) website = nonLinkedin;
  // Best-guess full name: first non-empty line that isn't itself the email/phone/a URL.
  const firstLine = text.split('\n').map(l => l.trim()).find(l =>
    l && !EMAIL_RE.test(l) && !/^https?:\/\//i.test(l) && l.length < 60);
  return { email, phone, linkedin, website, fullNameGuess: firstLine || '' };
}

async function handleImportedFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  let text = '';
  try {
    if (ext === 'docx') {
      text = await extractTextFromDocx(file);
    } else if (ext === 'pdf') {
      text = await extractTextFromPdf(file);
    } else {
      alert('פורמט לא נתמך - רק .docx או .pdf (קובצי .doc ישנים אינם נתמכים).');
      return;
    }
  } catch (err) {
    alert('לא הצלחתי לקרוא את הקובץ. ודא/י שזהו קובץ .docx או .pdf תקין.');
    return;
  }

  const guess = guessContactInfo(text);
  cvData = defaultData();
  cvData.personal.email = guess.email;
  cvData.personal.phone = guess.phone;
  cvData.personal.linkedin = guess.linkedin;
  cvData.personal.website = guess.website;
  cvData.personal.fullName = guess.fullNameGuess;

  resetFormToData();
  showImportedText(text);
  showStep(1);
}

function showImportedText(text) {
  const panel = document.getElementById('importedTextPanel');
  const area = document.getElementById('importedTextArea');
  if (text && text.trim()) {
    area.value = text.trim();
    panel.hidden = false;
    panel.open = true;
  } else {
    area.value = '';
    panel.hidden = true;
  }
}
