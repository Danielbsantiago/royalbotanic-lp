/* Royal Botanic Jardins — landing page */
(function () {
  'use strict';
  var C = window.RB_CONFIG || {};
  var T = C.tracking || {}, L = C.leads || {}, W = C.whatsapp || {}, O = C.offer || {}, G = C.legal || {}, LOC = C.location || {}, AV = C.availability || {};
  // modo de aprovação: leads não saem do navegador e GA4/GTM não são carregados.
  // O Meta Pixel só fica ativo se o pacote foi gerado com --pixel (tracking.pixelInTest);
  // mesmo assim, o evento Lead nunca é enviado à Meta em modo de teste (envio simulado).
  var TEST = L.mode === 'test';
  if (TEST) T = { debug: true, metaPixelId: T.pixelInTest ? T.metaPixelId : '', pixelDomains: T.pixelDomains, capiEndpoint: T.pixelInTest ? T.capiEndpoint : '',
    cliqueEndpoint: T.pixelInTest ? T.cliqueEndpoint : '', lpChave: T.lpChave, codigoPrefixo: T.codigoPrefixo };
  // Pixel, GTM e GA4 restritos aos domínios de publicação: testes em localhost não enviam eventos à Meta nem ao Google
  var host = location.hostname;
  if ((T.metaPixelId || T.gtmId || T.ga4Id) && T.pixelDomains && T.pixelDomains.length && !T.pixelDomains.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) {
    if (T.debug || window.__fbqCalls) console.info('[rastreamento] desativado neste domínio:', host);
    T = Object.assign({}, T, { metaPixelId: '', gtmId: '', ga4Id: '' });
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- storage seguro ---------------- */
  function sget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem storage */ } }

  /* ---------------- UTM / origem ---------------- */
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'msclkid'];
  var attribution = (function () {
    var q = new URLSearchParams(location.search), now = {}, has = false;
    ATTR_KEYS.forEach(function (k) { var v = q.get(k); if (v) { now[k] = v.slice(0, 200); has = true; } });
    var first = sget('rb_first_touch');
    if (has) {
      now.landing_at = new Date().toISOString();
      sset('rb_last_touch', now);
      if (!first) { sset('rb_first_touch', now); first = now; }
    }
    var last = has ? now : (sget('rb_last_touch') || {});
    return { last: last, first: first || {} };
  })();

  /* ---------------- tracking ---------------- */
  window.dataLayer = window.dataLayer || [];
  function loadScript(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  if (T.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(T.gtmId));
  }
  if (T.ga4Id) {
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', T.ga4Id);
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(T.ga4Id));
  }
  // Meta Pixel: inicializado uma única vez por carregamento (a LP é HTML estático, sem rotas SPA)
  if (T.metaPixelId && !window.__rbPixelInit) {
    window.__rbPixelInit = true;
    /* snippet oficial do Meta Pixel */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', T.metaPixelId);
    var pvId = uid();
    window.fbq('track', 'PageView', {}, { eventID: pvId });
    capi('PageView', {}, pvId);
  }
  /* ---------------- API de Conversões (servidor) ----------------
   * Mesmo event_name + event_id do Pixel: a Meta conta uma vez só. Disparo sem espera (keepalive) e
   * text/plain (sem preflight CORS); se o servidor ou a Meta caírem, a página segue igual. */
  function capi(name, params, eventId, extra) {
    if (!T.capiEndpoint || !T.metaPixelId || !window.fetch) return;
    var cd = {};
    ['cta_origin', 'content_name', 'content_category', 'lead_source'].forEach(function (k) {
      if (params && typeof params[k] === 'string' && params[k]) cd[k] = params[k].slice(0, 100);
    });
    var go = function () {
      var b = {
        event_name: name, event_id: eventId, pixel_id: String(T.metaPixelId),
        event_time: Math.floor(Date.now() / 1000), event_source_url: location.href.split('#')[0].slice(0, 1000),
        fbp: cookie('_fbp'), fbc: fbcValue(), custom_data: cd
      };
      if (extra && extra.ph) b.ph = extra.ph;
      try {
        fetch(T.capiEndpoint, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(b) })
          .catch(function () { /* a página não depende da CAPI */ });
      } catch (e) { /* idem */ }
    };
    // o _fbp é criado pelo fbevents.js (assíncrono): espera até 2,5 s por ele, só no primeiro evento
    if (cookie('_fbp') || capi.waited) go();
    else { var t0 = Date.now(), iv = setInterval(function () { if (cookie('_fbp') || Date.now() - t0 > 2500) { clearInterval(iv); capi.waited = true; go(); } }, 250); }
  }
  function fbcValue() {
    var c = cookie('_fbc'); if (c) return c;
    var id = attribution.last.fbclid; return id ? 'fb.1.' + (attribution.last.landing_at ? Date.parse(attribution.last.landing_at) : Date.now()) + '.' + id : '';
  }
  // telefone em SHA-256 (padrão Meta: só dígitos, com código do país), só se capiHashedPhone = true
  function hashPhone(d) {
    if (!T.capiHashedPhone || !window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve('');
    d = String(d || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d;
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(d)).then(function (h) {
      return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }).catch(function () { return ''; });
  }

  /** ga: evento GA4 | meta: evento padrão Meta | params: dados | eventId: deduplicação Pixel x CAPI */
  var STD_EVENTS = ['PageView', 'ViewContent', 'Lead', 'Contact', 'CompleteRegistration'];
  function track(ga, meta, params, eventId, extra) {
    params = params || {};
    if (meta && !eventId) eventId = uid(); // antes do dataLayer: o GTM usa o event_id como ID da transação
    if (ga) {
      window.dataLayer.push(Object.assign({ event: ga }, params, eventId ? { event_id: eventId } : {}));
      if (T.ga4Id && window.gtag) window.gtag('event', ga, params);
    }
    if (meta === 'Lead' && TEST) meta = null; // nunca enviar Lead fictício à Meta
    if (meta && window.fbq && T.metaPixelId) {
      eventId = eventId || uid();
      // eventos padrão da Meta x personalizados (WhatsAppClick é interação, nunca conversão)
      window.fbq(STD_EVENTS.indexOf(meta) >= 0 ? 'track' : 'trackCustom', meta, params, { eventID: eventId });
      // o Lead do formulário já é enviado pelo SERVIDOR que o gravou (mesmo event_id): o navegador não repete pela CAPI
      if (!(extra && extra.serverSent)) capi(meta, params, eventId, extra);
    }
    if (T.debug) console.info('[track]', ga, meta, params, eventId || '');
    window.__rbEvents = window.__rbEvents || []; window.__rbEvents.push({ ga: ga, meta: meta, params: params, id: eventId });
    return eventId || '';
  }
  window.rbTrack = track;

  /* ---------------- conteúdo configurável ---------------- */
  // a página não exibe preços (orientação da corretora); só a validade opcional das condições
  if (O.validityText) $$('.js-validity').forEach(function (el) { el.textContent = ' ' + O.validityText; });
  // parcela "a partir de", junto dos 220 meses (config.js > offer.installmentFrom; 0 esconde)
  if (O.installmentFrom > 0) $$('.js-installment').forEach(function (el) {
    var n = O.installmentFrom, v = n % 1000 === 0 ? 'R$ ' + (n / 1000).toLocaleString('pt-BR') + ' mil' : 'R$ ' + Math.round(n).toLocaleString('pt-BR');
    el.innerHTML = 'Parcelas a partir de <b class="num">' + v + '</b> por mês' +
      (O.installmentNote ? ', ' + O.installmentNote.replace(/[<>&]/g, '') : '') + '.';
    el.hidden = false;
  });
  // disponibilidade do primeiro condomínio (validar com a corretora)
  if (AV.showFirstCondoSold === false) $$('.js-availability').forEach(function (el) { el.hidden = true; });
  if (G.creci) $$('.js-creci').forEach(function (el) { el.textContent = G.creci; });
  $$('.js-privacy').forEach(function (a) {
    if (G.privacyPolicyUrl) { a.href = G.privacyPolicyUrl; a.target = '_blank'; a.rel = 'noopener'; }
  });
  // LGPD: sem política de privacidade publicada o formulário não aparece (nem o link do rodapé).
  // O WhatsApp continua funcionando normalmente.
  var FORM_ON = !!G.privacyPolicyUrl && L.mode !== 'off';
  $$('.js-form-entry, .js-privacy-wrap').forEach(function (el) { el.hidden = !FORM_ON; });
  if (!FORM_ON && (T.debug || TEST)) console.info('[formulário] escondido: legal.privacyPolicyUrl vazio');
  if (LOC.address) $$('.js-address').forEach(function (el) { el.textContent = LOC.address; });
  $$('.js-stand').forEach(function (a) {
    if (LOC.standUrl) a.href = LOC.standUrl; else a.hidden = true;
  });

  /* ---------------- WhatsApp (destino em config.js > ROYALBOTANIC_TEST_WHATSAPP_NUMBER) ---------------- */
  // número único em config.js > whatsapp.number; mensagem por contexto em data-wa-msg
  function waUrl(msg) {
    if (!W.number) return null;
    return 'https://wa.me/' + W.number.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg || W.defaultMessage || '');
  }
  function waMsg(key) { return (key && W.messages && W.messages[key]) || W.defaultMessage || ''; }

  /* ---------------- código do clique (D-188: Lead = mensagem que CHEGOU) ----------------
   * Cada clique ganha um código curto no fim da mensagem e é registrado no servidor com o event_id do Contact, fbp/fbc
   * e UTMs. Se a mensagem com o código chega ao WhatsApp conectado ao AtendFlux, o servidor envia o Lead à Meta.
   * Só com o rastreamento ativo neste domínio (sem Pixel aqui = sem código, mensagem igual à de antes). */
  var ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sem 0/1/I/L/O: a pessoa pode redigitar
  function novoCodigo() {
    var s = '', r = new Uint8Array(5);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else for (var i = 0; i < 5; i++) r[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < 5; j++) s += ALFABETO.charAt(r[j] % ALFABETO.length);
    return s;
  }
  function codigoAtivo() { return !!(T.cliqueEndpoint && T.lpChave && T.codigoPrefixo && T.metaPixelId); }
  // código visível ao visitante, curto, no fim da mensagem (o servidor o reconhece em qualquer posição do texto)
  function comCodigo(msg, codigo) { return codigo ? msg + '\n\n' + (W.codeLabel || 'Código de atendimento:') + ' ' + T.codigoPrefixo + '-' + codigo + '.' : msg; }
  function registrarClique(codigo, eventId, origin) {
    if (!window.fetch) return;
    var utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'fbclid', 'gclid', 'gbraid', 'wbraid'].forEach(function (k) {
      if (attribution.last[k]) utm[k] = String(attribution.last[k]).slice(0, 200);
    });
    var b = { pagina: T.lpChave, codigo: codigo, event_id: eventId || '', cta_origin: (origin || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40),
      event_source_url: location.href.split('#')[0].slice(0, 1000), fbp: cookie('_fbp'), fbc: fbcValue(), utm: utm };
    try {
      // text/plain + no-cors: sem preflight; a página não lê a resposta nem espera por ela
      fetch(T.cliqueEndpoint, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(b) }).catch(function () {});
    } catch (e) { /* o WhatsApp abre do mesmo jeito */ }
  }
  function bindWa(root) {
    $$('.js-whatsapp', root).forEach(function (a) {
      var u = waUrl(waMsg(a.getAttribute('data-wa-msg')));
      if (!u) { a.hidden = true; return; }
      a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer';
      if (a.dataset.waBound) return; // evita listener duplicado se bindWa rodar de novo
      a.dataset.waBound = '1';
      a.addEventListener('click', function () {
        // clique duplo/repetido no mesmo botão em menos de 2 s conta como um único Contact (e mantém o mesmo código)
        var now = Date.now(); if (now - (+a.dataset.waLast || 0) < 2000) return;
        a.dataset.waLast = now;
        var origin = a.getAttribute('data-wa-origin') || '';
        // código novo a cada clique, gravado no href ANTES da navegação (o clique ainda não abriu o WhatsApp aqui)
        var codigo = codigoAtivo() ? novoCodigo() : '';
        var base = a.dataset.waText || waMsg(a.getAttribute('data-wa-msg'));
        if (codigo) a.href = waUrl(comCodigo(base, codigo));
        // 18/12: o clique é só INTERAÇÃO (WhatsAppClick, evento personalizado). Não há mais Contact nem Lead no clique:
        // o Lead do caminho WhatsApp sai do SERVIDOR, quando a mensagem com o código chega ao webhook.
        var clickId = track('click_whatsapp', 'WhatsAppClick', { cta_origin: origin });
        if (codigo) registrarClique(codigo, clickId, origin);
        if (a.getAttribute('data-financing') === 'sim') track('financing_interest', null, { cta_origin: origin, stage: 'click' });
      });
    });
  }
  bindWa(document);

  $$('.js-ext').forEach(function (a) {
    a.addEventListener('click', function () { track('outbound_click', null, { link_id: a.getAttribute('data-ev') || '', link_url: a.href }); });
  });

  /* ---------------- telefone ---------------- */
  function digits(v) { return (v || '').replace(/\D/g, ''); }
  function maskPhone(v) {
    var d = digits(v);
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  function validPhone(v) {
    var d = digits(v);
    if (d.length !== 10 && d.length !== 11) return false;
    if (+d.slice(0, 2) < 11) return false;
    if (d.length === 11 && d[2] !== '9') return false;
    return !/^(\d)\1+$/.test(d.slice(2));
  }
  $$('input[name="phone"]').forEach(function (i) {
    i.addEventListener('input', function () { i.value = maskPhone(i.value); i.removeAttribute('aria-invalid'); });
  });

  /* ---------------- envio de leads ---------------- */
  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }
  function uid() { return 'rb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }

  function basePayload(extra) {
    var a = attribution.last, f = attribution.first, p = {
      source: 'lp-royal-botanic',
      page_url: location.href.split('#')[0],
      referrer: document.referrer || '',
      submitted_at: new Date().toISOString(),
      user_agent: navigator.userAgent,
      fbp: cookie('_fbp'), fbc: cookie('_fbc') || (a.fbclid ? 'fb.1.' + Date.now() + '.' + a.fbclid : ''), ga_client: cookie('_ga')
    };
    ATTR_KEYS.forEach(function (k) { p[k] = a[k] || ''; });
    p.first_utm_source = f.utm_source || ''; p.first_utm_medium = f.utm_medium || ''; p.first_utm_campaign = f.utm_campaign || '';
    return Object.assign(p, extra);
  }

  function utmObj() {
    var utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'fbclid', 'gclid', 'gbraid', 'wbraid'].forEach(function (k) {
      if (attribution.last[k]) utm[k] = String(attribution.last[k]).slice(0, 200);
    });
    return utm;
  }
  /* Resolve com { via: 'server', lead_id, lead_novo, event_id } SÓ quando o destino confirmou que gravou. */
  function send(payload) {
    var mode = L.mode;
    if (mode === 'atendflux' && L.leadEndpoint) {
      var b = payload.step === 'qualification'
        ? { pagina: T.lpChave, step: 'qualification', lead_id: payload.lead_id, finalidade: payload.finalidade || '',
            prazo: payload.prazo || '', interesse_financiamento: payload.interesse_financiamento || '' }
        : { pagina: T.lpChave, step: 'lead', name: payload.name, phone: payload.phone_e164, consent: payload.consent === true,
            consent_version: L.consentVersion, cta_origin: (payload.cta_origin || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 40),
            event_source_url: location.href.split('#')[0].slice(0, 1000), fbp: cookie('_fbp'), fbc: fbcValue(), utm: utmObj(),
            site: payload.site || '' };
      // text/plain: requisição simples (sem preflight); o servidor devolve CORS só para a origem cadastrada da LP
      return fetch(L.leadEndpoint, { method: 'POST', mode: 'cors', credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(b) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || !j.ok) { var e = new Error('HTTP ' + r.status + ' ' + (j.motivo || '')); e.motivo = j.motivo; throw e; }
            return { via: 'server', lead_id: j.lead_id || payload.lead_id, lead_novo: j.lead_novo !== false, event_id: j.event_id || '' };
          });
        });
    }
    if (mode === 'webhook' && L.webhookUrl) {
      // 'json': application/json (exige que o destino responda ao preflight CORS).
      // 'form': x-www-form-urlencoded, requisição "simples" sem preflight (Zapier, Apps Script).
      var asForm = L.webhookFormat === 'form';
      var body = asForm ? new URLSearchParams(payload).toString() : JSON.stringify(payload);
      var type = asForm ? 'application/x-www-form-urlencoded;charset=UTF-8' : 'application/json';
      return fetch(L.webhookUrl, { method: 'POST', headers: { 'Content-Type': type }, body: body, keepalive: true })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return { via: 'server', lead_id: payload.lead_id, lead_novo: true, event_id: payload.lead_id }; });
    }
    if (mode === 'rdstation' && L.rdstationPublicToken) {
      var rd = {
        event_type: 'CONVERSION', event_family: 'CDP',
        payload: {
          conversion_identifier: L.rdstationConversionId + (payload.step === 'qualification' ? '-qualificacao' : ''),
          name: payload.name, mobile_phone: payload.phone_e164, email: payload.email || undefined,
          traffic_source: payload.utm_source || undefined, traffic_medium: payload.utm_medium || undefined,
          traffic_campaign: payload.utm_campaign || undefined, traffic_value: payload.utm_term || undefined,
          cf_lead_id: payload.lead_id, cf_cta_origem: payload.cta_origin, cf_finalidade: payload.finalidade,
          cf_prazo_compra: payload.prazo, cf_interesse_financiamento: payload.interesse_financiamento,
          cf_utm_content: payload.utm_content, cf_gclid: payload.gclid, cf_fbclid: payload.fbclid
        }
      };
      return fetch('https://api.rd.services/platform/conversions?api_key=' + encodeURIComponent(L.rdstationPublicToken), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rd)
      }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return { via: 'server', lead_id: payload.lead_id, lead_novo: true, event_id: payload.lead_id }; });
    }
    if (mode === 'whatsapp') return Promise.resolve({ via: 'whatsapp' });
    if (mode === 'test') {
      // simula a resposta 2xx do destino; nada é enviado a servidor, CRM ou plataformas de anúncio
      console.info('[lead em modo de teste — não enviado]', payload);
      return new Promise(function (ok) { setTimeout(function () { ok({ via: 'server', lead_id: payload.lead_id, lead_novo: true, event_id: payload.lead_id }); }, 450); });
    }
    return Promise.reject(new Error('Destino de leads não configurado (config.js > leads).'));
  }

  function leadWaMessage(p) {
    var parts = ['Olá! Meu nome é ' + p.name + '. Deixei meu contato na página do Royal Botanic Jardins e gostaria de receber informações sobre os lotes disponíveis e as condições.'];
    if (p.interesse_financiamento === 'sim') parts.push('Também gostaria de conhecer as condições de pagamento e financiamento.');
    return parts.join(' ');
  }

  var leadState = null; // {lead_id, name, phone...}

  function onSubmit(e) {
    e.preventDefault();
    var form = e.currentTarget, msg = $('.form-msg', form), btn = $('button[type="submit"]', form);
    var name = form.name.value.trim().replace(/\s+/g, ' '), phone = form.phone.value;
    msg.textContent = ''; msg.classList.remove('is-ok');
    form.name.removeAttribute('aria-invalid'); form.phone.removeAttribute('aria-invalid');
    if (name.length < 2) { form.name.setAttribute('aria-invalid', 'true'); msg.textContent = 'Informe seu nome.'; form.name.focus(); return; }
    if (!validPhone(phone)) { form.phone.setAttribute('aria-invalid', 'true'); msg.textContent = 'Informe um WhatsApp válido com DDD.'; form.phone.focus(); return; }
    var chk = form.consent, chkBox = chk && chk.closest('.check');
    if (chkBox) chkBox.classList.remove('is-invalid');
    if (chk && !chk.checked) { if (chkBox) chkBox.classList.add('is-invalid'); msg.textContent = 'Para receber o contato, marque a autorização.'; chk.focus(); return; }
    if (form.dataset.busy) return;
    form.dataset.busy = '1'; btn.disabled = true; var label = btn.textContent; btn.textContent = 'Enviando…';

    var origin = form.dataset.ctaOrigin || form.getAttribute('data-origin');
    var d = digits(phone);
    var p = basePayload({
      step: 'lead', lead_id: uid(), name: name, phone: maskPhone(d), phone_e164: '+55' + d,
      cta_origin: origin, interesse_financiamento: form.dataset.financing || '',
      consent: !!(form.consent && form.consent.checked), site: form.site ? form.site.value : ''
    });

    send(p).then(function (res) {
      if (res.lead_id) p.lead_id = res.lead_id; // o lead_id oficial é o do servidor
      leadState = p;
      sset('rb_lead', { lead_id: p.lead_id, at: p.submitted_at });
      if (res.via === 'server' && res.lead_novo && res.event_id) {
        // Lead SÓ depois de o servidor confirmar que GRAVOU; mesmo event_id do Lead que o servidor envia à Meta
        track('generate_lead', 'Lead', { cta_origin: origin, lead_source: 'form' }, res.event_id, L.mode === 'atendflux' ? { serverSent: true } : null);
      } else if (res.via === 'server') {
        track('lead_repetido', null, { cta_origin: origin }); // já era lead desta LP: nada de novo para a Meta
      }
      if (p.interesse_financiamento === 'sim') track('financing_interest', null, { cta_origin: origin, stage: 'lead' });
      if (res.via === 'whatsapp' || L.redirectToWhatsappAfterLead) {
        var u = waUrl(leadWaMessage(p)); if (u) window.open(u, '_blank', 'noopener,noreferrer');
      }
      showQualify(form);
    }).catch(function (err) {
      console.error('[lead]', err);
      var dica = err && err.motivo === 'telefone' ? 'Confira o número de WhatsApp informado.' : err && err.motivo === 'nome' ? 'Confira o nome informado.' : 'Não foi possível enviar agora. Tente novamente';
      msg.innerHTML = dica + (waUrl() && !(err && (err.motivo === 'telefone' || err.motivo === 'nome')) ? ' ou <a href="' + waUrl(leadWaMessage(p)) + '" target="_blank" rel="noopener noreferrer">fale com nossa equipe pelo WhatsApp</a>.' : '');
      btn.disabled = false; btn.textContent = label; delete form.dataset.busy;
    });
  }
  $$('.lead-form').forEach(function (f) { f.addEventListener('submit', onSubmit); });

  function showQualify(form) {
    var box = form.parentNode, tpl = $('#tpl-qualify').content.cloneNode(true);
    $('.js-first', tpl).textContent = leadState.name.split(' ')[0];
    if (leadState.interesse_financiamento === 'sim') {
      var r = $('input[name="interesse_financiamento"][value="sim"]', tpl); if (r) r.checked = true;
    }
    form.hidden = true;
    $$('.form-card__title, .modal__sub', box).forEach(function (el) { el.hidden = true; });
    box.appendChild(tpl);
    var q = box.querySelector('.qualify');
    q.setAttribute('tabindex', '-1'); q.focus({ preventScroll: true });
    $('.js-qualify-send', q).addEventListener('click', function () { sendQualify(q, false); });
    $('.js-qualify-skip', q).addEventListener('click', function () { showThanks(q); });
  }

  function sendQualify(q, skip) {
    var pick = function (n) { var i = $('input[name="' + n + '"]:checked', q); return i ? i.value : ''; };
    var data = { finalidade: pick('finalidade'), prazo: pick('prazo'), interesse_financiamento: pick('interesse_financiamento') };
    if (!data.finalidade && !data.prazo && !data.interesse_financiamento) { showThanks(q); return; }
    var btn = $('.js-qualify-send', q); btn.disabled = true; btn.textContent = 'Enviando…';
    var p = Object.assign({}, leadState, data, { step: 'qualification', submitted_at: new Date().toISOString() });
    send(p).catch(function (err) { console.error('[qualificação]', err); }).then(function () {
      leadState = p;
      track('lead_qualification', null, { finalidade: data.finalidade, prazo: data.prazo, interesse_financiamento: data.interesse_financiamento });
      if (data.interesse_financiamento === 'sim') track('financing_interest', null, { cta_origin: p.cta_origin, stage: 'qualification' });
      showThanks(q);
    });
  }

  function showThanks(q) {
    var tpl = $('#tpl-thanks').content.cloneNode(true);
    var wrap = document.createElement('div'); wrap.appendChild(tpl);
    q.replaceWith(wrap);
    bindWa(wrap);
    var a = $('.js-whatsapp', wrap);
    if (a && leadState) { a.dataset.waText = leadWaMessage(leadState); a.href = waUrl(a.dataset.waText); }
  }

  /* ---------------- modal do formulário ----------------
   * Aberto pelos links secundários "Prefere receber um contato?" (classe js-open-form + data-origin).
   * Os CTAs principais continuam abrindo o WhatsApp. */
  var modal = $('#modal');
  function openForm(origin, financing) {
    if (!FORM_ON) return;
    var f = $('.lead-form', modal);
    if (f) { f.dataset.ctaOrigin = origin; if (financing) f.dataset.financing = financing; else delete f.dataset.financing; }
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
    track('form_open', 'FormOpen', { cta_origin: origin });
    if (financing === 'sim') track('financing_interest', null, { cta_origin: origin, stage: 'click' });
    setTimeout(function () { var i = $('input[name="name"]', modal); if (i && !f.hidden) i.focus(); }, 60);
  }
  $$('.js-open-form').forEach(function (b) {
    b.addEventListener('click', function () { openForm(b.getAttribute('data-origin'), b.getAttribute('data-financing')); });
  });
  function stopMedia(d) {
    $$('video', d).forEach(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* */ } });
    var vb = $('.vbox', d); if (vb) vb.innerHTML = '';
  }
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.hasAttribute('data-close')) { stopMedia(d); d.close(); } });
    d.addEventListener('close', function () { stopMedia(d); });
    d.addEventListener('cancel', function () { stopMedia(d); });
  });

  /* ---------------- filme principal (carrega só no clique) ---------------- */
  $$('.player').forEach(function (pl) {
    var btn = $('.js-play', pl);
    btn.addEventListener('click', function () {
      var v = document.createElement('video');
      v.src = pl.getAttribute('data-src'); v.controls = true; v.playsInline = true; v.preload = 'auto';
      v.poster = $('.player__poster', pl).currentSrc;
      pl.innerHTML = ''; pl.appendChild(v);
      var name = pl.getAttribute('data-name'), marks = {}, started = false;
      v.addEventListener('play', function () {
        if (!started) { started = true; track('video_play', null, { video_title: name }); }
      });
      v.addEventListener('timeupdate', function () {
        if (!v.duration) return;
        [25, 50, 75].forEach(function (m) {
          if (!marks[m] && v.currentTime / v.duration * 100 >= m) { marks[m] = 1; track('video_progress', null, { video_title: name, video_percent: m }); }
        });
      });
      v.addEventListener('ended', function () { track('video_complete', null, { video_title: name }); });
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { /* usuário inicia pelos controles */ });
    });
  });

  /* ---------------- carrossel do clube (sem autoplay; arraste nativo por scroll-snap) ---------------- */
  $$('.js-gal').forEach(function (g) {
    var track = $('.gal__track', g), slides = $$('.gal__slide', track), prev = $('.gal__nav--prev', g), next = $('.gal__nav--next', g),
      count = $('.gal__count', g), dotsBox = $('.gal__dots', g), cur = 0, target = 0, settle = 0, anim = 0, ticking = false;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = slides.map(function (s, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'gal__dot'; d.setAttribute('aria-label', 'Ver imagem ' + (i + 1) + ' de ' + slides.length);
      d.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(d);
      return d;
    });
    function paint() {
      count.textContent = (cur + 1) + ' / ' + slides.length;
      dots.forEach(function (d, i) { d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
      prev.disabled = cur === 0; next.disabled = cur === slides.length - 1;
    }
    function go(i) {
      target = Math.max(0, Math.min(slides.length - 1, i));
      var to = slides[target].offsetLeft, from = track.scrollLeft, t0 = 0;
      stopAnim();
      if (calm || Math.abs(to - from) < 2) { track.scrollLeft = to; return; }
      // animação própria: o scroll suave nativo com scroll-snap falha em cliques seguidos
      track.style.scrollSnapType = 'none';
      var step = function (now) {
        t0 = t0 || now;
        var p = Math.min(1, (now - t0) / 520), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        track.scrollLeft = from + (to - from) * e;
        if (p < 1) anim = requestAnimationFrame(step); else stopAnim();
      };
      anim = requestAnimationFrame(step);
    }
    function stopAnim() { if (anim) cancelAnimationFrame(anim); anim = 0; track.style.scrollSnapType = ''; }
    track.addEventListener('pointerdown', stopAnim, { passive: true });
    track.addEventListener('scroll', function () {
      clearTimeout(settle);
      settle = setTimeout(function () { if (!anim) target = cur; }, 180); // cliques rápidos seguem o destino; o arraste atualiza ao parar
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var i = Math.round(track.scrollLeft / (track.clientWidth || 1));
        if (i !== cur) { cur = Math.max(0, Math.min(slides.length - 1, i)); paint(); }
      });
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(target + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(target - 1); }
    });
    prev.addEventListener('click', function () { go(target - 1); });
    next.addEventListener('click', function () { go(target + 1); });
    window.addEventListener('resize', function () { track.scrollLeft = slides[cur].offsetLeft; });
    g.classList.add('is-ready');
    paint();
  });

  /* ---------------- mapa sob demanda ---------------- */
  $$('.js-map').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = 'Mapa de localização do Royal Botanic Jardins';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent(LOC.mapsQuery || LOC.address || 'Royal Botanic Jardins Brasília') + '&z=15&output=embed';
      b.replaceWith(f);
      track('map_open', null, {});
    });
  });

  /* ---------------- ViewContent e oferta vista ---------------- */
  if ('IntersectionObserver' in window) {
    // ViewContent (Meta): uma vez por visualização, quando a seção principal do empreendimento
    // (#empreendimento: complexo, condomínios e disponibilidade) fica visível
    var main = $('#empreendimento'), vcSent = false;
    if (main) new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (e.isIntersecting && !vcSent) {
          vcSent = true; ob.disconnect();
          track('view_content', 'ViewContent', { content_name: 'Royal Botanic Jardins', content_category: 'lotes' });
        }
      });
    }, { threshold: .25 }).observe(main);

    // view_offer: só dataLayer/GA4 (a Meta recebe um único ViewContent, acima)
    var offer = $('#condicoes'), seen = false;
    if (offer) new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (e.isIntersecting && !seen) { seen = true; ob.disconnect(); track('view_offer', null, { content_name: 'condicoes_aquisicao' }); }
      });
    }, { threshold: .35 }).observe(offer);

    // revelação suave
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec__head, .offer, .fin, .lote, .form-inline, .reg > *, .masterplan, .numbers, .avail, .duo, .scene__in, .club__head, .gal, .player, .loc > *, .faq').forEach(function (el) { el.classList.add('rv'); rv.observe(el); });

    // barra fixa: aparece depois do hero e some sobre o CTA final / rodapé
    var sticky = $('.sticky'), hero = $('.hero'), fin = $('.final'), past = false, nearEnd = false;
    var upd = function () { var on = past && !nearEnd; sticky.classList.toggle('is-on', on); sticky.setAttribute('aria-hidden', on ? 'false' : 'true'); $$('[tabindex]', sticky).forEach(function (x) { x.tabIndex = on ? 0 : -1; }); };
    new IntersectionObserver(function (es) { past = !es[0].isIntersecting; upd(); }).observe(hero);
    new IntersectionObserver(function (es) { nearEnd = es[0].isIntersecting; upd(); }, { rootMargin: '0px 0px 200px 0px' }).observe(fin);
  }
})();
