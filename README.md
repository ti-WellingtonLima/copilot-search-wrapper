# Busca AI — Web chatbot com GitHub Copilot SDK

Aplicativo demonstrativo inspirado **no layout** da página inicial do Google, mas sem copiar logotipo, marcas ou resultados. É um chatbot de respostas geradas por IA, **não realiza buscas web**.

## Arquitetura

`Navegador (HTML/CSS/JS) -> Express local (/api/chat) -> GitHub Copilot SDK -> Copilot CLI -> modelo`

## Requisitos

- Node.js 20+;
- Acesso ao GitHub Copilot (inclusive planos suportados pelo SDK), ou BYOK devidamente configurado;
- Credenciais do GitHub Copilot no CLI (com login no terminal) **ou** variável `COPILOT_GITHUB_TOKEN` definida no ambiente do servidor.

Não confunda com o serviço GitHub Models: a **API GitHub Models foi desativada em 30/07/2026**. O projeto usa o GitHub **Copilot SDK**, disponibilizado oficialmente em 2026.

## Executar

```bash
npm install
# Autentique no Copilot CLI, se ainda não estiver autenticado:
# copilot login
npm start
```

Abra `http://127.0.0.1:3000`. Para desenvolvimento, `npm run dev`.

É possível configurar `COPILOT_GITHUB_TOKEN` no **ambiente do servidor**, sem adicionar o token ao código. Consulte as [opções oficiais de autenticação](https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/authenticate). Dependendo da sua conta, é necessário configurar a autorização e as permissões exigidas pelo GitHub.

## Segurança e limites

- `HOST=127.0.0.1` por padrão: não está exposto à rede pública.
- Nunca armazene tokens no HTML, JS do navegador, repositório ou histórico Git.
- `.env` e derivados são ignorados pelo Git; `.env.example` não contém credenciais.
- Limite de 12 consultas/hora por IP, 100 consultas por processo e 2 simultâneas, configuráveis por variáveis de ambiente. Reiniciar o processo zera os contadores (limite demonstrativo, **não garante teto de custos**).
- O limite de caracteres ajuda a conter entradas excessivas, mas **não equivale a limite de tokens nem a custo máximo**.
- Cada pergunta abre e encerra sua própria sessão: sem histórico enviado ao modelo, para reduzir custo e evitar sessão compartilhada. O navegador exibe o histórico visual local.
- O SDK opera em modo texto, com permissões de ferramentas recusadas por padrão. Nada é executado no computador a pedido do usuário.
- O navegador renderiza a resposta como texto, não como HTML (mitiga XSS).
- Não publicar em acesso público sem autenticação de usuários, controle de uso/billing, quotas persistentes, proteção contra abuso, logs seguros e revisão de segurança.

## Executar testes

```bash
npm test
```

## Referências oficiais

- [Introdução ao Copilot SDK](https://docs.github.com/en/copilot/get-started/sdk-quickstart)
- [Autenticação do Copilot SDK](https://docs.github.com/en/copilot/how-tos/copilot-sdk/auth/authenticate)
- [GitHub Models foi aposentado](https://docs.github.com/en/github-models)
- [Exemplo fornecido](https://github.com/prof-emilio-resende/fit-es-intelli-web-dev)

## Escopo

Este projeto foi desenvolvido como demonstração independente. Não inclui credenciais e **não foi publicado**. A integração real com o modelo exige autenticação válida, indisponível neste ambiente de geração do código.
