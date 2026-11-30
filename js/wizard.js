// Wizard navigation, dynamic repeatable sections, and wiring between the form and cvData.

const steps = Array.from(document.querySelectorAll('.step'));
let currentStep = 0;

function showStep(index) {
  steps.forEach(s => s.hidden = Number(s.dataset.step) !== index);
  currentStep = index;
  document.getElementById('progressFill').style.width = `${((index + 1) / steps.length) * 100}%`;
  document.getElementById('btnBack').disabled = index === 0;
  document.getElementById('btnNext').textContent = index === steps.length - 1 ? 'סיום' : 'הבא';
  if (index === 8) {
    collectFlatFields();
    renderPreview();
  }
}

function markInvalid(el) { el.classList.add('field-error'); }
function clearInvalid(el) { el.classList.remove('field-error'); }

function validateStep(index) {
  if (index === 1 && cvData.style === null) {
    alert('בחר/י סטייל לפני שממשיכים.');
    return false;
  }
  if (index === 2) {
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    let ok = true;
    [fullName, email].forEach(el => {
      if (!el.value.trim()) { markInvalid(el); ok = false; } else { clearInvalid(el); }
    });
    if (!ok) alert('נא למלא שם מלא ואימייל לפני שממשיכים.');
    return ok;
  }
  return true;
}

// --- Flat fields (steps 2, 3, 6, 7): read/write directly to cvData ---

function collectFlatFields() {
  const p = cvData.personal;
  p.fullName = document.getElementById('fullName').value;
  p.jobTitle = document.getElementById('jobTitle').value;
  p.phone = document.getElementById('phone').value;
  p.email = document.getElementById('email').value;
  p.location = document.getElementById('location').value;
  p.linkedin = document.getElementById('linkedin').value;
  p.website = document.getElementById('website').value;
  p.includePhoto = document.getElementById('includePhoto').checked;

  cvData.summary.text = document.getElementById('summaryText').value;
  cvData.summary.yearsExp = document.getElementById('yearsExp').value;
  cvData.summary.strengths = document.getElementById('strengths').value;

  cvData.skills.hardSkills = document.getElementById('hardSkills').value;
  cvData.skills.certifications = document.getElementById('certifications').value;

  cvData.format.pageLength = document.getElementById('pageLength').value;
  cvData.format.outputLanguage = document.getElementById('outputLanguage').value;

  cvData.extras.projects = document.getElementById('projects').value;
  cvData.extras.volunteer = document.getElementById('volunteer').value;
  cvData.extras.awards = document.getElementById('awards').value;
  cvData.extras.referencesLine = document.getElementById('referencesLine').checked;

  saveToLocalStorage();
}

function populateFlatFields() {
  const p = cvData.personal;
  document.getElementById('fullName').value = p.fullName || '';
  document.getElementById('jobTitle').value = p.jobTitle || '';
  document.getElementById('phone').value = p.phone || '';
  document.getElementById('email').value = p.email || '';
  document.getElementById('location').value = p.location || '';
  document.getElementById('linkedin').value = p.linkedin || '';
  document.getElementById('website').value = p.website || '';
  document.getElementById('includePhoto').checked = !!p.includePhoto;
  document.getElementById('photoUploadRow').hidden = !p.includePhoto;
  if (p.photoDataUrl) {
    const img = document.getElementById('photoPreview');
    img.src = p.photoDataUrl;
    img.hidden = false;
  }

  document.getElementById('summaryText').value = cvData.summary.text || '';
  document.getElementById('yearsExp').value = cvData.summary.yearsExp || '';
  document.getElementById('strengths').value = cvData.summary.strengths || '';

  document.getElementById('hardSkills').value = cvData.skills.hardSkills || '';
  document.getElementById('certifications').value = cvData.skills.certifications || '';

  document.getElementById('pageLength').value = cvData.format.pageLength || 'one';
  document.getElementById('outputLanguage').value = cvData.format.outputLanguage || 'he';

  document.getElementById('projects').value = cvData.extras.projects || '';
  document.getElementById('volunteer').value = cvData.extras.volunteer || '';
  document.getElementById('awards').value = cvData.extras.awards || '';
  document.getElementById('referencesLine').checked = !!cvData.extras.referencesLine;
}

function wireFlatAutosave() {
  const ids = ['fullName', 'jobTitle', 'phone', 'email', 'location', 'linkedin', 'website',
    'summaryText', 'yearsExp', 'strengths', 'hardSkills', 'certifications',
    'pageLength', 'outputLanguage', 'projects', 'volunteer', 'awards'];
  ids.forEach(id => document.getElementById(id).addEventListener('input', () => { collectFlatFields(); }));
  ['includePhoto', 'referencesLine'].forEach(id => document.getElementById(id).addEventListener('change', () => { collectFlatFields(); }));
}

// --- Style picker ---

function wireStylePicker() {
  document.querySelectorAll('.style-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.style-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      cvData.style = Number(card.dataset.style);
      saveToLocalStorage();
    });
  });
}

function populateStylePicker() {
  document.querySelectorAll('.style-card').forEach(card => {
    card.classList.toggle('selected', Number(card.dataset.style) === cvData.style);
  });
}

// --- Photo upload ---

function wirePhotoUpload() {
  document.getElementById('includePhoto').addEventListener('change', e => {
    document.getElementById('photoUploadRow').hidden = !e.target.checked;
  });
  document.getElementById('photoFile').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      cvData.personal.photoDataUrl = reader.result;
      const img = document.getElementById('photoPreview');
      img.src = reader.result;
      img.hidden = false;
      saveToLocalStorage();
    };
    reader.readAsDataURL(file);
  });
}

// --- Experience (repeatable) ---

function renderExperienceList() {
  const container = document.getElementById('experienceList');
  container.innerHTML = '';
  cvData.experience.forEach((entry, idx) => {
    const card = document.createElement('div');
    card.className = 'repeat-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}">✕ הסרה</button>
      <div class="grid2">
        <label>תפקיד<input type="text" class="exp-title" data-idx="${idx}" value="${esc(entry.title)}"></label>
        <label>חברה<input type="text" class="exp-company" data-idx="${idx}" value="${esc(entry.company)}"></label>
        <label>מתאריך<input type="text" class="exp-start" data-idx="${idx}" value="${esc(entry.start)}" placeholder="2020"></label>
        <label>עד תאריך<input type="text" class="exp-end" data-idx="${idx}" value="${esc(entry.end)}" placeholder="2023" ${entry.present ? 'disabled' : ''}></label>
        <label>מיקום<input type="text" class="exp-location" data-idx="${idx}" value="${esc(entry.location)}"></label>
        <label class="checkbox-row"><input type="checkbox" class="exp-present" data-idx="${idx}" ${entry.present ? 'checked' : ''}> תפקיד נוכחי</label>
      </div>
      <label>תחומי אחריות / הישגים (נקודה אחת לכל שורה)</label>
      <div class="bullets" data-idx="${idx}"></div>
      <button type="button" class="btn-add exp-add-bullet" data-idx="${idx}">+ שורה</button>
      <label>כלים / טכנולוגיות<input type="text" class="exp-tools" data-idx="${idx}" value="${esc(entry.tools)}"></label>
    `;
    container.appendChild(card);
    renderBullets(card.querySelector('.bullets'), entry, idx);
  });
}

function renderBullets(container, entry, expIdx) {
  container.innerHTML = '';
  entry.bullets.forEach((bullet, bIdx) => {
    const row = document.createElement('div');
    row.className = 'bullet-row';
    row.innerHTML = `<input type="text" value="${esc(bullet)}"><button type="button">✕</button>`;
    row.querySelector('input').addEventListener('input', e => {
      entry.bullets[bIdx] = e.target.value;
      saveToLocalStorage();
    });
    row.querySelector('button').addEventListener('click', () => {
      entry.bullets.splice(bIdx, 1);
      if (!entry.bullets.length) entry.bullets.push('');
      renderBullets(container, entry, expIdx);
      saveToLocalStorage();
    });
    container.appendChild(row);
  });
}

function wireExperienceEvents() {
  document.getElementById('addExperience').addEventListener('click', () => {
    cvData.experience.push(newExperienceEntry());
    renderExperienceList();
    saveToLocalStorage();
  });
  const list = document.getElementById('experienceList');
  list.addEventListener('click', e => {
    if (e.target.classList.contains('remove-btn')) {
      cvData.experience.splice(Number(e.target.dataset.idx), 1);
      renderExperienceList();
      saveToLocalStorage();
    }
    if (e.target.classList.contains('exp-add-bullet')) {
      const idx = Number(e.target.dataset.idx);
      cvData.experience[idx].bullets.push('');
      renderExperienceList();
      saveToLocalStorage();
    }
  });
  list.addEventListener('input', e => {
    const idx = e.target.dataset.idx;
    if (idx === undefined) return;
    const entry = cvData.experience[Number(idx)];
    if (e.target.classList.contains('exp-title')) entry.title = e.target.value;
    if (e.target.classList.contains('exp-company')) entry.company = e.target.value;
    if (e.target.classList.contains('exp-start')) entry.start = e.target.value;
    if (e.target.classList.contains('exp-end')) entry.end = e.target.value;
    if (e.target.classList.contains('exp-location')) entry.location = e.target.value;
    if (e.target.classList.contains('exp-tools')) entry.tools = e.target.value;
    saveToLocalStorage();
  });
  list.addEventListener('change', e => {
    if (e.target.classList.contains('exp-present')) {
      const idx = Number(e.target.dataset.idx);
      cvData.experience[idx].present = e.target.checked;
      renderExperienceList();
      saveToLocalStorage();
    }
  });
}

// --- Education (repeatable) ---

function renderEducationList() {
  const container = document.getElementById('educationList');
  container.innerHTML = '';
  cvData.education.forEach((entry, idx) => {
    const card = document.createElement('div');
    card.className = 'repeat-card';
    card.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}">✕ הסרה</button>
      <div class="grid2">
        <label>תואר / הסמכה<input type="text" class="edu-degree" data-idx="${idx}" value="${esc(entry.degree)}"></label>
        <label>מוסד לימודים<input type="text" class="edu-institution" data-idx="${idx}" value="${esc(entry.institution)}"></label>
        <label>תאריכים<input type="text" class="edu-dates" data-idx="${idx}" value="${esc(entry.dates)}" placeholder="2015 - 2019"></label>
      </div>
    `;
    container.appendChild(card);
  });
}

function wireEducationEvents() {
  document.getElementById('addEducation').addEventListener('click', () => {
    cvData.education.push(newEducationEntry());
    renderEducationList();
    saveToLocalStorage();
  });
  const list = document.getElementById('educationList');
  list.addEventListener('click', e => {
    if (e.target.classList.contains('remove-btn')) {
      cvData.education.splice(Number(e.target.dataset.idx), 1);
      renderEducationList();
      saveToLocalStorage();
    }
  });
  list.addEventListener('input', e => {
    const idx = e.target.dataset.idx;
    if (idx === undefined) return;
    const entry = cvData.education[Number(idx)];
    if (e.target.classList.contains('edu-degree')) entry.degree = e.target.value;
    if (e.target.classList.contains('edu-institution')) entry.institution = e.target.value;
    if (e.target.classList.contains('edu-dates')) entry.dates = e.target.value;
    saveToLocalStorage();
  });
}

// --- Languages (repeatable) ---

function renderLanguagesList() {
  const container = document.getElementById('languagesList');
  container.innerHTML = '';
  cvData.skills.languages.forEach((entry, idx) => {
    const row = document.createElement('div');
    row.className = 'repeat-card';
    row.innerHTML = `
      <button type="button" class="remove-btn" data-idx="${idx}">✕ הסרה</button>
      <div class="grid2">
        <label>שפה<input type="text" class="lang-name" data-idx="${idx}" value="${esc(entry.name)}"></label>
        <label>רמה<input type="text" class="lang-level" data-idx="${idx}" value="${esc(entry.level)}" placeholder="שפת אם / שוטף"></label>
      </div>
    `;
    container.appendChild(row);
  });
}

function wireLanguagesEvents() {
  document.getElementById('addLanguage').addEventListener('click', () => {
    cvData.skills.languages.push(newLanguageEntry());
    renderLanguagesList();
    saveToLocalStorage();
  });
  const list = document.getElementById('languagesList');
  list.addEventListener('click', e => {
    if (e.target.classList.contains('remove-btn')) {
      cvData.skills.languages.splice(Number(e.target.dataset.idx), 1);
      renderLanguagesList();
      saveToLocalStorage();
    }
  });
  list.addEventListener('input', e => {
    const idx = e.target.dataset.idx;
    if (idx === undefined) return;
    const entry = cvData.skills.languages[Number(idx)];
    if (e.target.classList.contains('lang-name')) entry.name = e.target.value;
    if (e.target.classList.contains('lang-level')) entry.level = e.target.value;
    saveToLocalStorage();
  });
}

// --- Review / preview / downloads ---

function renderPreview() {
  document.getElementById('previewFrame').srcdoc = renderCV(cvData);
}

function wireReviewActions() {
  document.getElementById('btnDownloadHtml').addEventListener('click', () => downloadHtmlFile(cvData));
  document.getElementById('btnDownloadText').addEventListener('click', () => downloadTextFile(cvData));
  document.getElementById('btnSaveData').addEventListener('click', () => downloadJsonData(cvData));
  document.getElementById('btnPrint').addEventListener('click', () => printCV(cvData));
  document.getElementById('btnStartOver').addEventListener('click', () => {
    if (!confirm('להתחיל מחדש? כל הנתונים הנוכחיים יימחקו.')) return;
    cvData = defaultData();
    localStorage.removeItem(STORAGE_KEY);
    resetFormToData();
    showImportedText('');
    showStep(0);
  });
}

function resetFormToData() {
  populateFlatFields();
  populateStylePicker();
  renderExperienceList();
  renderEducationList();
  renderLanguagesList();
}

// --- New / edit entry point ---

function wireEntryChoice() {
  document.getElementById('choiceNew').addEventListener('click', () => {
    cvData = defaultData();
    resetFormToData();
    showImportedText('');
    showStep(1);
  });
  document.getElementById('choiceEdit').addEventListener('click', () => {
    document.getElementById('loadDataInput').click();
  });
  document.getElementById('loadDataInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        cvData = Object.assign(defaultData(), JSON.parse(reader.result));
        resetFormToData();
        showImportedText('');
        showStep(1);
      } catch (err) {
        alert('לא הצלחתי לקרוא את הקובץ - ודא/י שזהו קובץ JSON שהורד מהכלי הזה.');
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('choiceImport').addEventListener('click', () => {
    document.getElementById('importFileInput').click();
  });
  document.getElementById('importFileInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    handleImportedFile(file);
  });
}

// --- Navigation buttons ---

function wireNav() {
  document.getElementById('btnNext').addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < steps.length - 1) showStep(currentStep + 1);
  });
  document.getElementById('btnBack').addEventListener('click', () => {
    if (currentStep > 0) showStep(currentStep - 1);
  });
}

// --- Init ---

document.addEventListener('DOMContentLoaded', () => {
  const saved = loadFromLocalStorage();
  if (saved) cvData = Object.assign(defaultData(), saved);

  wireEntryChoice();
  wireStylePicker();
  wirePhotoUpload();
  wireFlatAutosave();
  wireExperienceEvents();
  wireEducationEvents();
  wireLanguagesEvents();
  wireReviewActions();
  wireNav();

  resetFormToData();
  showStep(0);
});
