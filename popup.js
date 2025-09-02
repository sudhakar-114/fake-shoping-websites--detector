// popup.js
// Displays trust score with spinner and colors

const trustScoreCircle = document.getElementById('trustScoreCircle');
const scoreValueElement = document.getElementById('scoreValue');
const scoreReasonElement = document.getElementById('scoreReason');
const loadingSpinner = document.getElementById('loadingSpinner');
const scoreDisplay = document.getElementById('scoreDisplay');
const closeButton = document.getElementById('closeButton');

async function displayTrustScore() {
  loadingSpinner.style.display = 'block';
  scoreDisplay.classList.add('hidden');

  const data = await chrome.storage.local.get(['currentUrlTrust', 'lastVisitedUrl']);
  const trustData = data.currentUrlTrust;

  if (trustData) {
    const score = trustData.score;
    const reason = trustData.reason;

    scoreValueElement.textContent = `${score}/100`;
    scoreReasonElement.textContent = reason;
    trustScoreCircle.textContent = score;

    trustScoreCircle.classList.remove('score-low', 'score-medium', 'score-high');
    if (score <= 40) trustScoreCircle.classList.add('score-low');
    else if (score <= 75) trustScoreCircle.classList.add('score-medium');
    else trustScoreCircle.classList.add('score-high');

  } else {
    scoreValueElement.textContent = "N/A";
    scoreReasonElement.textContent = "No score available yet. Visit a site!";
    trustScoreCircle.textContent = "?";
    trustScoreCircle.classList.add('score-medium');
  }

  loadingSpinner.style.display = 'none';
  scoreDisplay.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', displayTrustScore);
closeButton.addEventListener('click', () => window.close());
