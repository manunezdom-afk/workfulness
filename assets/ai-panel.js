(() => {
  'use strict';

  const conversationOrigin = 'https://conversa.workfulness.cl';
  const conversationUrl = `${conversationOrigin}/?embed=workfulness`;
  const dialog = document.getElementById('wfAiDialog');
  // Real links remain usable if JS or the native dialog API is unavailable.
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const content = document.getElementById('wfAiContent');
  const status = document.getElementById('wfAiStatus');
  const statusTitle = document.getElementById('wfAiStatusTitle');
  const statusText = document.getElementById('wfAiStatusText');
  const recovery = document.getElementById('wfAiRecovery');
  const closeButton = document.getElementById('wfAiClose');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  let ready = false;
  let closing = false;
  let loadingTimer;
  let focusTimer;
  let closeTimer;
  let trigger;
  let savedScroll;

  // Bridge contract: postMessage objects with a `type` property.
  // Child -> parent: wf:ready once mounted; wf:close for Escape in the iframe.
  // Parent -> child: wf:focus on entry; wf:pause on exit (stop audio + mic).
  // The child must likewise check the parent's exact origin and event.source.
  function send(type) {
    if (frame) frame.contentWindow.postMessage({type}, conversationOrigin);
  }

  function focusConversation() {
    window.clearTimeout(focusTimer);
    focusTimer = window.setTimeout(() => {
      if (dialog.open && !closing && ready) send('wf:focus');
    }, reducedMotion.matches ? 0 : 280);
  }

  function showLoading() {
    ready = false;
    content.classList.remove('is-ready');
    content.setAttribute('aria-busy', 'true');
    status.hidden = false;
    status.classList.remove('is-delayed');
    statusTitle.textContent = 'Preparando tu espacio de conversación';
    statusText.textContent = 'En un momento podrás comenzar.';
    recovery.hidden = true;
    window.clearTimeout(loadingTimer);
    loadingTimer = window.setTimeout(() => {
      if (ready) return;
      content.setAttribute('aria-busy', 'false');
      status.classList.add('is-delayed');
      statusTitle.textContent = 'La conversación está tardando en abrir';
      statusText.textContent = 'Puedes reintentar o abrirla en otra pestaña.';
      recovery.hidden = false;
    }, 15000);
  }

  function loadConversation() {
    showLoading();
    if (!frame) {
      frame = document.createElement('iframe');
      frame.className = 'wf-ai-frame';
      frame.title = 'Conversación con Workfulness AIL';
      frame.allow = `microphone ${conversationOrigin}; autoplay ${conversationOrigin}`;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      content.appendChild(frame);
    }
    frame.tabIndex = -1;
    // No preloading or AI request: this navigation happens only on user entry.
    frame.src = conversationUrl;
  }

  function openConversation(opener) {
    if (dialog.open) return;
    trigger = opener;
    closing = false;
    savedScroll = {x: window.scrollX, y: window.scrollY};
    document.body.style.setProperty('--wf-ai-scroll-top', `-${savedScroll.y}px`);
    document.documentElement.classList.add('wf-ai-scroll-lock');
    document.body.classList.add('wf-ai-scroll-lock');
    dialog.showModal();
    closeButton.focus({preventScroll: true});
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (dialog.open && !closing) dialog.classList.add('is-visible');
    }));
    if (!frame) loadConversation();
    else if (ready) focusConversation();
  }

  function closeConversation() {
    if (!dialog.open || closing) return;
    closing = true;
    window.clearTimeout(focusTimer);
    send('wf:pause');
    dialog.classList.remove('is-visible');
    closeTimer = window.setTimeout(() => dialog.close(), reducedMotion.matches ? 0 : 240);
  }

  document.querySelectorAll('[data-ai-open]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openConversation(link);
    });
  });
  closeButton.addEventListener('click', closeConversation);
  document.getElementById('wfAiRetry').addEventListener('click', loadConversation);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeConversation();
  });
  dialog.addEventListener('close', () => {
    window.clearTimeout(closeTimer);
    window.clearTimeout(focusTimer);
    send('wf:pause');
    dialog.classList.remove('is-visible');
    document.documentElement.classList.remove('wf-ai-scroll-lock');
    document.body.classList.remove('wf-ai-scroll-lock');
    document.body.style.removeProperty('--wf-ai-scroll-top');
    if (savedScroll) {
      const previousBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(savedScroll.x, savedScroll.y);
      document.documentElement.style.scrollBehavior = previousBehavior;
    }
    const returnTarget = trigger && trigger.getClientRects().length ? trigger : document.getElementById('menuToggle');
    if (returnTarget) returnTarget.focus({preventScroll: true});
    closing = false;
  });

  window.addEventListener('message', event => {
    if (!frame || event.origin !== conversationOrigin || event.source !== frame.contentWindow) return;
    if (!event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'wf:ready') {
      ready = true;
      window.clearTimeout(loadingTimer);
      frame.tabIndex = 0;
      content.classList.add('is-ready');
      content.setAttribute('aria-busy', 'false');
      status.hidden = true;
      if (dialog.open && !closing) focusConversation();
      else send('wf:pause');
    } else if (event.data.type === 'wf:close') {
      closeConversation();
    }
  });
})();
