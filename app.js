'use strict';

const passes = {
  solo: { name: 'Single Pass', amount: '₦750,000', description: 'One participant with exclusive accommodation.' },
  team: { name: 'Team Pass', amount: '₦2,000,000', description: 'Four participants with two accommodation rooms.' },
};
const bookingKey = 'top-staff-retreat-booking';
const byId = (id) => document.getElementById(id);
const requestedPass = new URLSearchParams(location.search).get('pass');
let booking;
try {
  booking = JSON.parse(sessionStorage.getItem(bookingKey) || 'null');
} catch {
  booking = null;
}

document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const nav = byId('nav');
function closeMenu() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  if (nav.classList.contains('open')) {
    closeMenu();
    return;
  }
  nav.classList.add('open');
  menu.setAttribute('aria-expanded', 'true');
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});

const form = byId('registration');
if (form) {
  const fields = form.elements;
  form.querySelector('button[type="submit"]').disabled = false;
  const existingPass = booking?.pass;
  fields.pass.value = Object.hasOwn(passes, requestedPass) ? requestedPass : (Object.hasOwn(passes, existingPass) ? existingPass : 'solo');
  for (const name of ['name', 'email', 'phone', 'organisation']) {
    fields[name].value = booking?.[name] || '';
    fields[name].addEventListener('input', () => fields[name].setCustomValidity(''));
  }
  function showSelection() {
    const selected = passes[fields.pass.value];
    byId('pass-name').textContent = selected.name;
    byId('pass-description').textContent = selected.description;
    byId('pass-total').textContent = selected.amount;
  }
  form.addEventListener('change', showSelection);
  showSelection();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const next = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value.trim()]));
    if (!next.name) {
      fields.name.setCustomValidity('Enter your full name.');
      fields.name.reportValidity();
      return;
    }
    if (!next.organisation) {
      fields.organisation.setCustomValidity('Enter your organisation name.');
      fields.organisation.reportValidity();
      return;
    }
    const phoneDigits = next.phone.replace(/\D/g, '').length;
    if (phoneDigits < 7 || phoneDigits > 15 || !/^[+0-9(). /-]+$/.test(next.phone)) {
      fields.phone.setCustomValidity('Enter a phone number with 7 to 15 digits.');
      fields.phone.reportValidity();
      return;
    }
    try {
      sessionStorage.setItem(bookingKey, JSON.stringify(next));
    } catch {
      byId('form-error').textContent = 'This browser cannot carry your details to the payment page. You can open Payment and type your booking details in WhatsApp.';
      return;
    }
    location.assign('payment.html');
  });
}

const whatsapp = byId('whatsapp');
if (whatsapp) {
  if (booking && Object.hasOwn(passes, booking.pass)) {
    const pass = passes[booking.pass];
    byId('booking').hidden = false;
    byId('no-booking').hidden = true;
    byId('booking-pass').textContent = pass.name;
    byId('booking-total').textContent = pass.amount;
    byId('booking-contact').textContent = [booking.name, booking.organisation, booking.email, booking.phone].filter(Boolean).join(' · ');
    const message = [
      'Hello, I would like to confirm my Top Staff Retreat booking.',
      'Pass: ' + pass.name,
      'Amount: ' + pass.amount,
      'Name: ' + booking.name,
      'Email: ' + booking.email,
      'Phone: ' + booking.phone,
      booking.organisation ? 'Organisation: ' + booking.organisation : '',
      'I am attaching my proof of payment.',
    ].filter(Boolean).join('\n');
    const url = new URL(whatsapp.href);
    url.searchParams.set('text', message);
    whatsapp.href = url.href;
  }
  byId('copy').addEventListener('click', async () => {
    const number = byId('account-number').textContent;
    const status = byId('copy-status');
    try {
      await navigator.clipboard.writeText(number);
      status.textContent = 'Account number copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(byId('account-number'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Account number selected. Use your device’s copy command.';
    }
  });
}
