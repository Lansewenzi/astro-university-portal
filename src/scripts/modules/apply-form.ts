import { clientStrings, getClientLocale } from '../../i18n/client';
import { onReady } from './ready';

export function initApplyForm(): void {
  const form = document.getElementById('applicationForm') as HTMLFormElement | null;
  if (!form) return;

  const strings = clientStrings[getClientLocale()];
  const successMsg = document.getElementById('successMessage');
  const submitBtn = form.querySelector<HTMLButtonElement>('.btn-submit');
  const fullNameInput = document.getElementById('fullName') as HTMLInputElement | null;
  const idNumberInput = document.getElementById('idNumber') as HTMLInputElement | null;
  const statementInput = document.getElementById('statement') as HTMLTextAreaElement | null;
  const statementCounter = document.getElementById('statementCounter');
  const emailInput = document.getElementById('email') as HTMLInputElement | null;
  const phoneInput = document.getElementById('phone') as HTMLInputElement | null;
  const applicationIdEl = document.getElementById('applicationId');
  const submittedEmailEl = document.getElementById('submittedEmail');

  [fullNameInput, idNumberInput, statementInput, phoneInput].forEach(field => {
    field?.addEventListener('input', () => field.setCustomValidity(''));
  });

  if (statementInput && statementCounter) {
    const updateCounter = () => {
      statementCounter.textContent = `${statementInput.value.length} / 500`;
    };
    statementInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

    [fullNameInput, idNumberInput, statementInput].forEach(field => {
      if (!field) return;
      if (field.value.length > 0 && field.value.trim() === '') {
        field.setCustomValidity(strings.requiredTrimError);
      } else {
        field.setCustomValidity('');
      }
    });

    if (phoneInput) {
      const rawPhone = phoneInput.value.trim();
      if (rawPhone !== '') {
        const digits = rawPhone.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
          phoneInput.setCustomValidity(strings.phoneInvalidError);
        } else {
          phoneInput.setCustomValidity('');
        }
      } else {
        phoneInput.setCustomValidity('');
      }
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (submitBtn) {
      submitBtn.textContent = strings.submitting;
      submitBtn.style.opacity = '0.7';
      submitBtn.disabled = true;
    }

    const year = new Date().getFullYear();
    const serial = Math.floor(1000 + Math.random() * 9000);
    const appId = `GIT-${year}-${serial}`;
    const userEmail = emailInput ? emailInput.value.trim() : '';

    window.setTimeout(() => {
      if (applicationIdEl) applicationIdEl.textContent = appId;
      if (submittedEmailEl) submittedEmailEl.textContent = userEmail;

      form.style.display = 'none';
      const alertBox = document.querySelector<HTMLElement>('.alert-box');
      if (alertBox) alertBox.style.display = 'none';
      if (successMsg) {
        successMsg.style.display = 'block';
        successMsg.focus({ preventScroll: true });
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1200);
  });
}

onReady(initApplyForm);
