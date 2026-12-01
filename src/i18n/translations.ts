import type { Author, Category, LanguageCode, SiteSettings } from '../types/portal.ts';

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  short: string;
  label: string;
}> = [
  { code: 'pt-BR', short: 'PT', label: 'Português (Brasil)' },
  { code: 'it', short: 'IT', label: 'Italiano' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'fr', short: 'FR', label: 'Français' },
];

export interface UiDictionary {
  header: {
    homeAria: string;
    mainNavAria: string;
    search: string;
    openMenu: string;
    closeMenu: string;
    adminPanel: string;
    languageLabel: string;
  };
  subbar: {
    sectionsAria: string;
    cover: string;
    lightMode: string;
    darkMode: string;
    enableLight: string;
    enableDark: string;
    newsroom: string;
    urgent: string;
  };
  home: {
    leadAria: string;
    minRead: string;
    minShort: string;
    by: string;
    readStory: string;
    dailyHighlights: string;
    updated: string;
    exploreSections: string;
    featuredStoriesAria: string;
    internationalMarkets: string;
    seeAllAnalyses: string;
    sectionsColumnsAria: string;
    brazilCultureSports: string;
    latestEditions: string;
    synthesis: string;
    opinionEditorial: string;
    opinionSection: string;
    columnistFallback: string;
  };
  category: {
    editorialSection: string;
    fallbackTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    backToCover: string;
  };
  article: {
    notFoundTitle: string;
    notFoundDesc: string;
    backToCover: string;
    cover: string;
    minRead: string;
    newsroomFallback: string;
    copyLink: string;
    linkCopied: string;
    aboutAuthor: string;
    readAlso: string;
  };
  comments: {
    heading: string;
    participationSingular: string;
    participationPlural: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    commentLabel: string;
    commentPlaceholder: string;
    publicNotice: string;
    publishing: string;
    publishButton: string;
    emptyTitle: string;
    emptyDesc: string;
    like: string;
    dislike: string;
    reply: string;
    deleteBtn: string;
    replyingTo: string;
    replyPlaceholder: string;
    cancel: string;
    sending: string;
    sendReply: string;
    errName: string;
    errContent: string;
    errSubmit: string;
    errReplyName: string;
    errReplyContent: string;
    errReplySubmit: string;
    readerFallback: string;
  };
  sidebar: {
    mostRead: string;
    last24h: string;
    trendingTitle: string;
    morningEdition: string;
    newsletterTitle: string;
    newsletterDesc: string;
    newsletterDone: string;
    emailSrLabel: string;
    emailPlaceholder: string;
    registering: string;
    subscribeBtn: string;
    errInvalidEmail: string;
    errSubscribe: string;
  };
  search: {
    dialogAria: string;
    placeholder: string;
    closeAria: string;
    sectionsLabel: string;
    noResultsPrefix: string;
  };
  socialFeed: {
    eyebrow: string;
    heading: string;
    refresh: string;
    viewOriginal: string;
    emptyTitle: string;
    emptyDesc: string;
    configureMeta: string;
    defaultFbCaption: string;
    defaultIgCaption: string;
  };
  footer: {
    newsroomLabel: string;
    editorialSections: string;
    institutionalSocial: string;
    adminPanel: string;
    officialFacebook: string;
    instagramBusiness: string;
    whatsappChannel: string;
    allRightsReserved: string;
    journalismLine: string;
  };
  floating: {
    socialAria: string;
    instagramAria: string;
    instagramTitle: string;
    whatsappAria: string;
    whatsappTitle: string;
  };
  assistant: {
    panelAria: string;
    headerTitle: string;
    headerSubtitlePrefix: string;
    closeAria: string;
    networksLabel: string;
    officialChannelsPrefix: string;
    instagramLabel: string;
    whatsappLabel: string;
    facebookLabel: string;
    consulting: string;
    quickPromptsTitle: string;
    editionHighlights: string;
    inputPlaceholder: string;
    sendAria: string;
    closeBtnLabel: string;
    openBtnLabel: string;
    triggerTitle: string;
    welcomeMessage: string;
    quickPrompts: string[];
    errorFallback: string;
  };
  errorBoundary: {
    badge: string;
    title: string;
    fallbackMsg: string;
    reloadBtn: string;
  };
  admin: {
    consoleEyebrow: string;
    title: string;
    activateTitle: string;
    panelTitle: string;
    activateDesc: string;
    loginDesc: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    validating: string;
    activateSubmit: string;
    loginSubmit: string;
    orDivider: string;
    googleSignIn: string;
    backToFront: string;
    connectGoogleFirestore: string;
    syncFirestore: string;
    newArticle: string;
    logout: string;
    dbCardTitle: string;
    dbSynced: string;
    dbReady: string;
    dbLocal: string;
    tabs: {
      dashboard: string;
      articles: string;
      categories: string;
      authors: string;
      social: string;
      settings: string;
    };
    kpis: {
      published: string;
      drafts: string;
      categories: string;
      authors: string;
    };
    status: {
      all: string;
      published: string;
      draft: string;
      archived: string;
    };
    latestInNewsroom: string;
    manageAll: string;
    edit: string;
    publishSocial: string;
    filterPlaceholder: string;
    featuredHero: string;
    socialBtn: string;
    editorTitle: string;
    preview: string;
    cancel: string;
    saveArticle: string;
    saving: string;
    settingsTitle: string;
    siteNameLabel: string;
    editionLabel: string;
    taglineLabel: string;
    footerAboutLabel: string;
    contactEmailLabel: string;
    instagramUrlLabel: string;
    whatsappUrlLabel: string;
    facebookUrlLabel: string;
    enableTicker: string;
    enableNewsletter: string;
    saveSettings: string;
    settingsSaved: string;
    socialUi: {
      heading: string;
      subtitle: string;
      facebookTitle: string;
      instagramTitle: string;
      statusLabel: string;
      connected: string;
      notConnected: string;
      connectFacebook: string;
      switchFacebook: string;
      connectInstagram: string;
      switchInstagram: string;
      disconnect: string;
      pageLabel: string;
      linkedPageLabel: string;
      accountLabel: string;
      connectedOn: string;
      facebookHint: string;
      instagramHint: string;
    };
  };
}

export const UI_TRANSLATIONS: Record<LanguageCode, UiDictionary> = {
  'pt-BR': {
    header: {
      homeAria: 'Capitan Mazzeo - Página Inicial',
      mainNavAria: 'Navegação principal',
      search: 'Buscar',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
      adminPanel: 'Painel Administrativo',
      languageLabel: 'Idioma',
    },
    subbar: {
      sectionsAria: 'Cadernos do jornal',
      cover: 'Capa',
      lightMode: 'Modo claro',
      darkMode: 'Modo escuro',
      enableLight: 'Ativar modo claro',
      enableDark: 'Ativar modo escuro',
      newsroom: 'Redação',
      urgent: 'Urgente',
    },
    home: {
      leadAria: 'Manchete Principal',
      minRead: 'min de leitura',
      minShort: 'min',
      by: 'Por',
      readStory: 'Ler reportagem',
      dailyHighlights: 'Destaques do Dia',
      updated: 'Atualizado',
      exploreSections: 'Explorar Cadernos',
      featuredStoriesAria: 'Reportagens em Destaque',
      internationalMarkets: 'Cobertura Internacional & Mercados',
      seeAllAnalyses: 'Ver todas as análises',
      sectionsColumnsAria: 'Cadernos e Colunas',
      brazilCultureSports: 'Brasil, Cultura & Esportes',
      latestEditions: 'Últimas edições',
      synthesis: 'Síntese',
      opinionEditorial: 'Opinião & Análise Editorial',
      opinionSection: 'Caderno de Opinião',
      columnistFallback: 'Colunista',
    },
    category: {
      editorialSection: 'Caderno Editorial',
      fallbackTitle: 'Caderno',
      emptyTitle: 'Nenhuma publicação recente neste caderno',
      emptyDesc:
        'Explore os demais cadernos editoriais ou publique uma nova reportagem pelo painel administrativo.',
      backToCover: 'Voltar à Capa',
    },
    article: {
      notFoundTitle: 'Reportagem não encontrada',
      notFoundDesc: 'O artigo solicitado pode ter sido movido ou arquivado pela redação.',
      backToCover: 'Voltar para a Capa',
      cover: 'Capa',
      minRead: 'min de leitura',
      newsroomFallback: 'Redação Capitan Mazzeo',
      copyLink: 'Copiar link',
      linkCopied: 'Link copiado',
      aboutAuthor: 'Sobre o autor',
      readAlso: 'Leia também no Capitan Mazzeo',
    },
    comments: {
      heading: 'Comentários dos Leitores',
      participationSingular: 'participação',
      participationPlural: 'participações',
      fullNameLabel: 'Nome completo',
      fullNamePlaceholder: 'Ex.: Mariana Albuquerque',
      commentLabel: 'Seu comentário',
      commentPlaceholder: 'Compartilhe sua análise ou ponto de vista sobre esta reportagem...',
      publicNotice: 'Os comentários são públicos e ficam salvos permanentemente na reportagem.',
      publishing: 'Publicando...',
      publishButton: 'Publicar comentário',
      emptyTitle: 'Nenhum comentário publicado ainda',
      emptyDesc: 'Seja o primeiro leitor a contribuir com sua opinião nesta matéria.',
      like: 'Curtir',
      dislike: 'Não curtir',
      reply: 'Responder',
      deleteBtn: 'Excluir',
      replyingTo: 'Respondendo a',
      replyPlaceholder: 'Escreva sua resposta...',
      cancel: 'Cancelar',
      sending: 'Enviando...',
      sendReply: 'Enviar resposta',
      errName: 'Informe seu nome completo (mínimo 2 caracteres).',
      errContent: 'Escreva seu comentário antes de enviar.',
      errSubmit: 'Não foi possível publicar seu comentário agora. Tente novamente.',
      errReplyName: 'Informe seu nome completo para responder.',
      errReplyContent: 'Escreva sua resposta antes de enviar.',
      errReplySubmit: 'Não foi possível enviar a resposta agora.',
      readerFallback: 'Leitor',
    },
    sidebar: {
      mostRead: 'Mais Lidas',
      last24h: 'Últimas 24h',
      trendingTitle: 'Em Alta na Redação',
      morningEdition: 'Edição Matinal',
      newsletterTitle: 'Resumo Executivo Capitan Mazzeo',
      newsletterDesc:
        'Receba às 7h a curadoria das reportagens essenciais de política, economia e geopolítica.',
      newsletterDone: 'Inscrição confirmada. Você receberá nossa próxima edição matinal.',
      emailSrLabel: 'Seu e-mail corporativo ou pessoal',
      emailPlaceholder: 'seu.nome@empresa.com.br',
      registering: 'Registrando...',
      subscribeBtn: 'Assinar Newsletter Gratuita',
      errInvalidEmail: 'Informe um endereço de e-mail válido.',
      errSubscribe: 'Não foi possível registrar seu e-mail no momento.',
    },
    search: {
      dialogAria: 'Buscar no portal Capitan Mazzeo',
      placeholder: 'Buscar reportagens, colunistas ou cadernos...',
      closeAria: 'Fechar busca',
      sectionsLabel: 'Cadernos:',
      noResultsPrefix: 'Nenhuma reportagem encontrada para',
    },
    socialFeed: {
      eyebrow: 'Presença Digital',
      heading: 'Capitan Mazzeo nas Redes',
      refresh: 'Atualizar feed',
      viewOriginal: 'Ver publicação original',
      emptyTitle: 'Acompanhe os bastidores da redação no Facebook e Instagram',
      emptyDesc:
        'Quando a Página do Facebook ou conta Instagram Business estiver vinculada via Meta Graph API no painel administrativo, as publicações oficiais aparecerão automaticamente neste espaço.',
      configureMeta: 'Configurar Conexões Meta',
      defaultFbCaption: 'Publicação oficial na Página Capitan Mazzeo.',
      defaultIgCaption: 'Registro editorial no Instagram Capitan Mazzeo.',
    },
    footer: {
      newsroomLabel: 'Redação:',
      editorialSections: 'Cadernos Editoriais',
      institutionalSocial: 'Institucional & Redes',
      adminPanel: 'Painel Administrativo',
      officialFacebook: 'Facebook Oficial',
      instagramBusiness: 'Instagram Business',
      whatsappChannel: 'Canal WhatsApp',
      allRightsReserved: 'Todos os direitos reservados.',
      journalismLine: 'Jornalismo independente · Padrões editoriais internacionais',
    },
    floating: {
      socialAria: 'Redes sociais oficiais do portal',
      instagramAria: 'Instagram oficial do Capitan Mazzeo',
      instagramTitle: 'Instagram oficial',
      whatsappAria: 'WhatsApp oficial do Capitan Mazzeo',
      whatsappTitle: 'WhatsApp oficial',
    },
    assistant: {
      panelAria: 'Assistente Virtual do Portal',
      headerTitle: 'Observador · Assistente',
      headerSubtitlePrefix: 'Portal',
      closeAria: 'Fechar assistente virtual',
      networksLabel: 'Redes:',
      officialChannelsPrefix: 'Canais Oficiais do',
      instagramLabel: 'Instagram Oficial',
      whatsappLabel: 'WhatsApp Oficial',
      facebookLabel: 'Facebook Oficial',
      consulting: 'Consultando a redação...',
      quickPromptsTitle: 'Perguntas rápidas',
      editionHighlights: 'Destaques da edição',
      inputPlaceholder: 'Pergunte sobre notícias ou redes...',
      sendAria: 'Enviar pergunta',
      closeBtnLabel: 'Fechar Assistente',
      openBtnLabel: 'Assistente do Portal',
      triggerTitle: 'Assistente Virtual · Capitan Mazzeo',
      welcomeMessage:
        'Olá! Sou o Observador, assistente virtual do Capitan Mazzeo. Posso responder dúvidas sobre nossas reportagens, editorias, funcionamento do portal e apresentar nossos canais oficiais nas redes sociais.',
      quickPrompts: [
        'Quais são as redes sociais do portal?',
        'Quais são as últimas notícias?',
        'Quais editorias o Capitan Mazzeo tem?',
        'Como comentar ou assinar a newsletter?',
      ],
      errorFallback: 'Falha temporária ao consultar o assistente virtual.',
    },
    errorBoundary: {
      badge: 'Capitan Mazzeo · Aviso Técnico',
      title: 'Não foi possível carregar esta visualização',
      fallbackMsg: 'Ocorreu um erro inesperado na aplicação.',
      reloadBtn: 'Recarregar edição',
    },
    admin: {
      consoleEyebrow: 'Console Editorial',
      title: 'Administração Capitan Mazzeo',
      activateTitle: 'Ativar Acesso Administrativo',
      panelTitle: 'Painel Administrativo',
      activateDesc:
        'Configure a credencial inicial da redação (ex.: admin@x.com) para proteger o acesso ao painel.',
      loginDesc:
        'Entre com as credenciais da redação ou utilize sua conta Google conectada ao Firebase.',
      emailLabel: 'E-mail Administrativo',
      passwordLabel: 'Senha',
      confirmPasswordLabel: 'Confirmar Senha',
      validating: 'Validando...',
      activateSubmit: 'Ativar e Entrar na Redação',
      loginSubmit: 'Entrar no Painel',
      orDivider: 'ou',
      googleSignIn: 'Entrar com Google (Firebase Firestore)',
      backToFront: 'Voltar à capa do jornal',
      connectGoogleFirestore: 'Conectar Google ao Firestore',
      syncFirestore: 'Sincronizar Base com Firestore',
      newArticle: 'Nova Reportagem',
      logout: 'Sair',
      dbCardTitle: 'Banco de Dados',
      dbSynced: 'Firestore sincronizado em tempo real.',
      dbReady: 'Firestore conectado (pronto para sincronizar).',
      dbLocal: 'Modo sessão local ativo. Conecte Google para nuvem.',
      tabs: {
        dashboard: 'Visão Geral',
        articles: 'Notícias & Editor',
        categories: 'Categorias',
        authors: 'Autores & Colunistas',
        social: 'Redes Sociais (Meta)',
        settings: 'Configurações Gerais',
      },
      kpis: {
        published: 'Publicadas',
        drafts: 'Rascunhos',
        categories: 'Categorias',
        authors: 'Autores',
      },
      status: {
        all: 'Todas',
        published: 'Publicadas',
        draft: 'Rascunhos',
        archived: 'Arquivadas',
      },
      latestInNewsroom: 'Últimas Matérias na Redação',
      manageAll: 'Gerenciar todas',
      edit: 'Editar',
      publishSocial: 'Publicar nas redes',
      filterPlaceholder: 'Filtrar por título, autor...',
      featuredHero: 'Destaque Hero',
      socialBtn: 'Redes',
      editorTitle: 'Editor Editorial',
      preview: 'Pré-visualizar',
      cancel: 'Cancelar',
      saveArticle: 'Salvar Reportagem',
      saving: 'Salvando...',
      settingsTitle: 'Configurações Gerais do Portal',
      siteNameLabel: 'Nome da Publicação',
      editionLabel: 'Rótulo da Edição',
      taglineLabel: 'Linha Editorial (Tagline)',
      footerAboutLabel: 'Texto Institucional do Rodapé',
      contactEmailLabel: 'E-mail da Redação',
      instagramUrlLabel: 'URL do Instagram Oficial',
      whatsappUrlLabel: 'URL do WhatsApp Oficial',
      facebookUrlLabel: 'URL do Facebook Oficial',
      enableTicker: 'Ativar Ticker Urgente',
      enableNewsletter: 'Ativar Newsletter',
      saveSettings: 'Salvar Configurações',
      settingsSaved: 'Configurações gerais atualizadas.',
      socialUi: {
        heading: 'Redes Sociais',
        subtitle: 'Conecte suas contas oficiais para publicar reportagens com um clique e atualizar o portal.',
        facebookTitle: 'Facebook',
        instagramTitle: 'Instagram',
        statusLabel: 'Status:',
        connected: 'Conectado',
        notConnected: 'Não conectado',
        connectFacebook: 'Conectar Facebook',
        switchFacebook: 'Trocar Página',
        connectInstagram: 'Conectar Instagram',
        switchInstagram: 'Trocar Conta',
        disconnect: 'Desconectar',
        pageLabel: 'Página:',
        linkedPageLabel: 'Página vinculada:',
        accountLabel: 'Conta:',
        connectedOn: 'Conectado em',
        facebookHint: 'Conecte a Página do Facebook do portal autorizando com sua conta oficial.',
        instagramHint: 'Conecte o perfil profissional do Instagram vinculado à sua Página do Facebook.',
      },
    },
  },
  it: {
    header: {
      homeAria: 'Capitan Mazzeo - Pagina Iniziale',
      mainNavAria: 'Navigazione principale',
      search: 'Cerca',
      openMenu: 'Apri menu',
      closeMenu: 'Chiudi menu',
      adminPanel: 'Pannello Amministrativo',
      languageLabel: 'Lingua',
    },
    subbar: {
      sectionsAria: 'Sezioni del giornale',
      cover: 'Prima Pagina',
      lightMode: 'Modalità chiara',
      darkMode: 'Modalità scura',
      enableLight: 'Attiva modalità chiara',
      enableDark: 'Attiva modalità scura',
      newsroom: 'Redazione',
      urgent: 'Ultim’ora',
    },
    home: {
      leadAria: 'Notizia Principale',
      minRead: 'min di lettura',
      minShort: 'min',
      by: 'Di',
      readStory: 'Leggi l’articolo',
      dailyHighlights: 'In Primo Piano',
      updated: 'Aggiornato',
      exploreSections: 'Esplora le Sezioni',
      featuredStoriesAria: 'Servizi in Evidenza',
      internationalMarkets: 'Copertura Internazionale & Mercati',
      seeAllAnalyses: 'Vedi tutte le analisi',
      sectionsColumnsAria: 'Sezioni e Rubriche',
      brazilCultureSports: 'Brasile, Cultura & Sport',
      latestEditions: 'Ultime edizioni',
      synthesis: 'Sintesi',
      opinionEditorial: 'Opinioni & Analisi Editoriale',
      opinionSection: 'Sezione Opinioni',
      columnistFallback: 'Editorialista',
    },
    category: {
      editorialSection: 'Sezione Editoriale',
      fallbackTitle: 'Sezione',
      emptyTitle: 'Nessuna pubblicazione recente in questa sezione',
      emptyDesc:
        'Esplora le altre sezioni editoriali o pubblica un nuovo articolo dal pannello amministrativo.',
      backToCover: 'Torna alla Prima Pagina',
    },
    article: {
      notFoundTitle: 'Articolo non trovato',
      notFoundDesc: 'L’articolo richiesto potrebbe essere stato spostato o archiviato dalla redazione.',
      backToCover: 'Torna alla Prima Pagina',
      cover: 'Prima Pagina',
      minRead: 'min di lettura',
      newsroomFallback: 'Redazione Capitan Mazzeo',
      copyLink: 'Copia link',
      linkCopied: 'Link copiato',
      aboutAuthor: 'Sull’autore',
      readAlso: 'Leggi anche su Capitan Mazzeo',
    },
    comments: {
      heading: 'Commenti dei Lettori',
      participationSingular: 'commento',
      participationPlural: 'commenti',
      fullNameLabel: 'Nome completo',
      fullNamePlaceholder: 'Es.: Marco Bellini',
      commentLabel: 'Il tuo commento',
      commentPlaceholder: 'Condividi la tua analisi o il tuo punto di vista su questo articolo...',
      publicNotice: 'I commenti sono pubblici e restano salvati in modo permanente nell’articolo.',
      publishing: 'Pubblicazione...',
      publishButton: 'Pubblica commento',
      emptyTitle: 'Nessun commento pubblicato finora',
      emptyDesc: 'Sii il primo lettore a condividere la tua opinione su questo articolo.',
      like: 'Mi piace',
      dislike: 'Non mi piace',
      reply: 'Rispondi',
      deleteBtn: 'Elimina',
      replyingTo: 'In risposta a',
      replyPlaceholder: 'Scrivi la tua risposta...',
      cancel: 'Annulla',
      sending: 'Invio...',
      sendReply: 'Invia risposta',
      errName: 'Inserisci il tuo nome completo (minimo 2 caratteri).',
      errContent: 'Scrivi il tuo commento prima di inviare.',
      errSubmit: 'Impossibile pubblicare il commento in questo momento. Riprova.',
      errReplyName: 'Inserisci il tuo nome completo per rispondere.',
      errReplyContent: 'Scrivi la tua risposta prima di inviare.',
      errReplySubmit: 'Impossibile inviare la risposta in questo momento.',
      readerFallback: 'Lettore',
    },
    sidebar: {
      mostRead: 'Più Letti',
      last24h: 'Ultime 24h',
      trendingTitle: 'Tendenze in Redazione',
      morningEdition: 'Edizione del Mattino',
      newsletterTitle: 'Sintesi Esecutiva Capitan Mazzeo',
      newsletterDesc:
        'Ricevi ogni mattina alle 7:00 la rassegna essenziale su politica, economia e geopolitica.',
      newsletterDone: 'Iscrizione confermata. Riceverai la nostra prossima edizione mattutina.',
      emailSrLabel: 'La tua e-mail aziendale o personale',
      emailPlaceholder: 'nome.cognome@azienda.it',
      registering: 'Registrazione...',
      subscribeBtn: 'Iscriviti alla Newsletter Gratuita',
      errInvalidEmail: 'Inserisci un indirizzo e-mail valido.',
      errSubscribe: 'Impossibile registrare la tua e-mail al momento.',
    },
    search: {
      dialogAria: 'Cerca sul portale Capitan Mazzeo',
      placeholder: 'Cerca articoli, firme o sezioni...',
      closeAria: 'Chiudi ricerca',
      sectionsLabel: 'Sezioni:',
      noResultsPrefix: 'Nessun articolo trovato per',
    },
    socialFeed: {
      eyebrow: 'Presenza Digitale',
      heading: 'Capitan Mazzeo sui Social',
      refresh: 'Aggiorna feed',
      viewOriginal: 'Vedi post originale',
      emptyTitle: 'Segui il dietro le quinte della redazione su Facebook e Instagram',
      emptyDesc:
        'Quando la Pagina Facebook o l’account Instagram Business sarà collegato tramite Meta Graph API nel pannello admin, i post ufficiali appariranno automaticamente qui.',
      configureMeta: 'Configura Connessioni Meta',
      defaultFbCaption: 'Pubblicazione ufficiale sulla Pagina Capitan Mazzeo.',
      defaultIgCaption: 'Aggiornamento editoriale su Instagram Capitan Mazzeo.',
    },
    footer: {
      newsroomLabel: 'Redazione:',
      editorialSections: 'Sezioni Editoriali',
      institutionalSocial: 'Istituzionale & Social',
      adminPanel: 'Pannello Amministrativo',
      officialFacebook: 'Facebook Ufficiale',
      instagramBusiness: 'Instagram Business',
      whatsappChannel: 'Canale WhatsApp',
      allRightsReserved: 'Tutti i diritti riservati.',
      journalismLine: 'Giornalismo indipendente · Standard editoriali internazionali',
    },
    floating: {
      socialAria: 'Social network ufficiali del portale',
      instagramAria: 'Instagram ufficiale di Capitan Mazzeo',
      instagramTitle: 'Instagram ufficiale',
      whatsappAria: 'WhatsApp ufficiale di Capitan Mazzeo',
      whatsappTitle: 'WhatsApp ufficiale',
    },
    assistant: {
      panelAria: 'Assistente Virtuale del Portale',
      headerTitle: 'Osservatore · Assistente',
      headerSubtitlePrefix: 'Portale',
      closeAria: 'Chiudi assistente virtuale',
      networksLabel: 'Social:',
      officialChannelsPrefix: 'Canali Ufficiali di',
      instagramLabel: 'Instagram Ufficiale',
      whatsappLabel: 'WhatsApp Ufficiale',
      facebookLabel: 'Facebook Ufficiale',
      consulting: 'Consultazione redazione...',
      quickPromptsTitle: 'Domande rapide',
      editionHighlights: 'In evidenza oggi',
      inputPlaceholder: 'Chiedi notizie o social del sito...',
      sendAria: 'Invia domanda',
      closeBtnLabel: 'Chiudi Assistente',
      openBtnLabel: 'Assistente del Portale',
      triggerTitle: 'Assistente Virtuale · Capitan Mazzeo',
      welcomeMessage:
        'Ciao! Sono l’Osservatore, l’assistente virtuale di Capitan Mazzeo. Posso rispondere a domande su articoli, sezioni, funzionalità del sito e mostrarti i nostri canali social ufficiali.',
      quickPrompts: [
        'Quali sono i social network del portale?',
        'Quali sono le ultime notizie?',
        'Quali sezioni offre Capitan Mazzeo?',
        'Come commentare o iscriversi alla newsletter?',
      ],
      errorFallback: 'Errore temporaneo nel contattare l’assistente virtuale.',
    },
    errorBoundary: {
      badge: 'Capitan Mazzeo · Avviso Tecnico',
      title: 'Impossibile caricare questa schermata',
      fallbackMsg: 'Si è verificato un errore imprevisto nell’applicazione.',
      reloadBtn: 'Ricarica edizione',
    },
    admin: {
      consoleEyebrow: 'Console Editoriale',
      title: 'Amministrazione Capitan Mazzeo',
      activateTitle: 'Attiva Accesso Amministrativo',
      panelTitle: 'Pannello Amministrativo',
      activateDesc:
        'Configura le credenziali iniziali della redazione (es. admin@x.com) per proteggere l’accesso.',
      loginDesc:
        'Accedi con le credenziali di redazione oppure usa il tuo account Google collegato a Firebase.',
      emailLabel: 'E-mail Amministrativa',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Conferma Password',
      validating: 'Verifica...',
      activateSubmit: 'Attiva ed Entra in Redazione',
      loginSubmit: 'Accedi al Pannello',
      orDivider: 'oppure',
      googleSignIn: 'Accedi con Google (Firebase Firestore)',
      backToFront: 'Torna alla prima pagina',
      connectGoogleFirestore: 'Collega Google a Firestore',
      syncFirestore: 'Sincronizza Base con Firestore',
      newArticle: 'Nuovo Articolo',
      logout: 'Esci',
      dbCardTitle: 'Database',
      dbSynced: 'Firestore sincronizzato in tempo reale.',
      dbReady: 'Firestore connesso (pronto per sincronizzare).',
      dbLocal: 'Modalità sessione locale attiva. Collega Google per il cloud.',
      tabs: {
        dashboard: 'Panoramica',
        articles: 'Notizie & Editor',
        categories: 'Categorie',
        authors: 'Autori & Firme',
        social: 'Social Network (Meta)',
        settings: 'Impostazioni Generali',
      },
      kpis: {
        published: 'Pubblicati',
        drafts: 'Bozze',
        categories: 'Categorie',
        authors: 'Autori',
      },
      status: {
        all: 'Tutti',
        published: 'Pubblicati',
        draft: 'Bozze',
        archived: 'Archiviati',
      },
      latestInNewsroom: 'Ultimi Articoli in Redazione',
      manageAll: 'Gestisci tutti',
      edit: 'Modifica',
      publishSocial: 'Pubblica sui social',
      filterPlaceholder: 'Filtra per titolo, autore...',
      featuredHero: 'In Evidenza Hero',
      socialBtn: 'Social',
      editorTitle: 'Editor Editoriale',
      preview: 'Anteprima',
      cancel: 'Annulla',
      saveArticle: 'Salva Articolo',
      saving: 'Salvataggio...',
      settingsTitle: 'Impostazioni Generali del Portale',
      siteNameLabel: 'Nome della Testata',
      editionLabel: 'Etichetta Edizione',
      taglineLabel: 'Linea Editoriale (Tagline)',
      footerAboutLabel: 'Testo Istituzionale nel Footer',
      contactEmailLabel: 'E-mail della Redazione',
      instagramUrlLabel: 'URL Instagram Ufficiale',
      whatsappUrlLabel: 'URL WhatsApp Ufficiale',
      facebookUrlLabel: 'URL Facebook Ufficiale',
      enableTicker: 'Attiva Ticker Ultim’ora',
      enableNewsletter: 'Attiva Newsletter',
      saveSettings: 'Salva Impostazioni',
      settingsSaved: 'Impostazioni generali aggiornate.',
      socialUi: {
        heading: 'Social Network',
        subtitle: 'Collega gli account ufficiali per pubblicare articoli con un clic e aggiornare il portale.',
        facebookTitle: 'Facebook',
        instagramTitle: 'Instagram',
        statusLabel: 'Stato:',
        connected: 'Connesso',
        notConnected: 'Non connesso',
        connectFacebook: 'Connetti Facebook',
        switchFacebook: 'Cambia Pagina',
        connectInstagram: 'Connetti Instagram',
        switchInstagram: 'Cambia Account',
        disconnect: 'Disconnetti',
        pageLabel: 'Pagina:',
        linkedPageLabel: 'Pagina collegata:',
        accountLabel: 'Account:',
        connectedOn: 'Connesso il',
        facebookHint: 'Collega la Pagina Facebook del portale autorizzando con il tuo account ufficiale.',
        instagramHint: 'Collega il profilo professionale Instagram associato alla tua Pagina Facebook.',
      },
    },
  },
  en: {
    header: {
      homeAria: 'Capitan Mazzeo - Home Page',
      mainNavAria: 'Main navigation',
      search: 'Search',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      adminPanel: 'Admin Panel',
      languageLabel: 'Language',
    },
    subbar: {
      sectionsAria: 'Newspaper sections',
      cover: 'Front Page',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      enableLight: 'Enable light mode',
      enableDark: 'Enable dark mode',
      newsroom: 'Newsroom',
      urgent: 'Breaking',
    },
    home: {
      leadAria: 'Lead Story',
      minRead: 'min read',
      minShort: 'min',
      by: 'By',
      readStory: 'Read full story',
      dailyHighlights: 'Daily Briefing',
      updated: 'Updated',
      exploreSections: 'Explore Sections',
      featuredStoriesAria: 'Featured Reporting',
      internationalMarkets: 'International Coverage & Markets',
      seeAllAnalyses: 'View all analyses',
      sectionsColumnsAria: 'Sections & Columns',
      brazilCultureSports: 'Brazil, Culture & Sports',
      latestEditions: 'Latest editions',
      synthesis: 'Summary',
      opinionEditorial: 'Opinion & Editorial Analysis',
      opinionSection: 'Opinion Desk',
      columnistFallback: 'Columnist',
    },
    category: {
      editorialSection: 'Editorial Section',
      fallbackTitle: 'Section',
      emptyTitle: 'No recent stories in this section',
      emptyDesc:
        'Explore our other editorial desks or publish a new report from the admin console.',
      backToCover: 'Back to Front Page',
    },
    article: {
      notFoundTitle: 'Article not found',
      notFoundDesc: 'The requested article may have been moved or archived by the newsroom.',
      backToCover: 'Back to Front Page',
      cover: 'Front Page',
      minRead: 'min read',
      newsroomFallback: 'Capitan Mazzeo Newsroom',
      copyLink: 'Copy link',
      linkCopied: 'Link copied',
      aboutAuthor: 'About the author',
      readAlso: 'More from Capitan Mazzeo',
    },
    comments: {
      heading: 'Reader Comments',
      participationSingular: 'comment',
      participationPlural: 'comments',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'e.g., Eleanor Vance',
      commentLabel: 'Your comment',
      commentPlaceholder: 'Share your analysis or perspective on this report...',
      publicNotice: 'Comments are public and permanently saved on this article.',
      publishing: 'Publishing...',
      publishButton: 'Post comment',
      emptyTitle: 'No comments yet',
      emptyDesc: 'Be the first reader to share your perspective on this story.',
      like: 'Like',
      dislike: 'Dislike',
      reply: 'Reply',
      deleteBtn: 'Delete',
      replyingTo: 'Replying to',
      replyPlaceholder: 'Write your reply...',
      cancel: 'Cancel',
      sending: 'Sending...',
      sendReply: 'Post reply',
      errName: 'Please enter your full name (at least 2 characters).',
      errContent: 'Please write your comment before submitting.',
      errSubmit: 'Unable to publish your comment right now. Please try again.',
      errReplyName: 'Please enter your full name to reply.',
      errReplyContent: 'Please write your reply before submitting.',
      errReplySubmit: 'Unable to send your reply right now.',
      readerFallback: 'Reader',
    },
    sidebar: {
      mostRead: 'Most Read',
      last24h: 'Past 24h',
      trendingTitle: 'Trending in the Newsroom',
      morningEdition: 'Morning Edition',
      newsletterTitle: 'Capitan Mazzeo Executive Briefing',
      newsletterDesc:
        'Receive our curated 7:00 AM briefing on politics, macroeconomics, and geopolitics.',
      newsletterDone: 'Subscription confirmed. You will receive our next morning edition.',
      emailSrLabel: 'Your work or personal email',
      emailPlaceholder: 'name@company.com',
      registering: 'Subscribing...',
      subscribeBtn: 'Subscribe to Free Newsletter',
      errInvalidEmail: 'Please enter a valid email address.',
      errSubscribe: 'Unable to register your email at this moment.',
    },
    search: {
      dialogAria: 'Search Capitan Mazzeo',
      placeholder: 'Search stories, columnists, or sections...',
      closeAria: 'Close search',
      sectionsLabel: 'Sections:',
      noResultsPrefix: 'No stories found for',
    },
    socialFeed: {
      eyebrow: 'Digital Presence',
      heading: 'Capitan Mazzeo on Social Media',
      refresh: 'Refresh feed',
      viewOriginal: 'View original post',
      emptyTitle: 'Follow our newsroom dispatches on Facebook and Instagram',
      emptyDesc:
        'Once a Facebook Page or Instagram Business account is linked via Meta Graph API in the admin panel, official posts will appear here automatically.',
      configureMeta: 'Configure Meta Connections',
      defaultFbCaption: 'Official post on the Capitan Mazzeo Facebook Page.',
      defaultIgCaption: 'Editorial update on Capitan Mazzeo Instagram.',
    },
    footer: {
      newsroomLabel: 'Newsroom:',
      editorialSections: 'Editorial Sections',
      institutionalSocial: 'Institutional & Social',
      adminPanel: 'Admin Console',
      officialFacebook: 'Official Facebook',
      instagramBusiness: 'Instagram Business',
      whatsappChannel: 'WhatsApp Channel',
      allRightsReserved: 'All rights reserved.',
      journalismLine: 'Independent journalism · International editorial standards',
    },
    floating: {
      socialAria: 'Official portal social networks',
      instagramAria: 'Capitan Mazzeo official Instagram',
      instagramTitle: 'Official Instagram',
      whatsappAria: 'Capitan Mazzeo official WhatsApp',
      whatsappTitle: 'Official WhatsApp',
    },
    assistant: {
      panelAria: 'Portal Virtual Assistant',
      headerTitle: 'Observer · Assistant',
      headerSubtitlePrefix: 'Portal',
      closeAria: 'Close virtual assistant',
      networksLabel: 'Social:',
      officialChannelsPrefix: 'Official Channels ·',
      instagramLabel: 'Official Instagram',
      whatsappLabel: 'Official WhatsApp',
      facebookLabel: 'Official Facebook',
      consulting: 'Checking newsroom...',
      quickPromptsTitle: 'Quick questions',
      editionHighlights: 'Edition highlights',
      inputPlaceholder: 'Ask about news or social links...',
      sendAria: 'Send question',
      closeBtnLabel: 'Close Assistant',
      openBtnLabel: 'Portal Assistant',
      triggerTitle: 'Virtual Assistant · Capitan Mazzeo',
      welcomeMessage:
        'Hello! I am the Observer, Capitan Mazzeo’s virtual assistant. I can answer questions about our reporting, sections, site features, and share our official social channels.',
      quickPrompts: [
        'What are the portal’s social networks?',
        'What are the latest news stories?',
        'Which sections does Capitan Mazzeo cover?',
        'How do I comment or subscribe to the newsletter?',
      ],
      errorFallback: 'Temporary issue reaching the virtual assistant.',
    },
    errorBoundary: {
      badge: 'Capitan Mazzeo · Technical Notice',
      title: 'Unable to render this view',
      fallbackMsg: 'An unexpected error occurred in the application.',
      reloadBtn: 'Reload edition',
    },
    admin: {
      consoleEyebrow: 'Editorial Console',
      title: 'Capitan Mazzeo Administration',
      activateTitle: 'Activate Admin Access',
      panelTitle: 'Admin Dashboard',
      activateDesc:
        'Set up the initial newsroom credential (e.g. admin@x.com) to protect access to the console.',
      loginDesc:
        'Sign in with newsroom credentials or use your Google account connected to Firebase.',
      emailLabel: 'Admin Email',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Confirm Password',
      validating: 'Verifying...',
      activateSubmit: 'Activate and Enter Newsroom',
      loginSubmit: 'Sign In to Dashboard',
      orDivider: 'or',
      googleSignIn: 'Sign in with Google (Firebase Firestore)',
      backToFront: 'Back to front page',
      connectGoogleFirestore: 'Connect Google to Firestore',
      syncFirestore: 'Sync Seed Data to Firestore',
      newArticle: 'New Story',
      logout: 'Sign Out',
      dbCardTitle: 'Database',
      dbSynced: 'Firestore synced in real time.',
      dbReady: 'Firestore connected (ready to sync).',
      dbLocal: 'Local session active. Connect Google for cloud sync.',
      tabs: {
        dashboard: 'Overview',
        articles: 'News & Editor',
        categories: 'Categories',
        authors: 'Authors & Columnists',
        social: 'Social Media (Meta)',
        settings: 'General Settings',
      },
      kpis: {
        published: 'Published',
        drafts: 'Drafts',
        categories: 'Categories',
        authors: 'Authors',
      },
      status: {
        all: 'All',
        published: 'Published',
        draft: 'Drafts',
        archived: 'Archived',
      },
      latestInNewsroom: 'Latest Stories in the Newsroom',
      manageAll: 'Manage all',
      edit: 'Edit',
      publishSocial: 'Publish to social',
      filterPlaceholder: 'Filter by title, author...',
      featuredHero: 'Hero Feature',
      socialBtn: 'Social',
      editorTitle: 'Editorial Composer',
      preview: 'Preview',
      cancel: 'Cancel',
      saveArticle: 'Save Story',
      saving: 'Saving...',
      settingsTitle: 'General Portal Settings',
      siteNameLabel: 'Publication Name',
      editionLabel: 'Edition Label',
      taglineLabel: 'Editorial Tagline',
      footerAboutLabel: 'Footer Institutional Bio',
      contactEmailLabel: 'Newsroom Email',
      instagramUrlLabel: 'Official Instagram URL',
      whatsappUrlLabel: 'Official WhatsApp URL',
      facebookUrlLabel: 'Official Facebook URL',
      enableTicker: 'Enable Breaking Ticker',
      enableNewsletter: 'Enable Newsletter',
      saveSettings: 'Save Settings',
      settingsSaved: 'General settings updated.',
      socialUi: {
        heading: 'Social Networks',
        subtitle: 'Connect your official accounts to publish stories in one click and update the portal.',
        facebookTitle: 'Facebook',
        instagramTitle: 'Instagram',
        statusLabel: 'Status:',
        connected: 'Connected',
        notConnected: 'Not connected',
        connectFacebook: 'Connect Facebook',
        switchFacebook: 'Switch Page',
        connectInstagram: 'Connect Instagram',
        switchInstagram: 'Switch Account',
        disconnect: 'Disconnect',
        pageLabel: 'Page:',
        linkedPageLabel: 'Linked Page:',
        accountLabel: 'Account:',
        connectedOn: 'Connected on',
        facebookHint: 'Connect the portal Facebook Page by authorizing with your official account.',
        instagramHint: 'Connect the professional Instagram account linked to your Facebook Page.',
      },
    },
  },
  fr: {
    header: {
      homeAria: 'Capitan Mazzeo - Page d’accueil',
      mainNavAria: 'Navigation principale',
      search: 'Rechercher',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      adminPanel: 'Panneau d’administration',
      languageLabel: 'Langue',
    },
    subbar: {
      sectionsAria: 'Rubriques du journal',
      cover: 'À la Une',
      lightMode: 'Mode clair',
      darkMode: 'Mode sombre',
      enableLight: 'Activer le mode clair',
      enableDark: 'Activer le mode sombre',
      newsroom: 'Rédaction',
      urgent: 'Urgent',
    },
    home: {
      leadAria: 'Titre Principal',
      minRead: 'min de lecture',
      minShort: 'min',
      by: 'Par',
      readStory: 'Lire l’article',
      dailyHighlights: 'À la Une du Jour',
      updated: 'Mis à jour',
      exploreSections: 'Explorer les Rubriques',
      featuredStoriesAria: 'Reportages en Vedette',
      internationalMarkets: 'Couverture Internationale & Marchés',
      seeAllAnalyses: 'Voir toutes les analyses',
      sectionsColumnsAria: 'Rubriques et Chroniques',
      brazilCultureSports: 'Brésil, Culture & Sports',
      latestEditions: 'Dernières éditions',
      synthesis: 'Synthèse',
      opinionEditorial: 'Opinion & Analyse Éditoriale',
      opinionSection: 'Cahier Opinion',
      columnistFallback: 'Chroniqueur',
    },
    category: {
      editorialSection: 'Cahier Éditorial',
      fallbackTitle: 'Rubrique',
      emptyTitle: 'Aucune publication récente dans cette rubrique',
      emptyDesc:
        'Explorez les autres rubriques éditoriales ou publiez un nouvel article depuis le panneau d’administration.',
      backToCover: 'Retour à la Une',
    },
    article: {
      notFoundTitle: 'Article introuvable',
      notFoundDesc: 'L’article demandé a peut-être été déplacé ou archivé par la rédaction.',
      backToCover: 'Retour à la Une',
      cover: 'À la Une',
      minRead: 'min de lecture',
      newsroomFallback: 'Rédaction Capitan Mazzeo',
      copyLink: 'Copier le lien',
      linkCopied: 'Lien copié',
      aboutAuthor: 'À propos de l’auteur',
      readAlso: 'À lire aussi sur Capitan Mazzeo',
    },
    comments: {
      heading: 'Commentaires des Lecteurs',
      participationSingular: 'commentaire',
      participationPlural: 'commentaires',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'Ex. : Claire Moreau',
      commentLabel: 'Votre commentaire',
      commentPlaceholder: 'Partagez votre analyse ou votre point de vue sur ce reportage...',
      publicNotice: 'Les commentaires sont publics et enregistrés de façon permanente sur l’article.',
      publishing: 'Publication...',
      publishButton: 'Publier le commentaire',
      emptyTitle: 'Aucun commentaire publié pour le moment',
      emptyDesc: 'Soyez le premier lecteur à partager votre avis sur cet article.',
      like: 'J’aime',
      dislike: 'Je n’aime pas',
      reply: 'Répondre',
      deleteBtn: 'Supprimer',
      replyingTo: 'En réponse à',
      replyPlaceholder: 'Écrivez votre réponse...',
      cancel: 'Annuler',
      sending: 'Envoi...',
      sendReply: 'Envoyer la réponse',
      errName: 'Veuillez indiquer votre nom complet (minimum 2 caractères).',
      errContent: 'Veuillez rédiger votre commentaire avant d’envoyer.',
      errSubmit: 'Impossible de publier votre commentaire actuellement. Veuillez réessayer.',
      errReplyName: 'Veuillez indiquer votre nom complet pour répondre.',
      errReplyContent: 'Veuillez rédiger votre réponse avant d’envoyer.',
      errReplySubmit: 'Impossible d’envoyer la réponse actuellement.',
      readerFallback: 'Lecteur',
    },
    sidebar: {
      mostRead: 'Les Plus Lus',
      last24h: 'Dernières 24h',
      trendingTitle: 'Tendances de la Rédaction',
      morningEdition: 'Édition du Matin',
      newsletterTitle: 'Synthèse Exécutive Capitan Mazzeo',
      newsletterDesc:
        'Recevez à 7h notre sélection essentielle sur la politique, l’économie et la géopolitique.',
      newsletterDone: 'Inscription confirmée. Vous recevrez notre prochaine édition matinale.',
      emailSrLabel: 'Votre e-mail professionnel ou personnel',
      emailPlaceholder: 'prenom.nom@entreprise.fr',
      registering: 'Inscription...',
      subscribeBtn: 'S’abonner à la Newsletter Gratuite',
      errInvalidEmail: 'Veuillez saisir une adresse e-mail valide.',
      errSubscribe: 'Impossible d’enregistrer votre e-mail pour le moment.',
    },
    search: {
      dialogAria: 'Rechercher sur Capitan Mazzeo',
      placeholder: 'Rechercher des articles, chroniqueurs ou rubriques...',
      closeAria: 'Fermer la recherche',
      sectionsLabel: 'Rubriques :',
      noResultsPrefix: 'Aucun article trouvé pour',
    },
    socialFeed: {
      eyebrow: 'Présence Numérique',
      heading: 'Capitan Mazzeo sur les Réseaux',
      refresh: 'Actualiser le flux',
      viewOriginal: 'Voir la publication originale',
      emptyTitle: 'Suivez les coulisses de la rédaction sur Facebook et Instagram',
      emptyDesc:
        'Dès qu’une Page Facebook ou un compte Instagram Business est connecté via Meta Graph API dans l’administration, les publications officielles apparaîtront ici.',
      configureMeta: 'Configurer les Connexions Meta',
      defaultFbCaption: 'Publication officielle sur la Page Capitan Mazzeo.',
      defaultIgCaption: 'Actualité éditoriale sur Instagram Capitan Mazzeo.',
    },
    footer: {
      newsroomLabel: 'Rédaction :',
      editorialSections: 'Cahiers Éditoriaux',
      institutionalSocial: 'Institutionnel & Réseaux',
      adminPanel: 'Panneau d’administration',
      officialFacebook: 'Facebook Officiel',
      instagramBusiness: 'Instagram Business',
      whatsappChannel: 'Chaîne WhatsApp',
      allRightsReserved: 'Tous droits réservés.',
      journalismLine: 'Journalisme indépendant · Standards éditoriaux internationaux',
    },
    floating: {
      socialAria: 'Réseaux sociaux officiels du portail',
      instagramAria: 'Instagram officiel de Capitan Mazzeo',
      instagramTitle: 'Instagram officiel',
      whatsappAria: 'WhatsApp officiel de Capitan Mazzeo',
      whatsappTitle: 'WhatsApp officiel',
    },
    assistant: {
      panelAria: 'Assistant Virtuel du Portail',
      headerTitle: 'Observateur · Assistant',
      headerSubtitlePrefix: 'Portail',
      closeAria: 'Fermer l’assistant virtuel',
      networksLabel: 'Réseaux :',
      officialChannelsPrefix: 'Canaux Officiels ·',
      instagramLabel: 'Instagram Officiel',
      whatsappLabel: 'WhatsApp Officiel',
      facebookLabel: 'Facebook Officiel',
      consulting: 'Consultation de la rédaction...',
      quickPromptsTitle: 'Questions rapides',
      editionHighlights: 'À la Une de l’édition',
      inputPlaceholder: 'Posez une question sur l’actu ou les réseaux...',
      sendAria: 'Envoyer la question',
      closeBtnLabel: 'Fermer l’Assistant',
      openBtnLabel: 'Assistant du Portail',
      triggerTitle: 'Assistant Virtuel · Capitan Mazzeo',
      welcomeMessage:
        'Bonjour ! Je suis l’Observateur, l’assistant virtuel de Capitan Mazzeo. Je peux répondre à vos questions sur nos articles, rubriques, fonctionnalités du site et vous présenter nos réseaux sociaux officiels.',
      quickPrompts: [
        'Quels sont les réseaux sociaux du portail ?',
        'Quelles sont les dernières actualités ?',
        'Quelles rubriques propose Capitan Mazzeo ?',
        'Comment commenter ou s’abonner à la newsletter ?',
      ],
      errorFallback: 'Erreur temporaire lors de la consultation de l’assistant virtuel.',
    },
    errorBoundary: {
      badge: 'Capitan Mazzeo · Avis Technique',
      title: 'Impossible d’afficher cette page',
      fallbackMsg: 'Une erreur inattendue est survenue dans l’application.',
      reloadBtn: 'Recharger l’édition',
    },
    admin: {
      consoleEyebrow: 'Console Éditoriale',
      title: 'Administration Capitan Mazzeo',
      activateTitle: 'Activer l’Accès Administrateur',
      panelTitle: 'Panneau d’administration',
      activateDesc:
        'Configurez l’identifiant initial de la rédaction (ex. admin@x.com) pour sécuriser l’accès.',
      loginDesc:
        'Connectez-vous avec les identifiants de la rédaction ou utilisez votre compte Google lié à Firebase.',
      emailLabel: 'E-mail Administrateur',
      passwordLabel: 'Mot de passe',
      confirmPasswordLabel: 'Confirmer le mot de passe',
      validating: 'Vérification...',
      activateSubmit: 'Activer et Entrer dans la Rédaction',
      loginSubmit: 'Se connecter au Panneau',
      orDivider: 'ou',
      googleSignIn: 'Se connecter avec Google (Firebase Firestore)',
      backToFront: 'Retour à la Une du journal',
      connectGoogleFirestore: 'Connecter Google à Firestore',
      syncFirestore: 'Synchroniser la Base avec Firestore',
      newArticle: 'Nouvel Article',
      logout: 'Déconnexion',
      dbCardTitle: 'Base de Données',
      dbSynced: 'Firestore synchronisé en temps réel.',
      dbReady: 'Firestore connecté (prêt à synchroniser).',
      dbLocal: 'Session locale active. Connectez Google pour le cloud.',
      tabs: {
        dashboard: 'Vue d’ensemble',
        articles: 'Articles & Éditeur',
        categories: 'Catégories',
        authors: 'Auteurs & Chroniqueurs',
        social: 'Réseaux Sociaux (Meta)',
        settings: 'Paramètres Généraux',
      },
      kpis: {
        published: 'Publiés',
        drafts: 'Brouillons',
        categories: 'Catégories',
        authors: 'Auteurs',
      },
      status: {
        all: 'Tous',
        published: 'Publiés',
        draft: 'Brouillons',
        archived: 'Archivés',
      },
      latestInNewsroom: 'Derniers Articles en Rédaction',
      manageAll: 'Tout gérer',
      edit: 'Modifier',
      publishSocial: 'Publier sur les réseaux',
      filterPlaceholder: 'Filtrer par titre, auteur...',
      featuredHero: 'À la Une Hero',
      socialBtn: 'Réseaux',
      editorTitle: 'Éditeur Éditorial',
      preview: 'Aperçu',
      cancel: 'Annuler',
      saveArticle: 'Enregistrer l’Article',
      saving: 'Enregistrement...',
      settingsTitle: 'Paramètres Généraux du Portail',
      siteNameLabel: 'Nom de la Publication',
      editionLabel: 'Libellé de l’Édition',
      taglineLabel: 'Ligne Éditoriale (Tagline)',
      footerAboutLabel: 'Texte Institutionnel du Pied de Page',
      contactEmailLabel: 'E-mail de la Rédaction',
      instagramUrlLabel: 'URL Instagram Officiel',
      whatsappUrlLabel: 'URL WhatsApp Officiel',
      facebookUrlLabel: 'URL Facebook Officiel',
      enableTicker: 'Activer le Bandeau Urgent',
      enableNewsletter: 'Activer la Newsletter',
      saveSettings: 'Enregistrer les Paramètres',
      settingsSaved: 'Paramètres généraux mis à jour.',
      socialUi: {
        heading: 'Réseaux Sociaux',
        subtitle: 'Connectez vos comptes officiels pour publier des articles en un clic et actualiser le portail.',
        facebookTitle: 'Facebook',
        instagramTitle: 'Instagram',
        statusLabel: 'Statut :',
        connected: 'Connecté',
        notConnected: 'Non connecté',
        connectFacebook: 'Connecter Facebook',
        switchFacebook: 'Changer de Page',
        connectInstagram: 'Connecter Instagram',
        switchInstagram: 'Changer de Compte',
        disconnect: 'Déconnecter',
        pageLabel: 'Page :',
        linkedPageLabel: 'Page associée :',
        accountLabel: 'Compte :',
        connectedOn: 'Connecté le',
        facebookHint: 'Connectez la Page Facebook du portail en autorisant votre compte officiel.',
        instagramHint: 'Connectez le profil professionnel Instagram associé à votre Page Facebook.',
      },
    },
  },
};

const CATEGORY_MAP: Record<
  string,
  Record<Exclude<LanguageCode, 'pt-BR'>, { name: string; description: string }>
> = {
  politica: {
    it: {
      name: 'Politica',
      description: 'Retroscena di Brasilia, coordinamento istituzionale e politiche pubbliche.',
    },
    en: {
      name: 'Politics',
      description: 'Inside Brasília, institutional dynamics, and public policy reporting.',
    },
    fr: {
      name: 'Politique',
      description: 'Coulisses de Brasília, coordination institutionnelle et politiques publiques.',
    },
  },
  economia: {
    it: {
      name: 'Economia',
      description: 'Mercati finanziari, politica monetaria, fiscale e infrastrutture.',
    },
    en: {
      name: 'Economy',
      description: 'Financial markets, monetary and fiscal policy, and infrastructure.',
    },
    fr: {
      name: 'Économie',
      description: 'Marchés financiers, politique monétaire, budgétaire et infrastructures.',
    },
  },
  mundo: {
    it: {
      name: 'Mondo',
      description: 'Geopolitica, diplomazia multilaterale e corrispondenza internazionale.',
    },
    en: {
      name: 'World',
      description: 'Geopolitics, multilateral diplomacy, and international correspondence.',
    },
    fr: {
      name: 'Monde',
      description: 'Géopolitique, diplomatie multilatérale et correspondance internationale.',
    },
  },
  brasil: {
    it: {
      name: 'Brasile',
      description: 'Città, energia, transizione ecologica e grandi inchieste nazionali.',
    },
    en: {
      name: 'Brazil',
      description: 'Cities, energy, ecological transition, and major national reporting.',
    },
    fr: {
      name: 'Brésil',
      description: 'Villes, énergie, transition écologique et grands reportages nationaux.',
    },
  },
  esportes: {
    it: {
      name: 'Sport',
      description: 'Analisi tattica, governance sportiva e grandi competizioni.',
    },
    en: {
      name: 'Sports',
      description: 'Tactical analysis, sports governance, and major competitions.',
    },
    fr: {
      name: 'Sports',
      description: 'Analyse tactique, gouvernance sportive et grandes compétitions.',
    },
  },
  tecnologia: {
    it: {
      name: 'Tecnologia',
      description: 'Calcolo avanzato, intelligenza artificiale e sovranità digitale.',
    },
    en: {
      name: 'Technology',
      description: 'Advanced computing, artificial intelligence, and digital sovereignty.',
    },
    fr: {
      name: 'Technologie',
      description: 'Informatique avancée, intelligence artificielle et souveraineté numérique.',
    },
  },
  cultura: {
    it: {
      name: 'Cultura',
      description: 'Architettura, arti visive, letteratura, cinema e saggi.',
    },
    en: {
      name: 'Culture',
      description: 'Architecture, visual arts, literature, cinema, and essays.',
    },
    fr: {
      name: 'Culture',
      description: 'Architecture, arts visuels, littérature, cinéma et essais.',
    },
  },
  opiniao: {
    it: {
      name: 'Opinioni',
      description: 'Rubriche firmate, editoriali e dibattiti strategici.',
    },
    en: {
      name: 'Opinion',
      description: 'Signed columns, editorials, and strategic debates.',
    },
    fr: {
      name: 'Opinion',
      description: 'Chroniques signées, éditoriaux et débats stratégiques.',
    },
  },
};

export function translateCategory(category: Category, lang: LanguageCode): Category {
  if (lang === 'pt-BR') return category;
  const match = CATEGORY_MAP[category.slug]?.[lang];
  if (!match) return category;
  return {
    ...category,
    name: match.name,
    description: match.description,
  };
}

export function translateCategoryName(
  categorySlug: string,
  fallbackName: string,
  lang: LanguageCode
): string {
  if (lang === 'pt-BR') return fallbackName;
  return CATEGORY_MAP[categorySlug]?.[lang]?.name || fallbackName;
}

const AUTHOR_MAP: Record<
  string,
  Record<Exclude<LanguageCode, 'pt-BR'>, { role: string; bio: string }>
> = {
  'aut-helena': {
    it: {
      role: 'Caporedattrice di Politica',
      bio: 'Segue il Congresso Nazionale e la Corte Suprema da 16 anni a Brasilia, dopo esperienze nei principali quotidiani nazionali.',
    },
    en: {
      role: 'Politics Editor-in-Chief',
      bio: 'Has covered the National Congress and Supreme Federal Court in Brasília for 16 years across leading national dailies.',
    },
    fr: {
      role: 'Rédactrice en chef Politique',
      bio: 'Suit le Congrès national et la Cour suprême depuis 16 ans à Brasília, après des passages dans de grands quotidiens nationaux.',
    },
  },
  'aut-eduardo': {
    it: {
      role: 'Direttore Editoriale & Editorialista',
      bio: 'Economista e giornalista specializzato in politica monetaria, governance pubblica e geopolitica dei mercati emergenti.',
    },
    en: {
      role: 'Editorial Director & Columnist',
      bio: 'Economist and journalist specializing in monetary policy, public governance, and emerging-market geopolitics.',
    },
    fr: {
      role: 'Directeur Éditorial & Chroniqueur',
      bio: 'Économiste et journaliste spécialisé en politique monétaire, gouvernance publique et géopolitique des marchés émergents.',
    },
  },
  'aut-camila': {
    it: {
      role: 'Corrispondente Internazionale',
      bio: 'Di base tra Ginevra e Bruxelles, segue vertici multilaterali, accordi commerciali e sicurezza energetica.',
    },
    en: {
      role: 'International Correspondent',
      bio: 'Based between Geneva and Brussels, covering multilateral summits, trade agreements, and energy security.',
    },
    fr: {
      role: 'Correspondante Internationale',
      bio: 'Basée entre Genève et Bruxelles, elle suit les sommets multilatéraux, les accords commerciaux et la sécurité énergétique.',
    },
  },
  'aut-rafael': {
    it: {
      role: 'Caporedattore Scienza & Tecnologia',
      bio: 'Laureato in Ingegneria dei Sistemi, scrive di infrastrutture critiche, semiconduttori e calcolo quantistico.',
    },
    en: {
      role: 'Science & Technology Editor',
      bio: 'Holds an MSc in Systems Engineering and reports on critical infrastructure, semiconductors, and quantum computing.',
    },
    fr: {
      role: 'Rédacteur Science & Technologie',
      bio: 'Titulaire d’un master en ingénierie des systèmes, il couvre les infrastructures critiques, les semi-conducteurs et l’informatique quantique.',
    },
  },
  'aut-beatriz': {
    it: {
      role: 'Critica Culturale & Saggista',
      bio: 'Curatrice e giornalista culturale dedicata all’architettura modernista latinoamericana e alle arti visive contemporanee.',
    },
    en: {
      role: 'Cultural Critic & Essayist',
      bio: 'Curator and cultural journalist focused on Latin American modernist architecture and contemporary visual arts.',
    },
    fr: {
      role: 'Critique Culturelle & Essayiste',
      bio: 'Commissaire et journaliste culturelle consacrée à l’architecture moderniste latino-américaine et aux arts visuels contemporains.',
    },
  },
};

export function translateAuthor(author: Author, lang: LanguageCode): Author {
  if (lang === 'pt-BR') return author;
  const match = AUTHOR_MAP[author.id]?.[lang];
  if (!match) return author;
  return {
    ...author,
    role: match.role,
    bio: match.bio,
  };
}

export function translateAuthorRole(
  authorId: string,
  fallbackRole: string | undefined,
  lang: LanguageCode
): string | undefined {
  if (lang === 'pt-BR') return fallbackRole;
  return AUTHOR_MAP[authorId]?.[lang]?.role || fallbackRole;
}

const SETTINGS_MAP: Record<
  Exclude<LanguageCode, 'pt-BR'>,
  { tagline: string; editionLabel: string; footerAbout: string }
> = {
  it: {
    tagline: 'Giornalismo indipendente, analisi economica e copertura internazionale con rigore editoriale.',
    editionLabel: 'Edizione Brasile & Mondo',
    footerAbout:
      'Capitan Mazzeo è una testata giornalistica indipendente dedicata alla copertura approfondita di politica, macroeconomia, relazioni internazionali, tecnologia e cultura contemporanea.',
  },
  en: {
    tagline: 'Independent journalism, economic analysis, and international coverage with editorial rigor.',
    editionLabel: 'Brazil & World Edition',
    footerAbout:
      'Capitan Mazzeo is an independent news publication dedicated to in-depth reporting on politics, macroeconomics, international affairs, technology, and contemporary culture.',
  },
  fr: {
    tagline: 'Journalisme indépendant, analyse économique et couverture internationale avec rigueur éditoriale.',
    editionLabel: 'Édition Brésil & Monde',
    footerAbout:
      'Capitan Mazzeo est une publication journalistique indépendante dédiée à la couverture approfondie de la politique, de la macroéconomie, des relations internationales, de la technologie et de la culture contemporaine.',
  },
};

export function translateSettings(settings: SiteSettings, lang: LanguageCode): SiteSettings {
  if (lang === 'pt-BR') return settings;
  const match = SETTINGS_MAP[lang];
  if (!match) return settings;
  return {
    ...settings,
    tagline: match.tagline,
    editionLabel: match.editionLabel,
    footerAbout: match.footerAbout,
  };
}
