/* ============================================================
   Fishbone Diagram Quiz Utilities
   Shared functions for lab data, SVG generation, and validation
   ============================================================ */

// Lab Values Database - All 5 Categories
const LAB_DATA = {
  CBC: {
    displayName: 'Complete Blood Count (CBC)',
    shortName: 'CBC',
    labs: [
      { name: 'WBC', units: '5,000-10,000/mm³', display: 'WBC\n5,000-10,000/mm³' },
      { name: 'Hgb (Male)', units: '14-17 g/dL', display: 'Hgb (Male)\n14-17 g/dL' },
      { name: 'Hct (Male)', units: '42-52%', display: 'Hct (Male)\n42-52%' },
      { name: 'Platelets', units: '150,000-400,000/mm³', display: 'Platelets\n150,000-400,000/mm³' }
    ]
  },
  BMP: {
    displayName: 'Basic Metabolic Panel (BMP)',
    shortName: 'BMP',
    labs: [
      { name: 'Na⁺', units: '135-145 mEq/L', display: 'Na⁺\n135-145 mEq/L' },
      { name: 'K⁺', units: '3.5-5.0 mEq/L', display: 'K⁺\n3.5-5.0 mEq/L' },
      { name: 'Cl⁻', units: '95-105 mEq/L', display: 'Cl⁻\n95-105 mEq/L' },
      { name: 'CO₂', units: '23-30 mEq/L', display: 'CO₂\n23-30 mEq/L' },
      { name: 'BUN', units: '7-20 mg/dL', display: 'BUN\n7-20 mg/dL' },
      { name: 'Creatinine', units: '0.7-1.4 mg/dL', display: 'Creatinine\n0.7-1.4 mg/dL' },
      { name: 'Glucose', units: '70-100 mg/dL', display: 'Glucose\n70-100 mg/dL' },
      { name: 'Ca²⁺', units: '8.5-10.5 mg/dL', display: 'Ca²⁺\n8.5-10.5 mg/dL' }
    ]
  },
  Liver: {
    displayName: 'Liver Panel',
    shortName: 'Liver',
    labs: [
      { name: 'AST', units: '10-40 U/L', display: 'AST\n10-40 U/L' },
      { name: 'ALT', units: '10-55 U/L', display: 'ALT\n10-55 U/L' },
      { name: 'ALP', units: '30-120 U/L', display: 'ALP\n30-120 U/L' },
      { name: 'T-Bilirubin', units: '0.3-1.0 mg/dL', display: 'T-Bilirubin\n0.3-1.0 mg/dL' }
    ]
  },
  Coagulation: {
    displayName: 'Coagulation Panel',
    shortName: 'Coagulation',
    labs: [
      { name: 'PT', units: '11-13 seconds', display: 'PT\n11-13 seconds' },
      { name: 'INR', units: '0.8-1.2', display: 'INR\n0.8-1.2' },
      { name: 'aPTT', units: '30-40 seconds', display: 'aPTT\n30-40 seconds' },
      { name: 'PTT', units: '60-70 seconds', display: 'PTT\n60-70 seconds' }
    ]
  },
  ABG: {
    displayName: 'Arterial Blood Gas (ABG)',
    shortName: 'ABG',
    labs: [
      { name: 'pH', units: '7.35-7.45', display: 'pH\n7.35-7.45' },
      { name: 'PaCO₂', units: '35-45 mmHg', display: 'PaCO₂\n35-45 mmHg' },
      { name: 'HCO₃⁻', units: '22-26 mEq/L', display: 'HCO₃⁻\n22-26 mEq/L' },
      { name: 'PaO₂', units: '80-100 mmHg', display: 'PaO₂\n80-100 mmHg' },
      { name: 'O₂ Sat', units: '≥95%', display: 'O₂ Sat\n≥95%' }
    ]
  }
};

// Get ordered category keys for 5 total questions (1 per category)
function getCategoryOrder() {
  return ['CBC', 'BMP', 'Liver', 'Coagulation', 'ABG'];
}

// Get correct lab names for a category
function getCorrectLabNames(categoryKey) {
  const category = LAB_DATA[categoryKey];
  if (!category) return [];
  return category.labs.map(lab => lab.name);
}

// Get correct lab ranges for a category (for fill-in-the-blank)
function getCorrectLabRanges(categoryKey) {
  const category = LAB_DATA[categoryKey];
  if (!category) return [];
  return category.labs.map(lab => lab.units);
}

// The viewBox coordinates also define the placement grid for the quiz controls.
const FISHBONE_DIAGRAMS = {
  CBC: {
    width: 423,
    height: 232,
    strokeWidth: 4.2,
    path: 'M106.5 31.2 L161.2 95.2 H243.9 L298.3 31.2 M106 160.4 L161.2 95.2 M243.9 95.2 L298 160.1'
  },
  BMP: {
    width: 514,
    height: 172,
    strokeWidth: 3.75,
    path: 'M96 79.4 H340 M173.6 32 V127 M270.7 32 V127 M388 20.6 L340 79.4 L386 133'
  },
  Liver: {
    width: 261,
    height: 162,
    strokeWidth: 4,
    path: 'M68 30.8 L163.6 110.6 M69.8 111.2 L164.2 31.5'
  },
  Coagulation: {
    width: 200,
    height: 132,
    strokeWidth: 3.6,
    path: 'M27.3 60.1 H97 M148.8 11.5 L97 60.1 L158.3 106.2'
  },
  ABG: {
    width: 465,
    height: 123,
    strokeWidth: 3.5,
    path: 'M63 98 L95 32 M151.3 97.7 L183.1 32.1 M239.5 97.7 L271.3 32.2 M327.1 99.5 L359 33.5'
  }
};

function generateFishboneSVG(categoryKey) {
  const { width, height, strokeWidth, path } = FISHBONE_DIAGRAMS[categoryKey];
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"
      width="${width}" height="${height}" aria-hidden="true" focusable="false">
      <rect width="${width}" height="${height}" fill="white" />
      <path d="${path}" fill="none" stroke="#111" stroke-width="${strokeWidth}" stroke-linejoin="round" />
    </svg>`;
}

// Escape XML special characters
function escapeXML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Generate MCQ dropdown options
function generateDropdownHTML(branchIndex, categoryKey, selectedValue = 'Select') {
  const category = LAB_DATA[categoryKey];
  if (!category) return '';

  const labs = category.labs;
  let html = `<select id="branch-${branchIndex}" class="fishbone-dropdown" data-branch="${branchIndex}">
    <option value="Select">Select</option>`;

  labs.forEach(lab => {
    const selected = selectedValue === lab.name ? 'selected' : '';
    html += `<option value="${escapeXML(lab.name)}" ${selected}>${escapeXML(lab.name)}</option>`;
  });

  html += `</select>`;
  return html;
}

// Generate fill-in-the-blank input field
function generateInputHTML(branchIndex, labName) {
  return `<input type="text" id="branch-${branchIndex}" class="fishbone-input" data-branch="${branchIndex}" data-lab="${escapeXML(labName)}" placeholder="Type range/value" autocomplete="off" />`;
}

// Normalize answer for validation
function normalizeAnswer(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^\d.%-]/g, '');
}

// Check MCQ answers
function validateMCQAnswers(selectedValues, correctLabNames) {
  if (!Array.isArray(selectedValues) || !Array.isArray(correctLabNames)) {
    return false;
  }

  const selected = selectedValues.filter(v => v !== 'Select' && v !== '').sort();
  const correct = correctLabNames.slice().sort();

  if (selected.length !== correct.length) {
    return false;
  }

  return selected.every((val, idx) => val === correct[idx]);
}

// Check fill-in-the-blank answers with flexible matching
function validateFillInTheBlankAnswers(userInputs, correctRanges) {
  if (!Array.isArray(userInputs) || !Array.isArray(correctRanges)) {
    return false;
  }

  if (userInputs.length !== correctRanges.length) {
    return false;
  }

  return userInputs.every((userInput, idx) => {
    const normalized = normalizeAnswer(userInput);
    const expected = normalizeAnswer(correctRanges[idx]);
    
    // Exact match
    if (normalized === expected) return true;
    
    // Partial match for ranges (e.g., "135145" matches "135-145")
    if (normalized.includes(expected.split('-')[0]) || expected.includes(normalized.split('-')[0])) {
      return true;
    }

    return false;
  });
}

// Get MCQ results breakdown
function getMCQResultsBreakdown(selectedValues, correctLabNames) {
  const correctCount = selectedValues.filter((val, idx) => {
    return val === 'Select' ? false : val === correctLabNames[idx];
  }).length;

  const total = correctLabNames.length;
  return {
    correct: correctCount,
    total: total,
    percentage: Math.round((correctCount / total) * 100)
  };
}

// Get fill-in results breakdown
function getFillInResultsBreakdown(userInputs, correctRanges) {
  const results = [];
  
  userInputs.forEach((input, idx) => {
    const normalized = normalizeAnswer(input);
    const expected = normalizeAnswer(correctRanges[idx]);
    const isCorrect = normalized === expected || normalized.includes(expected.split('-')[0]) || expected.includes(normalized.split('-')[0]);
    
    results.push({
      index: idx,
      correct: isCorrect,
      userAnswer: input,
      correctAnswer: correctRanges[idx]
    });
  });

  const correctCount = results.filter(r => r.correct).length;
  const total = results.length;

  return {
    correct: correctCount,
    total: total,
    percentage: Math.round((correctCount / total) * 100),
    details: results
  };
}

// Utility: Scroll to element smoothly
function scrollToElement(element) {
  if (!element) return;
  setTimeout(() => {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// Utility: Get all elements with class
function getAllByClass(className) {
  return document.querySelectorAll(`.${className}`);
}

// Utility: Set element HTML safely
function setElementHTML(element, html) {
  if (!element) return;
  element.innerHTML = html;
}

// Utility: Add class to element
function addClass(element, className) {
  if (element && className) {
    element.classList.add(className);
  }
}

// Utility: Remove class from element
function removeClass(element, className) {
  if (element && className) {
    element.classList.remove(className);
  }
}

// Utility: Check if element has class
function hasClass(element, className) {
  return element && element.classList.contains(className);
}
