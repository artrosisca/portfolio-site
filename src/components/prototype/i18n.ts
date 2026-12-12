// Bilingual content layer (PT-BR / EN) for the portfolio and project case studies.
// Checks at Astro build time whether public/arthur_resume_en.pdf exists; while absent, English pages
// fall back cleanly to the PT-BR PDF labeled honestly so there is never a broken link.
import { PROFILE, ABOUT, STACK, LANGUAGES, JOBS, EDUCATION, TCC, SOMA, SMALL, CARDS, PROJECTS } from './content';
import D from './tcc-trilhas.json';

export type Lang = 'pt' | 'en';

export const HAS_EN_CV = Object.keys(import.meta.glob('../../../public/arthur_resume_en.pdf')).length > 0;
export const CV_PT = '/arthur_resume_pt-br.pdf';
export const CV_EN = HAS_EN_CV ? '/arthur_resume_en.pdf' : CV_PT;

export const ROUTES = {
  pt: { home: '/', soma: '/projetos/soma/', tcc: '/projetos/tcc/' },
  en: { home: '/en/', soma: '/en/projects/soma/', tcc: '/en/projects/tcc/' },
} as const;

export const altPath = (pathname: string): { lang: Lang; href: string } => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/en') return { lang: 'pt', href: '/' };
  if (clean === '/en/projects/soma') return { lang: 'pt', href: '/projetos/soma/' };
  if (clean === '/en/projects/tcc') return { lang: 'pt', href: '/projetos/tcc/' };
  if (clean === '/projetos/soma') return { lang: 'en', href: '/en/projects/soma/' };
  if (clean === '/projetos/tcc') return { lang: 'en', href: '/en/projects/tcc/' };
  return { lang: 'en', href: '/en/' };
};

export function getCopy(lang: Lang) {
  const en = lang === 'en';
  const r = ROUTES[lang];
  const cvHref = en ? CV_EN : CV_PT;
  const cvLabel = en ? (HAS_EN_CV ? 'Resume PDF' : 'Resume PDF (PT-BR)') : 'Currículo PDF';
  const cvMeta = en ? (HAS_EN_CV ? 'EN · updated Dec 2026' : 'PT-BR · EN PDF coming soon') : 'PT-BR · atualizado dez 2026';

  const sections = en
    ? {
        sobre: { id: 'about', num: '01', label: 'About', heading: 'Who I am' },
        experiencia: { id: 'experience', num: '02', label: 'Experience', heading: 'Where I worked' },
        projetos: { id: 'projects', num: '03', label: 'Projects', heading: 'What I built' },
        contato: { id: 'contact', num: '04', label: 'Contact', heading: "Let's talk" },
      }
    : {
        sobre: { id: 'sobre', num: '01', label: 'Sobre', heading: 'Quem eu sou' },
        experiencia: { id: 'experiencia', num: '02', label: 'Experiência', heading: 'Onde trabalhei' },
        projetos: { id: 'projetos', num: '03', label: 'Projetos', heading: 'O que construí' },
        contato: { id: 'contato', num: '04', label: 'Contato', heading: 'Vamos conversar' },
      };

  const nav = [
    { num: sections.sobre.num, id: sections.sobre.id, label: sections.sobre.label, href: `#${sections.sobre.id}` },
    { num: sections.experiencia.num, id: sections.experiencia.id, label: sections.experiencia.label, href: `#${sections.experiencia.id}` },
    { num: sections.projetos.num, id: sections.projetos.id, label: sections.projetos.label, href: `#${sections.projetos.id}` },
    { num: sections.contato.num, id: sections.contato.id, label: sections.contato.label, href: `#${sections.contato.id}` },
  ];

  const profile = {
    ...PROFILE,
    cv: cvHref,
    cvLabel,
    cvMeta,
    role: en ? 'Full-Stack & Data Developer' : PROFILE.role,
    roleLines: en ? (['Full-Stack &', 'Data Developer'] as const) : (['Desenvolvedor', 'Full-Stack & Dados'] as const),
    roleAltLines: en ? (['From UI to', 'the database'] as const) : (['Da interface ao', 'banco de dados'] as const),
    lede: en
      ? 'I build complete web systems: the interface people use and the data behind it.'
      : PROFILE.lede,
    location: en ? 'Pederneiras, SP · Brazil' : PROFILE.location,
    locationShort: PROFILE.location,
    availability: en ? 'remote or hybrid' : PROFILE.availability,
    languagesShort: en ? 'Portuguese (native) · English' : 'Português nativo · Inglês',
    languagesLevel: 'C1',
    languagesFull: en ? 'Advanced English (C1) · Native Portuguese' : LANGUAGES,
  };

  const about = en
    ? [
        'B.S. in Computer Science from UTFPR. I like working end to end — from database modeling to the final interface — as in my thesis, where I processed 37 million city-bus GPS readings.',
      ]
    : [
        'Formado em Ciência da Computação pela UTFPR. Gosto de resolver problemas de ponta a ponta — da modelagem do banco à interface final — como no meu TCC, em que processei 37 milhões de leituras de GPS de ônibus.',
      ];

  const stack = en
    ? [
        { group: 'Front-end', items: STACK[0].items, prod: 'Vue (Soma) · Angular (Onikode) · React + Deck.gl (Thesis)' },
        { group: 'Back-end & APIs', items: ['PHP (Laravel)', 'Python (FastAPI)', 'REST APIs', 'Webhooks'], prod: 'Laravel + webhooks (Soma) · FastAPI + SSE (Thesis)' },
        { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'SQL', 'Relational modeling'], prod: 'Relational schemas, migrations, settlement queries & SQL ETL' },
        { group: 'Tools', items: STACK[3].items, prod: 'Git, reviewed PRs, Docker, Linux, Pytest & Postman' },
      ]
    : [
        { group: STACK[0].group, items: STACK[0].items, prod: 'Vue (Soma) · Angular (Onikode) · React + Deck.gl (TCC)' },
        { group: STACK[1].group, items: STACK[1].items, prod: 'Laravel + webhooks (Soma) · FastAPI + SSE (TCC)' },
        { group: STACK[2].group, items: STACK[2].items, prod: 'Modelagem relacional, migrações, repasse e ETL em SQL' },
        { group: STACK[3].group, items: STACK[3].items, prod: 'Git, PRs revisados, Docker, Linux, Pytest e Postman' },
      ];

  const jobs = en
    ? [
        {
          ...JOBS[0],
          role: 'Full-Stack Developer (intern)',
          when: 'Jun 2026 — present',
          lead: 'Built the sales pipeline and client-onboarding flow of the platform.',
          rest: 'Integrated billing and e-signature through webhooks and migrated the data from the legacy CRM.',
          stack: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL', 'REST APIs & webhooks'],
          flow: 'pipeline → PDF proposal → ZapSign → onboarding → settlement',
          now: true,
        },
        {
          ...JOBS[1],
          role: 'Front-End Developer (intern)',
          when: 'Mar — Jul 2025',
          lead: 'Built responsive Angular screens backed by REST APIs.',
          rest: 'Aligned API contracts closely with the back-end team so UI and data matched end to end inside a remote agile squad.',
          stack: ['Angular', 'TypeScript', 'REST APIs', 'Jira', 'Git & Bitbucket'],
          flow: 'API contract → Angular components → agile delivery',
          now: false,
        },
      ]
    : JOBS.map((j) => ({
        ...j,
        flow: j.short === 'Soma'
          ? 'funil → proposta PDF → ZapSign → projeto → repasse'
          : 'contrato de API → componentes Angular → entrega',
        now: j.to === null,
      }));

  const education = en
    ? [
        { ...EDUCATION[0], title: 'B.S. in Computer Science', when: '2022 — 2026' },
        { ...EDUCATION[1], title: 'Associate Data Engineer', when: 'Dec 2025' },
      ]
    : EDUCATION;

  const projects = en
    ? [
        {
          ...PROJECTS[0],
          meta: 'At work · Soma Tecnologia · 2026',
          title: 'Soma: sales, onboarding, and settlements in one platform',
          line: 'A client crosses the company without anyone retyping data: from negotiation to onboarding and monthly franchisee payouts.',
          href: r.soma,
          cta: 'Read the full story',
          privateNote: 'Proprietary company code',
        },
        {
          ...PROJECTS[1],
          name: 'Thesis',
          meta: 'University · B.S. Thesis · UTFPR · 2026',
          title: 'Curitiba public transit audit',
          line: 'Curitiba buses drawn from GPS data I collected, tracing the pipeline all the way to trips an inspector should review.',
          href: r.tcc,
          cta: 'Read the full story',
        },
        {
          ...PROJECTS[2],
          name: 'IDSS Monitor',
          meta: 'MEI-U Challenge · UTFPR × Unimed · 2026',
          title: 'Unimed healthcare quality monitor (IDSS)',
          line: 'Validates claims and beneficiary records against ANS rules before submission and models how each indicator affects the score.',
          note: 'Private repository (challenge GitLab)',
          method: 'FastAPI · SQL Server · ANS rules · Recharts',
        },
        {
          ...PROJECTS[3],
          name: 'Chronic disease risk',
          meta: 'Outreach · UTFPR × Unimed · 2025',
          title: 'Chronic disease risk prediction',
          line: 'Models that cluster beneficiaries and surface higher chronic-disease risk, with charts built for the clinical team.',
          cta: 'View code',
          method: 'pandas · K-Means · Random Forest',
        },
        {
          ...PROJECTS[4],
          name: 'Data warehouse',
          meta: 'Study project · 2026',
          title: 'Sales data warehouse',
          line: 'Combined raw CRM and ERP sales sources into layered analytical tables with automated quality checks at each stage.',
          cta: 'View code',
          method: 'SQL Server · T-SQL · Bronze → Gold',
        },
      ]
    : PROJECTS.map((p) => ({
        ...p,
        privateNote: p.slug === 'soma' ? 'Código privado da empresa' : undefined,
        method:
          p.slug === 'idss' ? 'FastAPI · SQL Server · ANS · Recharts'
            : p.slug === 'dcnt' ? 'pandas · K-Means · Random Forest'
            : p.slug === 'dw' ? 'SQL Server · T-SQL · Bronze → Gold'
            : undefined,
      }));

  const somaNotes = en
    ? [
        { pos: 'left-3 top-3', k: '01 / PROPOSAL', v: 'PDF generated straight from deal items — zero retyping.' },
        { pos: 'right-3 top-1/2 -translate-y-1/2', k: '02 / ZAPSIGN', v: 'Signed contract opens the onboarding project automatically.' },
        { pos: 'left-3 bottom-3', k: '03 / ASAAS', v: 'Webhook payments close each franchisee’s monthly settlement.' },
      ]
    : [
        { pos: 'left-3 top-3', k: '01 / PROPOSTA', v: 'PDF montado direto dos itens da negociação, sem redigitar.' },
        { pos: 'right-3 top-1/2 -translate-y-1/2', k: '02 / ZAPSIGN', v: 'Contrato assinado dispara o projeto de implantação sozinho.' },
        { pos: 'left-3 bottom-3', k: '03 / ASAAS', v: 'Pagamentos via webhook fecham o repasse mensal do franqueado.' },
      ];

  const tccNote = en
    ? { k: 'LINE 050 · BUS JB609', v: '24/7 collection → HMM map matching → PCHIP interpolation → XES.' }
    : { k: 'LINHA 050 · ÔNIBUS JB609', v: 'Coleta 24/7 → map matching HMM → interpolação PCHIP → XES.' };
  // the covers' captions (round 89, Arthur: "01 / 06" and "4h00 → 7h00" read as a count and as an event's time):
  // what the picture is, then what the data is
  const tccDate = en
    ? new Date(`${D.day}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : D.day.split('-').reverse().join('/');
  const plates = en
    ? {
        soma: { k: 'Sales pipeline', v: 'a deal moves to Closing', data: 'fictional data', alt: 'Screen recording: a deal is dragged to the Closing stage, the system asks only for the payment method, and the deal lands in Closing. Fictional data.', pause: ['Pause the recording', 'Resume the recording'] },
        tcc: { k: 'Bus GPS', v: `${tccDate}, 4 to 7 a.m.`, data: 'real URBS data', pause: ['Pause bus animation', 'Resume bus animation'] },
        pauseText: ['Pause', 'Play'],
      }
    : {
        soma: { k: 'Funil de vendas', v: 'a venda passa para Fechamento', data: 'dados fictícios', alt: 'Gravação da tela: uma negociação é arrastada para Fechamento, o sistema pede só a forma de pagamento e a negociação entra em Fechamento. Dados fictícios.', pause: ['Pausar a gravação', 'Continuar a gravação'] },
        tcc: { k: 'GPS dos ônibus', v: `${tccDate}, das 4h às 7h`, data: 'dados reais da URBS', pause: ['Pausar a animação dos ônibus', 'Continuar a animação dos ônibus'] },
        // round 90: the pause button sits under the picture, with a short visible word (the long one is its name)
        pauseText: ['Pausar', 'Continuar'],
      };
  const tccMapAlt = en
    ? 'Animation: Curitiba buses running before dawn, each leaving a GPS trail across the map.'
    : CARDS.tcc.alt;

  const somaStory = en
    ? {
        role: 'Full-Stack Developer (intern) · 2026',
        title: 'Soma: sales, onboarding, and settlements in one platform',
        lede: 'A platform that follows a client from sales to onboarding and calculates franchisee settlements. I built these three areas and the automated handoff between them.',
        steps: [
          { k: 'Sales pipeline', v: 'Each stage requires only what is needed to move forward. To close, only the billing method was missing.', corner: SOMA.journey.steps[0].corner },
          { k: 'Inside the deal', v: 'Products, pricing, and the complete timeline of everything that happened live in one place.', corner: SOMA.journey.steps[1].corner },
          { k: 'Proposal', v: 'The PDF proposal is generated from the same data. Nobody retypes anything.', corner: SOMA.journey.steps[2].corner, moves: SOMA.journey.steps[2].moves },
          { k: 'Sale closed', v: 'Marked as won: the system opens the onboarding project automatically and dispatches the contract for e-signature.', corner: SOMA.journey.steps[3].corner, moves: SOMA.journey.steps[3].moves },
          { k: 'Onboarding', v: 'The project starts with stages, tasks, and the proposal already attached. The contract was already sent at close.', corner: SOMA.journey.steps[4].corner, moves: SOMA.journey.steps[4].moves },
          { k: 'Kickoff', v: 'The team starts the project and tracks onboarding step by step.', corner: SOMA.journey.steps[5].corner },
        ],
        groups: [
          { label: 'Sell', steps: [1, 2, 3] },
          { label: 'Onboard', steps: [4, 5, 6] },
        ],
        repasseLabel: 'Settle',
        repasseLine: 'And once client payments arrive, the system automatically calculates each franchisee’s monthly payout.',
        callouts: [
          { ...SOMA.flow.callouts[0], title: 'Only missing: billing method' },
          { ...SOMA.flow.callouts[1], title: 'In Closing', check: 'billing method: bank slip' },
          { ...SOMA.flow.callouts[2], title: 'Pricing & products', check: 'feeds straight into the proposal' },
          { ...SOMA.flow.callouts[3], title: 'Deal timeline', check: 'stages, notes & tasks' },
          { ...SOMA.flow.callouts[4], title: 'Proposal pre-filled', check: 'directly from the deal' },
          { ...SOMA.flow.callouts[5], title: 'PDF attached', check: 'logged in the deal history' },
          { ...SOMA.flow.callouts[6], title: 'New project', check: 'opened by the sale' },
          { ...SOMA.flow.callouts[7], title: 'Tasks created', check: 'from the Standard Onboarding template' },
          { ...SOMA.flow.callouts[8], title: 'Proposal attached', check: 'carried over from sales' },
          { ...SOMA.flow.callouts[9], title: 'T01 in progress', check: 'deadline and dates populated' },
        ],
        stills: [
          { src: SOMA.flow.stills[0].src, alt: 'Deal dragged to Closing: the system asks only for the monthly payment method' },
          { src: SOMA.flow.stills[1].src, alt: 'Inside the deal: pricing, products, and full timeline' },
          { src: SOMA.flow.stills[2].src, alt: 'Commercial PDF proposal generated and attached to deal history' },
          { src: SOMA.flow.stills[3].src, alt: 'Sale confirmed: proposal moves to the new onboarding project and contract goes for e-signature' },
          { src: SOMA.flow.stills[4].src, alt: 'Onboarding project opened automatically by the sale, with the proposal in attachments' },
          { src: SOMA.flow.stills[5].src, alt: 'Onboarding started: first task is underway with title, due date, and timeline' },
        ],
        fictional: 'fictional data',
        posterAlt: 'The sales pipeline: the deals in each stage, from new lead to closing. Fictional data.',
        zoom: 'Zoom',
        close: 'Close',
        dragHint: 'Drag sideways to view the full screen.',
        showRepasse: 'View franchisee settlement',
        hideRepasse: 'Hide settlement',
        repasseAlt: 'Franchisee panel: monthly settlement paid out, calculated from each client payment',
        repasseCap: 'Franchisee monthly dashboard: every incoming payment feeds the settlement, including onboarding commission. Fictional data.',
        private: 'Recorded in a local environment with fictional client names. Proprietary company code.',
        navAria: 'Flow stages',
        stepWord: 'Step',
      }
    : {
        role: SOMA.role,
        title: SOMA.title,
        lede: SOMA.journey.lede,
        steps: SOMA.journey.steps,
        groups: SOMA.journey.groups,
        repasseLabel: SOMA.journey.repasseLabel,
        repasseLine: SOMA.journey.repasseLine,
        callouts: SOMA.flow.callouts,
        stills: SOMA.flow.stills,
        fictional: 'dados fictícios',
        posterAlt: 'O funil de vendas: as negociações em cada etapa, do lead novo ao fechamento. Dados fictícios.',
        zoom: 'Ampliar',
        close: 'Fechar',
        dragHint: 'Arraste para os lados para ver a tela inteira.',
        showRepasse: 'Ver o repasse do franqueado',
        hideRepasse: 'Esconder o repasse',
        repasseAlt: 'Painel do franqueado: repasse do mês pago, calculado a partir dos pagamentos de cada cliente',
        repasseCap: 'Painel do franqueado no mês: cada pagamento recebido vira repasse, inclusive a comissão da implantação. Dados fictícios.',
        private: SOMA.private,
        navAria: 'Etapas do caminho',
        stepWord: 'Etapa',
      };

  const tccStory = en
    ? {
        role: 'Author · B.S. Thesis, UTFPR · 2026',
        title: 'Curitiba public transit audit',
        lede: 'A platform showing inspectors where a bus deviated from its route. I built the entire data journey: collected GPS from every city bus, stored it, cleaned it, and analyzed it.',
        steps: [
          { k: 'The city waking up', v: 'Each streak is a moving bus, drawn from GPS fixes I collected on {day}, from 4:00 to 7:00.', corner: 'bl' as const },
          { k: 'One route among all others', v: 'Line 050 (Interbairros V) runs from Terminal Fazendinha to Terminal Oficinas. Its buses are in amber; the grey line is the official route.', corner: 'bl' as const },
          { k: 'One bus, stop by stop', v: 'Following bus {bus}. Each stop lights up as the bus passes it, even between two GPS readings.', corner: 'bl' as const },
          { k: 'Where the bus left its route', v: 'GPS goes dark for {gapMin} minutes. When it returns, the bus is off route by up to {maxKm}, and URBS itself flags it “off route”.', corner: 'bl' as const },
          { k: 'What reaches the inspector', v: 'GPS confirms every stop through stop {lastPassed}. After that, {stopsNoPass} have no passage. Because GPS can drop out too, it’s not an accusation — it’s a trip worth reviewing.', corner: 'bl' as const },
          { k: 'Every fix on the right street', tag: 'map matching', v: 'From {mmFrom} to {mmTo}, bus {bus} sent {mmN} positions. Connected by straight lines, they cut corners. Map matching snaps each reading onto the actual street.', corner: 'bl' as const },
          { k: 'A timestamp for every stop', tag: 'interpolation', v: 'A GPS reading rarely lands right on a stop. Its time is estimated from readings before and after by distance traveled. Solid: reading within 100 m. Hollow: estimated.', corner: 'bl' as const },
          { k: 'How long each stretch takes', tag: 'mean time', v: 'Across {weekTrips} weekly trips in this direction, each stop-to-stop stretch gets a mean duration. The slowest leaves {slowFrom}: {slowMin} min. Stops 1–41 average {wholeMean} min; {bus} took {wholeHero}.', corner: 'bl' as const },
        ],
        groups: [
          { label: 'City', steps: [1] },
          { label: 'Bus', steps: [2, 3] },
          { label: 'Detour', steps: [4, 5] },
          { label: 'Method', steps: [6, 7, 8] },
        ],
        railEnd: 'Finding',
        achadoLabel: 'The finding',
        achadoTitle: 'A trip for the inspector to review',
        achadoHow: 'How I found it: cross-referenced URBS’s own off-route flag with each reading’s distance to the official corridor.',
        platformLine: 'To inspect the results, I built a web platform: a FastAPI back-end and a React + Deck.gl map interface.',
        chapters: [
          { at: 0, label: 'Daily audit' },
          { at: 6.1, label: 'Conformance' },
          { at: 11.1, label: 'Where the line slows' },
          { at: 17.4, label: 'Replay map' },
          { at: 35.1, label: 'Process map' },
        ],
        realData: 'real URBS GPS data',
        showVideo: 'Watch the platform walkthrough',
        hideVideo: 'Hide video',
        videoLabel: 'Walkthrough recording of the five screens of the thesis audit platform',
        viewCode: 'View code →',
        navAria: 'Story stages',
        stepWord: 'Step',
        legend: {
          route: 'official route',
          bus: 'bus',
          off: 'off route',
          gap: 'no signal',
          fix: 'GPS reading',
          street: 'on street',
          near: 'nearby fix',
          est: 'estimated',
          ramp: 'mean time: fast → slow',
          few: 'fewer than',
          trips: 'trips',
          noPassStop: 'stop without passage',
        },
        factsLabels: {
          line: 'Route',
          bus: 'Bus',
          day: 'Day',
          off: 'Off route',
          urbs: 'URBS flag',
          before: 'Before that',
          noPass: 'No passage',
          at: 'to',
          upTo: 'up to',
          offFlag: '“off route” on',
          ofReadings: 'of',
          readings: 'readings',
          noSignal: 'min without GPS signal',
          dayLabel: 'Wed, Oct 7, 2026',
        },
        callouts: {
          busPrefix: 'Bus',
          passedAt: 'passed at',
          noSignal: 'No GPS signal',
          forMin: 'for 1 min',
          offRoute: 'Off route (URBS flag)',
          fromRoute: 'from official route',
          frozen: 'Position frozen for',
          backOnRoute: 'Back on route',
          noPassage: 'No passage',
          gpsFix: 'GPS reading',
          cutsCurve: 'Straight line cuts the bend',
          onStreet: 'Snapped to the street',
          readingAt: 'fix at',
          estBetween: 'estimated between',
          andWord: 'and',
          leaving: 'Leaving',
          avgMin: 'min avg',
        },
        words: ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
        stopsWord: 'stops',
        andTerminal: 'and',
        mapAriaPrefix: 'Curitiba GPS map drawn only from bus tracks',
        miniAriaPrefix: 'End of trip for bus',
      }
    : {
        role: TCC.role,
        title: TCC.title,
        lede: TCC.trilhas.lede,
        steps: TCC.trilhas.steps,
        groups: TCC.trilhas.groups,
        railEnd: TCC.trilhas.railEnd,
        achadoLabel: TCC.trilhas.achadoLabel,
        achadoTitle: TCC.trilhas.achadoTitle,
        achadoHow: TCC.trilhas.achadoHow,
        platformLine: TCC.platformLine,
        chapters: TCC.platform.chapters,
        realData: 'dados reais da URBS', // as on the home's cover (round 90: the step nav needs the room)
        showVideo: 'Ver a plataforma em vídeo',
        hideVideo: 'Esconder o vídeo',
        videoLabel: 'Gravação das cinco telas da plataforma de auditoria do TCC',
        viewCode: 'Ver código →',
        navAria: 'Etapas da história',
        stepWord: 'Etapa',
        legend: {
          route: 'trajeto oficial',
          bus: 'ônibus',
          off: 'fora do trajeto',
          gap: 'sem sinal',
          fix: 'leitura de GPS',
          street: 'na rua',
          near: 'leitura perto',
          est: 'estimada',
          ramp: 'tempo médio: rápido → demorado',
          few: 'menos de',
          trips: 'viagens',
          noPassStop: 'parada sem passagem',
        },
        factsLabels: {
          line: 'Linha',
          bus: 'Ônibus',
          day: 'Dia',
          off: 'Fora do trajeto',
          urbs: 'Marcação da URBS',
          before: 'Antes disso',
          noPass: 'Sem passagem',
          at: 'às',
          upTo: 'até',
          offFlag: '“fora da rota” em',
          ofReadings: 'de',
          readings: 'leituras',
          noSignal: 'min sem sinal de GPS',
          dayLabel: null as string | null,
        },
        callouts: {
          busPrefix: 'Ônibus',
          passedAt: 'passou às',
          noSignal: 'Sem sinal de GPS',
          forMin: 'há 1 min',
          offRoute: 'Fora da rota, segundo a URBS',
          fromRoute: 'do trajeto',
          frozen: 'Posição parada por',
          backOnRoute: 'De volta ao trajeto',
          noPassage: 'Sem passagem',
          gpsFix: 'Leitura de GPS',
          cutsCurve: 'Em linha reta, corta a curva',
          onStreet: 'Na rua do trajeto',
          readingAt: 'leitura a',
          estBetween: 'estimado entre as leituras de',
          andWord: 'e',
          leaving: 'Saída do',
          avgMin: 'min em média',
        },
        words: ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'],
        stopsWord: 'paradas',
        andTerminal: 'e o',
        mapAriaPrefix: 'Mapa de Curitiba desenhado só com o GPS dos ônibus',
        miniAriaPrefix: 'O fim da viagem do ônibus',
      };

  const ui = en
    ? {
        htmlLang: 'en',
        ogLocale: 'en_US',
        skip: 'Skip to content',
        pageTitle: `${PROFILE.name} · Full-Stack & Data Developer`,
        pageDesc: `Portfolio of ${PROFILE.name}: I build complete web systems — the interface people use and the data behind it.`,
        themeDark: 'Dark',
        themeLight: 'Light',
        themeAria: 'Switch theme',
        langSwitchAria: 'Switch to Portuguese',
        scroll: 'Scroll',
        hintBase: '[ ] the square reveals behind the scenes · click the cubes',
        hintAlt: '[■] sweep the page to explore',
        touchXrayOff: '[ ] Behind the scenes',
        touchXrayOn: '[■] Behind the scenes: on',
        coordsAlt: "22°21'S 48°46'W · ready to join",
        ctaContact: 'Get in touch',
        ctaGithub: 'GitHub',
        educationLabel: 'Education',
        stackInProd: 'in production',
        flowLabel: 'Flow',
        otherProjects: 'Other projects',
        viewCode: 'View code',
        featuredAria: 'Featured projects',
        contactLead: 'Open to full-stack opportunities. Email is the fastest way to reach me.',
        contactLinks: [
          { num: '01', name: 'LinkedIn', handle: '/in/artrosisca', href: PROFILE.linkedin, arrow: '↗' },
          { num: '02', name: 'GitHub', handle: '/artrosisca', href: PROFILE.github, arrow: '↗' },
          { num: '03', name: cvLabel, handle: cvMeta, href: cvHref, arrow: '↓' },
        ],
        rails: {
          sobre: { k: 'How I work', a: 'Understand who uses it before picking the tool.', b: 'End-to-end delivery: UI, API, database & tests.' },
          experiencia: { k: 'Team routine', a: 'Reviewed pull requests, tests & documentation.', b: 'Webhook integrations and production fixes.' },
          contato: { k: 'Direct contact', a: 'No forms — quick reply by email.', b: 'Happy to walk through code and live demos.' },
        },
        ruler: { now: 'now', study: '4 yrs · CS', cert: 'certified', ongoing: 'ongoing', months5: '5 mos', course: 'UTFPR · Computer Science' },
        closing: {
          end: 'END',
          endTag: '2026',
          clickCubes: 'Click the cubes',
          kicker: 'See you around',
          title: 'Thanks for visiting',
          sub: 'If my profile fits your team, feel free to reach out.',
          altKicker: 'Behind the scenes',
          altTitle: 'Built piece by piece',
          altSub: 'Astro · TypeScript · WebGL · View Transitions',
          top: 'Top',
        },
        fnav: {
          navAria: 'Main navigation',
          sectionsAria: 'Page sections',
          menu: 'Menu',
          fold: 'Fold',
          open: 'Open',
          home: 'Home',
          cv: 'CV',
          email: 'Email',
        },
        // the scroll stories' step nav (StepNav, round 90)
        stepNav: { label: 'Steps', step: 'Step', of: 'of', prev: 'Previous step', next: 'Next step' },
        projectPage: {
          navLabel: 'Project navigation',
          back: 'Back',
          allProjects: 'All projects',
          nextProject: 'Next project',
        },
      }
    : {
        htmlLang: 'pt-BR',
        ogLocale: 'pt_BR',
        skip: 'Pular para o conteúdo',
        pageTitle: `${PROFILE.name} · ${PROFILE.role}`,
        pageDesc: `Portfólio de ${PROFILE.name}: ${PROFILE.lede}`,
        themeDark: 'Escuro',
        themeLight: 'Claro',
        themeAria: 'Alternar tema',
        langSwitchAria: 'Mudar para inglês',
        scroll: 'Rolar',
        hintBase: '[ ] o quadrado revela bastidores · clique nos cubos',
        hintAlt: '[■] passe pela página para explorar',
        touchXrayOff: '[ ] Ver bastidores',
        touchXrayOn: '[■] Bastidores ativos',
        coordsAlt: "22°21'S 48°46'W · disponibilidade imediata",
        ctaContact: 'Entrar em contato',
        ctaGithub: 'GitHub',
        educationLabel: 'Formação',
        stackInProd: 'em produção',
        flowLabel: 'Fluxo',
        otherProjects: 'Outros projetos',
        viewCode: 'Ver código',
        featuredAria: 'Projetos em destaque',
        contactLead: 'Aberto a oportunidades como desenvolvedor full-stack. O jeito mais rápido de falar comigo é por e-mail.',
        contactLinks: [
          { num: '01', name: 'LinkedIn', handle: '/in/artrosisca', href: PROFILE.linkedin, arrow: '↗' },
          { num: '02', name: 'GitHub', handle: '/artrosisca', href: PROFILE.github, arrow: '↗' },
          { num: '03', name: cvLabel, handle: cvMeta, href: cvHref, arrow: '↓' },
        ],
        rails: {
          sobre: { k: 'Como trabalho', a: 'Entender quem usa antes de escolher a ferramenta.', b: 'Entrega inteira: tela, API, banco e teste.' },
          experiencia: { k: 'Rotina em time', a: 'Pull requests revisados, testes e documentação.', b: 'Integrações por webhook e manutenção em produção.' },
          contato: { k: 'Contato direto', a: 'Sem formulário: respondo rápido por e-mail.', b: 'Posso mostrar código e demos ao vivo.' },
        },
        ruler: { now: 'agora', study: '4 anos · BCC', cert: 'certificado', ongoing: 'em curso', months5: '5 meses', course: 'UTFPR · Ciência da Computação' },
        closing: {
          end: 'FIM',
          endTag: '2026',
          clickCubes: 'Clique nos cubos',
          kicker: 'Até logo',
          title: 'Obrigado pela visita',
          sub: 'Se o perfil fizer sentido para o time, fico à disposição.',
          altKicker: 'Bastidores',
          altTitle: 'Feito peça por peça',
          altSub: 'Astro · TypeScript · WebGL · View Transitions',
          top: 'Topo',
        },
        fnav: {
          navAria: 'Navegação principal',
          sectionsAria: 'Seções da página',
          menu: 'Menu',
          fold: 'Dobrar',
          open: 'Abrir',
          home: 'Início',
          cv: 'CV',
          email: 'E-mail',
        },
        // the scroll stories' step nav (StepNav, round 90)
        stepNav: { label: 'Etapas', step: 'Etapa', of: 'de', prev: 'Etapa anterior', next: 'Próxima etapa' },
        projectPage: {
          navLabel: 'Navegação entre projetos',
          back: 'Voltar',
          allProjects: 'Todos os projetos',
          nextProject: 'Próximo projeto',
        },
      };

  return { lang, routes: r, sections, nav, profile, about, stack, jobs, education, projects, somaNotes, tccNote, tccMapAlt, plates, somaStory, tccStory, ui };
}
