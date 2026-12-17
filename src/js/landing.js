const page = document.querySelector('.page');
const request = document.querySelector('#request');
const toggle = document.querySelector('.toggle');
const form = request.querySelector('form');
const submit = form.querySelector('button');
const error = form.querySelector('[role="alert"]');

toggle.hidden = false;
toggle.addEventListener('click', () => {
  const open = request.hidden;
  request.hidden = !open;
  page.dataset.open = String(open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close request form' : 'Request access';
  if (open && !form.hidden) form.elements.email.focus();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = 'Sending…';
  error.textContent = '';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (response.status === 204) {
      form.hidden = true;
      form.reset();
      request.querySelector('[role="status"]').textContent = 'Thanks! Your request is ready for review.';
    } else if (response.status === 429) {
      error.textContent = 'Please wait a minute and try again.';
    } else if (response.status === 400) {
      error.textContent = 'Please check your email and brand description.';
    } else {
      error.textContent = 'We couldn’t save your request. Please try again.';
    }
  } catch {
    error.textContent = 'Check your connection and try again.';
  } finally {
    submit.disabled = false;
    submit.textContent = 'Send request';
  }
});

for (const sticker of document.querySelectorAll('.sticker')) {
  sticker.addEventListener('pointerdown', event => sticker.setPointerCapture(event.pointerId));
  sticker.addEventListener('pointermove', event => {
    if (!sticker.hasPointerCapture(event.pointerId)) return;
    const box = sticker.parentElement.getBoundingClientRect();
    const percent = fraction => Math.min(96, Math.max(4, fraction * 100)) + '%';
    sticker.style.left = percent((event.clientX - box.left) / box.width);
    sticker.style.top = percent((event.clientY - box.top) / box.height);
  });
}

const example = document.querySelector('.example');
const examples = [example.textContent, 'a launch video', 'a pitch deck', 'an Instagram story', 'a print invitation', 'a LinkedIn banner'];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
setInterval(() => {
  if (motion.matches || document.hidden) return;
  index = (index + 1) % examples.length;
  example.textContent = examples[index];
  example.animate([{ opacity: 0, transform: "translateY(.25em)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: "ease-out" });
}, 2700);
