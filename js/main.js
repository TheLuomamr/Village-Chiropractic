const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('contact-form');
if (form) {
  const extra = form.querySelector('.new-patient-fields');
  const phone = form.querySelector('#phone');
  const setType = (isNew) => {
    form.querySelector(`[name="form_type"][value="${isNew ? 'New patient request' : 'General question'}"]`).checked = true;
    extra.hidden = !isNew;
    extra.querySelectorAll('input, select').forEach((el) => { el.disabled = !isNew; });
    phone.required = isNew;
    form.querySelector('.phone-label').textContent = isNew ? 'Phone' : 'Phone (optional)';
    form.querySelector('.message-label').textContent = isNew ? 'What brings you in?' : 'How can we help?';
    form.querySelector('[name="subject"]').value = isNew ? 'Back On Track - New Patient Request' : 'Back On Track - New Message';
    form.querySelector('button[type="submit"]').textContent = isNew ? 'Request my first visit' : 'Send message';
  };
  form.querySelectorAll('[name="form_type"]').forEach((radio) => {
    radio.addEventListener('change', () => setType(radio.value === 'New patient request'));
  });
  const fromHash = () => { if (location.hash === '#new-patient') setType(true); };
  window.addEventListener('hashchange', fromHash);
  fromHash();

  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const showStatus = (text, ok) => {
    status.textContent = text;
    status.className = 'form-status ' + (ok ? 'ok' : 'error');
    status.hidden = false;
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.hidden = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      const isNew = form.querySelector('[name="form_type"]:checked').value === 'New patient request';
      form.reset();
      setType(isNew);
      showStatus(isNew
        ? 'Thank you! We received your request and will call you to schedule your first visit.'
        : 'Thank you! Your message was sent and we will get back to you soon.', true);
    } catch (error) {
      showStatus('Sorry, your message did not send. Please try again or call us at (205) 967-6776.', false);
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
