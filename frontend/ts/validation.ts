/**
 * Form Validation Utilities for AI Smart Crop Disease Detection
 */

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateEmail(email: string): boolean {
  if (!email || email.trim() === '') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function validatePassword(password: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  message: string;
} {
  if (!password || password.length < 6) {
    return {
      isValid: false,
      strength: 'weak',
      message: 'Password must be at least 6 characters long'
    };
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) {
    return {
      isValid: true,
      strength: 'weak',
      message: 'Weak password. Add numbers or uppercase letters.'
    };
  } else if (score === 2 || score === 3) {
    return {
      isValid: true,
      strength: 'medium',
      message: 'Good password. Add special characters for extra security.'
    };
  } else {
    return {
      isValid: true,
      strength: 'strong',
      message: 'Strong and secure password!'
    };
  }
}

export function validateName(name: string): boolean {
  return typeof name === 'string' && name.trim().length >= 2;
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  confirmPassword?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!validateName(name)) {
    errors['name'] = 'Full name must be at least 2 characters.';
  }

  if (!validateEmail(email)) {
    errors['email'] = 'Please enter a valid email address.';
  }

  const passCheck = validatePassword(password);
  if (!passCheck.isValid) {
    errors['password'] = passCheck.message;
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors['confirmPassword'] = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateLoginForm(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!validateEmail(email)) {
    errors['email'] = 'Please enter a valid email address.';
  }

  if (!password || password.trim() === '') {
    errors['password'] = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

export function showFieldError(fieldId: string, message: string): void {
  const inputEl = document.getElementById(fieldId) as HTMLInputElement | null;
  const errorEl = document.getElementById(`${fieldId}-error`);

  if (inputEl) {
    inputEl.classList.add('has-error');
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }
}

export function clearFieldError(fieldId: string): void {
  const inputEl = document.getElementById(fieldId) as HTMLInputElement | null;
  const errorEl = document.getElementById(`${fieldId}-error`);

  if (inputEl) {
    inputEl.classList.remove('has-error');
  }
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }
}

export function showFormError(formId: string, message: string): void {
  const alertEl = document.getElementById(`${formId}-alert`);
  if (alertEl) {
    alertEl.textContent = message;
    alertEl.className = 'auth-alert auth-alert-error';
    alertEl.classList.remove('hidden');
  }
}

export function clearFormErrors(formId: string): void {
  const formEl = document.getElementById(formId);
  if (formEl) {
    const errorInputs = formEl.querySelectorAll('.has-error');
    errorInputs.forEach(el => el.classList.remove('has-error'));

    const errorTexts = formEl.querySelectorAll('.field-error');
    errorTexts.forEach(el => {
      el.textContent = '';
      el.classList.remove('visible');
    });
  }

  const alertEl = document.getElementById(`${formId}-alert`);
  if (alertEl) {
    alertEl.textContent = '';
    alertEl.className = 'auth-alert hidden';
  }
}
