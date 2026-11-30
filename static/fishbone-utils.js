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
      { name: 'WBC', range: '5,000-10,000', unit: '/mm³' },
      { name: 'Hgb', range: '14-17', unit: 'g/dL' },
      { name: 'Hct', range: '42-52', unit: '%' },
      { name: 'Platelets', range: '150,000-400,000', unit: '/mm³' },
      // Mayo Clinic Laboratories, adult male CBC: https://www.mayocliniclabs.com/test-catalog/overview/9109
      { name: 'RBC', range: '4.35-5.65', unit: 'million/µL' }
    ]
  },
  BMP: {
    displayName: 'Chemistry (BMP + Electrolytes)',
    shortName: 'BMP',
    labs: [
      { name: 'Na⁺', range: '135-145', unit: 'mEq/L' },
      { name: 'K⁺', range: '3.5-5.0', unit: 'mEq/L' },
      { name: 'Cl⁻', range: '95-105', unit: 'mEq/L' },
      { name: 'CO₂', range: '23-30', unit: 'mEq/L' },
      { name: 'BUN', range: '7-20', unit: 'mg/dL' },
      { name: 'Creatinine', range: '0.7-1.4', unit: 'mg/dL' },
      { name: 'Glucose', range: '70-100', unit: 'mg/dL' },
      { name: 'Total Ca²⁺', range: '8.5-10.5', unit: 'mg/dL' },
      // Mayo Clinic Laboratories, adult serum ionized calcium: https://www.mayocliniclabs.com/test-catalog/overview/8378
      { name: 'Ionized Ca²⁺', range: '4.57-5.43', unit: 'mg/dL' },
      // OpenStax Clinical Nursing Skills: https://openstax.org/books/clinical-nursing-skills/pages/24-3-nursing-assessment
      { name: 'Magnesium', range: '1.3-2.1', unit: 'mEq/L' }
    ]
  },
  Liver: {
    displayName: 'Liver Panel',
    shortName: 'Liver',
    labs: [
      { name: 'AST', range: '10-40', unit: 'U/L' },
      { name: 'ALT', range: '10-55', unit: 'U/L' },
      { name: 'ALP', range: '30-120', unit: 'U/L' },
      { name: 'T-Bilirubin', range: '0.3-1.0', unit: 'mg/dL' },
      // Mayo Clinic Laboratories: https://www.mayocliniclabs.com/test-catalog/overview/81787
      { name: 'D-Bilirubin', range: '0.0-0.3', unit: 'mg/dL' },
      // Mayo Clinic Laboratories and the comprehensive quiz: https://www.mayocliniclabs.com/test-catalog/overview/8436
      { name: 'Albumin', range: '3.5-5.0', unit: 'g/dL' },
      // MedlinePlus, adult teaching range: https://medlineplus.gov/ency/article/003458.htm
      { name: 'GGT', range: '5-40', unit: 'U/L' }
    ]
  },
  Coagulation: {
    displayName: 'Coagulation Panel',
    shortName: 'Coagulation',
    labs: [
      { name: 'PT', range: '11-13', unit: 'seconds' },
      { name: 'INR', range: '0.8-1.2', unit: '' },
      { name: 'aPTT', range: '30-40', unit: 'seconds' },
      { name: 'PTT', range: '60-70', unit: 'seconds' },
      // Mayo Clinic Laboratories, assay in FEU: https://www.mayocliniclabs.com/test-catalog/overview/40936
      { name: 'D-dimer', range: '≤500', unit: 'ng/mL FEU' }
    ]
  },
  ABG: {
    displayName: 'Arterial Blood Gas (ABG)',
    shortName: 'ABG',
    labs: [
      { name: 'pH', range: '7.35-7.45', unit: '' },
      { name: 'PaCO₂', range: '35-45', unit: 'mmHg' },
      { name: 'HCO₃⁻', range: '22-26', unit: 'mEq/L' },
      { name: 'PaO₂', range: '80-100', unit: 'mmHg' },
      { name: 'O₂ Sat', range: '≥95', unit: '%' }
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
  return category.labs.map(({ range, unit }) => {
    const separator = unit && !/^[%/]/.test(unit) ? ' ' : '';
    return range + separator + unit;
  });
}

// Positions follow LAB_DATA order and use the SVG coordinate system.
const FISHBONE_DIAGRAMS = {
  CBC: {
    width: 640,
    height: 296,
    minWidth: '40rem',
    fieldWidth: '8rem',
    strokeWidth: 5,
    path: 'M135 22 L215 136 H425 L505 22 M135 250 L215 136 M425 136 L505 250',
    positions: [[84, 94], [320, 70], [320, 198], [548, 136], [84, 184]]
  },
  BMP: {
    width: 784,
    height: 380,
    minWidth: '49rem',
    fieldWidth: '8.5rem',
    strokeWidth: 5,
    path: 'M8 180 H438 M151 38 V325 M301 38 V325 M533 38 L438 180 L535 325',
    positions: [
      [75, 98], [75, 238], [225, 98], [225, 238], [375, 98], [375, 238],
      [574, 137], [715, 137], [715, 236], [574, 236]
    ]
  },
  Liver: {
    width: 760,
    height: 326,
    minWidth: '47.5rem',
    fieldWidth: '7.5rem',
    strokeWidth: 5,
    path: 'M158 14 V312 M462 14 V312 M158 198 H462',
    positions: [[80, 147], [544, 147], [317, 241], [317, 138], [317, 45], [690, 82], [690, 223]]
  },
  Coagulation: {
    width: 640,
    height: 300,
    minWidth: '40rem',
    fieldWidth: '8rem',
    strokeWidth: 5,
    path: 'M45 143 H280 M413 29 L280 143 L416 265',
    positions: [[150, 71], [440, 144], [532, 56], [150, 216], [532, 230]]
  },
  ABG: {
    width: 465,
    height: 123,
    minWidth: '43.25rem',
    fieldWidth: '5.5rem',
    strokeWidth: 3.5,
    path: 'M63 98 L95 32 M151.3 97.7 L183.1 32.1 M239.5 97.7 L271.3 32.2 M327.1 99.5 L359 33.5',
    positions: [[35, 65], [122, 65], [210, 65], [298, 65], [394, 65]]
  }
};

// On phones, turn the panels upright and space the controls along the vertical axis.
const PORTRAIT_FISHBONE_DIAGRAMS = {
  CBC: {
    height: 416,
    path: 'M50 112 L140 154 L230 112 M140 154 V263 M50 301 L140 263 L230 301',
    positions: [[210, 55], [210, 198], [70, 198], [140, 348], [70, 55]]
  },
  BMP: {
    height: 640,
    path: 'M140 8 V380 M12 125 H268 M12 251 H268 M60 407 L140 380 L220 407',
    positions: [
      [210, 55], [70, 55], [210, 181], [70, 181], [210, 307], [70, 307],
      [210, 443], [210, 569], [70, 569], [70, 443]
    ]
  },
  Liver: {
    height: 616,
    path: 'M12 125 H268 M140 125 V374 M12 374 H268',
    positions: [[140, 55], [140, 420], [70, 181], [210, 181], [210, 307], [210, 546], [70, 546]]
  },
  Coagulation: {
    height: 428,
    path: 'M140 12 V143 M70 193 L140 143 L210 193',
    positions: [[210, 55], [140, 250], [210, 363], [70, 55], [70, 363]]
  },
  ABG: {
    height: 552,
    path: 'M74 122 L206 112 M74 232 L206 222 M74 342 L206 332 M74 452 L206 442',
    positions: [[140, 55], [140, 165], [140, 275], [140, 385], [140, 495]]
  }
};

function generateFishboneSVG({ width, height, strokeWidth, path }, className, aspectRatio = 'xMidYMid meet') {
  return `
    <svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"
      width="${width}" height="${height}" preserveAspectRatio="${aspectRatio}" aria-hidden="true" focusable="false">
      <rect width="${width}" height="${height}" fill="white" />
      <path d="${path}" fill="none" stroke="#111" stroke-width="${strokeWidth}" stroke-linejoin="round" />
    </svg>`;
}

function renderFishboneDiagram(categoryKey, renderField) {
  const desktop = FISHBONE_DIAGRAMS[categoryKey];
  const portrait = { width: 280, strokeWidth: 3, ...PORTRAIT_FISHBONE_DIAGRAMS[categoryKey] };
  const fields = desktop.positions.map(([x, y], index) => {
    const [portraitX, portraitY] = portrait.positions[index];
    return `
      <div class="fishbone-place" style="--desktop-x: ${(x / desktop.width) * 100}%; --desktop-y: ${(y / desktop.height) * 100}%;
        --portrait-x: ${(portraitX / portrait.width) * 100}%; --portrait-y: ${(portraitY / portrait.height) * 100}%;">
        ${renderField(index)}
      </div>`;
  }).join('');

  return `
    <div class="fishbone-diagram" data-category="${categoryKey}"
      style="--diagram-min-width: ${desktop.minWidth}; --field-width: ${desktop.fieldWidth}; --portrait-height: ${portrait.height / 16}rem;">
      ${generateFishboneSVG(desktop, 'fishbone-desktop-art')}
      ${generateFishboneSVG(portrait, 'fishbone-portrait-art', 'none')}
      ${fields}
    </div>`;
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
function generateDropdownHTML(branchIndex, categoryKey, selectedValue = 'Select', idPrefix = 'branch') {
  const category = LAB_DATA[categoryKey];
  if (!category) return '';

  const labs = category.labs;
  let html = `<select id="${idPrefix}-${branchIndex}" class="fishbone-dropdown" data-branch="${branchIndex}">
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

function parseFillAnswer(text) {
  const normalized = String(text || '')
    .trim()
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[–—−]/g, '-')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/\s+to\s+/g, '-')
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1');

  const match = normalized.match(/^([<>]=?)?\s*(\d+(?:\.\d+)?|\.\d+)(?:\s*-\s*(\d+(?:\.\d+)?|\.\d+))?\s*(.*)$/);
  if (!match) return null;

  const [, operator, low, high, unit] = match;
  return {
    operator,
    low: Number(low),
    high: high === undefined ? undefined : Number(high),
    unit: unit.replace(/\s+/g, '')
  };
}

function matchesFillAnswer(input, expected) {
  const answer = parseFillAnswer(input);
  const key = parseFillAnswer(expected);
  return Boolean(answer && key
    && answer.operator === key.operator
    && answer.low === key.low
    && answer.high === key.high
    && (!answer.unit || answer.unit === key.unit));
}

// Get MCQ results breakdown
function getMCQResultsBreakdown(selectedValues, correctLabNames) {
  const details = correctLabNames.map((correctAnswer, index) => {
    const userAnswer = selectedValues[index];
    return { correctAnswer, userAnswer, correct: userAnswer === correctAnswer };
  });
  const correctCount = details.filter(detail => detail.correct).length;
  const total = details.length;
  return {
    correct: correctCount,
    total,
    percentage: Math.round((correctCount / total) * 100),
    details
  };
}

// Get fill-in results breakdown
function getFillInResultsBreakdown(userInputs, correctRanges) {
  const results = [];
  
  userInputs.forEach((input, idx) => {
    const isCorrect = matchesFillAnswer(input, correctRanges[idx]);
    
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
