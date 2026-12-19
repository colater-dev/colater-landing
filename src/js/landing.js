const request = document.querySelector('#request');
const form = request.querySelector('form');
const submit = form.querySelector('button');
const error = form.querySelector('[role="alert"]');

for (const link of document.querySelectorAll('[data-request]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    request.showModal();
    if (!form.hidden) form.elements.email.focus();
  });
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

const briefs = document.querySelector('.briefs');
briefs.hidden = false;
const lessons = document.querySelectorAll('.lesson');
for (const lesson of lessons) {
  const approve = lesson.querySelector('button');
  approve.hidden = false;
  approve.addEventListener('click', () => {
    const approved = lesson.classList.toggle('approved');
    lesson.querySelector('strong').textContent = approved ? 'Added to the sample guide' : 'Suggested brand rule';
    approve.textContent = approved ? 'Reset example' : 'Approve sample rule';
  });
}

for (const [index, option] of briefs.querySelectorAll('button').entries()) {
  option.addEventListener('click', () => {
    lessons.forEach((lesson, i) => { lesson.hidden = i !== index; });
    for (const button of briefs.querySelectorAll('button')) {
      const selected = button === option;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    }
  });
}

const sample = document.querySelector('#sample');
sample.querySelector('.back').addEventListener('click', () => sample.close());
for (const design of document.querySelectorAll('[data-sample]')) {
  design.addEventListener('click', event => {
    event.preventDefault();
    const name = design.closest('article').getAttribute('aria-label');
    sample.querySelector('h2').textContent = name + ' · ' + design.querySelector('span').firstChild.textContent.trim();
    sample.querySelector('.prompt').textContent = design.dataset.followup;
    const [identity, mockups] = sample.querySelectorAll('img');
    identity.src = '/images/examples/' + design.dataset.sample + '-identity.webp';
    identity.alt = name + ' brand kit';
    mockups.src = design.href;
    mockups.alt = name + ' on a printed cover, phone, business cards and sign';
    sample.showModal();
    sample.scrollTop = 0;
  });
}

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
