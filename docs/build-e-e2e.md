# Build do EAS e Maestro no mesmo commit

> 08/12/2026.
> Workflows: [`.github/workflows/e2e.yml`](../.github/workflows/e2e.yml) (build + Maestro) ·
> [`.eas/workflows/build-main.yml`](../.eas/workflows/build-main.yml) (build a cada push na `main`).
> Scripts: [`scripts/e2e/`](../scripts/e2e/). Fluxos do Maestro: [`.maestro/`](../.maestro/README.md).

O professor pediu o **link do build do EAS** e a **execução do Maestro da mesma versão, citando o commit**.
O workflow **E2E** do GitHub Actions entrega os três juntos, na aba **Summary** de cada execução:

| O que aparece no resumo | De onde vem |
|---|---|
| Commit testado, com link | O commit em que o workflow rodou (`GITHUB_SHA`) |
| Link do build no expo.dev | `eas build --profile e2e`, disparado pelo próprio workflow |
| Commit registrado no build | O EAS grava o commit de cada build. O workflow **para com erro** se ele for diferente do commit testado |
| Resultado de cada fluxo do Maestro | Relatório JUnit do Maestro, rodado no APK desse build |

Relatório, capturas de tela das falhas e o log do Metro ficam nos artefatos da execução (`e2e-<commit>`).

## O que mudou no workflow do EAS

O `.eas/workflows/build-dev.yml` só disparava em push na branch `dev`, que não existe no repositório, então
nunca rodou. Ele virou `build-main.yml` e dispara em **push na `main`**. Para rodar à mão, de qualquer
branch: `eas workflow:run .eas/workflows/build-main.yml`.

Esse workflow gera o build de demonstração (perfil `preview`). O build dos testes é o do perfil `e2e`,
explicado abaixo.

## Como o E2E funciona

1. **Build no EAS**, perfil `e2e` do [`eas.json`](../eas.json): é o perfil `development` (development build,
   o mesmo tipo de app que o `npm run android` gera) com `withoutCredentials`, para não depender de keystore.
2. **Conferência do commit**: `scripts/e2e/evidencia.mjs conferir-build` recusa o build se ele não terminou,
   não tem APK, é de outro commit ou foi gerado com arquivos não commitados.
3. **Banco de teste**: Supabase local criado do zero no runner (migrations + seed), mais
   [`.maestro/dados-teste-local.sql`](../.maestro/dados-teste-local.sql). O banco da demonstração não é tocado.
4. **Metro** no runner, servindo o JavaScript **do mesmo commit** e apontando o app para o Supabase local.
   O development build busca o JavaScript no Metro; por isso os fluxos começam tocando no endereço do servidor.
5. **Emulador Android** (API 34) no runner: instala o APK do build e roda todos os fluxos de
   `.maestro/Maestro/` com [`scripts/e2e/rodar-maestro.sh`](../scripts/e2e/rodar-maestro.sh).
6. **Resumo**: `scripts/e2e/evidencia.mjs relatorio` junta build, commit e resultado do Maestro.

Nenhuma chave fica no repositório: as do Supabase local são lidas de `supabase status` na hora, e o CPF e a
senha do paciente de teste vêm do `supabase/seed.sql`.

## Configurar (uma vez)

Quem tem acesso ao projeto `agendasus` no expo.dev:

1. Em <https://expo.dev> → **Account settings → Access tokens**, crie um token.
2. No GitHub: **Settings → Secrets and variables → Actions → New repository secret**, com o nome
   `EXPO_TOKEN` e o token como valor.

Sem o secret, o push na `main` só mostra um aviso e não roda o E2E; a execução manual falha explicando o motivo.

## Rodar

- **Automático**: push na `main` que mexa no app, no banco, nos fluxos do Maestro ou no próprio workflow.
- **Manual**: aba **Actions → E2E (build EAS + Maestro) → Run workflow**, escolhendo a branch.
- **Reaproveitar um build**: informe o ID no campo `build_id`. Ele precisa ser do perfil `e2e` e do mesmo
  commit da branch escolhida; senão o workflow recusa.

Cada execução sem `build_id` gasta um build da cota do EAS e espera a fila do EAS (pode levar bastante tempo
no plano gratuito).

## Onde pegar os links para o relatório

Abra a execução em **Actions → E2E (build EAS + Maestro)** e copie da aba **Summary**:

- o link da execução (é a evidência do Maestro, com o commit);
- o link do build no expo.dev (`https://expo.dev/accounts/agendasus/projects/app-agendasus/builds/<id>`).

## Rodar na sua máquina (sem o GitHub Actions)

Gera a mesma evidência. Precisa de `eas login`, Docker, emulador Android aberto e Maestro instalado.
No Windows, use o Git Bash para os comandos `bash`.

```sh
git status                      # precisa estar limpo: o build tem que ser exatamente o commit atual
mkdir -p e2e-resultado          # pasta ignorada pelo git

# 1. Build no EAS e conferência do commit
eas build --platform android --profile e2e --non-interactive --wait --json > e2e-resultado/build.json
npm run e2e:evidencia -- conferir-build --build e2e-resultado/build.json --commit "$(git rev-parse HEAD)"

# 2. Baixe o APK, com o endereço da linha "APK:" que o comando acima mostra
curl --location --output e2e-resultado/app.apk "<endereço do APK>"

# 3. Banco de teste e Metro (em outro terminal), como em .maestro/README.md
npm run db:start
docker exec -i supabase_db_FabricaDeSoftware psql -U postgres -d postgres -f - < .maestro/dados-teste-local.sql
npx expo start                  # com o .env.local apontando para http://10.0.2.2:54321

# 4. Maestro no APK do build
APK=e2e-resultado/app.apk npm run e2e:maestro

# 5. Relatório
npm run e2e:evidencia -- relatorio --build e2e-resultado/build.json --junit e2e-resultado/junit.xml \
  --commit "$(git rev-parse HEAD)" --repositorio joaopedrogehlen25/FabricaDeSoftware \
  --saida e2e-resultado/evidencia.md
```

O `e2e-resultado/evidencia.md` traz o commit, o link do build e o resultado de cada fluxo.

## Limites conhecidos

- O E2E usa um **development build**: o código nativo vem do build do EAS e o JavaScript vem do Metro, do
  mesmo commit. O build `preview` (app fechado, sem Metro) não é testado pelo Maestro, porque os fluxos
  atuais começam pela tela do development build e porque ele aponta para o banco da demonstração.
- A integração do EAS com o GitHub (que dispara o `build-main.yml` no push) precisa estar ligada a este
  repositório, em expo.dev → projeto → **GitHub**. Se estiver ligada a outro repositório, o push não
  dispara nada; o `eas workflow:run` funciona do mesmo jeito.
- Os testes de `scripts/e2e/evidencia.mjs` rodam no CI (`npm run e2e:test`). O workflow E2E em si só pode
  ser validado com o `EXPO_TOKEN` cadastrado.
