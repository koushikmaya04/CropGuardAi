/**
 * Detection Page Logic
 * Handles image upload via drag-drop / file picker, image preview,
 * API prediction call, animated scan laser, and interactive diagnosis report.
 */

import { api, PredictionResult } from './api.js';

let selectedFile: File | null = null;

document.addEventListener('DOMContentLoaded', () => {
  setupUploadZone();
  setupAnalyzeButton();
  setupResetButton();
  setupAccordions();
});

/**
 * Setup Drag-and-Drop and File Picker
 */
function setupUploadZone(): void {
  const dropzone = document.getElementById('leaf-dropzone');
  const fileInput = document.getElementById('leaf-file-input') as HTMLInputElement | null;
  const previewContainer = document.getElementById('leaf-preview-container');
  const previewImg = document.getElementById('leaf-preview-img') as HTMLImageElement | null;
  const fileNameEl = document.getElementById('leaf-file-name');
  const fileSizeEl = document.getElementById('leaf-file-size');
  const removeBtn = document.getElementById('leaf-remove-preview-btn');

  if (!dropzone || !fileInput || !previewContainer || !previewImg) return;

  // Click to open file dialog
  dropzone.addEventListener('click', () => {
    fileInput.click();
  });

  // Drag over
  dropzone.addEventListener('dragover', (e: DragEvent) => {
    e.preventDefault();
    dropzone.classList.add('drag-active');
  });

  // Drag leave
  dropzone.addEventListener('dragleave', (e: DragEvent) => {
    e.preventDefault();
    dropzone.classList.remove('drag-active');
  });

  // Drop
  dropzone.addEventListener('drop', (e: DragEvent) => {
    e.preventDefault();
    dropzone.classList.remove('drag-active');

    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleSelectedFile(e.dataTransfer.files[0]);
    }
  });

  // File input change
  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleSelectedFile(fileInput.files[0]);
    }
  });

  // Remove preview button
  removeBtn?.addEventListener('click', (e: Event) => {
    e.stopPropagation();
    resetUploadState();
  });

  function handleSelectedFile(file: File): void {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB. Please select a smaller image.');
      return;
    }

    selectedFile = file;

    // Display preview
    const reader = new FileReader();
    reader.onload = (event) => {
      if (previewImg && event.target?.result) {
        previewImg.src = event.target.result as string;
      }
    };
    reader.readAsDataURL(file);

    // Update metadata labels
    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) fileSizeEl.textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

    if (dropzone) dropzone.style.display = 'none';
    if (previewContainer) previewContainer.classList.add('active');

    // Enable analyze button
    const analyzeBtn = document.getElementById('analyze-leaf-btn') as HTMLButtonElement | null;
    if (analyzeBtn) analyzeBtn.disabled = false;
  }
}

/**
 * Setup Analyze Button
 */
function setupAnalyzeButton(): void {
  const analyzeBtn = document.getElementById('analyze-leaf-btn') as HTMLButtonElement | null;
  const loader = document.getElementById('detection-loader');
  const resultsPanel = document.getElementById('detection-results-panel');
  const instructionsCard = document.getElementById('instructions-card');
  const scannerLine = document.getElementById('preview-scanner-line');

  if (!analyzeBtn || !loader || !resultsPanel) return;

  analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) {
      alert('Please select or drop a leaf image first.');
      return;
    }

    // Enter Analyzing State
    analyzeBtn.disabled = true;
    analyzeBtn.classList.add('analyzing');
    if (instructionsCard) instructionsCard.style.display = 'none';
    resultsPanel.classList.remove('active');
    loader.classList.add('active');
    scannerLine?.classList.add('active');

    try {
      const response = await api.detectDisease(selectedFile);

      if (response.success && response.data) {
        displayResults(response.data);
      } else {
        alert(response.message || 'Detection failed. Please verify ML service is active.');
        if (instructionsCard) instructionsCard.style.display = 'flex';
      }
    } catch (err) {
      console.error('Detection error:', err);
      alert('An error occurred during leaf analysis.');
      if (instructionsCard) instructionsCard.style.display = 'flex';
    } finally {
      loader.classList.remove('active');
      scannerLine?.classList.remove('active');
      analyzeBtn.classList.remove('analyzing');
    }
  });
}

/**
 * Render Diagnosis Results
 */
function displayResults(data: PredictionResult): void {
  const resultsPanel = document.getElementById('detection-results-panel');
  if (!resultsPanel) return;

  const diseaseInfo = data.diseaseInfo;
  const isHealthy = diseaseInfo.isHealthy;
  const confPercent = Math.round(data.confidenceScore * 100);

  // Header Card Styling
  const headerCard = document.getElementById('res-header-card');
  if (headerCard) {
    headerCard.className = `glass-card results-header-card ${isHealthy ? 'healthy-bg' : 'disease-bg'}`;
  }

  // Crop & Disease Labels
  const cropLabel = document.getElementById('res-crop-label');
  if (cropLabel) cropLabel.textContent = diseaseInfo.cropName || 'Crop Leaf';

  const diseaseLabel = document.getElementById('res-disease-label');
  if (diseaseLabel) {
    diseaseLabel.textContent = diseaseInfo.diseaseName;
    diseaseLabel.className = `results-disease-name ${isHealthy ? 'healthy' : 'diseased'}`;
  }

  const badgeEl = document.getElementById('res-status-badge');
  if (badgeEl) {
    badgeEl.textContent = isHealthy ? '● Healthy Specimen' : '▲ Pathogen Detected';
    badgeEl.className = `badge ${isHealthy ? 'badge-healthy' : 'badge-disease'} badge-glow`;
  }

  // Confidence Bar Animation
  const confText = document.getElementById('res-confidence-text');
  if (confText) confText.textContent = `${confPercent}%`;

  const confBar = document.getElementById('res-confidence-bar') as HTMLElement | null;
  if (confBar) {
    confBar.className = `confidence-bar-inner ${isHealthy ? 'healthy' : 'diseased'}`;
    confBar.style.width = '0%';
    setTimeout(() => {
      confBar.style.width = `${confPercent}%`;
    }, 100);
  }

  // Description
  const descEl = document.getElementById('res-description');
  if (descEl) descEl.textContent = diseaseInfo.description;

  // Symptoms
  const symptomsWrap = document.getElementById('res-symptoms-list');
  if (symptomsWrap) {
    symptomsWrap.innerHTML = (diseaseInfo.symptoms || [])
      .map(s => `<span class="symptom-tag">${escapeHtml(s)}</span>`)
      .join('');
  }

  // Treatment
  const treatmentWrap = document.getElementById('res-treatment-list');
  if (treatmentWrap) {
    treatmentWrap.innerHTML = (diseaseInfo.treatment || [])
      .map(
        (t, idx) => `
        <div class="treatment-item">
          <span class="treatment-item-num">${idx + 1}</span>
          <span>${escapeHtml(t)}</span>
        </div>`
      )
      .join('');
  }

  // Prevention
  const prevWrap = document.getElementById('res-prevention-list');
  if (prevWrap) {
    prevWrap.innerHTML = (diseaseInfo.prevention || [])
      .map(
        p => `
        <div class="prevention-item">
          <svg class="prevention-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>${escapeHtml(p)}</span>
        </div>`
      )
      .join('');
  }

  // Top Predictions Mini Chart
  const topPredsWrap = document.getElementById('res-top-predictions');
  if (topPredsWrap && data.topPredictions) {
    topPredsWrap.innerHTML = data.topPredictions
      .map(pred => {
        const pPercent = Math.round(pred.confidence * 100);
        const nameFormatted = pred.class.replace(/___/g, ' - ').replace(/_/g, ' ');
        return `
          <div class="top-pred-row">
            <div class="top-pred-header">
              <span>${escapeHtml(nameFormatted)}</span>
              <strong>${pPercent}%</strong>
            </div>
            <div class="top-pred-bar-bg">
              <div class="top-pred-bar-fill" style="width: ${pPercent}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // Reveal results panel
  resultsPanel.classList.add('active');
  resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Setup Accordion Toggles
 */
function setupAccordions(): void {
  const items = document.querySelectorAll('.accordion-header');
  items.forEach(header => {
    header.addEventListener('click', () => {
      const parent = header.parentElement;
      if (parent) {
        parent.classList.toggle('active');
      }
    });
  });
}

/**
 * Setup Reset / "Analyze Another" Button
 */
function setupResetButton(): void {
  const resetBtn = document.getElementById('reset-detection-btn');
  resetBtn?.addEventListener('click', () => {
    resetUploadState();
    const resultsPanel = document.getElementById('detection-results-panel');
    const instructionsCard = document.getElementById('instructions-card');
    if (resultsPanel) resultsPanel.classList.remove('active');
    if (instructionsCard) instructionsCard.style.display = 'flex';
  });
}

function resetUploadState(): void {
  selectedFile = null;
  const dropzone = document.getElementById('leaf-dropzone');
  const previewContainer = document.getElementById('leaf-preview-container');
  const fileInput = document.getElementById('leaf-file-input') as HTMLInputElement | null;
  const analyzeBtn = document.getElementById('analyze-leaf-btn') as HTMLButtonElement | null;

  if (fileInput) fileInput.value = '';
  if (dropzone) dropzone.style.display = 'flex';
  if (previewContainer) previewContainer.classList.remove('active');
  if (analyzeBtn) analyzeBtn.disabled = true;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
