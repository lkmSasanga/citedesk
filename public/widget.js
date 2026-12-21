/*!
 * PDF Chatbot embed script — https://github.com/lkmSasanga/pdf-chatbot
 * MIT License
 *
 * Usage:
 *   <script src="https://your-deployment.example/widget.js" defer></script>
 *
 * Options (data attributes on the script tag):
 *   data-color     Launcher color, any CSS color (default #16a34a)
 *   data-position  "right" (default) or "left"
 *   data-title     Accessible label and tooltip for the launcher
 *   data-open      "true" to open the chat on page load
 *
 * JavaScript API: window.PdfChatbot.open(), .close(), .toggle()
 */
(function () {
  'use strict';

  if (window.PdfChatbot) return; // already loaded

  var script =
    document.currentScript || document.querySelector('script[src*="/widget.js"]');
  if (!script) return;

  var origin = new URL(script.src, window.location.href).origin;
  var data = script.dataset || {};
  var color = data.color && window.CSS && CSS.supports('color', data.color) ? data.color : '#16a34a';
  var side = data.position === 'left' ? 'left' : 'right';
  var title = data.title || 'Chat with us';
  var isOpen = false;
  var iframe = null;

  var CHAT_ICON =
    '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12c0 4.4-4 8-9 8a9.9 9.9 0 0 1-4.3-.9L3 20l1.4-3.7A7.4 7.4 0 0 1 3 12c0-4.4 4-8 9-8s9 3.6 9 8z"/></svg>';
  var CLOSE_ICON =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  var style = document.createElement('style');
  style.textContent =
    '.pdfcb-launcher{position:fixed;bottom:20px;' + side + ':20px;z-index:2147483000;width:56px;height:56px;border:0;border-radius:50%;' +
    'background:' + color + ';color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;' +
    'box-shadow:0 8px 24px rgba(0,0,0,.2);transition:transform .2s ease}' +
    '.pdfcb-launcher:hover{transform:scale(1.06)}' +
    '.pdfcb-launcher:focus-visible{outline:3px solid ' + color + ';outline-offset:3px}' +
    '.pdfcb-panel{position:fixed;bottom:88px;' + side + ':20px;z-index:2147483000;width:min(400px,calc(100vw - 32px));' +
    'height:min(620px,calc(100vh - 120px));border-radius:16px;overflow:hidden;background:#fff;' +
    'box-shadow:0 24px 64px rgba(0,0,0,.22);opacity:0;transform:translateY(16px) scale(.97);pointer-events:none;' +
    'transition:opacity .25s ease,transform .25s ease;transform-origin:bottom ' + side + '}' +
    '.pdfcb-panel.pdfcb-open{opacity:1;transform:none;pointer-events:auto}' +
    '.pdfcb-panel iframe{width:100%;height:100%;border:0;display:block}' +
    '@media (max-width:480px){.pdfcb-panel{bottom:0;' + side + ':0;width:100vw;height:calc(100vh - 80px);border-radius:16px 16px 0 0}}' +
    '@media (prefers-reduced-motion:reduce){.pdfcb-panel,.pdfcb-launcher{transition:none}}';
  document.head.appendChild(style);

  var panel = document.createElement('div');
  panel.className = 'pdfcb-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', title);
  panel.setAttribute('aria-hidden', 'true');

  var launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'pdfcb-launcher';
  launcher.title = title;
  launcher.setAttribute('aria-label', title);
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = CHAT_ICON;

  function ensureIframe() {
    // Load the chat only when it is first opened, to keep host pages fast.
    if (iframe) return;
    iframe = document.createElement('iframe');
    iframe.src = origin + '/chat-widget';
    iframe.title = title;
    iframe.allow = 'clipboard-write';
    panel.appendChild(iframe);
  }

  function setOpen(open) {
    isOpen = open;
    if (open) ensureIframe();
    panel.classList.toggle('pdfcb-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    launcher.setAttribute('aria-expanded', open ? 'true' : 'false');
    launcher.setAttribute('aria-label', open ? 'Close chat' : title);
    launcher.innerHTML = open ? CLOSE_ICON : CHAT_ICON;
  }

  launcher.addEventListener('click', function () {
    setOpen(!isOpen);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen) {
      setOpen(false);
      launcher.focus();
    }
  });

  function mount() {
    document.body.appendChild(panel);
    document.body.appendChild(launcher);
    if (data.open === 'true') setOpen(true);
  }

  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);

  window.PdfChatbot = {
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!isOpen); },
  };
})();
