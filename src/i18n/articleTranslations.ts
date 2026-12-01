import type { Article, LanguageCode } from '../types/portal.ts';
import { translateAuthorRole, translateCategoryName } from './translations.ts';

export interface ArticleLocalizedFields {
  title: string;
  subtitle: string;
  excerpt: string;
  content: string;
  coverCaption?: string;
}

export const STATIC_ARTICLE_TRANSLATIONS: Record<
  string,
  Record<Exclude<LanguageCode, 'pt-BR'>, ArticleLocalizedFields>
> = {
  'art-pacto-fiscal-congresso': {
    it: {
      title: 'Il Congresso accelera il voto sul nuovo quadro di produttività e ridefinisce gli obiettivi fiscali per il 2027',
      subtitle: 'L’intesa tra i capigruppo e il team economico introduce meccanismi automatici per tutelare gli investimenti in infrastrutture logistiche ed energia pulita.',
      excerpt: 'In una sessione decisiva in aula, i relatori consolidano un testo che bilancia prevedibilità di bilancio ed espansione del credito a lungo termine.',
      coverCaption: 'Il Congresso Nazionale a Brasilia al tramonto, alla vigilia del voto sul quadro di produttività.',
      content: `<p>Al termine di una settimana segnata da fitti incontri tra i ministeri e i vertici di Camera e Senato, il Congresso Nazionale ha definito il testo finale del nuovo quadro di produttività e responsabilità fiscale. La proposta, elaborata in quattro mesi di audizioni tecniche, fissa parametri pluriennali per la crescita reale della spesa corrente e tutela le voci destinate alla transizione energetica e alla rete ferroviaria.</p>
<p>A differenza delle tornate precedenti, il testo introduce un monitoraggio trimestrale certificato da una commissione mista indipendente. Qualora le entrate nette ricorrenti scendano sotto la fascia prevista, scattano correzioni graduali sui sussidi settoriali prima di intaccare le opere strategiche già contrattualizzate.</p>
<h2>Consenso pragmatico dietro le quinte</h2>
<p>Dietro le quinte, governatori e rappresentanti del settore produttivo hanno chiesto maggiore chiarezza sulle compensazioni fiscali durante la fase transitoria. «Il mercato interno non reagisce soltanto all’obiettivo nominale dell’anno in corso, ma all’architettura istituzionale che garantisce che i contratti ventennali non vengano rimessi in discussione a ogni ciclo elettorale», ha dichiarato uno dei relatori al termine della riunione dei capigruppo.</p>
<blockquote>La prevedibilità normativa è diventata il bene più scarso dell’economia globale; chi garantirà stabilità giuridica attrarrà la prossima ondata di capitali industriali.</blockquote>
<p>Secondo gli analisti consultati da <strong>Capitan Mazzeo</strong>, il vero banco di prova del pacchetto arriverà nei prossimi sessanta giorni, quando approderanno in aula i provvedimenti collegati sulle concessioni portuali e sui bond infrastrutturali. Il governo punta a concludere l’iter prima della pausa parlamentare per inviare un segnale inequivocabile alle agenzie di rating.</p>`,
    },
    en: {
      title: 'Congress accelerates vote on new productivity framework and resets fiscal targets for 2027',
      subtitle: 'Negotiations between party leaders and the economic team establish automatic triggers protecting investments in logistics infrastructure and clean energy.',
      excerpt: 'In a decisive floor session, rapporteurs consolidate legislation aimed at balancing budget predictability with long-term credit expansion.',
      coverCaption: 'National Congress in Brasília at dusk on the eve of the productivity framework vote.',
      content: `<p>Following a week of intensive meetings between federal ministries and leadership in both the Chamber of Deputies and the Senate, the National Congress finalized the draft of the new productivity and fiscal responsibility framework. Built over four months of technical hearings, the measure sets multi-year caps for real growth in current spending while ring-fencing capital allocations for the energy transition and freight rail network.</p>
<p>Unlike earlier rounds, the bill embeds quarterly review mechanisms audited by an independent joint commission. If recurring net revenue slips below the projected band, gradual adjustments to sector subsidies are triggered before any freeze affects strategic infrastructure works already under contract.</p>
<h2>Pragmatic consensus behind closed doors</h2>
<p>Behind the scenes, state governors and industry associations pressed for clearer tax-compensation rules during the transition period. "Domestic markets respond not just to the nominal target for the current year, but to an institutional architecture ensuring twenty-year contracts are not rewritten every election cycle," one rapporteur noted after the leaders' summit.</p>
<blockquote>Regulatory predictability has become the scarcest asset in the global economy; jurisdictions that deliver legal stability will capture the next wave of industrial capital.</blockquote>
<p>Analysts interviewed by <strong>Capitan Mazzeo</strong> say the package’s decisive test will unfold over the next sixty days as complementary bills on port concessions and infrastructure debentures reach the floor. The administration aims to wrap up passage before the parliamentary recess, sending an unmistakable signal to credit rating agencies.</p>`,
    },
    fr: {
      title: 'Le Congrès accélère le vote du nouveau cadre de productivité et redéfinit les objectifs budgétaires pour 2027',
      subtitle: 'Un accord entre chefs de file parlementaires et équipe économique instaure des déclencheurs automatiques protégeant les investissements logistiques et énergétiques.',
      excerpt: 'Lors d’une séance décisive en plénière, les rapporteurs consolident un texte conciliant prévisibilité budgétaire et expansion du crédit à long terme.',
      coverCaption: 'Le Congrès national à Brasília au crépuscule, à la veille du vote sur le cadre de productivité.',
      content: `<p>À l’issue d’une semaine marquée par d’intenses réunions entre les ministères et les dirigeants de la Chambre et du Sénat, le Congrès national a arrêté le texte final du nouveau cadre de productivité et de responsabilité budgétaire. Élaborée au fil de quatre mois d’auditions techniques, la réforme fixe des plafonds pluriannuels de progression réelle des dépenses courantes et sanctuarise les crédits dédiés à la transition énergétique et au réseau ferroviaire.</p>
<p>Contrairement aux exercices précédents, le projet intègre des audits trimestriels menés par une commission mixte indépendante. Si les recettes nettes récurrentes passent sous la bande prévue, des ajustements graduels sur les subventions sectorielles s’enclenchent avant tout gel des chantiers stratégiques déjà engagés.</p>
<h2>Un consensus pragmatique en coulisses</h2>
<p>En coulisses, gouverneurs et représentants industriels ont exigé davantage de visibilité sur les compensations fiscales durant la phase de transition. « Le marché intérieur ne réagit pas uniquement à l’objectif nominal de l’année en cours, mais à l’architecture institutionnelle qui garantit que des contrats de vingt ans ne seront pas remis en cause à chaque scrutin », a affirmé un rapporteur après la conférence des présidents.</p>
<blockquote>La prévisibilité réglementaire est devenue l’actif le plus rare de l’économie mondiale ; ceux qui offriront la stabilité juridique capteront la prochaine vague de capitaux industriels.</blockquote>
<p>Pour les analystes interrogés par <strong>Capitan Mazzeo</strong>, le véritable test du dispositif interviendra dans les soixante prochains jours, avec l’examen des textes complémentaires sur les concessions portuaires et les obligations d’infrastructure. L’exécutif espère boucler la procédure avant la trêve parlementaire afin d’adresser un signal clair aux agences de notation.</p>`,
    },
  },
  'art-faria-lima-juros-credito': {
    it: {
      title: 'La curva dei tassi arretra dopo che i verbali monetari segnalano la convergenza dell’inflazione dei servizi',
      subtitle: 'I gestori istituzionali aumentano l’allocazione su titoli a tasso fisso e progetti idrici dopo la revisione delle stime sull’inflazione di fondo.',
      excerpt: 'L’analisi dettagliata dei banchieri centrali indica un rallentamento costante del costo unitario del lavoro e un miglioramento dei premi per il rischio.',
      coverCaption: 'Grattacieli finanziari lungo Avenida Faria Lima, a San Paolo, all’apertura dei mercati.',
      content: `<p>I contratti sui tassi d’interesse futuri hanno registrato una netta contrazione in mattinata su Faria Lima, riflettendo la lettura tecnica degli ultimi verbali di politica monetaria. Il documento evidenzia che l’inflazione dei servizi ad alta intensità di lavoro è entrata in un percorso di graduale moderazione, attenuando la dispersione dei prezzi osservata nel trimestre precedente.</p>
<p>Banche d’investimento e tesorerie societarie hanno rivisto al ribasso le proiezioni sul tasso terminale del ciclo, aprendo spazio alla ripresa delle emissioni primarie sul mercato locale dei capitali. Solo nelle ultime tre settimane, società dei settori elettrico e logistico hanno depositato offerte per oltre 14 miliardi di R$.</p>
<h2>Flussi esteri e premio valutario</h2>
<p>Sebbene il contesto esterno resti sensibile alle decisioni delle banche centrali dell’Atlantico del Nord, il differenziale dei tassi reali e l’avanzo commerciale continuano ad agire da solidi ammortizzatori. Gli economisti avvertono tuttavia che la tenuta di questo movimento dipende direttamente dalla disciplina nell’esecuzione del bilancio nel primo semestre.</p>`,
    },
    en: {
      title: 'Yield curve retreats as monetary minutes signal services inflation convergence',
      subtitle: 'Institutional asset managers raise exposure to fixed-rate bonds and sanitation projects following downward revisions to core inflation forecasts.',
      excerpt: 'Detailed commentary from monetary policymakers points to steady moderation in unit labor costs and tighter domestic risk premiums.',
      coverCaption: 'Financial towers along Avenida Faria Lima in São Paulo during the market open.',
      content: `<p>Interest-rate futures compressed sharply through morning trading on Faria Lima, reflecting a technical reading of the latest monetary policy minutes. Policymakers noted that inflation across labor-intensive services has entered a trajectory of gradual deceleration, narrowing the price dispersion seen in the previous quarter.</p>
<p>Investment banks and corporate treasuries revised down their estimates for the cycle’s terminal rate, reopening the primary issuance window in local capital markets. Over the past three weeks alone, power and logistics companies have filed offerings exceeding R$ 14 billion.</p>
<h2>Foreign inflows and currency cushion</h2>
<p>While external conditions remain sensitive to North Atlantic central bank decisions, wide real-rate differentials and a strong trade surplus continue to buffer local assets. Economists caution, however, that sustaining the rally hinges directly on fiscal execution discipline throughout the first half of the year.</p>`,
    },
    fr: {
      title: 'La courbe des taux recule après le compte rendu monétaire signalant la convergence de l’inflation des services',
      subtitle: 'Les gérants institutionnels renforcent leurs positions en titres à taux fixe et projets d’assainissement après la révision de l’inflation sous-jacente.',
      excerpt: 'L’analyse détaillée des banquiers centraux relève un ralentissement régulier des coûts salariaux unitaires et une détente des primes de risque.',
      coverCaption: 'Tours financières sur l’avenue Faria Lima à São Paulo à l’ouverture des marchés.',
      content: `<p>Les contrats à terme sur taux d’intérêt ont nettement reculé en matinée à Faria Lima, reflétant la lecture technique du dernier compte rendu de politique monétaire. Le document souligne que l’inflation des services intensifs en main-d’œuvre s’est engagée sur une trajectoire de modération progressive, réduisant la dispersion des prix observée au trimestre précédent.</p>
<p>Banques d’investissement et trésoreries d’entreprise ont révisé leurs anticipations de taux terminal, rouvrant la fenêtre des émissions primaires sur le marché local des capitaux. Au cours des trois dernières semaines seulement, des groupes de l’énergie et de la logistique ont déposé plus de 14 milliards de reais d’offres.</p>
<h2>Flux étrangers et prime de change</h2>
<p>Bien que l’environnement extérieur demeure sensible aux décisions des banques centrales de l’Atlantique Nord, le différentiel de taux réels et l’excédent commercial continuent de jouer un rôle d’amortisseur. Les économistes soulignent toutefois que la poursuite de ce mouvement dépend directement de la discipline budgétaire au premier semestre.</p>`,
    },
  },
  'art-genebra-tratado-cadeias': {
    it: {
      title: 'Il vertice di Ginevra sigilla un protocollo storico sui minerali critici e la sicurezza delle catene globali',
      subtitle: 'I rappresentanti di 38 Paesi firmano clausole di tracciabilità ambientale e riduzioni tariffarie per la raffinazione industriale sostenibile.',
      excerpt: 'L’accordo multilaterale fissa standard verificabili per litio, nichel e terre rare, aprendo un varco strategico per gli esportatori sudamericani.',
      coverCaption: 'Sessione plenaria della conferenza multilaterale sui minerali critici a Ginevra.',
      content: `<p>Dopo cinque giorni di negoziati riservati al Palazzo delle Nazioni di Ginevra, le delegazioni di 38 economie hanno annunciato un protocollo vincolante sul commercio dei minerali essenziali alla transizione energetica. Il trattato stabilisce criteri unificati di tracciabilità del carbonio, consumo idrico e conformità lavorativa lungo l’intera filiera di raffinazione.</p>
<p>Per i Paesi detentori di grandi riserve — tra cui Brasile, Cile e Australia — il testo introduce incentivi doganali affinché parte della lavorazione industriale avvenga all’origine, riducendo la concentrazione esclusiva nei poli asiatici.</p>
<h2>Riconfigurazione geopolitica</h2>
<p>I diplomatici europei hanno definito l’intesa il progresso multilaterale più concreto in ambito industriale dai tempi dell’Accordo di Parigi. L’attuazione prenderà avvio il prossimo anno con stanze di compensazione digitali per i certificati d’origine.</p>`,
    },
    en: {
      title: 'Geneva summit seals landmark protocol for critical minerals and global supply-chain security',
      subtitle: 'Envoys from 38 countries sign environmental traceability rules and tariff cuts supporting sustainable upstream processing.',
      excerpt: 'The multilateral accord establishes auditable standards for lithium, nickel, and rare earths, creating strategic leverage for South American exporters.',
      coverCaption: 'Plenary session of the multilateral critical minerals conference in Geneva.',
      content: `<p>After five days of closed-door talks at the Palais des Nations in Geneva, delegations from 38 economies unveiled a binding protocol governing trade in minerals vital to the energy transition. The treaty sets unified benchmarks for carbon accounting, water stewardship, and labor compliance across the entire refining chain.</p>
<p>For resource-rich nations — notably Brazil, Chile, and Australia — the text introduces tariff incentives to keep more value-added industrial processing close to extraction sites, easing reliance on single-region refining hubs.</p>
<h2>Geopolitical realignment</h2>
<p>European diplomats described the agreement as the most tangible industrial multilateral breakthrough since the Paris Agreement. Implementation begins next year with digital clearinghouses for verified certificates of origin.</p>`,
    },
    fr: {
      title: 'Le sommet de Genève conclut un protocole inédit sur les minerais critiques et la sécurité des chaînes mondiales',
      subtitle: 'Les représentants de 38 pays signent des clauses de traçabilité environnementale et des baisses tarifaires pour le raffinage durable.',
      excerpt: 'L’accord multilatéral instaure des normes vérifiables pour le lithium, le nickel et les terres rares, ouvrant une fenêtre stratégique pour l’Amérique du Sud.',
      coverCaption: 'Séance plénière de la conférence multilatérale sur les minerais critiques à Genève.',
      content: `<p>Au terme de cinq jours de négociations à huis clos au Palais des Nations à Genève, les délégations de 38 économies ont annoncé un protocole contraignant pour le commerce des minerais indispensables à la transition énergétique. Le traité fixe des critères unifiés de traçabilité carbone, de gestion de l’eau et de conformité sociale sur toute la chaîne de raffinage.</p>
<p>Pour les pays disposant d’importantes réserves — notamment le Brésil, le Chili et l’Australie — le texte prévoit des incitations douanières afin qu’une part du traitement industriel soit réalisée sur place, limitant la concentration exclusive dans les pôles asiatiques.</p>
<h2>Reconfiguration géopolitique</h2>
<p>Les diplomates européens ont qualifié ce document d’avancée multilatérale la plus concrète dans le domaine industriel depuis l’Accord de Paris. Sa mise en œuvre débutera l’an prochain avec des chambres de compensation numériques pour les certificats d’origine.</p>`,
    },
  },
  'art-computacao-quantica-criptografia': {
    it: {
      title: 'I laboratori accelerano la migrazione alla crittografia post-quantistica nelle reti finanziarie e statali',
      subtitle: 'Nuovi processori criogenici raggiungono livelli inediti di stabilità logica, spingendo le banche centrali ad anticipare i piani di sicurezza.',
      excerpt: 'Gli esperti spiegano come gli algoritmi resistenti al calcolo quantistico vengano integrati senza interrompere i pagamenti istantanei.',
      coverCaption: 'Struttura criogenica di un processore quantistico sperimentale in un laboratorio di fisica applicata.',
      content: `<p>I recenti progressi nella correzione degli errori dei processori quantistici criogenici hanno portato la crittografia post-quantistica dal laboratorio accademico al cuore dell’agenda di sicurezza nazionale e finanziaria. Negli ultimi dodici mesi, consorzi bancari e operatori delle telecomunicazioni hanno avviato test su larga scala dei nuovi standard matematici internazionali.</p>
<p>La sfida tecnica non consiste soltanto nel proteggere le comunicazioni future, ma nel neutralizzare la strategia nota come «raccogli ora, decifra dopo», in cui dati sensibili intercettati oggi vengono archiviati in attesa di una potenza di calcolo capace di violare le chiavi attuali.</p>
<h2>Impatto sulle infrastrutture critiche</h2>
<p>In Brasile, gruppi tecnici legati al sistema dei pagamenti istantanei e alle reti di trasmissione elettrica gestiscono già ambienti ibridi di validazione crittografica, combinando chiavi classiche e algoritmi basati su reticoli.</p>`,
    },
    en: {
      title: 'Labs accelerate migration to post-quantum cryptography across financial and state networks',
      subtitle: 'New cryogenic processors hit unprecedented logical stability milestones, prompting central banks to move up data-security timelines.',
      excerpt: 'Specialists explain how quantum-resistant algorithms are being woven into real-time payment rails without service disruption.',
      coverCaption: 'Cryogenic assembly of an experimental quantum processor inside an applied physics laboratory.',
      content: `<p>Recent breakthroughs in error correction across cryogenic quantum processors have moved post-quantum cryptography out of academic journals and straight onto the top of national security and financial stability agendas. Over the past twelve months, banking consortia and telecom carriers have launched live-scale trials of newly standardized international mathematical protocols.</p>
<p>The engineering challenge goes beyond securing future transmissions: it must neutralize the "harvest now, decrypt later" threat, in which sensitive traffic intercepted today is stored until quantum hardware becomes capable of breaking legacy keys.</p>
<h2>Impact on critical infrastructure</h2>
<p>In Brazil, engineering teams supporting instant-payment networks and high-voltage power grids are already operating hybrid cryptographic validation layers combining classical keys with lattice-based algorithms.</p>`,
    },
    fr: {
      title: 'Les laboratoires accélèrent la migration vers la cryptographie post-quantique des réseaux financiers et publics',
      subtitle: 'De nouveaux processeurs cryogéniques atteignent une stabilité logique inédite, incitant les banques centrales à avancer leurs calendriers de protection.',
      excerpt: 'Les experts expliquent comment des algorithmes résistants au calcul quantique s’intègrent sans interrompre les paiements instantanés.',
      coverCaption: 'Structure cryogénique d’un processeur quantique expérimental dans un laboratoire de physique appliquée.',
      content: `<p>Les récents progrès dans la correction d’erreurs des processeurs quantiques cryogéniques ont propulsé la cryptographie post-quantique de la recherche académique au cœur de la sécurité nationale et financière. Ces douze derniers mois, consortiums bancaires et opérateurs télécoms ont lancé des essais grandeur nature des nouveaux standards mathématiques internationaux.</p>
<p>Le défi technique ne se limite pas à sécuriser les échanges futurs : il vise à contrer la stratégie dite « collecter maintenant, déchiffrer plus tard », consistant à stocker des données interceptées aujourd’hui en attendant la puissance quantique capable de casser les clés actuelles.</p>
<h2>Impact sur les infrastructures critiques</h2>
<p>Au Brésil, des équipes techniques liées au système de paiements instantanés et aux réseaux électriques exploitent déjà des environnements hybrides associant clés classiques et algorithmes fondés sur les réseaux euclidiens.</p>`,
    },
  },
  'art-arquitetura-brutalista-bienal': {
    it: {
      title: 'Una retrospettiva a San Paolo rilegge l’eredità del brutalismo e il suo rapporto con lo spazio pubblico',
      subtitle: 'La mostra riunisce oltre 140 plastici originali, disegni tecnici e fotografie restaurate di padiglioni costruiti tra il 1958 e il 1982.',
      excerpt: 'La curatela propone uno sguardo contemporaneo sul cemento a vista come linguaggio di permanenza democratica e integrazione urbana.',
      coverCaption: 'Padiglione espositivo a San Paolo durante l’anteprima della mostra di architettura e arte contemporanea.',
      content: `<p>Sotto la luce zenitale filtrata dai lucernari in cemento, la nuova retrospettiva dedicata alla scuola brutalista paulista invita il visitatore a rallentare e osservare la città alla scala della struttura. Lungi dal trattare il movimento come una reliquia estetica del Novecento, l’esposizione indaga come grandi luci libere e ampie rampe continuino a plasmare la vita civica nelle metropoli brasiliane.</p>
<p>Tra tavole originali su carta lucida e scatti inediti di medio formato, emerge la precisione artigianale con cui ingegneri e architetti risolvevano illuminazione naturale e ventilazione incrociata senza ricorrere a impianti meccanici energivori.</p>
<h2>Dialogo con l’arte contemporanea</h2>
<p>Nell’ala principale, monumentali opere su carboncino e lino dialogano con le trame delle casseforme in legno impresse nel calcestruzzo, ribadendo l’attualità di un’architettura che non nasconde né i suoi materiali né la sua funzione pubblica.</p>`,
    },
    en: {
      title: 'São Paulo retrospective revisits brutalism’s legacy and its bond with civic public space',
      subtitle: 'Exhibition gathers over 140 original scale models, blueprints, and restored photographs of cultural pavilions built between 1958 and 1982.',
      excerpt: 'Curators offer a contemporary reading of exposed concrete as an architectural grammar of democratic permanence and urban openness.',
      coverCaption: 'Exhibition pavilion in São Paulo during the preview of the architecture and contemporary art show.',
      content: `<p>Under zenithal daylight filtered through concrete skylights, a sweeping new retrospective devoted to São Paulo’s brutalist school invites visitors to slow down and read the city through structure. Far from framing the movement as a twentieth-century relic, the show examines how sweeping spans and generous ramps continue to anchor civic life across Brazilian metropolises.</p>
<p>Displayed alongside original vellum drawings and rare medium-format prints is the quiet craftsmanship with which engineers and architects achieved natural lighting and cross-ventilation without energy-heavy mechanical systems.</p>
<h2>Dialogue with contemporary art</h2>
<p>In the main hall, monumental charcoal and linen works converse directly with timber-grain textures cast into the raw concrete, underscoring the vitality of an architecture that conceals neither its materials nor its public purpose.</p>`,
    },
    fr: {
      title: 'Une rétrospective à São Paulo revisite l’héritage du brutalisme et son lien avec l’espace public',
      subtitle: 'L’exposition réunit plus de 140 maquettes originales, plans techniques et photographies restaurées de pavillons construits entre 1958 et 1982.',
      excerpt: 'Le commissariat propose un regard contemporain sur le béton brut comme langage de permanence démocratique et d’intégration urbaine.',
      coverCaption: 'Pavillon d’exposition à São Paulo lors du vernissage de la rétrospective d’architecture et d’art contemporain.',
      content: `<p>Sous la lumière zénithale filtrée par les verrières de béton, la nouvelle rétrospective consacrée à l’école brutaliste pauliste invite le visiteur à ralentir et à lire la ville à l’échelle de sa structure. Loin de figer le mouvement en relique du XXe siècle, le parcours montre comment de vastes portées et des rampes généreuses continuent de façonner la vie civique des métropoles brésiliennes.</p>
<p>Entre calques originaux et tirages moyen format inédits se révèle la maîtrise artisanale avec laquelle ingénieurs et architectes assuraient éclairage naturel et ventilation transversale sans recourir à des systèmes mécaniques énergivores.</p>
<h2>Dialogue avec l’art contemporain</h2>
<p>Dans la nef principale, des œuvres monumentales au fusain et sur lin répondent aux empreintes des coffrages bois sur le béton, rappelant l’actualité d’une architecture qui ne dissimule ni ses matériaux ni sa vocation publique.</p>`,
    },
  },
  'art-futebol-liga-fair-play': {
    it: {
      title: 'I club approvano il nuovo regolamento di fair play finanziario e il tetto al debito per il 2027',
      subtitle: 'Una revisione contabile indipendente verificherà monte ingaggi e garanzie bancarie prima di ogni finestra di mercato.',
      excerpt: 'La misura punta a ridurre gli squilibri competitivi e a rafforzare la credibilità commerciale dei diritti televisivi internazionali.',
      coverCaption: 'Gara notturna sotto la pioggia in una serata decisiva del campionato nazionale.',
      content: `<p>Sotto una pioggia battente sugli spalti e dopo serrati confronti dirigenziali, il consiglio tecnico delle principali serie del calcio nazionale ha approvato il primo regolamento unificato di sostenibilità finanziaria. Dalla prossima stagione, i club con stipendi arretrati oltre i trenta giorni o pendenze fiscali non regolarizzate subiranno il blocco automatico del tesseramento di nuovi giocatori.</p>
<p>Il modello si ispira alle regole di governance consolidate nei grandi campionati europei, adattate all’assetto giuridico delle società calcistiche e delle associazioni sportive tradizionali.</p>
<h2>Effetti dentro il rettangolo di gioco</h2>
<p>I direttori sportivi ritengono che la norma valorizzerà i vivai e l’impiego dei reparti di data analytics nello scouting, sostituendo gli acquisti speculativi con una programmazione pluriennale della rosa.</p>`,
    },
    en: {
      title: 'Clubs approve new financial fair play framework and debt ceiling for 2027 season',
      subtitle: 'Independent auditors will verify club payrolls and bank guarantees ahead of each seasonal player registration window.',
      excerpt: 'The overhaul seeks to narrow competitive disparities and strengthen the commercial appeal of international broadcast rights.',
      coverCaption: 'Rain-soaked night fixture on a decisive matchday in the national championship.',
      content: `<p>Amid heavy rain in the stands and intense boardroom negotiations, the technical council of the country’s top football divisions approved the league’s first unified financial sustainability code. Beginning next season, clubs carrying wage arrears past thirty days or unresolved tax liabilities will face automatic blocks on registering new signings.</p>
<p>The blueprint draws on governance standards established across major European leagues, tailored to the legal structure of both corporate football clubs and traditional member associations.</p>
<h2>Impact on the pitch</h2>
<p>Sporting directors expect the rules to boost academy pathways and data-driven recruitment departments, replacing speculative transfer splurges with multi-year squad planning.</p>`,
    },
    fr: {
      title: 'Les clubs adoptent un nouveau règlement de fair-play financier et un plafond d’endettement pour 2027',
      subtitle: 'Un audit indépendant contrôlera masses salariales et garanties bancaires avant chaque fenêtre d’enregistrement de la saison.',
      excerpt: 'La réforme vise à réduire les écarts compétitifs et à renforcer la crédibilité commerciale des droits TV internationaux.',
      coverCaption: 'Match nocturne sous la pluie lors d’une journée décisive du championnat national.',
      content: `<p>Sous une pluie battante dans les tribunes et après d’âpres discussions en coulisses, le conseil technique des principales divisions du football national a adopté le premier règlement unifié de viabilité financière. Dès la saison prochaine, les clubs accusant plus de trente jours de retard de salaire ou des dettes fiscales non apurées verront l’homologation de nouvelles recrues automatiquement suspendue.</p>
<p>Le texte s’inspire des modèles de gouvernance éprouvés dans les grands championnats européens, adaptés au cadre juridique des sociétés sportives et des associations traditionnelles.</p>
<h2>Conséquences sur le terrain</h2>
<p>Les directeurs sportifs estiment que la mesure valorisera les centres de formation et les cellules d’analyse de données dans le recrutement, en substituant une planification pluriannuelle aux achats spéculatifs.</p>`,
    },
  },
  'art-brasil-corredores-ferroviarios': {
    it: {
      title: 'I nuovi corridoi ferroviari nel Centro-Ovest riducono del 28% il costo logistico dei cereali verso i porti',
      subtitle: 'L’integrazione tra terminal intermodali e linee ad alta capacità trasforma la mappa dell’export agricolo e abbatte le emissioni stradali.',
      excerpt: 'Un’analisi esclusiva mostra l’avanzamento dei cantieri nel Mato Grosso e nel Goiás e il calendario delle prossime aste di concessione.',
      coverCaption: '',
      content: `<p>L’entrata in funzione di tre nuovi terminal intermodali lungo l’asse Centro-Ovest–Sud-Est sta già modificando in modo misurabile la matrice logistica dell’agroindustria brasiliana. I dati raccolti presso gli operatori portuali indicano una riduzione media del 28% del costo per tonnellata trasportata sulle tratte integrate nella rete ferroviaria a scartamento largo.</p>
<p>Oltre al guadagno diretto di competitività rispetto ai concorrenti nordamericani, la parziale sostituzione dei convogli stradali a lunga percorrenza con treni da 120 vagoni riduce i costi di manutenzione delle autostrade federali e taglia di oltre il 60% le emissioni di carbonio per chilometro utile.</p>`,
    },
    en: {
      title: 'New Center-West rail corridors cut grain logistics costs to port by 28%',
      subtitle: 'Integration of intermodal hubs and high-capacity freight lines reshapes agricultural export routes while curbing highway emissions.',
      excerpt: 'Exclusive survey tracks construction progress across Mato Grosso and Goiás and outlines the calendar for upcoming concession auctions.',
      coverCaption: '',
      content: `<p>The commissioning of three new rail-road intermodal terminals along the Center-West to Southeast corridor is already delivering measurable shifts in Brazil’s agribusiness logistics matrix. Figures compiled with port operators show an average 28% drop in freight cost per metric ton along routes linked to broad-gauge rail lines.</p>
<p>Beyond sharpening export competitiveness against North American rivals, shifting long-haul cargo from highway trucks to 120-car freight trains eases wear on federal roads and lowers carbon emissions per useful kilometer by more than 60%.</p>`,
    },
    fr: {
      title: 'De nouveaux corridors ferroviaires dans le Centre-Ouest réduisent de 28 % le coût logistique des céréales vers le port',
      subtitle: 'L’interconnexion des terminaux intermodaux et des lignes à haute capacité transforme la carte des exportations agricoles et réduit les émissions.',
      excerpt: 'Une enquête exclusive retrace l’avancement des chantiers au Mato Grosso et au Goiás ainsi que le calendrier des prochaines concessions.',
      coverCaption: '',
      content: `<p>La mise en service de trois nouveaux terminaux rail-route sur l’axe Centre-Ouest–Sud-Est modifie déjà de manière mesurable la logistique de l’agro-industrie brésilienne. Les données consolidées auprès des opérateurs portuaires révèlent une baisse moyenne de 28 % du fret à la tonne sur les tronçons reliés au réseau ferroviaire à voie large.</p>
<p>Au-delà du gain direct de compétitivité face aux concurrents nord-américains, le report d’une partie des trajets routiers longue distance vers des convois de 120 wagons allège l’entretien des axes fédéraux et réduit de plus de 60 % les émissions de carbone par kilomètre utile.</p>`,
    },
  },
  'art-opiniao-imprensa-instituicoes': {
    it: {
      title: 'Editoriale: L’accuratezza dei fatti come infrastruttura democratica nell’era della velocità algoritmica',
      subtitle: 'Perché le redazioni indipendenti devono investire di più nel giornalismo sul campo, nella trasparenza documentale e nel tempo di lettura.',
      excerpt: 'In un ecosistema saturo di titoli reattivi, l’autorevolezza giornalistica nasce dalla verifica paziente e dal rispetto per l’intelligenza del lettore.',
      coverCaption: '',
      content: `<p>Viviamo un paradosso informativo: non è mai circolata una mole così vasta di dati in tempo reale, eppure raramente è stato così difficile distinguere un fatto verificato da un’illazione affrettata. La corsa ai clic ha trasformato parte della sfera digitale in una camera dell’eco in cui la velocità ha sostituito la sostanza.</p>
<p>Il compito di un giornale di riferimento non è competere con il rumore istantaneo delle piattaforme social, ma offrire contesto, gerarchia e responsabilità. Ogni affermazione pubblicata porta con sé il peso di fonti incrociate, documenti primari e un contraddittorio leale.</p>
<blockquote>Informare con rigore richiede il coraggio di pubblicare più tardi quando l’inchiesta non è ancora matura — e la fermezza di sostenere i fatti quando contrariano interessi momentanei.</blockquote>
<p>È su questo patto editoriale che <strong>Capitan Mazzeo</strong> costruisce la propria copertura quotidiana: meno rumore, più profondità.</p>`,
    },
    en: {
      title: 'Editorial: Factual precision as democratic infrastructure in the age of algorithmic speed',
      subtitle: 'Why independent newsrooms must invest more deeply in field reporting, documentary transparency, and unhurried reading.',
      excerpt: 'In a media landscape saturated with reactive headlines, journalistic authority stems from patient verification and respect for the reader.',
      coverCaption: '',
      content: `<p>We live in an information paradox: never has so much real-time data circulated globally, yet rarely has it been harder to separate a verified fact from a hasty inference. The race for clicks has turned much of the digital public square into an echo chamber where speed has displaced substance.</p>
<p>The duty of a paper of record is not to outshout the instant noise of social feeds, but to provide context, hierarchy, and accountability. Every published claim rests on cross-checked sources, primary records, and fair right of reply.</p>
<blockquote>Reporting with rigor requires the courage to publish later when verification is incomplete — and the resolve to stand by the facts when they inconvenience the powerful.</blockquote>
<p>Under that editorial commitment, <strong>Capitan Mazzeo</strong> shapes its daily coverage: less noise, deeper clarity.</p>`,
    },
    fr: {
      title: 'Éditorial : La précision factuelle comme infrastructure démocratique à l’ère de la vitesse algorithmique',
      subtitle: 'Pourquoi les rédactions indépendantes doivent investir davantage dans le reportage de terrain, la transparence documentaire et le temps de lecture.',
      excerpt: 'Dans un écosystème saturé de titres réactifs, l’autorité journalistique naît de la vérification patiente et du respect dû au lecteur.',
      coverCaption: '',
      content: `<p>Nous vivons un paradoxe informationnel : jamais autant de données en temps réel n’ont circulé, et rarement il n’a été aussi difficile de distinguer un fait vérifié d’une déduction hâtive. La course aux clics a transformé une partie de l’espace numérique en caisse de résonance où la vitesse a supplanté le fond.</p>
<p>Le rôle d’un journal de référence n’est pas de rivaliser avec le bruit instantané des plateformes sociales, mais d’offrir du contexte, de la hiérarchie et de la responsabilité. Chaque affirmation publiée engage des sources recoupées, des documents primaires et un débat contradictoire honnête.</p>
<blockquote>Informer avec rigueur exige le courage de publier plus tard lorsque l’enquête n’est pas encore mûre — et la fermeté de maintenir le fait lorsqu’il dérange des intérêts passagers.</blockquote>
<p>C’est sur cet engagement éditorial que <strong>Capitan Mazzeo</strong> bâtit sa couverture quotidienne : moins de bruit, plus de profondeur.</p>`,
    },
  },
};

export function applyStaticArticleTranslation(
  article: Article,
  lang: LanguageCode,
  dynamicCache?: Record<string, ArticleLocalizedFields>
): Article {
  const translatedCategoryName = translateCategoryName(
    article.categorySlug,
    article.categoryName,
    lang
  );
  const translatedAuthorRole = translateAuthorRole(
    article.authorId,
    article.authorRole,
    lang
  );

  if (lang === 'pt-BR') {
    return article;
  }

  const staticEntry = STATIC_ARTICLE_TRANSLATIONS[article.id]?.[lang];
  const dynamicEntry = dynamicCache?.[`${article.id}:${lang}`];
  const localized = staticEntry || dynamicEntry;

  if (!localized) {
    return {
      ...article,
      categoryName: translatedCategoryName,
      authorRole: translatedAuthorRole,
    };
  }

  return {
    ...article,
    title: localized.title || article.title,
    subtitle: localized.subtitle || article.subtitle,
    excerpt: localized.excerpt || article.excerpt,
    content: localized.content || article.content,
    coverCaption: localized.coverCaption ?? article.coverCaption,
    categoryName: translatedCategoryName,
    authorRole: translatedAuthorRole,
  };
}
