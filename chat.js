// Chat de demostración para la página. No usa Telegram ni requiere credenciales.
// Para conectar un backend propio, define CHAT_API_URL con la URL HTTPS de su API.
// El token del bot debe permanecer siempre en el servidor, nunca en este archivo.
const CHAT_API_URL = '';

const panel = document.getElementById('chat-panel');
const toggle = document.getElementById('chat-toggle');
const closeButton = document.getElementById('chat-close');
const form = document.getElementById('chat-form');
const input = document.getElementById('chat-input');
const messages = document.getElementById('chat-messages');
const note = document.getElementById('chat-note');

function setChatOpen(open) {
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar chat' : 'Abrir chat');
  if (open) input.focus();
}

toggle.addEventListener('click', () => setChatOpen(panel.hidden));
closeButton.addEventListener('click', () => setChatOpen(false));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !panel.hidden) setChatOpen(false);
});

function addMessage(text, kind) {
  const message = document.createElement('p');
  message.className = `chat-message ${kind}-message`;
  message.textContent = text;
  messages.append(message);
  messages.scrollTop = messages.scrollHeight;
}

function localReply(message) {
  const question = message.toLocaleLowerCase('es');
  if (/hola|buenas|saludos/.test(question)) return '¡Hola! ¿Qué te gustaría saber sobre Michel?';
  if (/software|windows|capcut|apps|habilidad/.test(question)) return 'En su currículo aparecen Windows, Capcut y manejo de aplicaciones.';
  if (/costur|patron|confecci|ropa|prenda/.test(question)) return 'También tiene habilidades en patronaje, corte y confección de prendas.';
  if (/formaci|estudia|profesi|sistema/.test(question)) return 'Michel está en formación como analista y diseñadora de sistemas.';
  if (/gracias/.test(question)) return '¡Con gusto!';
  return 'Puedo responder preguntas sobre sus habilidades de software, confección y formación. Para otros temas, deja tu mensaje por el medio de contacto que tengas con Michel.';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  input.value = '';
  input.disabled = true;
  form.querySelector('button').disabled = true;

  try {
    let reply;
    if (CHAT_API_URL) {
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      if (!response.ok) throw new Error('El servicio de chat no está disponible.');
      const data = await response.json();
      reply = typeof data.reply === 'string' ? data.reply : 'No recibí una respuesta válida del servicio.';
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      reply = localReply(text);
    }
    addMessage(reply, 'bot');
  } catch (error) {
    addMessage('No pude conectar con el servicio de chat. Inténtalo más tarde.', 'bot');
    console.error(error);
  } finally {
    input.disabled = false;
    form.querySelector('button').disabled = false;
    input.focus();
  }
});
