/* GV Locações — origem do lead (UTMs) para o Helena CRM.
   Guarda as UTMs da chegada e acrescenta "[Origem: ...]" em toda mensagem de WhatsApp
   (links wa.me e formulários que abrem o WhatsApp por window.open). */
(function () {
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var origem = {};
  try { origem = JSON.parse(sessionStorage.getItem('gv_origem') || '{}'); } catch (e) { origem = {}; }
  var params = new URLSearchParams(window.location.search), chegou = false;
  CHAVES.forEach(function (k) { if (params.get(k)) { origem[k] = params.get(k); chegou = true; } });
  if (chegou) { try { sessionStorage.setItem('gv_origem', JSON.stringify(origem)); } catch (e) {} }

  function textoOrigem() {
    if (!origem.utm_source && !origem.gclid) return '';
    var fonte = (!origem.utm_source || origem.utm_source === 'google') ? 'Google Ads' : origem.utm_source;
    var partes = [fonte];
    if (origem.utm_campaign) partes.push(origem.utm_campaign);
    if (origem.utm_term) partes.push('termo: ' + origem.utm_term);
    partes.push('pág: ' + (window.location.pathname.replace(/^\//, '') || 'inicio'));
    return '\n\n[Origem: ' + partes.join(' | ') + ']';
  }
  function comOrigem(href) {
    try {
      var url = new URL(href);
      if (!/wa\.me|api\.whatsapp\.com/.test(url.hostname + url.pathname)) return href;
      var t = url.searchParams.get('text') || 'Olá! Vim pelo site da GV Locações e gostaria de um orçamento.';
      if (t.indexOf('[Origem:') !== -1) return href;
      return url.origin + url.pathname + '?text=' + encodeURIComponent(t + textoOrigem());
    } catch (e) { return href; }
  }
  window.gvOrigemTexto = textoOrigem;
  var abrir = window.open;
  window.open = function (u) { var a = Array.prototype.slice.call(arguments); if (typeof u === 'string') a[0] = comOrigem(u); return abrir.apply(window, a); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (a) a.href = comOrigem(a.href);
  }, true);
})();
