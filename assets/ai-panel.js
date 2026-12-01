(() => {
  'use strict';

  const conversationOrigin = 'https://conversa.workfulness.cl';
  const dialog = document.getElementById('wfAiDialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const content = document.getElementById('wfAiContent');
  const status = document.getElementById('wfAiStatus');
  const statusTitle = document.getElementById('wfAiStatusTitle');
  const statusText = document.getElementById('wfAiStatusText');
  const recovery = document.getElementById('wfAiRecovery');
  const finishButton = document.getElementById('wfAiFinish');
  const closeButton = document.getElementById('wfAiClose');
  let frame;
  let ready = false;
  let loadingHintTimer;
  let recoveryTimer;
  let trigger;

  function prepareConversation() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.className = 'wf-ai-frame';
    frame.title = 'Conversación con Workfulness AIL';
    frame.allow = `microphone ${conversationOrigin}; autoplay ${conversationOrigin}`;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.tabIndex = -1;
    frame.src = `${conversationOrigin}/?embed=workfulness`;
    content.appendChild(frame);
  }

  function clearTimers() {
    clearTimeout(loadingHintTimer);
    clearTimeout(recoveryTimer);
  }

  function showWhenReady() {
    clearTimers();
    status.hidden = true;
    recovery.hidden = true;
    if (ready) {
      dialog.classList.add('is-visible');
      return;
    }

    // Keep the landing in place during a fast load. Show feedback only for a slow one.
    loadingHintTimer = setTimeout(() => {
      statusTitle.textContent = 'Abriendo la conversación…';
      statusText.hidden = true;
      status.classList.remove('is-delayed');
      status.hidden = false;
      dialog.classList.add('is-visible');
    }, 650);
    recoveryTimer = setTimeout(() => {
      content.setAttribute('aria-busy', 'false');
      status.classList.add('is-delayed');
      statusTitle.textContent = 'La conversación está tardando en abrir';
      statusText.textContent = 'Puedes reintentar o abrirla en otra pestaña.';
      statusText.hidden = false;
      recovery.hidden = false;
    }, 15000);
  }

  function openConversation(link) {
    if (dialog.open) return;
    trigger = link;
    prepareConversation();
    document.documentElement.classList.add('wf-ai-scroll-lock');
    dialog.showModal();
    showWhenReady();
  }

  document.querySelectorAll('[data-ai-open]').forEach(link => {
    link.addEventListener('pointerenter', prepareConversation, {once: true});
    link.addEventListener('focus', prepareConversation, {once: true});
    link.addEventListener('pointerdown', prepareConversation, {once: true});
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openConversation(link);
    });
  });

  // A hidden iframe can finish warming up before the first click.
  window.addEventListener('message', event => {
    if (!frame || event.origin !== conversationOrigin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'wf:ready') {
      ready = true;
      frame.tabIndex = 0;
      content.classList.add('is-ready');
      content.setAttribute('aria-busy', 'false');
      if (dialog.open) showWhenReady();
    } else if (event.data?.type === 'wf:finish-available' && finishButton) {
      finishButton.hidden = false;
      frame.contentWindow.postMessage({type: 'wf:finish-hosted'}, conversationOrigin);
    } else if (event.data?.type === 'wf:close' && dialog.open) {
      dialog.close();
    }
  });

  finishButton?.addEventListener('click', () => {
    if (!dialog.open || finishButton.hidden || !frame) return;
    frame.focus({preventScroll: true});
    frame.contentWindow.postMessage({type: 'wf:request-finish'}, conversationOrigin);
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    clearTimers();
    frame?.contentWindow.postMessage({type: 'wf:pause'}, conversationOrigin);
    dialog.classList.remove('is-visible');
    document.documentElement.classList.remove('wf-ai-scroll-lock');
    const returnTarget = trigger?.getClientRects().length ? trigger : document.getElementById('menuToggle');
    returnTarget?.focus({preventScroll: true});
  });
  document.getElementById('wfAiRetry').addEventListener('click', () => {
    // A new window also lets us discard stale ready messages from a previous attempt.
    frame.remove();
    frame = null;
    ready = false;
    if (finishButton) finishButton.hidden = true;
    content.classList.remove('is-ready');
    content.setAttribute('aria-busy', 'true');
    prepareConversation();
    closeButton.focus({preventScroll: true});
    showWhenReady();
  });
})();
