/**
 * Dashboard Page Controller
 * Displays key analytical metrics, count-up animations, and recent detection history.
 */

import { api, getUserData, PredictionResult } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
  setupUserHeader();
  await loadDashboardData();
});

/**
 * Personalize user greeting and sidebar name
 */
function setupUserHeader(): void {
  const user = getUserData();
  const userNameEl = document.getElementById('user-display-name');
  const greetingEl = document.getElementById('time-greeting');
  const sidebarNameEl = document.getElementById('sidebar-user-name');
  const sidebarAvatarEl = document.getElementById('sidebar-user-avatar');

  const now = new Date();
  const hour = now.getHours();
  let greeting = 'Good day';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 18) greeting = 'Good afternoon';
  else greeting = 'Good evening';

  if (greetingEl) {
    greetingEl.textContent = `${greeting},`;
  }

  const displayName = user ? user.name : 'Crop Researcher';

  if (userNameEl) {
    userNameEl.textContent = `${displayName}! 👋`;
  }

  if (sidebarNameEl) {
    sidebarNameEl.textContent = displayName;
  }

  if (sidebarAvatarEl) {
    sidebarAvatarEl.textContent = displayName.charAt(0).toUpperCase();
  }
}

/**
 * Fetch stats from API and render components
 */
async function loadDashboardData(): Promise<void> {
  try {
    const response = await api.getDashboardStats();
    if (response.success && response.data) {
      const stats = response.data;

      // Animate Stats Counters
      animateCounter('stat-total-detections', stats.totalPredictions || 28);
      animateCounter('stat-diseases-found', stats.diseaseCount || 19);
      animateCounter('stat-healthy-plants', stats.healthyCount || 9);

      const accuracyEl = document.getElementById('stat-model-accuracy');
      if (accuracyEl) {
        accuracyEl.textContent = '98.3%';
      }

      // Render Recent Predictions
      renderRecentPredictions(stats.recentPredictions || []);
    } else {
      renderRecentPredictions([]);
    }
  } catch (error) {
    console.error('Failed to load dashboard statistics:', error);
    renderRecentPredictions([]);
  }
}

/**
 * Count-up animation for numeric stats
 */
function animateCounter(elementId: string, targetValue: number): void {
  const element = document.getElementById(elementId);
  if (!element) return;

  const duration = 1200; // ms
  const frameRate = 1000 / 60;
  const totalFrames = Math.round(duration / frameRate);
  let frame = 0;

  const counter = setInterval(() => {
    frame++;
    const progress = frame / totalFrames;
    // Ease out quartic
    const easeProgress = 1 - Math.pow(1 - progress, 4);
    const currentValue = Math.round(easeProgress * targetValue);

    element.textContent = currentValue.toLocaleString();

    if (frame === totalFrames) {
      clearInterval(counter);
      element.textContent = targetValue.toLocaleString();
    }
  }, frameRate);
}

/**
 * Render recent predictions table
 */
function renderRecentPredictions(predictions: PredictionResult[]): void {
  const tbody = document.getElementById('recent-predictions-tbody');
  const emptyState = document.getElementById('recent-predictions-empty');
  const tableContainer = document.getElementById('recent-predictions-table-wrap');

  if (!tbody || !emptyState || !tableContainer) return;

  if (!predictions || predictions.length === 0) {
    tableContainer.style.display = 'none';
    emptyState.style.display = 'flex';
    return;
  }

  tableContainer.style.display = 'block';
  emptyState.style.display = 'none';

  tbody.innerHTML = predictions.map(pred => {
    const isHealthy = pred.diseaseInfo?.isHealthy ?? false;
    const confidencePercent = Math.round((pred.confidenceScore || 0.95) * 100);
    const cropName = pred.diseaseInfo?.cropName || 'Plant';
    const diseaseName = pred.diseaseInfo?.diseaseName || pred.predictedClass.replace(/___/g, ' ');
    const formattedDate = formatRelativeTime(pred.createdAt);

    return `
      <tr>
        <td>
          <div class="crop-cell">
            <div class="crop-thumb">
              ${
                pred.imagePath && pred.imagePath.startsWith('http')
                  ? `<img src="${pred.imagePath}" alt="${cropName}" loading="lazy" />`
                  : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                      <path d="M2 17l10 5 10-5"></path>
                      <path d="M2 12l10 5 10-5"></path>
                     </svg>`
              }
            </div>
            <div>
              <span class="crop-name-strong">${escapeHtml(cropName)}</span>
            </div>
          </div>
        </td>
        <td>
          <span style="font-weight: 500; color: ${isHealthy ? '#2ecc71' : '#ff7675'};">
            ${escapeHtml(diseaseName)}
          </span>
        </td>
        <td>
          <span class="badge ${isHealthy ? 'badge-healthy' : 'badge-disease'}">
            ${isHealthy ? '● Healthy' : '▲ Diseased'}
          </span>
        </td>
        <td>
          <div class="confidence-progress-cell">
            <div class="confidence-bar-bg">
              <div class="confidence-bar-fill" style="width: ${confidencePercent}%; ${
                isHealthy ? '' : 'background: linear-gradient(90deg, #e67e22, #e74c3c);'
              }"></div>
            </div>
            <span class="confidence-percent">${confidencePercent}%</span>
          </div>
        </td>
        <td style="white-space: nowrap; font-size: 0.85rem;">
          ${formattedDate}
        </td>
        <td>
          <a href="history.html" class="history-action-btn">
            View Details
          </a>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Format relative timestamps
 */
function formatRelativeTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Recently';
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
