export const RSVP_CHANNEL = 'huy-anh-rsvp';

export function rsvpEndpoint(value) {
  try {
    const url = new URL(value);
    return url.origin === 'https://script.google.com' && /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) && !url.search && !url.hash ? url.href : '';
  } catch { return ''; }
}

export function newRsvpId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

// A native form POST works across origins. The Apps Script response acknowledges
// the committed row through postMessage; loading an iframe alone is not success.
export function sendRsvp(endpoint, data, requestId, { timeoutMs = 45000, signal } = {}) {
  return new Promise((resolve, reject) => {
    if (!rsvpEndpoint(endpoint)) {
      reject(new Error('Biểu mẫu chưa được kết nối. Phản hồi của bạn chưa được gửi.'));
      return;
    }
    if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
    const nonce = newRsvpId();
    const iframe = document.createElement('iframe');
    iframe.name = `rsvp-${nonce}`;
    iframe.title = 'Gửi xác nhận tham dự';
    iframe.hidden = true;
    const form = document.createElement('form');
    form.action = endpoint;
    form.method = 'POST';
    form.target = iframe.name;
    form.hidden = true;
    for (const [name, value] of Object.entries({ ...data, requestId, nonce, parentOrigin: location.origin })) {
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = name; input.value = String(value);
      form.appendChild(input);
    }
    let timer;
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      signal?.removeEventListener('abort', abort);
      form.remove(); iframe.remove();
    };
    const abort = () => { cleanup(); reject(new DOMException('Aborted', 'AbortError')); };
    const receive = event => {
      let host;
      try { host = new URL(event.origin); } catch { return; }
      const trusted = host.protocol === 'https:' && (host.hostname === 'script.google.com' || host.hostname === 'script.googleusercontent.com' || host.hostname.endsWith('.googleusercontent.com'));
      const message = event.data;
      if (!trusted || !event.source || !message || message.channel !== RSVP_CHANNEL || message.nonce !== nonce || message.requestId !== requestId || typeof message.ok !== 'boolean') return;
      cleanup();
      if (message.ok) resolve({ duplicate: message.duplicate === true });
      else reject(new Error(message.message || 'Chưa thể lưu xác nhận. Bạn vui lòng thử lại nhé.'));
    };
    window.addEventListener('message', receive);
    signal?.addEventListener('abort', abort, { once: true });
    timer = setTimeout(() => {
      cleanup();
      reject(new Error('Chưa nhận được xác nhận lưu phản hồi. Bạn vui lòng thử gửi lại nhé.'));
    }, timeoutMs);
    document.body.append(iframe, form);
    try { form.submit(); } catch (error) { cleanup(); reject(error); }
  });
}
