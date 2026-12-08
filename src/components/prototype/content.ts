// PROTOTYPE (prototype/clean-portfolio): the content every variant renders, from the new CV
// (Dec 2026) and docs/PROJETOS.md. Throwaway; the real site gets its own data module.

export const PROFILE = {
  name: 'Arthur Rosisca',
  role: 'Desenvolvedor Full-Stack',
  lede: 'Construo aplicações web de ponta a ponta, do banco de dados à interface.',
  now: 'Hoje trabalho numa plataforma SaaS de CRM e onboarding com Laravel, Vue e PostgreSQL.',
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
  { href: '/lab', label: 'Lab' },
  { href: '#contato', label: 'Contato' },
];

export const ABOUT = [
  'Sou desenvolvedor full-stack e me formo em Ciência da Computação na UTFPR em dezembro de 2026. No trabalho, crio módulos de uma plataforma SaaS em Laravel e Vue, modelo bancos PostgreSQL e MySQL e integro webhooks de gateways financeiros e de assinatura digital.',
  'Gosto de resolver um problema de ponta a ponta: entender quem vai usar, modelar bem o dado, expor numa API limpa e entregar uma tela que responde à pergunta. No TCC fiz isso com 37 milhões de leituras de GPS de ônibus.',
];

export const STACK = [
  { group: 'Front-end', items: ['TypeScript', 'JavaScript', 'React', 'Vue', 'Angular', 'Tailwind CSS'] },
  { group: 'Back-end e APIs', items: ['PHP (Laravel)', 'Python (FastAPI)', 'APIs REST', 'Webhooks', 'Service-Repository'] },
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
      'Módulos de CRM (pipeline e clientes) e esteiras de onboarding numa plataforma SaaS, com Laravel, Vue e arquitetura Service-Repository.',
      'APIs REST e webhooks de serviços externos: gateways financeiros e assinatura digital.',
      'Modelagem e otimização de consultas em PostgreSQL e MySQL, com conexões multi-database.',
      'Correção de bugs em produção, pull requests com code review e documentação técnica.',
    ],
    tags: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL'],
  },
  {
    role: 'Desenvolvedor Front-End (estágio)',
    company: 'Onikode Solutions',
    when: 'mar — jul 2025',
    bullets: [
      'Interfaces modulares e responsivas em Angular, integradas ao back-end via APIs REST.',
      'Alinhamento de contratos de API e fluxos de dados ponta a ponta entre front e back.',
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
  title: 'Auditoria do transporte público com mineração de processos',
  oneLiner:
    'Uma plataforma web que transforma o GPS bruto dos ônibus num log de eventos e mostra ao fiscal onde a operação fugiu do itinerário.',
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
  tags: ['React', 'Deck.gl', 'FastAPI', 'Python', 'PM4Py', 'Pytest'],
  repo: 'https://github.com/artrosisca/tcc-urbs',
  replayStill: '/projetos/tcc/replay.webp',
  platform: {
    src: '/projetos/tcc/plataforma.webm',
    poster: '/projetos/tcc/plataforma-poster.webp',
    chapters: [
      { at: 0, label: 'Auditoria diária' },
      { at: 6.1, label: 'Conformidade' },
      { at: 11.1, label: 'Gargalos (DFG)' },
      { at: 17.4, label: 'Mapa de replay' },
      { at: 35.1, label: 'Rede de Petri' },
    ],
  },
};

export const LAB = {
  title: 'Lab: uma sala 3D',
  line: 'Do lado criativo: modelei meu quarto no Blender, assei a luz em texturas e o navegador só desenha. Astro + React Three Fiber.',
  href: '/lab',
};

// round 5: the work at Soma as a case study without product screenshots (from the user's 512 commits, jun–dez 2026)
export const SOMA = {
  eyebrow: 'Soma Tecnologia · estágio · 2026',
  title: 'Três módulos de uma plataforma SaaS, do banco à tela',
  oneLiner:
    'No trabalho, construí e mantenho três áreas de uma plataforma usada no dia a dia da empresa: o funil comercial, a implantação de clientes e o repasse aos franqueados.',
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
      line: 'O funil de vendas: negociações, propostas e o contrato montado direto na ZapSign a partir do negócio.',
      points: ['Integração com assinatura digital (ZapSign)', 'Notas e proposta seguem para a implantação'],
    },
    {
      name: 'Implantação',
      shot: '/projetos/soma/implantacao.webp',
      video: '/projetos/soma/implantacao.webm',
      poster: '/projetos/soma/implantacao-poster.webp',
      line: 'Cada cliente novo vira um projeto com etapas em Kanban, tarefas encadeadas e chamados.',
      points: ['RBAC com papéis de acesso e gestor', 'Sincroniza o CRM respeitando o limite de 429 da API'],
    },
    {
      name: 'Franquias',
      shot: '/projetos/soma/franquias.webp',
      video: '/projetos/soma/franquias.webm',
      poster: '/projetos/soma/franquias-poster.webp',
      line: 'O repasse mensal aos franqueados, calculado a partir dos pagamentos recebidos no Asaas.',
      points: ['Livro-razão por evento, com estornos', 'Painel só leitura do franqueado, cercado por allowlist'],
    },
  ],
  flow: ['Pagamento no Asaas', 'Webhook', 'Livro-razão', 'Fechamento do mês (corte no dia 5)', 'Painel do franqueado'],
  flowNote: 'Saldo negativo atravessa meses sem movimento, e mudar um mês recalcula os seguintes pela mesma cadeia.',
  tags: ['Laravel', 'Vue', 'PostgreSQL', 'MySQL', 'Webhooks', 'Sanctum', 'PHPUnit'],
  private: 'Gravado no ambiente local, com todos os nomes de clientes trocados por fictícios. Código privado da empresa.',
};

export const DCNT = {
  eyebrow: 'Extensão · UTFPR × Unimed · 2025',
  title: 'Predição de risco de doenças crônicas',
  line: 'Modelos em Python para segmentar beneficiários e apontar risco de doenças crônicas, da limpeza dos dados brutos aos gráficos para a equipe clínica.',
  tags: ['Python', 'scikit-learn', 'Random Forest', 'K-Means', 'pandas'],
  repo: 'https://github.com/artrosisca/Predicao-Dcnt-Unimed',
};

export const WAREHOUSE = {
  eyebrow: 'Projeto de estudo · SQL Server · 2026',
  title: 'Data warehouse em camadas, do CSV ao star schema',
  line: 'Seis tabelas de CRM e ERP carregadas em Bronze, limpas e integradas em Silver e modeladas em Gold como fato de vendas com dimensões de cliente e produto, com scripts de qualidade em cada camada.',
  tags: ['SQL Server', 'T-SQL', 'Arquitetura Medallion', 'Star schema', 'ETL'],
  repo: 'https://github.com/artrosisca/sql-data-warehouse',
};
