/*
  PROJETOS DO PORTFÓLIO
  ---------------------
  Para incluir um projeto novo, copie o bloco { ... } do Agendador de Tarefas,
  cole depois dele (separado por vírgula) e troque os textos.
  O primeiro da lista é o "Projeto principal" e aparece aberto no topo.
  Com 2 ou mais projetos, aparecem botões para trocar de projeto.

  Campos:
  - id:        nome curto, sem espaços
  - nome:      título do projeto
  - resumo:    uma ou duas frases (aceita <b> e <code>)
  - numeros:   [número, legenda]
  - fiz:       o que você fez (aceita <b> e <code>)
  - provas:    [requisito da vaga, como o projeto mostra, repositório ou link]
  - repos:     [repositório, detalhe curto (porta, linguagem...), descrição]
  - diagrama:  as caixas (nos), as setas (arestas) e os textos sobre as setas (rotulos)
               tipos de caixa: "cliente", "caixa", "banco", "email"
               x e y são a posição dentro de uma área de 640 x 400
  - detalhes:  o que aparece ao tocar em cada caixa (mesmo id da caixa)
  - fluxo:     passos da animação: [seta, volta?, caixa que acende, linha do terminal]
               a linha pode começar com GET/POST/PUT/PATCH/DELETE ou com um status (200...)
               para um texto colorido use { texto: "...", cor: "ok" } ou cor: "or"
*/
window.PROJETOS = [
  {
    id: 'agendador',
    nome: 'Agendador de Tarefas',
    resumo: 'Sistema em microsserviços em que o usuário cadastra tarefas e recebe um lembrete por e-mail antes do horário. Desenvolvi os 4 serviços do zero.',
    numeros: [
      ['4', 'microsserviços'],
      ['31', 'endpoints REST'],
      ['2', 'bancos: PostgreSQL e MongoDB'],
      ['JWT', 'autenticação entre serviços']
    ],
    fiz: [
      '<b>API de usuários</b> com cadastro, login, Spring Security, senhas em BCrypt e emissão de token JWT.',
      '<b>API de tarefas</b> no MongoDB, que valida o token consultando o serviço de usuários via OpenFeign.',
      '<b>Serviço de notificação</b> que envia e-mails em HTML com Thymeleaf e Spring Mail.',
      '<b>BFF</b> como porta de entrada única, documentado com Swagger, e um agendamento com <code>@Scheduled</code> que dispara os lembretes a cada 5 minutos.',
      '<b>Docker Compose</b> para subir os serviços e os bancos, e <b>GitHub Actions</b> rodando o build a cada Pull Request.'
    ],
    provas: [
      ['APIs REST com Spring Boot', '31 endpoints em 4 serviços, com DTOs e tratamento global de erros.', 'usuario'],
      ['Segurança', 'Spring Security, JWT e BCrypt; a API identifica o usuário pelo token.', 'usuario'],
      ['Integração entre serviços', 'OpenFeign com ErrorDecoder para traduzir os erros entre serviços.', 'bff-agendador-tarefas'],
      ['Bancos SQL e NoSQL', 'PostgreSQL com JPA e MongoDB com Spring Data.', 'agendador-tarefas'],
      ['Docker e CI', 'Dockerfile em cada serviço, Docker Compose e build no GitHub Actions.', 'bff-agendador-tarefas']
    ],
    repos: [
      ['bff-agendador-tarefas', ':8083', 'Porta de entrada, Swagger e agendamento dos lembretes.'],
      ['usuario', ':8080', 'Usuários e autenticação com Spring Security, JWT e PostgreSQL.'],
      ['agendador-tarefas', ':8081', 'Tarefas no MongoDB, com validação de token entre serviços.'],
      ['notificacao', ':8082', 'E-mails em HTML com Thymeleaf e Spring Mail.']
    ],
    diagrama: {
      nos: [
        { id: 'cliente', tipo: 'cliente', x: 16, y: 40, w: 104, h: 60, titulo: 'Cliente', sub: 'Swagger' },
        { id: 'bff', x: 232, y: 36, w: 176, h: 68, titulo: 'BFF', sub: ':8083 · porta de entrada', relogio: true },
        { id: 'usuario', x: 60, y: 198, w: 160, h: 66, titulo: 'Usuário', sub: ':8080 · login JWT' },
        { id: 'tarefas', x: 240, y: 198, w: 160, h: 66, titulo: 'Tarefas', sub: ':8081 · CRUD + status' },
        { id: 'notificacao', x: 420, y: 198, w: 160, h: 66, titulo: 'Notificação', sub: ':8082 · e-mail' },
        { id: 'postgres', tipo: 'banco', x: 82, y: 322, w: 116, titulo: 'PostgreSQL' },
        { id: 'mongo', tipo: 'banco', x: 262, y: 322, w: 116, titulo: 'MongoDB' },
        { id: 'smtp', tipo: 'email', x: 452, y: 316, w: 96, h: 56, titulo: 'Inbox' }
      ],
      arestas: [
        { id: 'cb', d: 'M120 70 H230' },
        { id: 'bu', d: 'M300 104 V150 H140 V196' },
        { id: 'bt', d: 'M320 104 V196' },
        { id: 'bn', d: 'M340 104 V150 H500 V196' },
        { id: 'tu', d: 'M240 231 H223', tracejada: true },
        { id: 'up', d: 'M140 264 V312' },
        { id: 'tm', d: 'M320 264 V312' },
        { id: 'nm', d: 'M500 264 V314' }
      ],
      rotulos: [
        { x: 134, y: 62, texto: 'HTTP + JWT' },
        { x: 352, y: 142, texto: 'OpenFeign' }
      ]
    },
    detalhes: {
      cliente: { n: 'Cliente', d: 'Front-end, Postman ou o Swagger UI do BFF. Fala só com o BFF e envia o token JWT no header Authorization.', t: ['REST', 'JSON', 'Bearer token'] },
      bff: { n: 'BFF Agendador de Tarefas', p: ':8083', r: 'bff-agendador-tarefas', d: 'Porta de entrada única. Repassa as chamadas com OpenFeign, traduz erros com um ErrorDecoder e roda o agendamento que dispara os lembretes.', t: ['OpenFeign', '@Scheduled', 'Swagger', 'Maven'] },
      usuario: { n: 'Usuário', p: ':8080', r: 'usuario', d: 'Cadastro de usuários, endereços e telefones. Login com Spring Security, senhas em BCrypt e emissão do token JWT.', t: ['Spring Security', 'JWT', 'JPA', 'PostgreSQL'] },
      tarefas: { n: 'Agendador de Tarefas', p: ':8081', r: 'agendador-tarefas', d: 'CRUD de tarefas no MongoDB com status de notificação. Valida o token no serviço de Usuário via OpenFeign.', t: ['MongoDB', 'OpenFeign', 'MapStruct'] },
      notificacao: { n: 'Notificação', p: ':8082', r: 'notificacao', d: 'Monta o e-mail em HTML com Thymeleaf e envia por SMTP. Credenciais fora do código, em variáveis de ambiente.', t: ['Spring Mail', 'Thymeleaf'] },
      postgres: { n: 'PostgreSQL', d: 'Banco relacional do serviço de Usuário, com relacionamentos um-para-muitos em JPA.', t: ['SQL', 'JPA / Hibernate'] },
      mongo: { n: 'MongoDB', d: 'Banco NoSQL do serviço de Tarefas, com buscas por período via query methods.', t: ['NoSQL', 'Spring Data MongoDB'] },
      smtp: { n: 'Caixa de entrada', d: 'Onde o lembrete chega: nome da tarefa, horário e descrição.', t: ['E-mail HTML'] }
    },
    fluxo: {
      titulo: 'fluxo de lembretes · dados de exemplo',
      passos: [
        [null, false, 'bff', { texto: '⏰ @Scheduled: buscando tarefas da próxima hora', cor: 'or' }],
        ['bu', false, 'usuario', 'POST /usuarios/login → Usuário'],
        ['bu', true, 'bff', '200 Bearer eyJhbGciOiJIUzI1NiJ9…'],
        ['bt', false, 'tarefas', 'GET /tarefas/eventos → Tarefas'],
        ['tm', false, 'mongo', 'find({ status: "PENDENTE" })'],
        ['tm', true, 'tarefas', { texto: '✔ 1 tarefa encontrada', cor: 'ok' }],
        ['bt', true, 'bff', '200 [ { "nomeTarefa": "Reunião com o time" } ]'],
        ['bn', false, 'notificacao', 'POST /email → Notificação'],
        ['nm', false, 'smtp', { texto: '✉ e-mail enviado', cor: 'ok' }],
        ['bn', true, 'bff', '200 OK'],
        ['bt', false, 'tarefas', 'PATCH /tarefas?status=NOTIFICADO → Tarefas'],
        ['bt', true, 'bff', { texto: '✔ status NOTIFICADO: o lembrete não é enviado de novo', cor: 'ok' }]
      ]
    }
  }
];
