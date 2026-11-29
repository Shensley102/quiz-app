/* ============================================================
   Fishbone MCQ Quiz - Multiple Choice Mode
   - Dropdown selection for lab names positioned on diagram
   - Answer validation
   - Progress tracking
   ============================================================ */

const $ = (id) => document.getElementById(id);

// Each position follows LAB_DATA order: [SVG x, SVG y, optional x/y offsets in rem].
const diagramLayouts = {
  CBC: {
    minWidth: '29.5rem', fieldWidth: '7.5rem',
    positions: [
      [160, 95, -5.875, 0], // WBC: left fork
      [202, 95, 0, -4.25],  // Hgb: above the spine
      [202, 95, 0, 3.625],  // Hct: below the spine
      [244, 95, 5.875, 0]   // Platelets: right fork
    ]
  },
  BMP: {
    minWidth: '47rem', fieldWidth: '6.875rem',
    positions: [
      [130, 35],  // Na
      [130, 118], // K
      [221, 35],  // Cl
      [221, 118], // CO₂
      [312, 35],  // BUN
      [312, 119], // Creatinine
      [401, 79],  // Glucose: inside the fork
      [443, 137]  // Calcium: below and to the right of the fork
    ]
  },
  Liver: {
    minWidth: '30rem', fieldWidth: '6.875rem',
    positions: [
      [50, 71],   // AST: left
      [182, 71],  // ALT: right
      [116, 123], // ALP: bottom
      [116, 18]   // Total bilirubin: top
    ]
  },
  Coagulation: {
    minWidth: '26rem', fieldWidth: '5.5rem',
    positions: [
      [53, 30],   // PT: above the spine
      [149, 61],  // INR: inside the fork
      [174, 18],  // aPTT: above and to the right of the fork
      [53, 92]    // PTT: below the spine
    ]
  },
  ABG: {
    minWidth: '43.25rem', fieldWidth: '5.5rem',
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
const totalQuestions = categoryOrder.length;
const quizResults = [];

// Initialize quiz
function initQuiz() {
  quizResults.length = 0;
  currentQuestionIndex = 0;
  displayQuestion();
}

// Display current question
function displayQuestion() {
  // Update progress
  $('currentQuestion').textContent = currentQuestionIndex + 1;
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  $('progressFill').style.width = `${progressPercent}%`;

  // Clear previous state
  clearFeedback();
  hideResultsBreakdown();

  const display = $('fishboneDisplay');
  renderDiagram(display, categoryOrder[currentQuestionIndex]);
  display.scrollLeft = 0;

  display.querySelectorAll('.fishbone-dropdown').forEach(dropdown => {
    dropdown.addEventListener('change', updateSubmitButton);
  });

  enableSubmit();
}

function renderDiagram(display, categoryKey, details) {
  const { width, height } = FISHBONE_DIAGRAMS[categoryKey];
  const { minWidth, fieldWidth, positions } = diagramLayouts[categoryKey];
  const idPrefix = `${display.id}-branch`;
  const fields = positions.map(([x, y, offsetX = 0, offsetY = 0], index) => {
    const left = `calc(${(x / width) * 100}% + ${offsetX}rem)`;
    const top = `calc(${(y / height) * 100}% + ${offsetY}rem)`;
    const id = `${idPrefix}-${index}`;
    return `
      <div class="fishbone-place" style="left: ${left}; top: ${top};">
        <label for="${id}">
          Place ${index + 1} <span class="fishbone-status" hidden></span>
        </label>
        ${generateDropdownHTML(index, categoryKey, details?.[index]?.userAnswer, idPrefix)}
        <p class="fishbone-review" id="${id}-review" hidden></p>
      </div>`;
  }).join('');

  display.innerHTML = `
    <div class="fishbone-diagram" data-category="${categoryKey}"
      style="--diagram-min-width: ${minWidth}; --field-width: ${fieldWidth};">
      ${generateFishboneSVG(categoryKey)}
      ${fields}
    </div>`;
  if (details) showDiagramReview(display, details);
}

// Check if all dropdowns are filled
function isAnswerComplete() {
  return getSelectedAnswers().every(value => value !== 'Select');
}

// Update submit button state
function updateSubmitButton() {
  const submitBtn = $('submitBtn');
  submitBtn.disabled = !isAnswerComplete();
}

// Collect selected values
function getSelectedAnswers() {
  const dropdowns = $('fishboneDisplay').querySelectorAll('.fishbone-dropdown');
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
  const breakdown = getMCQResultsBreakdown(selectedValues, correctLabNames);
  const isCorrect = breakdown.correct === breakdown.total;
  quizResults[currentQuestionIndex] = breakdown;

  const display = $('fishboneDisplay');
  showDiagramReview(display, breakdown.details);
  showFeedback(isCorrect);
  showResultsBreakdown(breakdown);

  disableSubmit();
  showNextButton();

  display.focus({ preventScroll: true });
  display.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showDiagramReview(display, details) {
  const places = display.querySelectorAll('.fishbone-place');
  details.forEach(({ correct, correctAnswer }, index) => {
    const place = places[index];
    const dropdown = place.querySelector('.fishbone-dropdown');
    const status = place.querySelector('.fishbone-status');
    const review = place.querySelector('.fishbone-review');
    const result = correct ? 'correct' : 'incorrect';

    dropdown.classList.add(result);
    dropdown.disabled = true;
    dropdown.setAttribute('aria-describedby', review.id);
    status.classList.add(result);
    status.textContent = correct ? 'Correct' : 'Incorrect';
    status.hidden = false;
    review.textContent = `Answer · ${correctAnswer}`;
    review.hidden = false;
  });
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
    feedbackText.innerHTML = '✗ Incorrect. Review the answers on the diagram.';
  }
}

// Show results breakdown
function showResultsBreakdown(breakdown) {
  const resultsBreakdown = $('resultsBreakdown');
  const breakdownContent = $('breakdownContent');

  resultsBreakdown.classList.add('show');

  const items = breakdown.details.map(({ correct, userAnswer, correctAnswer }, index) => `
    <div class="results-item ${correct ? 'correct' : 'incorrect'}">
      <div><strong>Place ${index + 1}:</strong></div>
      <div>
        <div>Your answer: <strong>${escapeXML(userAnswer)}</strong></div>
        <div>Correct answer: <strong>${escapeXML(correctAnswer)}</strong></div>
      </div>
    </div>`).join('');

  breakdownContent.innerHTML = `${items}
    <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(0,0,0,0.1); font-weight: 700;">You got ${breakdown.correct}/${breakdown.total} correct (${breakdown.percentage}%)</div>`;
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
  const correctCount = quizResults.filter(({ correct, total }) => correct === total).length;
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

  showFinalReview();
  finalResults.focus({ preventScroll: true });
  finalResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showFinalReview() {
  $('finalReview').innerHTML = categoryOrder.map((categoryKey, index) => {
    const { correct, total } = quizResults[index];
    const name = escapeXML(LAB_DATA[categoryKey].displayName);
    return `
      <div class="final-review-heading">
        <h3 id="review-heading-${categoryKey}">${name}</h3>
        <p>${correct}/${total} correct</p>
      </div>
      <div class="fishbone-container" id="review-diagram-${categoryKey}"
        role="region" aria-labelledby="review-heading-${categoryKey}" tabindex="0"></div>`;
  }).join('');

  categoryOrder.forEach((categoryKey, index) => {
    renderDiagram($(`review-diagram-${categoryKey}`), categoryKey, quizResults[index].details);
  });
}

// Restart quiz
function handleRestart() {
  const quizContent = $('quizContent');
  const finalResults = $('finalResults');

  quizContent.style.display = 'block';
  finalResults.classList.remove('show');
  $('finalReview').replaceChildren();

  hideNextButton();
  initQuiz();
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
  if (e.key === 'Enter' && !$('finalResults').classList.contains('show') && !e.target.closest?.('select, button')) {
    if (!$('submitBtn').classList.contains('hidden') && !$('submitBtn').disabled) {
      handleSubmit();
    } else if (!$('nextBtn').classList.contains('hidden')) {
      handleNext();
    }
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', initQuiz);
