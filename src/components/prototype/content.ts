// PROTOTYPE (prototype/clean-portfolio): the content every variant renders, from the new CV
// (Dec 2026) and docs/PROJETOS.md. Throwaway; the real site gets its own data module.

export const PROFILE = {
  name: 'Arthur Rosisca',
  role: 'Desenvolvedor Full-Stack & Dados',
  lede: 'Crio sistemas web completos: a tela que a pessoa usa e os dados que ficam por trás.',
  now: 'Hoje faço parte do time de uma plataforma que acompanha o cliente da venda até a implantação e calcula o repasse aos franqueados.',
  location: 'Pederneiras, SP',
  availability: 'remoto ou híbrido',
  email: 'arthur.rosisca@gmail.com',
  linkedin: 'https://www.linkedin.com/in/artrosisca/',
  github: 'https://github.com/artrosisca',
  cv: '/arthur_resume_pt-br.pdf',
  photo: '/profile-hero.png',
};

export const NAV = [
  { href: '#sobre', label: 'Sobre' },
  { href: '#experiencia', label: 'Experiência' },
  { href: '#projetos', label: 'Projetos' },
  { href: '#contato', label: 'Contato' },
];

export const ABOUT = [
  'Sou desenvolvedor full-stack, formado em Ciência da Computação pela UTFPR. Estagio na Soma Tecnologia, onde construo partes de uma plataforma de vendas e implantação de clientes.',
  'Gosto de resolver um problema de ponta a ponta: entender quem vai usar, organizar bem os dados e entregar uma tela que responda à pergunta da pessoa. No TCC fiz isso com 37 milhões de leituras de GPS de ônibus.',
];

export const STACK = [
  { group: 'Front-end', items: ['TypeScript', 'JavaScript', 'React', 'Vue', 'Angular', 'Tailwind CSS'] },
  { group: 'Back-end e APIs', items: ['PHP (Laravel)', 'Python (FastAPI)', 'APIs REST', 'Webhooks'] },
  { group: 'Bancos de dados', items: ['PostgreSQL', 'MySQL', 'SQL', 'Modelagem relacional'] },
  { group: 'Ferramentas', items: ['Git', 'Docker', 'Linux', 'Pytest', 'Jira', 'Postman'] },
];

export const LANGUAGES = 'Inglês avançado (C1) · Português nativo';

export const JOBS = [
  {
    role: 'Desenvolvedor Full-Stack (estágio)',
    company: 'Soma Tecnologia',
    when: 'jun 2026 — atual',
    bullets: [
      'Construí o funil de vendas e o fluxo de implantação de clientes da plataforma, em Laravel e Vue.',
      'Automatizei a passagem do cliente entre as áreas: proposta e contrato gerados a partir da negociação, projeto aberto quando o contrato é assinado.',
      'Integrei pagamentos (Asaas) e assinatura digital (ZapSign) por APIs e webhooks, e migrei os dados do CRM antigo (RD Station).',
      'Trabalho com pull requests revisados, testes e documentação, e corrijo problemas do sistema já em uso.',
    ],
    tags: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL'],
    // the home (2026-12-10, round 15): the paragraph's first sentence as the role's headline (lead), the rest under it,
    // the stack on a discreet line, and the months for the career ruler ('YYYY-MM'; to: null = until now)
    short: 'Soma',
    lead: 'Construí o funil de vendas e a implantação de clientes da plataforma.',
    rest: 'A proposta e o contrato saem da própria negociação e, quando o cliente assina, o projeto de implantação já abre sozinho. Também integrei pagamentos e assinatura digital por webhooks e migrei os dados do CRM antigo.',
    stack: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL', 'APIs REST e webhooks'],
    from: '2026-06',
    to: null as string | null,
  },
  {
    role: 'Desenvolvedor Front-End (estágio)',
    company: 'Onikode Solutions',
    when: 'mar — jul 2025',
    bullets: [
      'Montei telas responsivas em Angular, ligadas ao back-end por APIs REST.',
      'Combinei com o time de back-end o formato de cada API, para tela e dados baterem de ponta a ponta.',
      'Time ágil remoto com Jira, Git e Bitbucket.',
    ],
    tags: ['Angular', 'TypeScript', 'REST'],
    short: 'Onikode',
    lead: 'Montei telas responsivas em Angular ligadas ao back-end por APIs REST.',
    rest: 'Combinava com o time de back-end o formato de cada API, para a tela e os dados baterem de ponta a ponta, num time ágil e remoto.',
    stack: ['Angular', 'TypeScript', 'APIs REST', 'Jira', 'Git e Bitbucket'],
    from: '2025-03',
    to: '2025-07' as string | null,
  },
];

// from/to for the career ruler: the course is known by year (2022) and its end month (dez 2026); a certificate is a point
export const EDUCATION = [
  { title: 'Bacharelado em Ciência da Computação', where: 'UTFPR', when: '2022 — 2026', short: 'UTFPR', from: '2022-01', to: '2026-12' },
  { title: 'Associate Data Engineer', where: 'DataCamp', when: 'dez 2025', short: 'DataCamp', from: '2025-12', to: '2025-12' },
];

export const TCC = {
  eyebrow: 'TCC · UTFPR · 2026',
  title: 'Auditoria do transporte público de Curitiba',
  oneLiner:
    'Plataforma que mostra ao fiscal onde um ônibus fugiu do trajeto.',
  story:
    'Acompanho os ônibus de Curitiba pelo GPS e transformo esses dados na história de cada viagem, para o fiscal ver rápido onde a linha saiu do itinerário. Analisei 37 milhões de leituras e vi que muitas paradas que parecem puladas são falha do dado, não do motorista.',
  role: 'Autor · TCC, UTFPR · 2026',
  platformLine: 'Para olhar os resultados, fiz uma plataforma web: uma API em FastAPI e uma interface em React com mapas.',
  stats: [
    { value: '37,2 mi', label: 'leituras de GPS coletadas a cada 20 s' },
    { value: '5 telas', label: 'de auditoria em React + Deck.gl' },
    { value: '0,4 → 0,7', label: 'fitness médio com a coleta de 20 s' },
    { value: '81', label: 'testes automatizados' },
  ],
  problem:
    'A telemetria da frota chega com ruído e falhas. Nesse formato não dá para saber se um ônibus passou por todas as paradas, e o fiscal não tem uma triagem baseada em dados.',
  built: [
    'Coletor 24/7 em Python na API da URBS (~1.500 ônibus por consulta).',
    'Pipeline com map matching (HMM), interpolação PCHIP e log de eventos XES.',
    'API em FastAPI com streaming SSE; front em React, Vite e Deck.gl.',
  ],
  found:
    'Paradas que “somem” em até 98% das viagens são culpa do próprio dado, não do motorista. A plataforma separa essas omissões sistemáticas das isoladas, que são as que o fiscal deve conferir.',
  // scrollytelling "trilhas" (2026-12-09): one real day of buses drawn as trails, the scroll moves the clock; the
  // camera follows bus JB609 of line 050 through its detour. Plain words, no volume numbers. {tokens} are filled from
  // the facts computed by scripts/prep-tcc-trilhas.py (tcc-trilhas.json), never typed by hand. corner = where the
  // step's card sits over the map (wide screens).
  trilhas: {
    lede: 'Plataforma que mostra ao fiscal onde um ônibus fugiu do trajeto. Fiz o caminho inteiro do dado: coletei o GPS de todos os ônibus da cidade, guardei, tratei e analisei.',
    steps: [
      { k: 'A cidade acordando', v: 'Cada risco é um ônibus andando, desenhado com as posições de GPS que eu coletei. {day}, das 4h às 7h.', corner: 'bl' },
      { k: 'Uma linha no meio de todas', v: 'A linha 050, Interbairros V, vai do Terminal Fazendinha ao Terminal Oficinas. Em amarelo, os ônibus dela; a linha cinza é o trajeto oficial.', corner: 'bl' },
      { k: 'Um ônibus, parada por parada', v: 'Sigo o ônibus {bus}. Cada parada acende quando ele passa por ela, mesmo entre duas leituras de GPS.', corner: 'bl' },
      { k: 'Onde o ônibus saiu do trajeto', v: 'O GPS fica {gapMin} minutos sem sinal. Quando volta, o ônibus está fora do trajeto, a até {maxKm} dele, e a própria URBS marca “fora da rota”.', corner: 'bl' },
      { k: 'O que vai para o fiscal', v: 'O GPS mostra o ônibus em todas as paradas até a {lastPassed}. Depois, {stopsNoPass} ficam sem passagem. Como o GPS também falha, não é uma acusação: é uma viagem para alguém conferir.', corner: 'bl' },
      // the method, on the same bus (2026-12-09, Arthur): the parts of the old story that read best as pictures
      { k: 'Cada leitura na rua certa', tag: 'map matching', v: 'Das {mmFrom} às {mmTo}, o GPS do {bus} mandou {mmN} posições. Ligadas em linha reta, elas cortam a curva. O map matching encaixa cada leitura na rua do trajeto.', corner: 'bl' },
      { k: 'Um horário para cada parada', tag: 'interpolação', v: 'Quase nunca há uma leitura em cima da parada. O horário sai das leituras de antes e de depois, pela distância andada. Cheia: havia leitura a menos de 100 m. Vazada: horário estimado.', corner: 'bl' },
      { k: 'Quanto cada trecho costuma levar', tag: 'tempo médio', v: 'Com as {weekTrips} viagens da semana nesse sentido, cada trecho entre duas paradas ganha um tempo médio. O mais demorado é a saída do {slowFrom}: {slowMin} min. Da parada 1 à 41, a média é {wholeMean} min; o {bus} levou {wholeHero}.', corner: 'bl' },
    ] as { k: string; v: string; tag?: string; corner: 'bl' | 'br' | 'tl' | 'tr' }[],
    // the rail under the map: short labels (on phones each sits over its bars)
    groups: [
      { label: 'Cidade', steps: [1] },
      { label: 'Ônibus', steps: [2, 3] },
      { label: 'Desvio', steps: [4, 5] },
      { label: 'Método', steps: [6, 7, 8] },
    ],
    railEnd: 'Achado',
    achadoLabel: 'O achado',
    achadoTitle: 'Uma viagem para o fiscal conferir',
    achadoHow: 'Como achei: cruzei a marcação da URBS com a distância de cada leitura até o trajeto oficial da linha.',
  },
  tags: ['Python', 'FastAPI', 'React', 'Deck.gl', 'PM4Py', 'Pytest'],
  repo: 'https://github.com/artrosisca/tcc-urbs',
  replayStill: '/projetos/tcc/replay.webp',
  platform: {
    src: '/projetos/tcc/plataforma.webm',
    poster: '/projetos/tcc/plataforma-poster.webp',
    chapters: [
      { at: 0, label: 'Auditoria diária' },
      { at: 6.1, label: 'Conformidade' },
      { at: 11.1, label: 'Onde a linha demora' },
      { at: 17.4, label: 'Mapa de replay' },
      { at: 35.1, label: 'Mapa do processo' },
    ],
  },
};

export const LAB = {
  title: 'Lab: uma sala 3D',
  line: 'Do lado criativo: modelei meu quarto no Blender, assei a luz em texturas e o navegador só desenha. Astro + React Three Fiber.',
  href: '/lab',
};

// where a step's text card sits over the Soma video
type Corner = 'bl' | 'br' | 'tl' | 'tr';

// round 5: the work at Soma as a case study without product screenshots (from the user's 512 commits, jun–dez 2026)
export const SOMA = {
  eyebrow: 'Soma Tecnologia · estágio · 2026',
  title: 'Soma: vendas, implantação e repasse numa plataforma só',
  role: 'Desenvolvedor Full-Stack (estágio) · 2026',
  oneLiner:
    'Sistema que acompanha o cliente da venda até a implantação e calcula o repasse aos franqueados. Construí e mantenho essas três áreas, usadas no dia a dia da empresa.',
  stats: [
    { value: '512', label: 'commits em 6 meses' },
    { value: '3', label: 'módulos de ponta a ponta' },
    { value: 'Laravel', label: 'Vue, PostgreSQL e MySQL' },
  ],
  modules: [
    {
      name: 'Comercial',
      shot: '/projetos/soma/comercial.webp',
      video: '/projetos/soma/comercial.webm',
      poster: '/projetos/soma/comercial-poster.webp',
      line: 'O time comercial acompanha cada negociação, monta a proposta e gera o contrato para assinatura digital sem sair do sistema.',
      points: [],
    },
    {
      name: 'Implantação',
      shot: '/projetos/soma/implantacao.webp',
      video: '/projetos/soma/implantacao.webm',
      poster: '/projetos/soma/implantacao-poster.webp',
      line: 'Quando um cliente fecha, o sistema abre um projeto com as etapas da implantação, tarefas e chamados, num quadro que o time acompanha.',
      points: [],
    },
    {
      name: 'Franquias',
      shot: '/projetos/soma/franquias.webp',
      video: '/projetos/soma/franquias.webm',
      poster: '/projetos/soma/franquias-poster.webp',
      line: 'Calcula o repasse mensal de cada franqueado a partir dos pagamentos recebidos; o franqueado acompanha o próprio saldo numa tela só de consulta.',
      points: [],
    },
  ],
  // the automation story: one client crossing the company without anyone retyping it (draft, to confirm)
  journey: {
    title: 'O caminho de um cliente, sem ninguém redigitar nada',
    lede: 'Sistema que acompanha o cliente da venda até a implantação e calcula o repasse aos franqueados. Construí essas três áreas e o caminho automático entre elas.',
    // 6 steps of the 2026-12-09 roteiro, one per chapter of the flow video (the scroll scrubs it); the
    // repasse is one line + a button (repasseLine) after the scroll. corner = where the step's text card sits
    // over the video (wide screens), opposite the action: bl | br | tl | tr; moves = [time in the recording (s),
    // corner] when the action crosses to the card's side mid-step (each at a fade in the video). Reduced motion
    // shows the step's still, which is its last frame, so the card takes the last corner there.
    steps: [
      { k: 'Funil de vendas', v: 'Cada etapa pede o que precisa para avançar. Para fechar, só faltava a forma de pagamento.', corner: 'bl' },
      { k: 'A negociação por dentro', v: 'Produtos, valores e o histórico de tudo o que aconteceu ficam num lugar só.', corner: 'tr' },
      { k: 'Proposta', v: 'A proposta em PDF sai dos mesmos dados. Ninguém redigita nada.', corner: 'bl', moves: [[43.4, 'tr']] },
      { k: 'Venda', v: 'Venda marcada: o sistema abre sozinho o projeto de implantação e manda o contrato para assinatura.', corner: 'br', moves: [[57.0, 'bl']] },
      { k: 'Implantação', v: 'O projeto já nasce com as etapas, as tarefas e a proposta anexada. O contrato já foi enviado na venda.', corner: 'br', moves: [[72.4, 'tr']] },
      { k: 'Início', v: 'A equipe dá o início e acompanha a implantação etapa por etapa.', corner: 'bl' },
    ] as { k: string; v: string; corner: Corner; moves?: [number, Corner][] }[],
    // the progress rail: the six steps in two groups, then the repasse (the block after the scroll)
    groups: [
      { label: 'Vender', steps: [1, 2, 3] },
      { label: 'Implantar', steps: [4, 5, 6] },
    ],
    repasseLabel: 'Repassar',
    repasseLine: 'E quando os pagamentos do cliente entram, o sistema calcula sozinho o repasse de cada franqueado.',
  },
  // one continuous recording of the demo client through the real flow (local copy, names, catalog and prices made
  // fictional at capture), cut with a camera that follows the action. chapters[i] = where step i+1 starts (s).
  // The only hard cut (funil -> the deal's page) is the start of step 2; inside a step, windows fade in and out.
  flow: {
    webm: '/projetos/soma/fluxo.webm',
    mp4: '/projetos/soma/fluxo.mp4',
    poster: '/projetos/soma/fluxo-poster.webp',
    duration: 86.42,
    chapters: [0, 20.46, 32.34, 46.54, 61.25, 75.58],
    // cards drawn over the video in the style of step 4's handoff cards, each while the camera holds still:
    // t = [from, to] in the recording (s); x, y = top-left corner in % of the frame; todo = a missing item
    callouts: [
      { t: [9.4, 14.6], x: 58, y: 71, title: 'Só falta: forma de pagamento', todo: true },
      { t: [16.6, 20.3], x: 66, y: 70, title: 'Em Fechamento', check: 'forma de pagamento: boleto' },
      { t: [24.0, 25.8], x: 40, y: 29, title: 'Valores e produtos', check: 'o que vai para a proposta' },
      { t: [27.0, 30.6], x: 36, y: 3, title: 'Histórico da negociação', check: 'etapas, notas e tarefas' },
      { t: [36.5, 38.6], x: 24, y: 52, title: 'Proposta já preenchida', check: 'com os dados da negociação' },
      { t: [43.5, 46.4], x: 28, y: 21, title: 'PDF anexado', check: 'no histórico da negociação' },
      { t: [61.9, 63.8], x: 27, y: 12, title: 'Projeto novo', check: 'aberto pela venda' },
      { t: [67.2, 72.2], x: 62, y: 44, title: 'Tarefas criadas', check: 'do modelo Implantação Padrão' },
      { t: [72.9, 75.2], x: 73, y: 52, title: 'Proposta nos anexos', check: 'veio da venda' },
      { t: [84.9, 86.42], x: 66, y: 29, title: 'T01 em andamento', check: 'prazo e datas preenchidos' },
    ] as { t: [number, number]; x: number; y: number; title: string; check?: string; todo?: boolean }[],
    stills: [
      { src: '/projetos/soma/fluxo-1.webp', alt: 'Negociação arrastada para Fechamento: o sistema pede só a forma de pagamento da mensalidade' },
      { src: '/projetos/soma/fluxo-2.webp', alt: 'A negociação por dentro: valores, produtos e o histórico' },
      { src: '/projetos/soma/fluxo-3.webp', alt: 'A proposta comercial em PDF, gerada e anexada ao histórico da negociação' },
      { src: '/projetos/soma/fluxo-4.webp', alt: 'Venda marcada: a proposta vai para o novo projeto de implantação e o contrato segue para assinatura' },
      { src: '/projetos/soma/fluxo-5.webp', alt: 'O projeto de implantação aberto pela venda, com a proposta comercial nos anexos' },
      { src: '/projetos/soma/fluxo-6.webp', alt: 'O projeto de implantação iniciado: a primeira tarefa começa e mostra o nome, o prazo e as datas' },
    ],
  },
  tags: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL', 'Webhooks', 'Sanctum', 'PHPUnit'],
  tagsShown: 5,
  private: 'Gravado no ambiente local, com nomes de clientes trocados por fictícios. Código privado da empresa.',
};

// small projects: name, one line, role, up to 3 tags + "+N" (the friend's portfolio level of detail)
export const SMALL = [
  {
    eyebrow: 'Desafio MEI-U · UTFPR × Unimed · 2026',
    short: 'Monitor IDSS',
    title: 'Monitor dos indicadores de qualidade da Unimed (IDSS)',
    line: 'Confere guias e cadastro de beneficiários contra as regras da ANS antes do envio e mostra num painel como cada indicador pesa na nota, com um simulador de metas.',
    role: 'Autor',
    tags: ['Python', 'FastAPI', 'React', 'SQL Server', 'Recharts'],
    repo: null,
    note: 'Código privado (GitLab do desafio)',
  },
  {
    eyebrow: 'Extensão · UTFPR × Unimed · 2025',
    short: 'Doenças crônicas',
    title: 'Predição de risco de doenças crônicas',
    line: 'Modelos que agrupam os beneficiários e apontam quem tem maior risco de doença crônica, com gráficos para a equipe clínica.',
    role: 'Autor',
    tags: ['Python', 'scikit-learn', 'pandas', 'Random Forest', 'K-Means'],
    repo: 'https://github.com/artrosisca/Predicao-Dcnt-Unimed',
  },
  {
    eyebrow: 'Projeto de estudo · 2026',
    short: 'Data warehouse',
    title: 'Data warehouse de vendas',
    line: 'Juntei dados soltos de vendas (CRM e ERP) e os organizei em etapas até virarem tabelas prontas para análise, com verificações de qualidade em cada etapa.',
    role: 'Autor',
    tags: ['SQL Server', 'T-SQL', 'ETL', 'Modelagem dimensional', 'Data warehouse'],
    repo: 'https://github.com/artrosisca/sql-data-warehouse',
  },
];

// G's home (2026-12-09 critique, approved by Arthur): two big project cards that lead to the full stories on their own
// pages, and the data projects as rows that open in place. The carousel lives inside the Soma card only.
export const CARDS = {
  soma: {
    href: '/projetos/soma',
    eyebrow: 'No trabalho · Soma Tecnologia · 2026',
    line: 'O cliente atravessa a empresa sem ninguém redigitar nada: da negociação à implantação e ao repasse do franqueado.',
    shots: [
      { name: 'Comercial', src: '/projetos/soma/comercial.webp', alt: 'Tela de uma negociação no funil comercial: estágios, valores, produtos e histórico. Dados fictícios.' },
      { name: 'Implantação', src: '/projetos/soma/implantacao.webp', alt: 'Projeto de implantação com etapas, tarefas, responsáveis e prazos. Dados fictícios.' },
      { name: 'Franquias', src: '/projetos/soma/franquias.webp', alt: 'Painel de um franqueado com o repasse do mês e os clientes ativos. Dados fictícios.' },
    ],
  },
  tcc: {
    href: '/projetos/tcc',
    eyebrow: 'Na faculdade · TCC · UTFPR · 2026',
    line: 'Os ônibus de Curitiba desenhados pelo GPS que eu coletei, e o caminho do dado até uma viagem que o fiscal deve conferir.',
    video: { webm: '/projetos/tcc/onibus-loop.webm', mp4: '/projetos/tcc/onibus-loop.mp4', poster: '/projetos/tcc/onibus-loop.webp' },
    alt: 'Animação: os ônibus de Curitiba circulando de madrugada, cada um deixando um rastro no mapa.',
  },
  more: 'Ver a história completa',
  dataTitle: 'Projetos de dados',
};

// The home's projects (ProjectList; round 15, 2026-12-10: two levels). featured = a protagonist: a wide row with its
// picture, its own page and the shared-image page transition (name: project-<slug>). The others are a quiet list of
// text (they have nothing to show). One entry per project, in this order; a new project is one more entry here.
// 'fx' = the Soma image with the Dither/Halftone veil; 'loop' = the TCC bus loop; 'image' = a plain picture.
type Preview =
  | { kind: 'fx' | 'image'; src: string; alt: string }
  | { kind: 'loop'; webm: string; mp4: string; poster: string; alt: string }
  | { kind: 'text' };
export interface Project {
  slug: string;
  name: string;
  meta: string;
  title: string;
  line: string;
  href: string | null;
  page: boolean;
  cta: string;
  tags?: string[];
  note?: string;
  repo?: string | null;
  featured: boolean;
  preview: Preview;
}
export const PROJECTS: Project[] = [
  {
    slug: 'soma', name: 'Soma', meta: CARDS.soma.eyebrow, title: SOMA.title, line: CARDS.soma.line,
    href: CARDS.soma.href, page: true, featured: true, cta: CARDS.more, tags: SOMA.tags.slice(0, 4),
    preview: { kind: 'fx', src: CARDS.soma.shots[0].src, alt: CARDS.soma.shots[0].alt },
  },
  {
    slug: 'tcc', name: 'TCC', meta: CARDS.tcc.eyebrow, title: TCC.title, line: CARDS.tcc.line,
    href: CARDS.tcc.href, page: true, featured: true, cta: CARDS.more, repo: TCC.repo, tags: TCC.tags.slice(0, 4),
    preview: { kind: 'loop', ...CARDS.tcc.video, alt: CARDS.tcc.alt },
  },
  ...SMALL.map((p, i): Project => ({
    slug: ['idss', 'dcnt', 'dw'][i] ?? `dados-${i}`, name: p.short, meta: p.eyebrow, title: p.title, line: p.line,
    href: p.repo, page: false, featured: false, cta: p.repo ? 'Ver código' : '', tags: p.tags, note: p.note, repo: p.repo,
    preview: { kind: 'text' },
  })),
];
