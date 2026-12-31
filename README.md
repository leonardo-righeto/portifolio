# leorigheto.dev — Portfólio

Portfólio de **Leonardo Righeto**, Desenvolvedor Back-End Java · Spring Boot · Microsserviços.

🔗 **Acesse:** https://leorigheto-dev.vercel.app

Site estático em HTML, CSS e JavaScript puro, sem build. Portfólio objetivo, focado em vagas de desenvolvedor back-end Java júnior ou estágio remoto. Cada projeto tem um diagrama interativo e uma animação do fluxo.

Hospedado gratuitamente na Vercel.

## Estrutura

```
├── index.html        # Página
├── css/style.css     # Estilos (identidade visual leorigheto.dev)
├── js/projetos.js    # Lista de projetos: textos, diagrama e fluxo de cada um
├── js/main.js        # Monta o diagrama, a animação do fluxo e as seções
└── assets/           # Logo, favicon e currículo em PDF
```

## Adicionar um projeto

1. Abra `js/projetos.js`.
2. Copie o bloco `{ ... }` do Agendador de Tarefas, cole depois dele (separado por vírgula) e troque os textos, as caixas do diagrama e os passos do fluxo.
3. Faça commit e push: a Vercel publica sozinha.

O primeiro projeto da lista é o principal. Com dois ou mais, o site mostra botões para trocar de projeto, e cada um tem o seu "Ver o fluxo funcionando".

## Rodar localmente

Abra o `index.html` no navegador. Não há dependências nem etapa de build.
