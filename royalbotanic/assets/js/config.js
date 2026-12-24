/*
 * CONFIGURAÇÃO DA LANDING PAGE — Royal Botanic Jardins
 * --------------------------------------------------------------
 * Tudo que depende de confirmação comercial, jurídica ou de marketing está aqui.
 * Campos vazios ('') desativam o recurso correspondente, sem quebrar a página.
 * Veja lp/README.md para a lista completa de pendências.
 */

/* ---------- DESTINO TEMPORÁRIO DO WHATSAPP (fase de validação, 18/12/2026) ----------
 * ÚNICO lugar com o número: todos os botões (classe js-whatsapp) abrem este WhatsApp.
 * Hoje: WhatsApp do Daniel (o mesmo registrado em docs/HANDOFF_CODEX.md do backend como "telefone do Daniel").
 * Para voltar ao WhatsApp da corretora responsável: trocar o valor abaixo pelo número dela (55 + DDD + número)
 * e publicar de novo. Nenhum botão precisa ser editado.
 * ATENÇÃO: o Lead por mensagem só é confirmado se ESTE número estiver conectado ao AtendFlux (webhook) na mesma
 * empresa cadastrada em lp_paginas (chave 'royalbotanic'). Ver README > "Situação da integração do WhatsApp".
 */
var ROYALBOTANIC_TEST_WHATSAPP_NUMBER = '556181787169';

window.RB_CONFIG = {
  /* ---------- RASTREAMENTO (não preencher com IDs inventados) ----------
   * IDs encontrados no site oficial royalbotanicjardins.com.br em 18/11/2026
   * (NÃO aplicados automaticamente — confirmar com o gestor de tráfego se esta LP
   * deve usar as mesmas contas):
   *   GTM-KSKGZFXX | GA4 G-V8M8NL7HQT | Meta Pixel 1498845510831793 | Google Ads AW-16769577926
   * GTM desta LP (24/12/2026): GTM-WWTGNT2F, SÓ para o Google Ads (conta de conversão AW-18655056559). O main.js já o
   * carrega por gtmId: não colar o código do Google no HTML. Conversão principal: generate_lead (event_id = ID da
   * transação). click_whatsapp é secundária (intenção).
   * NÃO apagar metaPixelId por causa do GTM: ele também liga a CAPI e o código RB-XXXXX (Lead por mensagem). O Pixel e o
   * Clarity ficam fora do GTM; não criar tags deles lá.
   *
   * Meta Pixel desta LP (10/12/2026): conjunto de dados 1022701763691559, Business Manager InvestLand,
   * conta de anúncios 203596349714961.
   * EVENTOS (18/12/2026):
   *   PageView       carregamento
   *   ViewContent    seção #empreendimento visível
   *   WhatsAppClick  (personalizado) toque num botão de WhatsApp. INTERAÇÃO, não conversão. Não existe mais Contact.
   *   Lead           (a) formulário salvo pelo servidor (navegador + servidor, mesmo event_id) ou
   *                  (b) mensagem com o código RB-XXXXX recebida pelo webhook (só servidor).
   *   QualifiedLead  só servidor: visita marcada ou marcação manual de quem veio da LP.
   */
  tracking: {
    gtmId: 'GTM-WWTGNT2F', // só Google Ads; vazio desliga
    ga4Id: '',          // ex.: 'G-XXXXXXXXXX'
    metaPixelId: '1022701763691559',
    pixelInTest: false, // true = mantém só o Meta Pixel no pacote de aprovação (build_deploy.py --pixel)
    pixelDomains: ['atendfluxia.com.br'], // Pixel, GTM e GA4 só carregam nesses domínios (localhost/testes locais ficam fora)
    // API de Conversões: PageView, ViewContent e WhatsAppClick também vão ao servidor, com o MESMO event_id.
    // O Lead do formulário é enviado pelo backend (/api/lp/lead), não por esta rota. Vazio = sem CAPI.
    capiEndpoint: 'https://painel.atendfluxia.com.br/meta-capi/evento',
    capiHashedPhone: false, // reservado: o hash do telefone no Lead é decidido no servidor (lp_paginas.enviar_telefone_hash)
    // CÓDIGO DE ATENDIMENTO (D-188): cada clique no WhatsApp leva "Código de atendimento: RB-7K2PX" no fim da mensagem
    // e é registrado neste endpoint. Quando a mensagem com o código CHEGA ao WhatsApp conectado ao AtendFlux, o
    // servidor envia o Lead à Meta. lpChave/prefixo têm de ser os da linha em lp_paginas. Vazio = sem código.
    cliqueEndpoint: 'https://painel.atendfluxia.com.br/api/lp/clique',
    lpChave: 'royalbotanic',
    codigoPrefixo: 'RB',
    debug: false        // true = imprime cada evento no console
  },

  /* ---------- FORMULÁRIO (segunda opção de conversão; o WhatsApp continua a principal) ----------
   * mode:
   *   'atendflux' -> POST para leadEndpoint (backend AtendFlux, rota /api/lp/lead): o lead é GRAVADO no banco antes
   *                  da resposta de sucesso; só então dispara o Lead. Padrão de produção.
   *   'webhook'   -> POST JSON para webhookUrl (servidor de teste local lp/tools/dev-server.js: '/api/lead')
   *   'test'      -> aprovação: simula o envio (nada sai do navegador) e nunca dispara Lead
   * O formulário SÓ APARECE se legal.privacyPolicyUrl estiver preenchido (LGPD). Vazio = formulário escondido.
   */
  leads: {
    mode: 'atendflux',
    leadEndpoint: 'https://painel.atendfluxia.com.br/api/lp/lead',
    webhookUrl: '/api/lead',
    webhookFormat: 'json',
    consentVersion: 'rb-2026-12-18', // tem de existir em conversoes_lp.CONSENTIMENTOS (o servidor grava o texto dele)
    redirectToWhatsappAfterLead: false
  },

  /* ---------- WHATSAPP ----------
   * number: vem de ROYALBOTANIC_TEST_WHATSAPP_NUMBER (acima).
   * messages: mensagem pré-preenchida por contexto; cada botão escolhe a sua com data-wa-msg="chave".
   * O código de atendimento é acrescentado no fim pelo main.js (visível para o visitante).
   */
  whatsapp: {
    number: ROYALBOTANIC_TEST_WHATSAPP_NUMBER,
    defaultMessage: 'Olá! Vim pelo anúncio do Royal Botanic Jardins e gostaria de receber informações sobre os lotes disponíveis e as condições.',
    messages: {
      inicial: 'Olá! Vim pelo anúncio do Royal Botanic Jardins e gostaria de receber informações sobre os lotes disponíveis e as condições.',
      lotes: 'Olá! Gostaria de receber informações sobre os lotes disponíveis no Royal Botanic Jardins.',
      condicoes: 'Olá! Gostaria de conhecer as condições de pagamento e financiamento dos lotes do Royal Botanic Jardins.',
      regularizacao: 'Olá! Gostaria de receber informações sobre a documentação e regularização do Royal Botanic Jardins.',
      visita: 'Olá! Tenho interesse em conhecer o Royal Botanic Jardins e gostaria de saber como agendar uma visita.'
    },
    codeLabel: 'Código de atendimento:'
  },

  /* ---------- CONDIÇÕES COMERCIAIS ----------
   * A página não exibe preços, entrada, saldo nem parcelas.
   * installmentFrom: 0 = escondido. A parcela "a partir de R$ 3 mil" tem orientações conflitantes (corretora 25/11:
   * não exibir; cliente: exibir). Só ligar depois de confirmação por escrito de valor, lotes, prazo e correção.
   */
  offer: {
    installmentFrom: 0,
    installmentNote: 'conforme o lote e a proposta',
    lotSizes: '380 m² a 600 m²',
    validityText: ''
  },

  /* ---------- DISPONIBILIDADE (escassez verdadeira) ----------
   * Atualização comercial (dez/2026): 1º condomínio 100% comercializado; 2º condomínio 90% vendido.
   * PENDENTE: validar antes de publicar e a cada atualização. showFirstCondoSold = false esconde o bloco.
   */
  availability: {
    showFirstCondoSold: true,
    firstCondoName: ''
  },

  /* ---------- IDENTIFICAÇÃO LEGAL E PRIVACIDADE ----------
   * creci: identificação profissional exibida no rodapé. Mantida a da coordenação de vendas (pessoa jurídica),
   * que já constava da página. PENDENTE (bloqueia publicação): confirmar quem é o responsável pela divulgação
   * durante a fase de testes e o CRECI correto (pessoa física ou jurídica). Não inventar.
   * privacyPolicyUrl: lp/privacidade.html (AtendfluxIA como responsável, 19/12). Vazio = formulário escondido.
   */
  legal: {
    documentsValidated: false,
    privacyPolicyUrl: 'privacidade.html', // política publicada em 19/12 (royalbotanic/privacidade.html); vazio esconde o formulário
    creci: 'CIA Multiplataforma Imobiliária | CRECI 33156'
  },

  /* ---------- LOCALIZAÇÃO ---------- */
  location: {
    address: 'Avenida Oeste — Setor Habitacional Tororó, Jardim Botânico, Brasília/DF — CEP 72.595-450.',
    // Mapa e rotas usam as coordenadas do local oficial 'Royal Botanic Jardins' no Google Maps.
    mapsQuery: '-15.9614028,-47.8370246',
    standUrl: 'https://www.google.com/maps/dir/?api=1&destination=-15.9614028%2C-47.8370246'
  }
};
