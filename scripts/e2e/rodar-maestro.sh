#!/usr/bin/env bash
# Instala o APK do build do EAS no emulador e roda todos os fluxos do Maestro contra o Supabase local.
# Usado pelo workflow .github/workflows/e2e.yml e também serve na sua máquina (Git Bash, Linux ou macOS).
#
# Antes de rodar: emulador aberto, `npm run db:start`, dados de teste carregados e o Metro no ar
# (`npx expo start`) apontando para o banco local. Passo a passo em docs/build-e-e2e.md.
#
#   APK=e2e-resultado/app.apk bash scripts/e2e/rodar-maestro.sh
#
# Variáveis (todas opcionais):
#   APK                caminho do APK baixado do EAS. Sem ela, usa o app já instalado no emulador.
#   SAIDA              pasta dos resultados (padrão: e2e-resultado). Gera junit.xml e a pasta debug/.
#   SUPABASE_ANON_KEY, SERVICE_ROLE_KEY   padrão: lidas de `npx supabase status -o env`.
#   PACIENTE_CPF, PACIENTE_SENHA          padrão: paciente de teste do supabase/seed.sql.
set -uo pipefail

cd "$(dirname "$0")/../.."

APP_ID="com.anonymous.AgendaSUS"
SAIDA="${SAIDA:-e2e-resultado}"
mkdir -p "$SAIDA"

falhar() {
  echo "Erro: $1" >&2
  exit 1
}

command -v adb >/dev/null || falhar "adb não encontrado. Instale o Android SDK e abra o emulador."
command -v maestro >/dev/null || falhar "maestro não encontrado. Veja https://docs.maestro.dev"

# Chaves do Supabase local: nunca ficam escritas no repositório.
if [ -z "${SUPABASE_ANON_KEY:-}" ] || [ -z "${SERVICE_ROLE_KEY:-}" ]; then
  status="$(npx supabase status -o env 2>/dev/null)" || falhar "Supabase local parado. Rode: npm run db:start"
  SUPABASE_ANON_KEY="$(printf '%s\n' "$status" | sed -n 's/^ANON_KEY="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p')"
  SERVICE_ROLE_KEY="$(printf '%s\n' "$status" | sed -n 's/^SERVICE_ROLE_KEY="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p')"
fi
[ -n "$SUPABASE_ANON_KEY" ] && [ -n "$SERVICE_ROLE_KEY" ] || falhar "não consegui ler ANON_KEY e SERVICE_ROLE_KEY do Supabase local."

# Paciente de teste: o mesmo do seed, para não repetir CPF e senha aqui.
PACIENTE_CPF="${PACIENTE_CPF:-$(sed -n 's/^-- *CPF: *//p' supabase/seed.sql | head -n 1 | tr -d '\r')}"
PACIENTE_SENHA="${PACIENTE_SENHA:-$(sed -n 's/^-- *Senha: *//p' supabase/seed.sql | head -n 1 | tr -d '\r')}"
[ -n "$PACIENTE_CPF" ] && [ -n "$PACIENTE_SENHA" ] || falhar "não achei o paciente de teste em supabase/seed.sql. Defina PACIENTE_CPF e PACIENTE_SENHA."

if [ -n "${APK:-}" ]; then
  [ -f "$APK" ] || falhar "APK não encontrado: $APK"
  echo "Instalando $APK no emulador..."
  adb install -r "$APK" || falhar "não foi possível instalar o APK."
fi
adb shell pm path "$APP_ID" >/dev/null 2>&1 || falhar "o app $APP_ID não está instalado no emulador. Informe APK=<caminho>."

# O development build carrega o JavaScript do Metro. Abre o app uma vez antes dos testes para o
# primeiro carregamento (o mais demorado) não consumir o tempo de espera dos fluxos.
adb reverse tcp:8081 tcp:8081 >/dev/null 2>&1 || true
adb shell "am start -a android.intent.action.VIEW -d 'agendasus://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081' $APP_ID" >/dev/null 2>&1 || true
sleep "${AQUECIMENTO_SEGUNDOS:-45}"

echo "Rodando os fluxos do Maestro..."
maestro test \
  -e SUPABASE_URL="${SUPABASE_URL:-http://127.0.0.1:54321}" \
  -e SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY" \
  -e SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" \
  -e PACIENTE_CPF="$PACIENTE_CPF" \
  -e PACIENTE_SENHA="$PACIENTE_SENHA" \
  --format junit --output "$SAIDA/junit.xml" \
  --debug-output "$SAIDA/debug" \
  .maestro/Maestro
codigo=$?

echo "Resultado em $SAIDA/junit.xml (código de saída do Maestro: $codigo)"
exit "$codigo"
