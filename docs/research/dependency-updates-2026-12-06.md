# Atualização de dependências do Watch Wise

Consulta de 6 de dezembro de 2026 com Bun 1.4.0. O manifesto usa versões exatas, por isso `bun outdated` manteve a coluna `Update` nas versões atuais. A coluna `Latest` mostrou 42 dependências diretas com atualização. `bun update --latest --dry-run` simulou 241 alterações na árvore, incluindo transitivas.

## Versões propostas

O lote candidato combina 38 atualizações diretas. A validação usou uma cópia isolada do commit atual.

| Dependência                  |   Atual |  Latest | Proposta                                                                   |
| ---------------------------- | ------: | ------: | -------------------------------------------------------------------------- |
| `@adonisjs/auth`             |  10.1.0 |  10.1.1 | Atualizar                                                                  |
| `@adonisjs/core`             |   7.5.0 |   7.7.2 | Atualizar                                                                  |
| `@adonisjs/cors`             |   3.0.0 |   3.0.1 | Atualizar                                                                  |
| `@adonisjs/inertia`          |   5.0.1 |   5.0.6 | Atualizar                                                                  |
| `@adonisjs/lucid`            |  22.4.2 |  22.5.1 | Atualizar                                                                  |
| `@adonisjs/session`          |   8.1.0 |   8.4.0 | Atualizar                                                                  |
| `@adonisjs/shield`           |   9.0.0 |   9.0.1 | Atualizar                                                                  |
| `@adonisjs/static`           |   2.0.1 |   2.0.2 | Atualizar                                                                  |
| `@adonisjs/vite`             |   6.0.1 |   6.0.5 | Atualizar                                                                  |
| `@base-ui/react`             |   1.7.0 |   1.9.0 | Atualizar                                                                  |
| `@fontsource-variable/inter` |   5.3.0 |   5.3.1 | Atualizar                                                                  |
| `@inertiajs/react`           |   3.7.0 |  3.11.0 | Atualizar                                                                  |
| `@tailwindcss/vite`          |   4.3.3 |   4.3.5 | Atualizar                                                                  |
| `@tanstack/react-query`      | 5.102.5 | 5.108.6 | Atualizar                                                                  |
| `@tuyau/core`                |   1.2.2 |   1.3.1 | Atualizar                                                                  |
| `@tuyau/react-query`         |   1.1.0 |   1.1.2 | Atualizar                                                                  |
| `edge.js`                    |   6.5.1 |   6.5.2 | Atualizar                                                                  |
| `lucide-react`               |  1.34.0 |  1.88.0 | Atualizar                                                                  |
| `motion`                     |  13.4.0 |  15.0.1 | Manter 13.4.0. Avaliar a migração para v15 separadamente.                  |
| `openid-client`              |   6.9.0 |   6.9.1 | Atualizar                                                                  |
| `react`                      |  19.2.8 |  19.3.1 | Atualizar                                                                  |
| `react-dom`                  |  19.2.8 |  19.3.1 | Atualizar                                                                  |
| `shadcn`                     |  4.19.0 |  4.24.1 | Atualizar                                                                  |
| `tailwind-merge`             |   3.6.0 |   3.7.3 | Atualizar                                                                  |
| `tailwindcss`                |   4.3.3 |   4.3.5 | Atualizar                                                                  |
| `@adonisjs/assembler`        |   8.5.0 |   8.6.2 | Atualizar                                                                  |
| `@japa/runner`               |   5.3.0 |   5.4.0 | Atualizar                                                                  |
| `@poppinss/ts-exec`          |   1.4.4 |   1.5.2 | Manter 1.4.4. A 1.5.2 impede o codegen no Bun 1.4.0.                       |
| `@types/bun`                 |   1.4.0 |   1.4.5 | Atualizar                                                                  |
| `@types/luxon`               |   3.7.5 |   3.7.6 | Atualizar                                                                  |
| `@types/node`                |  25.9.1 | 26.6.11 | Manter 25.9.1. Avaliar v26 junto da superfície de APIs suportada pelo Bun. |
| `@types/react`               | 19.2.18 |  19.3.3 | Atualizar                                                                  |
| `@types/react-dom`           |  19.2.5 |  19.3.0 | Atualizar                                                                  |
| `@types/sinon`               |  22.0.0 |  22.0.2 | Atualizar                                                                  |
| `@vitejs/plugin-react`       |   6.1.0 |   6.3.1 | Atualizar                                                                  |
| `eslint`                     |  10.9.1 | 10.16.0 | Atualizar                                                                  |
| `hot-hook`                   |   1.0.0 |   1.1.0 | Atualizar                                                                  |
| `pino-pretty`                |  13.1.3 |  13.2.0 | Atualizar                                                                  |
| `portless`                   |  0.15.6 |  0.19.0 | Atualizar                                                                  |
| `prettier`                   |   3.9.6 |  3.10.2 | Atualizar                                                                  |
| `typescript`                 |   6.0.3 |   7.0.2 | Manter 6.0.3. O Assembler 8.6.2 aceita TS 5 e 6.                           |
| `vite`                       |   8.2.2 |   8.4.1 | Atualizar                                                                  |

Atualizar Core com Assembler, o adaptador Adonis com Inertia React, React com React DOM e seus tipos, Vite com o plugin React e o adaptador Adonis, e Tailwind com seu plugin Vite. Atualizar Tuyau junto de TanStack Query mantém o cliente gerado e a integração na mesma rodada de validação.

## Compatibilidade

- Core 7.7.2 pede Assembler `^8.6.0`. Assembler 8.6.2 declara TypeScript `^5.0.0 || ^6.0.0`. TypeScript 7.0.2 está fora desse intervalo. [Manifesto do Core](https://registry.npmjs.org/@adonisjs%2Fcore/7.7.2) · [Manifesto do Assembler](https://registry.npmjs.org/@adonisjs%2Fassembler/8.6.2)
- Inertia Adonis 5.0.6 aceita Core 7, Session 8, Vite Adonis 6, Inertia client `^3.4.0` e React `^19.2.3`. Inertia React 3.11.0 traz Core 3.11.0 e aceita React 19. A instalação resolveu uma única versão de Inertia Core. [Manifesto do adaptador](https://registry.npmjs.org/@adonisjs%2Finertia/5.0.6) · [Manifesto do cliente](https://registry.npmjs.org/@inertiajs%2Freact/3.11.0)
- Vite Adonis 6.0.5 pede Core `^7.5.0` e Vite `^8.0.0`. O plugin React 6.3.1 também aceita Vite 8. Tuyau React Query 1.1.2 aceita Tuyau Core 1.x e TanStack Query 5. [Vite Adonis](https://registry.npmjs.org/@adonisjs%2Fvite/6.0.5) · [Plugin React](https://registry.npmjs.org/@vitejs%2Fplugin-react/6.3.1) · [Tuyau React Query](https://registry.npmjs.org/@tuyau%2Freact-query/1.1.2)
- `@poppinss/ts-exec` 1.5.2 falhou em `bun ace codegen` com `Export named 'registerHooks' not found in module 'node:module'`. A versão 1.4.4 restaurou o codegen no Bun 1.4.0. [Pacote publicado](https://registry.npmjs.org/@poppinss%2Fts-exec/1.5.2)

## Novidades com aplicação no projeto

- **Navegação no Inertia 3.9 e 3.10.** O evento `navigate` ganhou um tipo de navegação. Vale usá-lo para revisar quando `inertia/lib/reload_on_history_navigation.ts` recarrega as props de listas, preservando a restauração via voltar/avançar. A 3.10 também corrige respostas atrasadas que podiam reverter navegações e ajustes na restauração do scroll de `InfiniteScroll`. Priorize catálogo, filtros e biblioteca na validação. [Inertia 3.9](https://github.com/inertiajs/inertia/releases/tag/v3.9.0) · [Inertia 3.10](https://github.com/inertiajs/inertia/releases/tag/v3.10.0)
- **Live props no Inertia 3.11.** Avaliar quando houver um estado de sincronização de provedor para mostrar em tempo real. Antes da adoção, confirmar o suporte no adapter Adonis à parte do protocolo exigida pelo recurso. [Inertia 3.11](https://github.com/inertiajs/inertia/releases/tag/v3.11.0)
- **Tipos e redirects no adaptador Adonis.** A 5.0.6 reforça a checagem de `inertia.render()` quando `share()` tem chaves opcionais. A 5.0.2 preserva a limpeza do histórico em redirects, evita mudanças desnecessárias na sessão e calcula a versão dos assets uma vez por processo. [Adaptador 5.0.2](https://github.com/adonisjs/inertia/releases/tag/v5.0.2) · [Adaptador 5.0.6](https://github.com/adonisjs/inertia/releases/tag/v5.0.6)
- **Configuração de segredos no Adonis Core 7.7.** `env:add --type=secret` adiciona a validação `Env.schema.secret()` e omite o valor de `.env.example`. É útil ao adicionar credenciais de provedores ao projeto. [Core 7.7.0](https://github.com/adonisjs/core/releases/tag/v7.7.0)
- **Inertia 3.8.** Corrige salto de rolagem no Safari em `InfiniteScroll` React e evita que uma resposta otimista antiga reverta uma interação mais recente. Também adiciona `WhenMounted`. A correção de scroll beneficia as listas existentes. Atualizações otimistas para marcações de assistido cabem em uma mudança posterior, com rollback validado. [Inertia 3.8](https://github.com/inertiajs/inertia/releases/tag/v3.8.0)
- **Lucid 22.5.** Permite nomes de página distintos em paginação, útil se uma página passar a hospedar listas paginadas independentes. Inclui comandos `db:create` e `db:drop` e correções de transações, migrations e geração de schema. [Lucid 22.5.0](https://github.com/adonisjs/lucid/releases/tag/v22.5.0)
- **Session 8.4.** `session.flashInputErrors()` permite retornar ao formulário com um erro de campo descoberto depois da validação, como uma rejeição de configuração por um provedor. O adaptador Inertia consome o mesmo flash de erros. [Session 8.4.0](https://github.com/adonisjs/session/releases/tag/v8.4.0)
- **Core 7.7.2 e Assembler 8.6.2.** Os barrels de controllers, eventos, listeners e transformers passam a respeitar `directories` do `adonisrc.ts`. O projeto usa `indexEntities()` e geração do registry Tuyau. Essa correção importa se algum diretório for customizado. [Core 7.7.2](https://github.com/adonisjs/core/releases/tag/v7.7.2) · [Assembler 8.6.2](https://github.com/adonisjs/assembler/releases/tag/v8.6.2)
- **Lucid 22.5.1.** Erros do banco em `COMMIT` passam a rejeitar a operação sem disparar hooks de commit indevidamente. É relevante porque as ações dos provedores Radarr e Sonarr são disparadas após commit. [Lucid 22.5.1](https://github.com/adonisjs/lucid/releases/tag/v22.5.1)
- **Tuyau.** Core 1.3 adiciona os tipos `Route` e `Path` por registry. React Query 1.1.1 aplica opções HTTP globais como timeout a queries, infinite queries e mutations, com precedência das opções locais. Pode centralizar timeouts no cliente de API existente. [Tuyau Core 1.3.0](https://github.com/Julien-R44/tuyau/releases/tag/%40tuyau/core%401.3.0) · [Tuyau React Query 1.1.1](https://github.com/Julien-R44/tuyau/releases/tag/%40tuyau/react-query%401.1.1)
- **Auth, Shield, CORS, Static e Vite.** Auth aguarda a gravação de sessão e cookies no `loginAs()` do browser client. Shield passa a registrar seu middleware como singleton. CORS reduz o trabalho no preflight e altera o stub para novos projetos. Static ganha `prefixes` opcional para limitar consultas no filesystem. Vite corrige builds SSR com saída customizada e padroniza o nome do manifest. [Auth](https://github.com/adonisjs/auth/releases/tag/v10.1.1) · [Shield](https://github.com/adonisjs/shield/releases/tag/v9.0.1) · [CORS](https://github.com/adonisjs/cors/releases/tag/v3.0.1) · [Static](https://github.com/adonisjs/static/releases/tag/v2.0.2) · [Vite](https://github.com/adonisjs/vite/releases/tag/v6.0.5)

## Resultado da validação no Bun 1.4.0

- Instalação, `bun ace codegen`, `bun run lint` e `bun run vite:build` passaram com `ts-exec` 1.4.4. O build emitiu aviso de tamanho de bundle. A instalação bloqueou o postinstall de `@swc/core` e os comandos acima funcionaram sem executá-lo.
- O typecheck passou no projeto atual e falhou no lote. Em `config/encryption.ts`, duas cópias de `@poppinss/utils` produzem tipos nominais incompatíveis para `Secret`. Em `providers/api_provider.ts`, `SimplePaginatorMetaKeys` descreve nomes de campos, e o código depende dele para tipar valores dos metadados de paginação. Na implementação, validar a deduplicação de `@poppinss/utils` e tipar o contrato de saída de paginação preservando os valores e nomes publicados pela API.
- A suíte candidata na porta alternativa teve 144 de 152 testes aprovados. As falhas de rolagem infinita em séries e filmes também ocorrem com o lockfile atual, pois cada seletor encontra dois links. As quatro falhas de Home e login por usuário/e-mail também se repetem na versão atual, aguardando o texto `The screen is waiting`. O teste de callback OIDC fixa a porta 3334 na asserção. A suíte OIDC passou com 16 de 16 testes ao repetir na porta esperada. A restauração de progresso via histórico falhou na suíte candidata completa, passou isoladamente com o lote candidato e passou na suíte de episódios com o lockfile atual. A estabilidade desse fluxo ainda precisa ser confirmada.
- Os manifests dos pacotes principais do Adonis documentam Node 24 ou superior. O resultado acima descreve o que foi exercitado no Bun 1.4.0 usado pelo Watch Wise.

## Ordem proposta

1. Atualizar Core, Assembler, Lucid, Session e o restante do ecossistema Adonis com `ts-exec` fixado em 1.4.4. Restaurar o typecheck e verificar os arquivos gerados.
2. Atualizar Inertia, React e Vite em conjunto com seus adaptadores e validar navegação, formulários, flash e rolagem. Dar atenção ao teste de restauração do progresso via histórico.
3. Aplicar o restante das atualizações da tabela em grupos pequenos. Manter os saltos de major de TypeScript, Motion e tipos do Node para investigações próprias.
