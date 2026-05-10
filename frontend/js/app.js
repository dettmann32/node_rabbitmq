const API_URL = 'http://localhost:3000/api';

const form = document.getElementById('messageForm');
const messagesList = document.getElementById('messagesList');
const errorDiv = document.getElementById('error');

function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.style.display = 'block';
  setTimeout(() => { errorDiv.style.display = 'none'; }, 4000);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const sender = document.getElementById('sender').value.trim();
  const recipient = document.getElementById('recipient').value.trim();
  const content = document.getElementById('content').value.trim();

  try {
    const res = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender, recipient, content })
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Erro ao enviar mensagem');
    }

    form.reset();
    loadMessages();
  } catch (err) {
    showError(err.message);
  }
});

async function loadMessages() {
  messagesList.innerHTML = '<div id="loading">Carregando...</div>';

  try {
    const res = await fetch(`${API_URL}/messages`);
    if (!res.ok) throw new Error('Erro ao carregar mensagens');

    const messages = await res.json();

    if (messages.length === 0) {
      messagesList.innerHTML = '<p style="color:#999;text-align:center;padding:2rem;">Nenhuma mensagem enviada ainda.</p>';
      return;
    }

    messagesList.innerHTML = messages.map(msg => `
      <div class="msg-item">
        <div class="msg-header">
          <span><strong>De:</strong> ${msg.sender} → <strong>Para:</strong> ${msg.recipient}</span>
          <span class="msg-status status-${msg.status}">${msg.status}</span>
        </div>
        <div class="msg-content">${msg.content}</div>
        <div style="font-size:.8rem;color:#999;">
          ${new Date(msg.created_at).toLocaleString('pt-BR')}
          ${msg.id > 0 ? '· ID: ' + msg.id : ''}
        </div>
      </div>
    `).join('');
  } catch (err) {
    messagesList.innerHTML = '<p style="color:#999;text-align:center;padding:2rem;">Erro ao carregar mensagens.</p>';
    showError(err.message);
  }
}

loadMessages();
setInterval(loadMessages, 5000);
