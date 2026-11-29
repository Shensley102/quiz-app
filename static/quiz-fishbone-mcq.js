/* ============================================================
   Fishbone MCQ Quiz - Multiple Choice Mode
   - Dropdown selection for lab names positioned on diagram
   - Answer validation
   - Progress tracking
   ============================================================ */

const $ = (id) => document.getElementById(id);

// Each position follows LAB_DATA order: [image x, image y, optional x/y offsets in rem].
const diagramLayouts = {
  CBC: {
    width: 423, height: 232, minWidth: '27rem', fieldWidth: '7.5rem',
    positions: [
      [160, 95, -5.875, 0], // WBC: left fork
      [202, 95, 0, -3.625], // Hgb: above the spine
      [202, 95, 0, 3.625],  // Hct: below the spine
      [244, 95, 5.875, 0]   // Platelets: right fork
    ]
  },
  BMP: {
    width: 514, height: 172, minWidth: '46.25rem', fieldWidth: '6.875rem',
    positions: [
      [130, 35],  // Na
      [130, 118], // K
      [221, 35],  // Cl
      [221, 118], // CO₂
      [312, 35],  // BUN
      [312, 119], // Creatinine
      [401, 79],  // Glucose: inside the fork
      [443, 126]  // Calcium: below and to the right of the fork
    ]
  },
  Liver: {
    width: 261, height: 162, minWidth: '26.25rem', fieldWidth: '6.875rem',
    positions: [
      [50, 71],   // AST: left
      [182, 71],  // ALT: right
      [116, 123], // ALP: bottom
      [116, 20]   // Total bilirubin: top
    ]
  },
  Coagulation: {
    width: 200, height: 132, minWidth: '24rem', fieldWidth: '5.5rem',
    positions: [
      [53, 30],   // PT: above the spine
      [149, 63],  // INR: inside the fork
      [174, 18],  // aPTT: above and to the right of the fork
      [53, 92]    // PTT: below the spine
    ]
  },
  ABG: {
    width: 465, height: 123, minWidth: '43.25rem', fieldWidth: '5.5rem',
    positions: [
      [35, 65],   // pH
      [122, 65],  // PaCO₂
      [210, 65],  // HCO₃⁻
      [298, 65],  // PaO₂
      [394, 65]   // O₂ saturation
    ]
  }
};

// State
let currentQuestionIndex = 0;
const categoryOrder = getCategoryOrder();
const totalQuestions = 5;
let quizAnswers = [];
let quizCorrect = [];

// Initialize quiz
function initQuiz() {
  quizAnswers = [];
  quizCorrect = [];
  currentQuestionIndex = 0;
  displayQuestion();
}

// Display current question
function displayQuestion() {
  const categoryKey = categoryOrder[currentQuestionIndex];
  const { width, height, minWidth, fieldWidth, positions } = diagramLayouts[categoryKey];

  // Update progress
  $('currentQuestion').textContent = currentQuestionIndex + 1;
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  $('progressFill').style.width = `${progressPercent}%`;

  // Clear previous state
  clearFeedback();
  hideResultsBreakdown();

  const display = $('fishboneDisplay');
  const previousAnswers = quizAnswers[currentQuestionIndex] || [];
  const fields = positions.map(([x, y, offsetX = 0, offsetY = 0], index) => {
    const left = `calc(${(x / width) * 100}% + ${offsetX}rem)`;
    const top = `calc(${(y / height) * 100}% + ${offsetY}rem)`;
    return `
      <div class="fishbone-place" style="left: ${left}; top: ${top};">
        <label for="branch-${index}">Place ${index + 1}</label>
        ${generateDropdownHTML(index, categoryKey, previousAnswers[index])}
      </div>`;
  }).join('');

  display.innerHTML = `
    <div class="fishbone-diagram" data-category="${categoryKey}"
      style="--diagram-min-width: ${minWidth}; --field-width: ${fieldWidth};">
      <img src="/static/images/fishbone-${categoryKey.toLowerCase()}.png"
        width="${width}" height="${height}" alt="">
      ${fields}
    </div>`;
  display.scrollLeft = 0;

  display.querySelectorAll('.fishbone-dropdown').forEach(dropdown => {
    dropdown.addEventListener('change', () => {
      clearFeedback();
      hideResultsBreakdown();
      updateSubmitButton();
    });
  });

  enableSubmit();
}

// Check if all dropdowns are filled
function isAnswerComplete() {
  const dropdowns = document.querySelectorAll('.fishbone-dropdown');
  return Array.from(dropdowns).every(dd => dd.value !== 'Select');
}

// Update submit button state
function updateSubmitButton() {
  const submitBtn = $('submitBtn');
  submitBtn.disabled = !isAnswerComplete();
}

// Collect selected values
function getSelectedAnswers() {
  const dropdowns = document.querySelectorAll('.fishbone-dropdown');
  return Array.from(dropdowns).map(dd => dd.value);
}

// Handle submit
function handleSubmit() {
  if (!isAnswerComplete()) {
    showError('Please select an option for each place before submitting.');
    return;
  }

  const categoryKey = categoryOrder[currentQuestionIndex];
  const correctLabNames = getCorrectLabNames(categoryKey);
  const selectedValues = getSelectedAnswers();

  // Store answer
  quizAnswers[currentQuestionIndex] = selectedValues;

  // Check if correct
  const isCorrect = validateMCQAnswers(selectedValues, correctLabNames);
  quizCorrect[currentQuestionIndex] = isCorrect;

  // Show feedback
  showFeedback(isCorrect);

  // Show results breakdown
  const breakdown = getMCQResultsBreakdown(selectedValues, correctLabNames);
  showResultsBreakdown(breakdown, correctLabNames, selectedValues);

  // Disable submit, enable next
  disableSubmit();
  showNextButton();

  // Scroll to feedback
  setTimeout(() => {
    $('feedbackSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// Show feedback
function showFeedback(isCorrect) {
  const feedbackSection = $('feedbackSection');
  const feedbackText = $('feedbackText');

  feedbackSection.classList.add('show');
  feedbackSection.classList.remove('incorrect', 'correct');
  feedbackSection.classList.add(isCorrect ? 'correct' : 'incorrect');

  if (isCorrect) {
    feedbackText.innerHTML = '✓ Correct! You got all the lab names right!';
  } else {
    feedbackText.innerHTML = '✗ Incorrect. Review the correct answers below.';
  }
}

// Show results breakdown
function showResultsBreakdown(breakdown, correctLabNames, selectedValues) {
  const resultsBreakdown = $('resultsBreakdown');
  const breakdownContent = $('breakdownContent');

  resultsBreakdown.classList.add('show');

  // Dynamically generate position labels based on number of labs
  const positionLabels = correctLabNames.map((_, idx) => `Place ${idx + 1}`);
  let html = '';
  
  correctLabNames.forEach((correct, idx) => {
    const userSelected = selectedValues[idx];
    const isMatch = userSelected === correct;
    const position = positionLabels[idx] || `Place ${idx + 1}`;

    html += `
      <div class="results-item ${isMatch ? 'correct' : 'incorrect'}">
        <div><strong>${position}:</strong></div>
        <div>
          <div>Your answer: <strong>${escapeXML(userSelected)}</strong></div>
          <div>Correct answer: <strong>${escapeXML(correct)}</strong></div>
        </div>
      </div>
    `;
  });

  html += `<div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(0,0,0,0.1); font-weight: 700;">You got ${breakdown.correct}/${breakdown.total} correct (${breakdown.percentage}%)</div>`;

  breakdownContent.innerHTML = html;
}

// Clear feedback
function clearFeedback() {
  const feedbackSection = $('feedbackSection');
  feedbackSection.classList.remove('show');
}

// Hide results breakdown
function hideResultsBreakdown() {
  $('resultsBreakdown').classList.remove('show');
}

// Show error
function showError(message) {
  const errorMessage = $('errorMessage');
  errorMessage.textContent = message;
  errorMessage.classList.add('show');
  setTimeout(() => {
    errorMessage.classList.remove('show');
  }, 4000);
}

// Enable/disable submit
function disableSubmit() {
  $('submitBtn').disabled = true;
}

function enableSubmit() {
  updateSubmitButton();
}

// Show/hide next button
function showNextButton() {
  const nextBtn = $('nextBtn');
  nextBtn.classList.remove('hidden');
  $('submitBtn').classList.add('hidden');
}

function hideNextButton() {
  const nextBtn = $('nextBtn');
  nextBtn.classList.add('hidden');
  $('submitBtn').classList.remove('hidden');
}

// Go to next question
function handleNext() {
  if (currentQuestionIndex < totalQuestions - 1) {
    currentQuestionIndex++;
    hideNextButton();
    displayQuestion();
  } else {
    showFinalResults();
  }
}

// Show final results
function showFinalResults() {
  const quizContent = $('quizContent');
  const finalResults = $('finalResults');

  quizContent.style.display = 'none';
  finalResults.classList.add('show');

  // Calculate score
  const correctCount = quizCorrect.filter(c => c === true).length;
  const score = `${correctCount}/${totalQuestions}`;

  // Display score
  $('scoreDisplay').textContent = score;

  // Determine message
  if (correctCount === totalQuestions) {
    $('scoreMessage').textContent = 'Perfect Score! 🎉';
    $('scoreSubtext').textContent = 'You mastered all lab categories!';
  } else if (correctCount >= 4) {
    $('scoreMessage').textContent = 'Excellent Work! 🌟';
    $('scoreSubtext').textContent = 'You got most of them right. Great job!';
  } else if (correctCount >= 3) {
    $('scoreMessage').textContent = 'Good Effort! 💪';
    $('scoreSubtext').textContent = 'Keep practicing to master all categories.';
  } else {
    $('scoreMessage').textContent = 'Keep Practicing! 📚';
    $('scoreSubtext').textContent = 'Review the lab values and try again.';
  }

  // Scroll to results
  setTimeout(() => {
    finalResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// Restart quiz
function handleRestart() {
  currentQuestionIndex = 0;
  quizAnswers = [];
  quizCorrect = [];
  
  const quizContent = $('quizContent');
  const finalResults = $('finalResults');
  
  quizContent.style.display = 'block';
  finalResults.classList.remove('show');

  hideNextButton();
  displayQuestion();
  quizContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Go to Lab Values page
function handleHome() {
  window.location.href = '/category/Lab_Values';
}

// Event listeners
$('submitBtn').addEventListener('click', handleSubmit);
$('nextBtn').addEventListener('click', handleNext);
$('restartBtn').addEventListener('click', handleRestart);
$('homeBtn').addEventListener('click', handleHome);

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.target.closest?.('select, button')) {
    if (!$('submitBtn').classList.contains('hidden') && !$('submitBtn').disabled) {
      handleSubmit();
    } else if (!$('nextBtn').classList.contains('hidden')) {
      handleNext();
    }
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initQuiz);
