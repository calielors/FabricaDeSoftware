# Matriz de rastreabilidade: requisito, ticket e teste

> US-25 · Criada em 06/12/2026, com base na `main` (último merge: PR #10, 02/12/2026).
> Liga cada requisito a um ticket do Jira e aos casos de teste que o cobrem.

## Legenda

- **Requisito**: histórias (HU) e regras de negócio (RN) da One-Page-Spec, seção 6, e requisitos técnicos (RT) que surgiram nas sprints. Se a seção 4 do Relatório Técnico Final usar outra numeração, acrescente a coluna "Req. relatório" e preencha com o código de lá.
- **Ticket**: código da história no Jira (`US-xx`). A chave `SCRUM-nn` aparece quando ela consta nos commits e branches.
- **Caso de teste**: `CT-xx`, descrito na tabela de casos de teste, mais abaixo.
- **Status**: situação do ticket no fim da última sprint.
  - ✅ Concluído: código na `main` e teste automatizado passando.
  - 🟡 Concluído, só com teste manual: código na `main` sem teste automatizado.
  - ⬜ Não iniciado.
  - ⛔ Fora do escopo do MVP.

## Matriz

| Requisito | Descrição | Ticket | Casos de teste | Status |
|---|---|---|---|---|
| HU 1 | Agendar consulta online | US-01 (grade dinâmica) | CT-01, CT-02, CT-03 | ✅ |
| HU 1 / RN05 | Profissional precisa ter grade cadastrada antes de receber consultas | US-01 | CT-01, CT-02 | ✅ |
| HU 1 / RN01 | Uma consulta ativa por profissional, data e horário | US-02 | CT-04, CT-05 | ✅ |
| RN02 | Um horário só pode ser marcado por um paciente, inclusive em acessos simultâneos | US-03 (SCRUM-53: teste Maestro) | CT-06, CT-07, CT-08 | ✅ |
| HU 1 | Não oferecer horário retroativo; horário cancelado volta para a lista | US-16 | CT-09 | ✅ |
| HU 3 | Cancelar consulta | US-16, US-20 | CT-09, CT-10 | ✅ |
| HU 3 / RN03 | Remarcar e cancelar pelo portal; prazo mínimo de antecedência (ex.: 24h) | Subtarefa [FE] Tela de cancelamento e remarcação | — | ⬜ Só a tela. As RPCs `portal_remarcar_consulta` e `portal_cancelar_consulta` não existem nas migrations, e o prazo de 24h não é validado |
| HU 4 | Histórico de consultas com status correto | US-07, US-08 | CT-11, CT-12 | ✅ |
| HU 4 | Ordenação, filtros e calendário em "Minhas consultas" | US-07 | CT-14 | 🟡 |
| HU 6 | Cadastro e login do paciente por CPF | US-13 | CT-03 (login), CT-14 | 🟡 Cadastro sem teste automatizado |
| HU 6 | Recuperar senha (app e web) | US-11, US-13 | CT-13, CT-14 | 🟡 |
| HU 2 / RN09 / RN10 | Confirmação e lembrete de consulta por e-mail/notificação | — | — | ⬜ Só existe o envio de e-mail do Auth (recuperação de senha) |
| HU 5 | Consultar medicamento na farmácia da UBS | — (sem ticket identificado) | CT-14 | 🟡 A tela lê as tabelas `disponibilidade` e `medicamento`; sem teste automatizado |
| RN04 | Paciente agenda só na UBS a que está vinculado | — | — | ⬜ |
| RN06 / RN11 | Notificar médico ou paciente sobre cancelamento e remarcação | — | — | ⬜ |
| RN07 | Log de auditoria de agendamento, cancelamento e alteração | — | CT-06 (histórico preserva a consulta cancelada) | ⬜ Sem tabela de auditoria |
| RN08 | Proteção de dados (LGPD): cada usuário vê só os próprios dados | US-20 | CT-10 | ✅ |
| RT01 | Portal da unidade: servidor vê e altera só a própria unidade, por perfil | US-06 | CT-15 | ✅ |
| RT02 | Servidor registra realização, falta e confirmação da consulta | US-08 | CT-11, CT-12 | ✅ |
| RT02b | Gestão de profissionais e horários no portal | Subtarefa [FE] Tela de gestão de profissionais e horários | — | ⬜ Só a tela. As RPCs `portal_profissionais`, `portal_cadastrar_profissional`, `portal_atualizar_profissional` e `portal_desativar_profissional` não existem nas migrations |
| RT03 | Data e hora com fuso horário da unidade | US-04 | CT-16 | ✅ |
| RT04 | Envio de e-mails do Auth por SMTP externo | [BE] Integrar envio de e-mails com SMTP externo | CT-17 | ✅ |
| RT05 | Credenciais fora do código (variáveis de ambiente e segredos do EAS) | US-21, SCRUM-90 | CT-18 | ✅ |
| RT06 | Pipeline de CI (typecheck, testes, build, pgTAP) | US-18 | CT-18 | ✅ |
| Integrações | gov.br, e-SUS, SISREG | — | — | ⛔ Trabalho futuro |

## Casos de teste

| Caso | O que verifica | Tipo | Arquivo | Como rodar |
|---|---|---|---|---|
| CT-01 | Grade de horários vem do banco (dinâmica) | E2E | `.maestro/Maestro/us01-grade-dinamica.yaml` | Maestro (`.maestro/README.md`) |
| CT-02 | Mudar a grade no banco atualiza o app sem novo build | E2E | `.maestro/Maestro/us01-grade-atualiza-sem-rebuild.yaml` | Maestro |
| CT-03 | Login e agendamento de ponta a ponta | E2E | `.maestro/Maestro/login.yaml`, `agendar-consulta.yaml` | Maestro |
| CT-04 | Disponibilidade por profissional na tela | E2E | `.maestro/Maestro/us02 disponibilidade por profissional.yaml` | Maestro |
| CT-05 | Mesmo horário livre para outro profissional; bloqueado para o mesmo (5 asserções) | Banco | `supabase/tests/database/us02_disponibilidade_profissional.test.sql` | `npm run db:test` |
| CT-06 | Segundo paciente no mesmo horário é recusado pelo banco (7 asserções) | Banco | `supabase/tests/database/us03_concorrencia_agendamento.test.sql` | `npm run db:test` |
| CT-07 | App impede dupla marcação | E2E | `.maestro/Maestro/us03-impede-dupla-marcacao.yaml` | Maestro |
| CT-08 | Horário ocupado por outro paciente antes da confirmação | E2E | `.maestro/Maestro/us03-horario-indisponivel-na-confirmacao.yaml` | Maestro |
| CT-09 | Sem horário retroativo; cancelar libera o horário (6 asserções) | Banco | `supabase/tests/database/us16_regras_agendamento.test.sql` | `npm run db:test` |
| CT-10 | Políticas RLS: paciente só vê e altera o que é dele; anônimo bloqueado (32 asserções) | Banco | `supabase/tests/database/rls.test.sql` | `npm run db:test` |
| CT-11 | Servidor confirma, marca realizada e falta; realizada não vira falta (7 asserções) | Banco | `supabase/tests/database/us08_status_consulta.test.sql` | `npm run db:test` |
| CT-12 | Histórico do paciente mostra o status certo | E2E | `.maestro/Maestro/us08-historico-status.yaml` | Maestro |
| CT-13 | Recuperação de senha com e-mail capturado no Mailpit | Manual | `docs/envio-de-email.md` | Roteiro manual |
| CT-14 | Telas sem teste automatizado: cadastro, filtros e calendário, medicamentos, recuperação de senha na web | Manual | — | Roteiro manual da sprint |
| CT-15 | Portal: isolamento por unidade, perfis atendente e gestor, hook do token (27 asserções) | Banco | `supabase/tests/database/portal.test.sql` | `npm run db:test` |
| CT-16 | Fuso horário: gravação em UTC e exibição no fuso da unidade (17 asserções) | Banco | `supabase/tests/database/fuso_horario.test.sql` | `npm run db:test` |
| CT-17 | Script de configuração do SMTP (8 testes) | Unitário | `scripts/configurar-smtp.test.mjs` | `npm run smtp:test` |
| CT-18 | Pipeline: typecheck, testes, build web e pgTAP sem segredos | CI | `.github/workflows/ci.yml` | Automático em PR e push na `main` |

## Cobertura atual

Situação dos 17 requisitos da spec (HU 1 a 6 e RN01 a RN11):

- **Com teste automatizado (✅):** HU 1, HU 3 (cancelar pelo app), HU 4, RN01, RN02, RN05, RN08.
- **Implementados, só com teste manual (🟡):** HU 5, HU 6.
- **Não iniciados ou incompletos (⬜):** HU 2, RN03, RN04, RN06, RN07, RN09, RN10, RN11.

Prioridades sugeridas para as próximas entregas:

1. **Criar no banco as 6 RPCs do portal** que o front já chama (`portal_remarcar_consulta`, `portal_cancelar_consulta`, `portal_profissionais`, `portal_cadastrar_profissional`, `portal_atualizar_profissional`, `portal_desativar_profissional`). Hoje essas telas dão erro ao salvar.
2. Prazo de cancelamento validado no banco (RN03) e log de auditoria (RN07).
3. Confirmação e lembrete de consulta (HU 2, RN09, RN10).
4. Testes automatizados de cadastro e medicamentos (HU 5, HU 6).

## Como atualizar no fim de cada sprint

1. No Jira, filtre os tickets que foram para **Concluído** na sprint.
2. Para cada ticket, ache a linha do requisito (ou crie uma) e preencha a coluna Ticket com `US-xx` e a chave `SCRUM-nn`.
3. Liste os casos de teste do PR do ticket. Se o caso for novo, crie um `CT-xx` na tabela de casos de teste, com o arquivo e o comando.
4. Atualize o Status (✅ só com teste automatizado passando no CI) e a seção "Cobertura atual".
5. Mude a data no topo deste arquivo e faça o commit com a chave da US-25 na mensagem.
