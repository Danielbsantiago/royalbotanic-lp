/* PACOTE DE APROVAÇÃO: leads em modo de teste; só o Meta Pixel ativo, sem Lead (gerado por build_deploy.py --pixel) */
/*
 * CONFIGURAÇÃO DA LANDING PAGE — Royal Botanic Jardins
 * --------------------------------------------------------------
 * Tudo que depende de confirmação comercial, jurídica ou de marketing está aqui.
 * Campos vazios ('') desativam o recurso correspondente, sem quebrar a página.
 * Veja lp/README.md para a lista completa de pendências.
 */
window.RB_CONFIG = {
  /* ---------- RASTREAMENTO (não preencher com IDs inventados) ----------
   * IDs encontrados no site oficial royalbotanicjardins.com.br em 18/11/2026
   * (NÃO aplicados automaticamente — confirmar com o gestor de tráfego se esta LP
   * deve usar as mesmas contas):
   *   GTM-KSKGZFXX | GA4 G-V8M8NL7HQT | Meta Pixel 1498845510831793 | Google Ads AW-16769577926
   * Se usar GTM, deixe ga4Id/metaPixelId vazios e configure as tags no GTM ouvindo o dataLayer.
   *
   * Meta Pixel desta LP (10/12/2026): conjunto de dados "Jô corretora", Business Manager InvestLand,
   * conta de anúncios 203596349714961. Eventos: PageView, ViewContent, Contact e Lead (ver main.js).
   */
  tracking: {
    gtmId: '',          // ex.: 'GTM-XXXXXXX'
    ga4Id: '',          // ex.: 'G-XXXXXXXXXX'
    metaPixelId: '1022701763691559',
    pixelInTest: true, // true = mantém só o Meta Pixel no pacote de aprovação (build_deploy.py --pixel)
    pixelDomains: ['atendfluxia.com.br'], // o Pixel só carrega nesses domínios (localhost/testes locais ficam fora)
    // API de Conversões: cada evento do Pixel também vai ao servidor, com o MESMO event_id (deduplicação).
    // O token fica só no servidor (Railway, serviço painel-atendflux). Vazio = sem CAPI.
    capiEndpoint: 'https://painel.atendfluxia.com.br/meta-capi/evento',
    capiHashedPhone: false, // true = no Lead, envia o telefone em SHA-256 (exige consentimento/política de privacidade)
    // MENSAGEM REAL (D-188, 17/12): cada clique no WhatsApp leva um código curto no fim da mensagem ("Ref.: RB-7K2PX")
    // e é registrado neste endpoint. Quando a mensagem com o código CHEGA ao WhatsApp conectado ao AtendFlux, o
    // servidor envia o evento Lead à Meta (só servidor). O clique segue sendo o Contact (conversão do clique).
    // Vazio = sem código e sem registro. lpChave/prefixo têm de ser os da linha em lp_paginas.
    cliqueEndpoint: 'https://painel.atendfluxia.com.br/api/lp/clique',
    lpChave: 'royalbotanic',
    codigoPrefixo: 'RB',
    debug: false        // true = imprime cada evento no console
  },

  /* ---------- ENVIO DOS LEADS ----------
   * mode:
   *   'webhook'  -> POST JSON para webhookUrl (Make, Zapier, n8n, Apps Script, CRM próprio, /api/lead)
   *   'rdstation'-> API de conversões do RD Station (token PÚBLICO da conta)
   *   'whatsapp' -> sem CRM: o lead é encaminhado ao WhatsApp comercial com a mensagem preenchida
   *   'test'     -> aprovação: simula o envio (nada sai do navegador) e desliga GTM/GA4/Pixel
   * O evento Lead/generate_lead só dispara após resposta de sucesso do destino.
   * No modo 'whatsapp' o lead NÃO é registrado em servidor; o evento dispara como 'Contact'.
   */
  leads: {
    mode: 'test',
    webhookUrl: '/api/lead',           // servidor de teste local (lp/tools/dev-server.js). Trocar pela URL real do webhook.
    webhookFormat: 'json',             // 'json' (Make, n8n, endpoint próprio com CORS) | 'form' (Zapier, Google Apps Script)
    rdstationPublicToken: '',          // token público do RD Station (o site oficial já usa RD Station)
    rdstationConversionId: 'lp-royal-botanic',
    redirectToWhatsappAfterLead: false // true = após cadastro, abre WhatsApp com mensagem pronta
  },

  /* ---------- CONTATO COMERCIAL — Jô Corretora ----------
   * Número oficial informado pela corretora: +55 61 9236-0061.
   * É o ÚNICO lugar com o telefone: todos os botões comerciais (classe js-whatsapp) usam este número.
   * messages: mensagem pré-preenchida por contexto; cada botão escolhe a sua com data-wa-msg="chave".
   * Sem data-wa-msg (ou chave inexistente), usa defaultMessage.
   */
  whatsapp: {
    number: '556192360061',
    defaultMessage: 'Olá gostaria de saber mais informações sobre o Royal Botanic Jardins.',
    messages: {
      lotes: 'Olá gostaria de saber mais informações sobre o Royal Botanic Jardins.',
      condicoes: 'Olá, Jô! Gostaria de saber mais sobre as condições de financiamento dos lotes.',
      visita: 'Olá, Jô! Gostaria de conhecer melhor o empreendimento e agendar uma visita.',
      regularizacao: 'Olá, Jô! Gostaria de receber mais informações sobre o empreendimento Royal Botanic.'
    }
  },

  /* ---------- CONDIÇÕES COMERCIAIS ----------
   * A pedido da corretora, a página NÃO exibe preços, entrada, saldo nem parcelas.
   * Argumento financeiro: possibilidade de financiamento em até 220 meses (texto fixo no index.html),
   * sem taxa, parcela, entrada ou correção. Os valores são apresentados por Jô Corretora.
   * validityText: texto opcional exibido após a nota da seção de condições (ex.: 'Condições válidas até dd/mm/aaaa.').
   */
  offer: {
    /* PARCELAS A PARTIR DE — informado pela corretora (R$ 3 mil/mês), exibido junto dos 220 meses.
     * ATENÇÃO: na orientação de 25/11 a corretora pediu para não mostrar parcelas em reais;
     * incluído depois, a pedido do cliente. Use 0 para esconder a frase sem mexer no HTML.
     * installmentNote: complemento curto exibido após o valor.
     */
    installmentFrom: 3000,
    installmentNote: 'conforme o lote e a proposta',
    lotSizes: '380 m² a 600 m²',
    validityText: ''
  },

  /* ---------- DISPONIBILIDADE (escassez verdadeira) ----------
   * Atualização da corretora (dez/2026): 1º condomínio 100% comercializado; 2º condomínio 90% vendido (confirmado).
   * Os textos ficam no index.html (seção #empreendimento e FAQ).
   * PENDENTE: validar o percentual e a disponibilidade atualizada antes de publicar e a cada atualização.
   * showFirstCondoSold = false esconde o bloco inteiro.
   */
  availability: {
    showFirstCondoSold: true,
    firstCondoName: ''
  },

  /* ---------- REGULARIZAÇÃO ----------
   * O texto legal do site oficial informa registro no 2º Ofício de Registro de Imóveis do DF,
   * matrículas 162.526, 178.055, 178.056, 178.057, 178.058 e 178.059.
   * PENDENTE: confirmar se os lotes possuem matrícula individualizada.
   * documentsValidated = false mantém o aviso "condição informada pela corretora, sujeita a validação documental".
   */
  legal: {
    documentsValidated: false,
    privacyPolicyUrl: '',   // PENDENTE: URL da política de privacidade (Urbaniza / CIA)
    creci: 'CIA Multiplataforma Imobiliária | CRECI 33156'
  },

  /* ---------- LOCALIZAÇÃO ----------
   * Endereço do texto legal oficial. Link do stand: botão "Visite stand de vendas" do site oficial.
   * PENDENTE: confirmar se o pino deve apontar para o stand ou para a portaria do complexo.
   */
  location: {
    address: 'Avenida Oeste — Setor Habitacional Tororó, Jardim Botânico, Brasília/DF — CEP 72.595-450.',
    // O Google não encontra o empreendimento pelo texto do endereço (cai no ponto genérico 'SH Tororó').
    // Mapa e rotas usam as coordenadas do local oficial 'Royal Botanic Jardins' no Google Maps
    // (o mesmo do link do stand no site oficial: https://maps.app.goo.gl/DpWxbDvzUaBNczR38).
    mapsQuery: '-15.9614028,-47.8370246',
    standUrl: 'https://www.google.com/maps/dir/?api=1&destination=-15.9614028%2C-47.8370246'
  }
};
