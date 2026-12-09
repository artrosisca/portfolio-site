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
  },
];

export const EDUCATION = [
  { title: 'Bacharelado em Ciência da Computação', where: 'UTFPR', when: '2022 — 2026' },
  { title: 'Associate Data Engineer', where: 'DataCamp', when: 'dez 2025' },
];

export const TCC = {
  eyebrow: 'TCC · UTFPR · 2026',
  title: 'Auditoria do transporte público de Curitiba',
  oneLiner:
    'Plataforma que mostra ao fiscal onde um ônibus fugiu do trajeto.',
  story:
    'Acompanho os ônibus de Curitiba pelo GPS e transformo esses dados na história de cada viagem, para o fiscal ver rápido onde a linha saiu do itinerário. Analisei 37 milhões de leituras e vi que muitas paradas que parecem puladas são falha do dado, não do motorista.',
  role: 'Autor · TCC, UTFPR · 2026',
  // scrollytelling of the TCC, 7 steps in two parts (2026-12-09 grill). Part 1 is one day (07/10/2026), Part 2 the
  // week of line 541 towards the terminal. Show the method, not findings: steps 5–7 are titles only, technique
  // names as small tags. Data: tcc-story.json, built by scripts/prep-tcc-story.py.
  steps: [
    { part: 'Do GPS ao log de eventos', k: 'Coletei', v: 'Escrevi um coletor em Python que consultava a API da URBS a cada 20 segundos. Rodou 6 dias sem parar e juntou 37 milhões de leituras de GPS.' },
    { k: 'Limpei e separei por linha', v: 'Dois terços das leituras eram ruído, a maioria ônibus parado repetindo a posição. Tirei o ruído e separei por linha.' },
    { k: 'Reconstruí cada viagem', v: 'Cada viagem vira um caminho pelas ruas, e cada parada ganha o horário em que o ônibus passou, mesmo entre duas leituras.', tags: ['map matching', 'interpolação temporal'] },
    { k: 'Montei o log de eventos', v: 'Cada passagem por parada vira uma linha num log de eventos, o formato que a mineração de processos lê.', tags: ['event log'] },
    { part: 'Mineração de processos', k: 'Descoberta: o caminho que a linha faz de verdade', tags: ['Inductive Miner · PM4Py'] },
    { k: 'Conformidade: o planejado e o que aconteceu', tags: ['conformance checking'] },
    { k: 'Desempenho: onde a linha demora', tags: ['DFG de desempenho'] },
  ],
  closing: 'Usei três linhas como exemplo: 3.265 viagens em seis dias. O pipeline funciona para qualquer linha, é só rodar.',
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
    title: 'Monitor dos indicadores de qualidade da Unimed (IDSS)',
    line: 'Confere guias e cadastro de beneficiários contra as regras da ANS antes do envio e mostra num painel como cada indicador pesa na nota, com um simulador de metas.',
    role: 'Autor',
    tags: ['Python', 'FastAPI', 'React', 'SQL Server', 'Recharts'],
    repo: null,
    note: 'Código privado (GitLab do desafio)',
  },
  {
    eyebrow: 'Extensão · UTFPR × Unimed · 2025',
    title: 'Predição de risco de doenças crônicas',
    line: 'Modelos que agrupam os beneficiários e apontam quem tem maior risco de doença crônica, com gráficos para a equipe clínica.',
    role: 'Autor',
    tags: ['Python', 'scikit-learn', 'pandas', 'Random Forest', 'K-Means'],
    repo: 'https://github.com/artrosisca/Predicao-Dcnt-Unimed',
  },
  {
    eyebrow: 'Projeto de estudo · 2026',
    title: 'Data warehouse de vendas',
    line: 'Juntei dados soltos de vendas (CRM e ERP) e os organizei em etapas até virarem tabelas prontas para análise, com verificações de qualidade em cada etapa.',
    role: 'Autor',
    tags: ['SQL Server', 'T-SQL', 'ETL', 'Modelagem dimensional', 'Data warehouse'],
    repo: 'https://github.com/artrosisca/sql-data-warehouse',
  },
];
