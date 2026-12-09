# Testes E2E com Maestro

Os fluxos ficam em `.maestro/Maestro/`. Nenhum script tem endereço, chave ou senha escritos no código:
tudo vem de **variáveis de ambiente do Maestro**.

## Ambiente de teste: Supabase local

Os testes rodam contra o Supabase **local** (Docker), não contra o banco da nuvem usado na demonstração.
Alguns fluxos criam e apagam dados; no banco local isso não afeta ninguém.

1. Suba o banco local:
   ```
   npm run db:start
   ```
2. Carregue os dados que os fluxos procuram (unidade "ESF da Luz" e profissional "Murilo de Araújo").
   Pode rodar mais de uma vez:
   ```
   docker exec -i supabase_db_FabricaDeSoftware psql -U postgres -d postgres -f - < .maestro/dados-teste-local.sql
   ```
   Depois de um `npm run db:reset`, rode este passo de novo.
3. Aponte o app para o banco local no `.env.local` (no emulador Android, `10.0.2.2` é o seu computador):
   ```
   EXPO_PUBLIC_SUPABASE_URL=http://10.0.2.2:54321
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY do npm run db:status>
   ```
4. Rode o app no emulador (`npm run android`) e os fluxos no Maestro com as variáveis abaixo.

## Variáveis

| Variável            | Valor no ambiente local                                   |
|---------------------|-----------------------------------------------------------|
| `SUPABASE_URL`      | `http://127.0.0.1:54321` (os scripts rodam no computador) |
| `SUPABASE_ANON_KEY` | `ANON_KEY` mostrada por `npm run db:status`               |
| `SERVICE_ROLE_KEY`  | `SERVICE_ROLE_KEY` mostrada por `npm run db:status`       |
| `PACIENTE_CPF`      | `123.456.789-00` (paciente de teste do `supabase/seed.sql`) |
| `PACIENTE_SENHA`    | senha do paciente de teste, no `supabase/seed.sql`        |

Não escreva as chaves em arquivos do repositório. No Maestro Studio, cadastre-as num perfil de ambiente;
pela linha de comando, passe com `-e`:

```
maestro test -e SUPABASE_URL=http://127.0.0.1:54321 -e SUPABASE_ANON_KEY=... -e SERVICE_ROLE_KEY=... -e PACIENTE_CPF=123.456.789-00 -e PACIENTE_SENHA=... .maestro/Maestro/us03-impede-dupla-marcacao.yaml
```

## Todos os fluxos de uma vez, no build do EAS

`npm run e2e:maestro` roda todos os fluxos e lê sozinho as chaves do Supabase local e o paciente de teste do `supabase/seed.sql`.
No GitHub Actions, o workflow **E2E** gera o build no EAS, roda esses fluxos no APK do build e registra o commit
e o link do build. Veja [docs/build-e-e2e.md](../docs/build-e-e2e.md).
