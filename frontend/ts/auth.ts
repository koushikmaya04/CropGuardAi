/**
 * Authentication Page Logic (Login & Registration)
 */

import { api, isAuthenticated } from './api.js';
import {
  validateLoginForm,
  validateRegisterForm,
  validatePassword,
  showFieldError,
  clearFieldError,
  showFormError,
  clearFormErrors
} from './validation.js';

document.addEventListener('DOMContentLoaded', () => {
  // If already authenticated and on login or register, redirect to dashboard
  if (isAuthenticated()) {
    const isAuthPage =
      window.location.pathname.includes('login.html') ||
      window.location.pathname.includes('register.html');
    if (isAuthPage) {
      window.location.href = 'dashboard.html';
      return;
    }
  }

  setupPasswordToggles();
  setupLoginForm();
  setupRegisterForm();
  setupPasswordStrengthMeter();
});

/**
 * Setup Show/Hide Password Toggle Buttons
 */
function setupPasswordToggles(): void {
  const toggleButtons = document.querySelectorAll<HTMLButtonElement>('.password-toggle-btn');
  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetInputId = btn.getAttribute('data-target');
      if (!targetInputId) return;

      const input = document.getElementById(targetInputId) as HTMLInputElement | null;
      if (!input) return;

      if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
          </svg>`;
      } else {
        input.type = 'password';
        btn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>`;
      }
    });
  });
}

/**
 * Setup Login Form Handler
 */
function setupLoginForm(): void {
  const form = document.getElementById('login-form') as HTMLFormElement | null;
  if (!form) return;

  const emailInput = document.getElementById('login-email') as HTMLInputElement | null;
  const passwordInput = document.getElementById('login-password') as HTMLInputElement | null;
  const submitBtn = document.getElementById('login-submit-btn') as HTMLButtonElement | null;

  // Clear errors on input
  [emailInput, passwordInput].forEach(input => {
    input?.addEventListener('input', () => {
      clearFieldError(input.id);
      const alert = document.getElementById('login-form-alert');
      if (alert) alert.classList.add('hidden');
    });
  });

  form.addEventListener('submit', async (e: Event) => {
    e.preventDefault();
    clearFormErrors('login-form');

    const email = emailInput?.value || '';
    const password = passwordInput?.value || '';

    // Validate
    const validation = validateLoginForm(email, password);
    if (!validation.isValid) {
      Object.entries(validation.errors).forEach(([field, msg]) => {
        showFieldError(`login-${field}`, msg);
      });
      return;
    }

    // Set Loading State
    if (submitBtn) {
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
    }

    try {
      const response = await api.login(email, password);
      if (response.success) {
        window.location.href = 'dashboard.html';
      } else {
        showFormError('login-form', response.message || 'Login failed. Please check credentials.');
      }
    } catch {
      showFormError('login-form', 'An unexpected error occurred. Please try again.');
    } finally {
      if (submitBtn) {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    }
  });
}

/**
 * Setup Register Form Handler
 */
function setupRegisterForm(): void {
  const form = document.getElementById('register-form') as HTMLFormElement | null;
  if (!form) return;

  const nameInput = document.getElementById('register-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('register-email') as HTMLInputElement | null;
  const passwordInput = document.getElementById('register-password') as HTMLInputElement | null;
  const confirmPasswordInput = document.getElementById('register-confirm-password') as HTMLInputElement | null;
  const termsCheckbox = document.getElementById('register-terms') as HTMLInputElement | null;
  const submitBtn = document.getElementById('register-submit-btn') as HTMLButtonElement | null;

  // Clear errors on typing
  [nameInput, emailInput, passwordInput, confirmPasswordInput].forEach(input => {
    input?.addEventListener('input', () => {
      clearFieldError(input.id);
      const alert = document.getElementById('register-form-alert');
      if (alert) alert.classList.add('hidden');
    });
  });

  form.addEventListener('submit', async (e: Event) => {
    e.preventDefault();
    clearFormErrors('register-form');

    const name = nameInput?.value || '';
    const email = emailInput?.value || '';
    const password = passwordInput?.value || '';
    const confirmPassword = confirmPasswordInput?.value || '';

    if (termsCheckbox && !termsCheckbox.checked) {
      showFormError('register-form', 'Please accept the Terms of Service to continue.');
      return;
    }

    const validation = validateRegisterForm(name, email, password, confirmPassword);
    if (!validation.isValid) {
      Object.entries(validation.errors).forEach(([field, msg]) => {
        const idMap: Record<string, string> = {
          name: 'register-name',
          email: 'register-email',
          password: 'register-password',
          confirmPassword: 'register-confirm-password'
        };
        showFieldError(idMap[field] || field, msg);
      });
      return;
    }

    // Set Loading State
    if (submitBtn) {
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
    }

    try {
      const response = await api.register(name, email, password);
      if (response.success) {
        window.location.href = 'dashboard.html';
      } else {
        showFormError('register-form', response.message || 'Registration failed.');
      }
    } catch {
      showFormError('register-form', 'An unexpected error occurred. Please try again.');
    } finally {
      if (submitBtn) {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    }
  });
}

/**
 * Setup Live Password Strength Meter
 */
function setupPasswordStrengthMeter(): void {
  const passwordInput = document.getElementById('register-password') as HTMLInputElement | null;
  const meter = document.getElementById('password-strength-meter');
  const strengthText = document.getElementById('strength-text');

  if (!passwordInput || !meter || !strengthText) return;

  passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    if (!val) {
      meter.className = 'password-strength-container';
      strengthText.textContent = 'Password strength';
      return;
    }

    const result = validatePassword(val);
    meter.className = `password-strength-container strength-${result.strength}`;
    strengthText.textContent = `Strength: ${result.strength.toUpperCase()} (${result.message})`;
  });
}
