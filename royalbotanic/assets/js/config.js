/* PACOTE DE APROVAÇÃO: leads em modo de teste e rastreamento desligado (gerado por build_deploy.py) */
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
   */
  tracking: {
    gtmId: '',          // ex.: 'GTM-XXXXXXX'
    ga4Id: '',          // ex.: 'G-XXXXXXXXXX'
    metaPixelId: '',    // ex.: '123456789012345'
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

  /* ---------- CONTATO COMERCIAL ----------
   * Número publicado no site oficial (stand de vendas): (61) 99000-9043.
   * PENDENTE: confirmar com a corretora se é este o canal que deve receber os leads da campanha.
   */
  whatsapp: {
    number: '5561990009043',
    defaultMessage: 'Olá! Vim pela página do Royal Botanic Jardins e quero conhecer os lotes disponíveis e as condições de aquisição.'
  },

  /* ---------- CONDIÇÃO COMERCIAL DE REFERÊNCIA ----------
   * Exemplo informado pela corretora. Entrada de 10% informada pela corretora.
   * Condições do saldo (quem financia, prazo, juros, correção, intermediárias) AINDA NÃO CONFIRMADAS.
   * Quando confirmadas, preencha balanceTermsText com o texto aprovado pelo jurídico.
   */
  offer: {
    referenceLotPrice: 490000,
    downPaymentPercent: 10,
    balanceTermsText: '',   // ex. aprovado: 'Saldo em até XX meses, corrigido por ... (condições sujeitas a análise)'
    lotSizes: '380 m² a 600 m²',
    validityText: '',       // ex.: 'Condição válida até dd/mm/aaaa.'
    /* PARCELAS A PARTIR DE R$ 3.000 — informado pela corretora, AINDA NÃO CONFIRMADO.
     * Fica OCULTO enquanto installmentFrom = 0. Preencha (ex.: 3000) somente depois de confirmar:
     * se é prestação mensal, a quais lotes/condomínios se aplica, prazo, entrada e correção.
     * installmentNote: complemento curto aprovado (ex.: 'conforme o lote e o plano escolhido').
     */
    installmentFrom: 0,
    installmentNote: ''
  },

  /* ---------- DISPONIBILIDADE (escassez verdadeira) ----------
   * Informado pela corretora: primeiro condomínio com aproximadamente 90% dos lotes vendidos.
   * PENDENTE: validar o percentual e a disponibilidade atualizada antes de publicar e a cada atualização.
   * firstCondoName: nome do primeiro condomínio, se a corretora confirmar qual é (ex.: 'Royal Majorelle').
   * showFirstCondoSold = false esconde o bloco inteiro.
   */
  availability: {
    showFirstCondoSold: true,
    firstCondoSoldPercent: 90,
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
    address: 'DF-140, km 06, nº 6.700 — Setor Habitacional Tororó, Jardim Botânico, Brasília/DF — CEP 72.595-450',
    mapsQuery: 'DF-140 km 6 6700 Setor Habitacional Tororó Jardim Botânico Brasília DF 72595-450',
    standUrl: 'https://maps.app.goo.gl/DpWxbDvzUaBNczR38'
  }
};
