/* ============================================================
   Fishbone MCQ Quiz - Multiple Choice Mode
   - Dropdown selection for lab names positioned on diagram
   - Answer validation
   - Progress tracking
   ============================================================ */

const $ = (id) => document.getElementById(id);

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
  clearStudyValues();

  const display = $('fishboneDisplay');
  renderDiagram(display, categoryOrder[currentQuestionIndex]);
  display.scrollLeft = 0;

  display.querySelectorAll('.fishbone-dropdown').forEach(dropdown => {
    dropdown.addEventListener('change', () => {
      dropdown.nextElementSibling.textContent = getCompactLabName(dropdown.value);
      updateSubmitButton();
    });
  });

  enableSubmit();
}

function renderDiagram(display, categoryKey, details) {
  const idPrefix = `${display.id}-branch`;
  display.innerHTML = renderFishboneDiagram(categoryKey, index => {
    const id = `${idPrefix}-${index}`;
    const selection = details?.[index]?.userAnswer ?? 'Select';
    return `
      <label for="${id}">
        <span class="visually-hidden">Place ${index + 1}</span>
        <span class="fishbone-status" hidden></span>
      </label>
      <div class="fishbone-answer">
        ${generateDropdownHTML(index, categoryKey, selection, idPrefix)}
        <span class="fishbone-choice" aria-hidden="true">${escapeXML(getCompactLabName(selection))}</span>
      </div>
      <p class="fishbone-review" id="${id}-review" hidden></p>`;
  });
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

  disableSubmit();
  showNextButton();
  showStudyValues(categoryKey, correctLabNames);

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
    review.innerHTML = `
      <span class="fishbone-full-label">Answer · ${escapeXML(correctAnswer)}</span>
      <span class="fishbone-compact-label" aria-hidden="true">Ans · ${escapeXML(getCompactLabName(correctAnswer))}</span>`;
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

// Clear feedback
function clearFeedback() {
  const feedbackSection = $('feedbackSection');
  feedbackSection.classList.remove('show');
}

function showStudyValues(categoryKey, labNames) {
  const ranges = getCorrectLabRanges(categoryKey);
  $('studyValueList').innerHTML = labNames.map((name, index) => `
    <div>
      <dt>${escapeXML(name)}</dt>
      <dd>${escapeXML(ranges[index])}</dd>
    </div>`).join('');
  $('studyValuesContext').hidden = categoryKey !== 'CBC';
  $('studyValues').hidden = false;
}

function clearStudyValues() {
  $('studyValues').hidden = true;
  $('studyValueList').replaceChildren();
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
    const display = $('fishboneDisplay');
    if (isCompactFishbone(display)) display.scrollIntoView({ block: 'nearest' });
  } else {
    showFinalResults();
  }
}

// Show final results
function showFinalResults() {
  const quizContent = $('quizContent');
  const finalResults = $('finalResults');

  clearStudyValues();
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
