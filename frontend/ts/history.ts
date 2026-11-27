/**
 * Detection History Page Controller
 * Handles paginated query, search & status filters, table rendering,
 * and prediction inspection modal.
 */

import { api, PredictionResult } from './api.js';

let currentPage = 1;
const itemsPerPage = 8;
let allPredictions: PredictionResult[] = [];
let filteredPredictions: PredictionResult[] = [];

document.addEventListener('DOMContentLoaded', async () => {
  setupFilterControls();
  setupModal();
  await loadHistory(1);
});

/**
 * Fetch history from API
 */
async function loadHistory(page: number): Promise<void> {
  currentPage = page;
  showSkeletonLoader();

  try {
    const response = await api.getHistory(page, itemsPerPage);
    if (response.success && response.data) {
      allPredictions = response.data.predictions || [];
      applyFilters();
    } else {
      renderTable([]);
      renderPagination(0, 1);
    }
  } catch (error) {
    console.error('Failed to load history:', error);
    renderTable([]);
    renderPagination(0, 1);
  }
}

/**
 * Setup Search & Filter Inputs
 */
function setupFilterControls(): void {
  const searchInput = document.getElementById('history-search-input') as HTMLInputElement | null;
  const statusFilter = document.getElementById('history-status-filter') as HTMLSelectElement | null;

  const handleFilter = () => {
    applyFilters();
  };

  searchInput?.addEventListener('input', handleFilter);
  statusFilter?.addEventListener('change', handleFilter);
}

/**
 * Filter data in-memory for immediate responsiveness
 */
function applyFilters(): void {
  const searchInput = document.getElementById('history-search-input') as HTMLInputElement | null;
  const statusFilter = document.getElementById('history-status-filter') as HTMLSelectElement | null;

  const query = (searchInput?.value || '').toLowerCase().trim();
  const status = statusFilter?.value || 'all';

  filteredPredictions = allPredictions.filter(p => {
    const cropName = (p.diseaseInfo?.cropName || '').toLowerCase();
    const diseaseName = (p.diseaseInfo?.diseaseName || p.predictedClass).toLowerCase();
    const matchesQuery = !query || cropName.includes(query) || diseaseName.includes(query);

    let matchesStatus = true;
    if (status === 'healthy') matchesStatus = !!p.diseaseInfo?.isHealthy;
    if (status === 'diseased') matchesStatus = !p.diseaseInfo?.isHealthy;

    return matchesQuery && matchesStatus;
  });

  const total = filteredPredictions.length;
  renderTable(filteredPredictions);
  renderPagination(total, currentPage);
}

/**
 * Render history table
 */
function renderTable(list: PredictionResult[]): void {
  const tbody = document.getElementById('history-tbody');
  const emptyState = document.getElementById('history-empty-state');
  const tableWrap = document.getElementById('history-table-wrapper');

  if (!tbody || !emptyState || !tableWrap) return;

  if (list.length === 0) {
    tableWrap.style.display = 'none';
    emptyState.style.display = 'flex';
    return;
  }

  tableWrap.style.display = 'block';
  emptyState.style.display = 'none';

  tbody.innerHTML = list.map(item => {
    const isHealthy = item.diseaseInfo?.isHealthy ?? false;
    const confPercent = Math.round((item.confidenceScore || 0.95) * 100);
    const crop = item.diseaseInfo?.cropName || 'Crop';
    const disease = item.diseaseInfo?.diseaseName || item.predictedClass.replace(/___/g, ' ');
    const formattedDate = formatDate(item.createdAt);

    return `
      <tr class="history-row" data-id="${item.id}">
        <td>
          <div class="crop-cell">
            <div class="crop-thumb">
              ${
                item.imagePath && item.imagePath.startsWith('http')
                  ? `<img src="${item.imagePath}" alt="${crop}" loading="lazy" />`
                  : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                      <path d="M2 17l10 5 10-5"></path>
                      <path d="M2 12l10 5 10-5"></path>
                     </svg>`
              }
            </div>
            <span class="crop-name-strong">${escapeHtml(crop)}</span>
          </div>
        </td>
        <td>
          <span style="font-weight: 600; color: ${isHealthy ? '#2ecc71' : '#ff7675'};">
            ${escapeHtml(disease)}
          </span>
        </td>
        <td>
          <span class="badge ${isHealthy ? 'badge-healthy' : 'badge-disease'}">
            ${isHealthy ? 'Healthy' : 'Diseased'}
          </span>
        </td>
        <td>
          <div class="confidence-progress-cell">
            <div class="confidence-bar-bg">
              <div class="confidence-bar-fill" style="width: ${confPercent}%; ${
                isHealthy ? '' : 'background: linear-gradient(90deg, #e67e22, #e74c3c);'
              }"></div>
            </div>
            <span class="confidence-percent">${confPercent}%</span>
          </div>
        </td>
        <td style="white-space: nowrap; font-size: 0.85rem;">
          ${formattedDate}
        </td>
        <td>
          <button class="history-action-btn view-detail-btn" data-id="${item.id}">
            View Report
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Attach click listeners to rows & buttons
  const rows = tbody.querySelectorAll('.history-row');
  rows.forEach(row => {
    row.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('view-detail-btn')) return; // handled by button
      const id = row.getAttribute('data-id');
      if (id) openDetailModal(id);
    });
  });

  const buttons = tbody.querySelectorAll('.view-detail-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (id) openDetailModal(id);
    });
  });
}

/**
 * Show Skeleton loader during fetch
 */
function showSkeletonLoader(): void {
  const tbody = document.getElementById('history-tbody');
  if (!tbody) return;

  tbody.innerHTML = Array(4)
    .fill(0)
    .map(
      () => `
      <tr>
        <td><div class="skeleton" style="height: 40px; width: 140px;"></div></td>
        <td><div class="skeleton" style="height: 20px; width: 160px;"></div></td>
        <td><div class="skeleton" style="height: 24px; width: 80px; border-radius: 999px;"></div></td>
        <td><div class="skeleton" style="height: 12px; width: 120px;"></div></td>
        <td><div class="skeleton" style="height: 16px; width: 90px;"></div></td>
        <td><div class="skeleton" style="height: 30px; width: 80px;"></div></td>
      </tr>`
    )
    .join('');
}

/**
 * Setup and Render Pagination
 */
function renderPagination(total: number, page: number): void {
  const container = document.getElementById('history-pagination');
  const infoEl = document.getElementById('history-page-info');
  const pagesWrap = document.getElementById('history-page-buttons');

  if (!container || !infoEl || !pagesWrap) return;

  if (total === 0) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'flex';
  const totalPages = Math.max(1, Math.ceil(total / itemsPerPage));
  const startItem = (page - 1) * itemsPerPage + 1;
  const endItem = Math.min(page * itemsPerPage, total);

  infoEl.textContent = `Showing ${startItem}–${endItem} of ${total} scans`;

  let html = `
    <button class="pagination-btn" id="prev-page-btn" ${page <= 1 ? 'disabled' : ''}>
      ‹
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">
        ${i}
      </button>
    `;
  }

  html += `
    <button class="pagination-btn" id="next-page-btn" ${page >= totalPages ? 'disabled' : ''}>
      ›
    </button>
  `;

  pagesWrap.innerHTML = html;

  // Add click events
  const buttons = pagesWrap.querySelectorAll('.pagination-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.id === 'prev-page-btn' && currentPage > 1) {
        loadHistory(currentPage - 1);
      } else if (btn.id === 'next-page-btn' && currentPage < totalPages) {
        loadHistory(currentPage + 1);
      } else {
        const p = btn.getAttribute('data-page');
        if (p) loadHistory(parseInt(p, 10));
      }
    });
  });
}

/**
 * Inspection Modal
 */
function setupModal(): void {
  const backdrop = document.getElementById('history-modal-backdrop');
  const closeBtn = document.getElementById('history-modal-close');

  if (!backdrop || !closeBtn) return;

  const closeModal = () => {
    backdrop.classList.remove('active');
  };

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
}

function openDetailModal(id: string): void {
  const item = allPredictions.find(p => p.id === id);
  if (!item) return;

  const backdrop = document.getElementById('history-modal-backdrop');
  const titleEl = document.getElementById('modal-disease-title');
  const cropEl = document.getElementById('modal-crop-subtitle');
  const badgeEl = document.getElementById('modal-status-badge');
  const descEl = document.getElementById('modal-description');
  const treatmentsEl = document.getElementById('modal-treatments');
  const preventionsEl = document.getElementById('modal-preventions');

  if (!backdrop) return;

  const isHealthy = item.diseaseInfo?.isHealthy ?? false;

  if (titleEl) titleEl.textContent = item.diseaseInfo?.diseaseName || item.predictedClass;
  if (cropEl) cropEl.textContent = `Crop: ${item.diseaseInfo?.cropName} • Confidence: ${Math.round(item.confidenceScore * 100)}%`;
  if (badgeEl) {
    badgeEl.textContent = isHealthy ? '● Healthy' : '▲ Diseased';
    badgeEl.className = `badge ${isHealthy ? 'badge-healthy' : 'badge-disease'}`;
  }
  if (descEl) descEl.textContent = item.diseaseInfo?.description || 'No description available.';

  if (treatmentsEl) {
    treatmentsEl.innerHTML = (item.diseaseInfo?.treatment || ['No specific treatments needed.'])
      .map(t => `<li style="margin-bottom: 6px;">${escapeHtml(t)}</li>`)
      .join('');
  }

  if (preventionsEl) {
    preventionsEl.innerHTML = (item.diseaseInfo?.prevention || ['Maintain standard agronomic care.'])
      .map(p => `<li style="margin-bottom: 6px;">${escapeHtml(p)}</li>`)
      .join('');
  }

  backdrop.classList.add('active');
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Recently';
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
