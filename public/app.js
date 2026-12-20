const form = document.querySelector('#search-form');
const promptInput = document.querySelector('#prompt');
const chat = document.querySelector('#chat');
const main = document.querySelector('#main');
const submit = document.querySelector('#submit');
const suggestions = document.querySelector('#suggestions');
const reset = document.querySelector('#new-chat');

function addMessage(text, role, extraClass = '') {
  const el = document.createElement('div');
  el.className = `message ${role} ${extraClass}`;
  el.textContent = text; // Never insert model output as HTML.
  chat.append(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

async function ask(question) {
  const text = question.trim();
  if (!text || submit.disabled) return;
  main.classList.add('active');
  addMessage(text, 'user');
  const loading = addMessage('Pensando...', 'assistant', 'loading');
  promptInput.value = '';
  submit.disabled = true;
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: text })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Falha ao consultar a IA.');
    loading.classList.remove('loading');
    loading.textContent = data.answer;
  } catch (error) {
    loading.classList.remove('loading');
    loading.classList.add('error');
    loading.textContent = error.message || 'Erro de conexão.';
  } finally {
    submit.disabled = false;
    promptInput.focus();
    chat.scrollTop = chat.scrollHeight;
  }
}
form.addEventListener('submit', (event) => { event.preventDefault(); ask(promptInput.value); });
promptInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
});
suggestions.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-prompt]');
  if (button) ask(button.dataset.prompt);
});
reset.addEventListener('click', () => { chat.replaceChildren(); main.classList.remove('active'); promptInput.value = ''; promptInput.focus(); });
