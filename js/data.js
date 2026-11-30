// Central data model for the CV being built, plus localStorage autosave helpers.
const STORAGE_KEY = 'cvBuilderData';

function defaultData() {
  return {
    style: null,
    personal: {
      fullName: '', jobTitle: '', phone: '', email: '', location: '',
      linkedin: '', website: '', includePhoto: false, photoDataUrl: ''
    },
    summary: { text: '', yearsExp: '', strengths: '' },
    experience: [],
    education: [],
    skills: { hardSkills: '', languages: [], certifications: '' },
    format: { pageLength: 'one', outputLanguage: 'he' },
    extras: { projects: '', volunteer: '', awards: '', referencesLine: false }
  };
}

let cvData = defaultData();

function newExperienceEntry() {
  return { company: '', title: '', start: '', end: '', present: false, location: '', bullets: [''], tools: '' };
}

function newEducationEntry() {
  return { degree: '', institution: '', dates: '' };
}

function newLanguageEntry() {
  return { name: '', level: '' };
}

function saveToLocalStorage() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cvData)); } catch (e) { /* ignore quota errors */ }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
