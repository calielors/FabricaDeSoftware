# Correções do Relatório Técnico Final

> US-24 (SCRUM-50) · 06/12/2026.
> Texto revisado das seções do Relatório Técnico Final que divergiam do produto entregue.
> Fonte de verdade: o código da branch `main` de
> [joaopedrogehlen25/FabricaDeSoftware](https://github.com/joaopedrogehlen25/FabricaDeSoftware).

## Divergências encontradas

Os itens 4 e 5 foram confirmados nos documentos do repositório. Os itens 1 a 3 são o que costuma divergir entre o planejado e o entregue: confira cada um no relatório.

| # | Onde | Versão planejada / desatualizada | O que é de fato |
|---|---|---|---|
| 1 | Arquitetura | Um servidor/API intermediário entre o app e o banco | O app (mobile e web) fala **direto com o Supabase** pelo `@supabase/supabase-js`, com a chave pública (`anon`). Não há servidor próprio. A segurança fica no banco (RLS e funções RPC). |
| 2 | Arquitetura | Login e cadastro feitos pelo app direto no Supabase Auth | Paciente entra e se cadastra por **CPF** pelas Edge Functions `login-paciente` e `register-paciente`. O servidor da UBS entra no portal por e-mail e senha no Supabase Auth. |
| 3 | Arquitetura | Integração com gov.br, e-SUS e SISREG | Nenhuma dessas integrações foi feita no MVP. O botão "Entrar com o gov.br" só preenche o usuário de teste. |
| 4 | Referências | Repositório `calielors/FabricaDeSoftware` (citado na One-Page-Spec, seção 6.3) | Esse é o repositório **original**, parado desde jul/2026. A entrega foi feita no fork `joaopedrogehlen25/FabricaDeSoftware`. |
| 5 | Referências / README | Badge e links para `MarianeAparecida/FabricaDeSoftware` | Esse repositório foi **renomeado** para `joaopedrogehlen25/FabricaDeSoftware` (o GitHub redireciona: mesmo repositório). O README foi corrigido. |
| 6 | Documento todo | Marcadores de conteúdo pendente (`[inserir]`, `TODO`, `XXX`, "a definir") | Remover todos. Checklist no fim deste arquivo. |

## Seção de arquitetura (texto para o relatório)

### Visão geral

O AgendaSUS tem duas partes:

1. **Aplicativo** em React Native com Expo (Expo Router). O mesmo código gera o app Android e a versão web (React Native Web). A versão web inclui o **portal da unidade**, usado pelos servidores das UBS (`/portal`).
2. **Supabase**, que é o backend inteiro: banco PostgreSQL, autenticação (Supabase Auth), API REST gerada a partir do banco (PostgREST) e Edge Functions (Deno).

Não existe servidor de aplicação próprio entre os dois. O app usa a biblioteca `@supabase/supabase-js` (`src/services/supabase.ts`) com dois valores, que entram no build por variáveis de ambiente:

- `EXPO_PUBLIC_SUPABASE_URL`: endereço do projeto Supabase;
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`: chave pública (`anon`). Ela pode ficar no app porque não dá acesso a nada sozinha.

### Como o mobile acessa o Supabase

```
App (Android / Web)
   │  supabase-js  (URL + chave anon + JWT do usuário logado)
   ▼
Supabase
   ├─ Auth ............ sessão, recuperação de senha, token com o perfil (hook custom_access_token)
   ├─ Edge Functions .. login-paciente, register-paciente, send-email
   ├─ PostgREST ....... tabelas paciente, consulta, unidade_saude, profissional
   └─ RPC (funções) ... buscar_disponibilidade_agenda, horarios_ocupados, portal_*
         │
         ▼
     PostgreSQL com RLS em todas as tabelas
```

| Operação | Como é feita | Onde está |
|---|---|---|
| Login do paciente (CPF + senha) | Edge Function `login-paciente`. Ela acha o e-mail pelo CPF, autentica no Auth e devolve a sessão, que o app grava com `setSession` | `supabase/functions/login-paciente`, `src/contexts/AuthContext.tsx` |
| Cadastro do paciente | Edge Function `register-paciente` (valida CPF e cria usuário e paciente) | `supabase/functions/register-paciente`, `app/auth/cadastro.tsx` |
| Recuperação de senha | `auth.resetPasswordForEmail` e `auth.updateUser`; o código de validação sai pela Edge Function `send-email` | `app/recuperarSenha/`, `src/services/recuperacaoSenha.ts` |
| Horários disponíveis | RPC `buscar_disponibilidade_agenda` e `horarios_ocupados` | `src/services/consultas.ts` |
| Agendar, listar e cancelar consultas | Acesso direto à tabela `consulta`, limitado pelas políticas RLS ao próprio paciente | `src/services/consultas.ts` |
| Dados pessoais e endereço | Acesso direto à tabela `paciente` (só o próprio registro) | `app/home/(perfil)/` |
| Medicamentos | Leitura das tabelas `disponibilidade` e `medicamento` | `app/servicos/medicamentos.tsx` |
| Portal da unidade | `auth.signInWithPassword` + RPCs `portal_meu_perfil`, `portal_agenda`, `portal_atualizar_status` e `portal_equipe`. O servidor **não** lê as tabelas direto, só pelas funções, que conferem perfil e unidade | `src/services/portal.ts`, `supabase/migrations/20260930210000_portal_servidor.sql` |

> **Atenção:** as telas de remarcação, cancelamento e gestão de profissionais do portal chamam 6 RPCs que ainda não existem no banco (veja `docs/matriz-rastreabilidade.md`). O relatório não deve apresentar essas funções como entregues.

A chave `service_role`, que ignora o RLS, só é usada **dentro das Edge Functions**, no servidor do Supabase. Ela nunca vai para o app.

### Segurança

- **RLS ativo em todas as tabelas** do schema `public`. Cada política tem comentário no banco (US-20, `docs/politicas-de-acesso.md`).
- Regras de agendamento garantidas pelo banco, não só pela tela: um horário por profissional (índice único parcial), sem horário retroativo, sem dupla marcação em acessos simultâneos (US-02, US-03, US-16).
- Datas gravadas como `timestamptz`, no fuso da unidade (US-04, `docs/data-e-hora.md`).
- A sessão do paciente fica guardada no aparelho com AsyncStorage (`src/utils/auth.ts`).

### Ambientes

| Ambiente | Uso | Supabase |
|---|---|---|
| Local | Desenvolvimento e testes E2E (Maestro) | Supabase CLI no Docker (`npm run db:start`), com `supabase/migrations` e `supabase/seed.sql` |
| CI | GitHub Actions a cada PR e push na `main`: typecheck, testes unitários, build web e testes pgTAP | Supabase local criado do zero no runner |
| Demonstração | App distribuído por build EAS e versão web em Docker/nginx | Projeto Supabase na nuvem |

## Seção de referências (texto para o relatório)

**Repositório de código da entrega**

- joaopedrogehlen25/FabricaDeSoftware. Branch `main`. Disponível em: <https://github.com/joaopedrogehlen25/FabricaDeSoftware>.
  É um fork de `calielors/FabricaDeSoftware`. Antes se chamava `MarianeAparecida/FabricaDeSoftware`; os links antigos redirecionam para ele.

**Repositório de origem (histórico)**

- calielors/FabricaDeSoftware. Disponível em: <https://github.com/calielors/FabricaDeSoftware>. Repositório inicial do projeto (abr/2026), sem as entregas das sprints seguintes.

**Documentação do projeto**

- One-Page-Spec do AgendaSUS (Google Docs), link no `README.md`.
- Associação das HUs com os protótipos (Google Sheets), link no `README.md`.
- Protótipos no Figma (SUSAGENDAMENTO), link no `README.md`.
- Documentação técnica na pasta `docs/` do repositório. A matriz de rastreabilidade está em `docs/matriz-rastreabilidade.md`.

**Tecnologias**

- Expo / React Native: <https://docs.expo.dev>
- Supabase (Auth, PostgREST, Edge Functions, RLS): <https://supabase.com/docs>
- Maestro (testes E2E mobile): <https://maestro.dev>
- pgTAP (testes do banco): <https://pgtap.org>

## Checklist de revisão do documento final

- [ ] A seção de arquitetura diz que o app acessa o Supabase direto (sem API própria) e cita RLS, RPC e Edge Functions.
- [ ] Nenhuma menção a integração pronta com gov.br, e-SUS ou SISREG. Se aparecerem, devem estar como trabalho futuro.
- [ ] As referências apontam `joaopedrogehlen25/FabricaDeSoftware` como repositório da entrega.
- [ ] Busca no documento (Ctrl+F) sem resultado para: `TODO`, `XXX`, `TBD`, `[inserir`, `a definir`, `pendente`, `Lorem`, `(colocar`, `??`.
- [ ] Sumário atualizado depois das mudanças.
