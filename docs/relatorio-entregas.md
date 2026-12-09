# Relatório de entregas por integrante

> SCRUM-81 · 09/12/2026, com base na `main` no commit [`7c7c396`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/7c7c396) (merge do PR #12).
> Liga a entrega de cada integrante ao Pull Request, ao commit e ao ticket do Jira.
> Requisito por requisito, com os casos de teste: [matriz de rastreabilidade](matriz-rastreabilidade.md).

## Como este relatório foi montado

- **Fonte**: o histórico da `main` (`git log`) e os Pull Requests #1 a #12 do repositório
  [joaopedrogehlen25/FabricaDeSoftware](https://github.com/joaopedrogehlen25/FabricaDeSoftware). Período: 20/09/2026 a 09/12/2026.
- **Ticket**: o código que aparece na mensagem do commit, no nome da branch ou no título do PR. `US-xx` é o
  código da história no Jira; `SCRUM-nn` é a chave do card. Quando o commit não cita código, a coluna diz de onde ele foi tirado.
- **PR**: "sem PR" quer dizer que o commit foi enviado direto para a `main`. As entregas de código sem PR são
  todas de até 07/10/2026; o primeiro PR mesclado é de 19/10/2026. Nesses casos a ligação é o link do commit.
- **Quem não aparece**: integrante sem commit nem PR no repositório (trabalho só no Jira, no Figma ou nos
  documentos) não aparece aqui. Complete pelo Jira, no quadro da sprint.
- **Jira**: os tickets ficam no [quadro do projeto SCRUM](https://marianebiazzi21.atlassian.net/jira/software/projects/SCRUM/boards/1).
  A chave de cada história é o número da US mais 50 (US-01 = SCRUM-51, ..., US-25 = SCRUM-75), conferido no Jira
  em 09/12/2026. Os links estão na tabela "Por ticket".

## Resumo

| Integrante | GitHub | PRs de autoria | Commits direto na `main` | Tickets |
|---|---|---|---|---|
| Felipe dos Santos | [felipesantos100504](https://github.com/felipesantos100504) | #3, #4, #5, #8, #9, #10 | 1 | US-01, US-02, US-03 (SCRUM-53), US-08, US-16, US-18 (SCRUM-68), US-20 (SCRUM-70), SCRUM-90 |
| Luiz Eduardo Jelonschek | [SonyBlackk](https://github.com/SonyBlackk) | #2, #12 | 7 | US-04, US-06, US-11, US-20, US-21, [BE] SMTP externo |
| Victor Galvão | [brb193](https://github.com/brb193) | #1 | 4 | US-01, US-02, US-03, US-08 |
| João Paulo Veronese | [JPVeronese](https://github.com/JPVeronese) | #6 | 1 | US-07, US-13, subtarefas [FE] |
| Mariane Aparecida | [MarianeAparecida](https://github.com/MarianeAparecida) | #11 | 0 | US-24, US-25 (épico SCRUM-50) |
| João Pedro Gehlen | [joaopedrogehlen25](https://github.com/joaopedrogehlen25) | nenhum (mesclou 8) | 3 | SCRUM-81 |

## Entregas de cada integrante

Os links de commit e de PR levam ao GitHub.

### Felipe dos Santos

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Testes E2E (Maestro) de grade dinâmica, disponibilidade por profissional e dupla marcação | US-01, US-02, US-03 | sem PR | [`d00321f`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/d00321f) | `.maestro/Maestro/` |
| Teste E2E do histórico com status e correção da espera no login | US-08 | [#1](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/1) (PR do Victor) | [`9f62493`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/9f62493) | `.maestro/Maestro/us08-historico-status.yaml` |
| Testes do banco: horário retroativo e cancelamento | US-16 | [#3](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/3) | [`c802acc`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/c802acc) | `supabase/tests/database/us16_regras_agendamento.test.sql` |
| Comentário que faltava na política `grade_atendimento_select` (o teste 32 do RLS falhava) | US-20 · SCRUM-70 | [#4](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/4) | [`144dc10`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/144dc10) | `supabase/migrations/20261104120000_comentario_politica_grade_atendimento.sql` |
| Pipeline de CI: typecheck, testes unitários, build web e pgTAP | US-18 · SCRUM-68 | [#5](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/5) | [`f982a25`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/f982a25) | `.github/workflows/ci.yml` |
| Maestro sem URL, chave ou senha no código; banco local como ambiente de teste | SCRUM-90 | [#8](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/8) | [`1efd895`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/1efd895) | `.maestro/README.md`, `.maestro/dados-teste-local.sql` |
| Teste de tela: horário ocupado por outra pessoa antes da confirmação | US-03 · SCRUM-53 | [#9](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/9) | [`920151b`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/920151b) | `.maestro/Maestro/us03-horario-indisponivel-na-confirmacao.yaml` |
| Maestro: troca de mês por gesto e limpeza da consulta criada pelo teste | SCRUM-90 | [#10](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/10) | [`bace043`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/bace043) | `.maestro/Maestro/agendar-consulta-cleanup.js` |

### Luiz Eduardo Jelonschek

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Backend Supabase local: schema, seed, Edge Functions e usuário de teste | sem código no commit | sem PR | [`33b6fde`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/33b6fde) | `supabase/` |
| Políticas de acesso (RLS) revisadas, testadas e documentadas | US-20 | sem PR | [`81d8c3b`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/81d8c3b) | `supabase/tests/database/rls.test.sql`, `docs/politicas-de-acesso.md` |
| Data e hora com fuso horário da unidade | US-04 | sem PR | [`ddccf5d`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/ddccf5d) | `supabase/tests/database/fuso_horario.test.sql`, `docs/data-e-hora.md` |
| Portal da unidade: login de servidor e perfil de acesso | US-06 | sem PR | [`7bf39d8`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/7bf39d8) | `app/portal/`, `supabase/tests/database/portal.test.sql`, `docs/portal-da-unidade.md` |
| Redefinição de senha pela web | US-11 | [#2](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/2) | [`f7c96c9`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/f7c96c9), [`0d101d3`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/0d101d3) | `app/recuperarSenha/` |
| Envio de e-mails do Auth por SMTP externo; Docker da versão web | [BE] Integrar envio de e-mails com SMTP externo | [#2](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/2) | [`2f058d1`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/2f058d1) | `scripts/configurar-smtp.mjs` (8 testes), `docs/envio-de-email.md` |
| Ajustes no README (três edições de uma linha) | sem ticket | sem PR | [`a9b5062`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/a9b5062), [`90a77af`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/90a77af), [`31cd19a`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/31cd19a) | `README.md` |
| Build do EAS na `main`, E2E com Maestro no mesmo commit e este relatório | SCRUM-81 (relatório); pedido do professor (build + Maestro) | [#12](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/12) | [`fe71a7d`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/fe71a7d), [`3916157`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/3916157) | `.github/workflows/e2e.yml`, `docs/build-e-e2e.md`, `docs/relatorio-entregas.md` |
| Credenciais em variáveis de ambiente e segredos do EAS | US-21 | **não mesclado**, sem PR | [`90284b7`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/90284b7), na branch `claude/gifted-gates-nnw613` | Fora da `main`. Veja "Pendências" |

### Victor Galvão

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Grade dinâmica de horários (RPC no banco e telas de agendamento) | US-01 | sem PR | [`2f98f76`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/2f98f76) | `supabase/migrations/20260930190000_us01_grade_atendimento_rpc.sql` |
| Disponibilidade por profissional | US-02 (código tirado do nome dos arquivos) | sem PR | [`a224b67`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/a224b67) | `supabase/tests/database/us02_disponibilidade_profissional.test.sql` |
| Proteção contra agendamento duplicado em acessos simultâneos | US-03 (código tirado do nome dos arquivos) | sem PR | [`41649d7`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/41649d7) | `supabase/tests/database/us03_concorrencia_agendamento.test.sql` |
| Ordem das migrations, para o banco subir do zero | sem ticket | sem PR | [`6499cc4`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/6499cc4) | `docs/relatorio-correcao-migrations.md` |
| Status correto no histórico de consultas | US-08 | [#1](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/1) | [`ee79846`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/ee79846) | `supabase/tests/database/us08_status_consulta.test.sql`, `docs/status-consulta.md` |

### João Paulo Veronese

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Ordenação, filtros e calendário | US-07 | sem PR | [`b62e846`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/b62e846) | `app/portal/index.tsx` |
| Recuperação de senha e validação de CPF no cadastro | US-13 | [#6](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/6) | [`2d5bba4`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/2d5bba4) | `app/recuperarSenha/`, `src/utils/validarCpf.ts` |
| Telas do portal: cancelamento e remarcação; gestão de profissionais e horários; registro de realização, falta e confirmação | Subtarefas [FE] com esses nomes | [#6](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/6) | [`e911869`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/e911869) | `app/portal/index.tsx`, `src/services/portal.ts`. Só a tela: as funções do banco que elas chamam ainda não existem (veja a matriz) |

### Mariane Aparecida

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Matriz de rastreabilidade: requisito, ticket e teste | US-25 | [#11](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/11) | [`3b5beea`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/3b5beea) | `docs/matriz-rastreabilidade.md` |
| Correções do Relatório Técnico Final: seções de arquitetura e de referências | US-24 · épico SCRUM-50 | [#11](https://github.com/joaopedrogehlen25/FabricaDeSoftware/pull/11) | [`3b5beea`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/3b5beea) | `docs/relatorio-tecnico-correcoes.md` |

### João Pedro Gehlen

| Entrega | Ticket | PR | Commit | Onde está |
|---|---|---|---|---|
| Padronização de nomes de estilos, componentes e utilitários; cores movidas para o tema | sem ticket | sem PR | [`3ba0570`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/3ba0570), [`c8a825e`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/c8a825e), [`60d85d6`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/60d85d6) | `app/`, `src/styles/`, `src/components/` |
| [PO] Organizar Issues no GitHub com responsável e vincular cada entrega ao PR | SCRUM-81 · épico SCRUM-50 | Issue [#7](https://github.com/joaopedrogehlen25/FabricaDeSoftware/issues/7), aberta | [`d1584cb`](https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/d1584cb), na branch `feature/SCRUM-81-teste` (teste da integração com o Jira, não mesclado) | Este relatório atende ao item "cada entrega ligada ao seu PR" |
| Revisão e merge dos PRs #1, #4, #5, #6, #8, #9, #10 e #12 | — | — | — | Aba Pull requests |

## Por ticket

| Ticket | Jira | Quem | PR ou commit |
|---|---|---|---|
| US-01 | [SCRUM-51](https://marianebiazzi21.atlassian.net/browse/SCRUM-51) | Victor (implementação), Felipe (teste E2E) | `2f98f76`, `d00321f` |
| US-02 | [SCRUM-52](https://marianebiazzi21.atlassian.net/browse/SCRUM-52) | Victor (implementação e teste do banco), Felipe (teste E2E) | `a224b67`, `d00321f` |
| US-03 | [SCRUM-53](https://marianebiazzi21.atlassian.net/browse/SCRUM-53) | Victor (implementação e teste do banco), Felipe (testes E2E) | `41649d7`, `d00321f`, #9 |
| US-04 | [SCRUM-54](https://marianebiazzi21.atlassian.net/browse/SCRUM-54) | Luiz | `ddccf5d` |
| US-06 | [SCRUM-56](https://marianebiazzi21.atlassian.net/browse/SCRUM-56) | Luiz | `7bf39d8` |
| US-07 | [SCRUM-57](https://marianebiazzi21.atlassian.net/browse/SCRUM-57) | João Paulo | `b62e846` |
| US-08 | [SCRUM-58](https://marianebiazzi21.atlassian.net/browse/SCRUM-58) | Victor (implementação e teste do banco), Felipe (teste E2E) | #1 |
| US-11 | [SCRUM-61](https://marianebiazzi21.atlassian.net/browse/SCRUM-61) | Luiz | #2 |
| US-13 | [SCRUM-63](https://marianebiazzi21.atlassian.net/browse/SCRUM-63) | João Paulo | #6 |
| US-16 | [SCRUM-66](https://marianebiazzi21.atlassian.net/browse/SCRUM-66) | Felipe (testes do banco) | #3 |
| US-18 | [SCRUM-68](https://marianebiazzi21.atlassian.net/browse/SCRUM-68) | Felipe | #5 |
| US-20 | [SCRUM-70](https://marianebiazzi21.atlassian.net/browse/SCRUM-70) | Luiz (políticas e testes), Felipe (correção) | `81d8c3b`, #4 |
| US-21 | [SCRUM-71](https://marianebiazzi21.atlassian.net/browse/SCRUM-71) | Luiz | `90284b7`, fora da `main` |
| US-24, US-25 | [SCRUM-74](https://marianebiazzi21.atlassian.net/browse/SCRUM-74), [SCRUM-75](https://marianebiazzi21.atlassian.net/browse/SCRUM-75) (épico [SCRUM-50](https://marianebiazzi21.atlassian.net/browse/SCRUM-50)) | Mariane | #11 |
| [PO] Issues e vínculo com PRs | [SCRUM-81](https://marianebiazzi21.atlassian.net/browse/SCRUM-81) | João Pedro (organização das Issues), Luiz (este relatório) | Issue #7, #12 |
| Maestro: ambiente de teste | [SCRUM-90](https://marianebiazzi21.atlassian.net/browse/SCRUM-90) | Felipe | #8, #10 |
| [BE] SMTP externo | [SCRUM-33](https://marianebiazzi21.atlassian.net/browse/SCRUM-33) | Luiz | #2 |
| Subtarefas [FE] do portal | sem chave identificada | João Paulo | #6 |

## Pendências de rastreabilidade

1. **16 dos 30 commits do período entraram direto na `main`, sem PR** (todos até 07/10/2026, mais três edições
   do README). Para eles a ligação com o ticket é só o link do commit.
2. **A US-21 não está na `main`.** O commit `90284b7` ficou na branch `claude/gifted-gates-nnw613` e não tem PR.
   A matriz de rastreabilidade marca o requisito RT05 (US-21, SCRUM-90) como concluído; hoje só a parte do
   Maestro (SCRUM-90, PR #8) está na `main`.
3. **A chave `SCRUM-nn` só aparece em cinco tickets nos commits e branches** (SCRUM-53, 68, 70, 81 e 90), além do
   épico SCRUM-50. As demais chaves da tabela "Por ticket" foram tiradas do Jira, não do histórico do Git.
4. **Nenhum PR tem `Closes #N`** e só existe uma Issue no GitHub (#7). Os critérios de aceite do SCRUM-81 pedem
   uma Issue por ticket da sprint, com responsável.
5. **Os PRs #1 a #11 não têm revisão registrada** no GitHub (nenhum "Approve").

## Histórico anterior

Os 75 commits de 10/09/2025 a 16/04/2026 vêm do repositório original
([calielors/FabricaDeSoftware](https://github.com/calielors/FabricaDeSoftware)) e não fazem parte das entregas acima:
Alec S. (28), Jonatan Donida (25), edubgn1 (13), Paulo Bastos (7), Caliel Ramos (1) e ericacastro-ux (1).

## Como atualizar

```sh
# PRs com autor, quem mesclou e data
gh pr list --repo joaopedrogehlen25/FabricaDeSoftware --state all --json number,title,author,mergedBy,mergedAt

# Commits do período, sem os merges
git log main --no-merges --since=2026-09-01 --date=short --format="%h | %an | %ad | %s"

# PR de um commit. Lista vazia ([]) quer dizer que ele entrou direto na main, sem PR
gh api repos/joaopedrogehlen25/FabricaDeSoftware/commits/<sha>/pulls --jq "[.[].number]"
```

Para cada PR novo, acrescente uma linha na tabela do autor e na tabela "Por ticket", com a chave do Jira no
título do PR (`SCRUM-nn`). Mude a data e o commit no topo deste arquivo.
