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

// Compact panels retain the desktop branches and answer order at phone widths.
const COMPACT_FISHBONE_DIAGRAMS = {
  CBC: {
    height: 232,
    fieldWidth: 70,
    path: 'M74 6 L94 115 H182 L202 6 M74 224 L94 115 M182 115 L202 224',
    positions: [[42, 63], [138, 45], [138, 172], [234, 113], [42, 166]]
  },
  BMP: {
    height: 252,
    fieldWidth: 46,
    path: 'M7 114 H163 M55 22 V213 M110 22 V213 M178 21 L163 114 L174 220',
    positions: [
      [28, 55], [28, 167], [83, 55], [83, 167], [138, 55], [138, 167],
      [195, 102], [249, 102], [249, 192], [200.5, 192]
    ]
  },
  Liver: {
    height: 294,
    fieldWidth: 46,
    path: 'M58 14 V275 M166 14 V275 M58 188 H166',
    positions: [[29, 116], [195, 111], [112, 229], [112, 127], [112, 35], [247, 58], [247, 213]]
  },
  Coagulation: {
    height: 278,
    fieldWidth: 58,
    path: 'M20 132 H121 M169 23 L121 132 L178 249',
    positions: [[55, 53], [176, 132], [235, 51], [55, 207], [235, 215]]
  },
  ABG: {
    height: 128,
    fieldWidth: 46,
    path: 'M52 110 L58 18 M107 110 L113 18 M163 110 L169 18 M218 110 L224 18',
    positions: [[28, 64], [83, 64], [138, 64], [194, 64], [249, 64]]
  }
};

const COMPACT_LAB_NAMES = {
  Platelets: 'Plt',
  Creatinine: 'Cr',
  Glucose: 'Glu',
  'Total Ca²⁺': 'tCa²⁺',
  'Ionized Ca²⁺': 'iCa²⁺',
  Magnesium: 'Mg',
  'T-Bilirubin': 'T Bili',
  'D-Bilirubin': 'D Bili',
  Albumin: 'Alb'
};

function getCompactLabName(name) {
  return COMPACT_LAB_NAMES[name] ?? name;
}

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
  const compact = { width: 276, strokeWidth: 2.5, ...COMPACT_FISHBONE_DIAGRAMS[categoryKey] };
  const fields = desktop.positions.map(([x, y], index) => {
    const [compactX, compactY] = compact.positions[index];
    return `
      <div class="fishbone-place" style="--desktop-x: ${(x / desktop.width) * 100}%; --desktop-y: ${(y / desktop.height) * 100}%;
        --compact-x: ${(compactX / compact.width) * 100}%; --compact-y: ${(compactY / compact.height) * 100}%;">
        ${renderField(index)}
      </div>`;
  }).join('');

  return `
    <div class="fishbone-diagram" data-category="${categoryKey}"
      style="--diagram-min-width: ${desktop.minWidth}; --field-width: ${desktop.fieldWidth};
        --compact-height: ${compact.height / 16}rem; --compact-field-width: ${(compact.fieldWidth / compact.width) * 100}%;">
      ${generateFishboneSVG(desktop, 'fishbone-desktop-art')}
      ${generateFishboneSVG(compact, 'fishbone-compact-art', 'none')}
      ${fields}
    </div>`;
}

function isCompactFishbone(display) {
  return display.querySelector('.fishbone-compact-art')?.getClientRects().length > 0;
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
