// Testes de scripts/e2e/evidencia.mjs. Rodar: npm run e2e:test
import assert from "node:assert/strict";
import { test } from "node:test";

import { conferirBuild, lerJUnit, montarRelatorio, normalizarBuild } from "./evidencia.mjs";

const COMMIT = "a86f60a1b2c3d4e5f60718293a4b5c6d7e8f9012";

// Formato de `eas build --json`: uma lista com um build por plataforma.
function buildDoEas(mudancas = {}) {
  return [
    {
      id: "0f1e2d3c-aaaa-bbbb-cccc-1234567890ab",
      status: "FINISHED",
      platform: "ANDROID",
      buildProfile: "e2e",
      gitCommitHash: COMMIT,
      appVersion: "1.0.0",
      appBuildVersion: "7",
      sdkVersion: "54.0.0",
      artifacts: { applicationArchiveUrl: "https://expo.dev/artifacts/eas/abc.apk" },
      app: { slug: "app-agendasus", ownerAccount: { name: "agendasus" } },
      ...mudancas,
    },
  ];
}

const JUNIT = `<?xml version='1.0' encoding='UTF-8'?>
<testsuites>
  <testsuite name="Test Suite" device="emulator-5554" tests="3" failures="1" time="95.2">
    <testcase id="login" name="login" classname="login" time="21.4" status="SUCCESS"/>
    <testcase id="us02" name="us02 disponibilidade por profissional" classname="us02" time="3.0" status="SUCCESS">
    </testcase>
    <testcase id="us03" name="us03-impede-dupla-marcacao" classname="us03" time="70.8" status="ERROR">
      <failure>Element not found: Text matching regex: Ol&#225;, .*! | tela &lt;inicial&gt;</failure>
    </testcase>
  </testsuite>
</testsuites>`;

test("normalizarBuild lê a lista do `eas build --json` e monta o link da página do build", () => {
  const build = normalizarBuild(buildDoEas());
  assert.equal(build.id, "0f1e2d3c-aaaa-bbbb-cccc-1234567890ab");
  assert.equal(build.commit, COMMIT);
  assert.equal(build.perfil, "e2e");
  assert.equal(build.apkUrl, "https://expo.dev/artifacts/eas/abc.apk");
  assert.equal(
    build.url,
    "https://expo.dev/accounts/agendasus/projects/app-agendasus/builds/0f1e2d3c-aaaa-bbbb-cccc-1234567890ab",
  );
});

test("normalizarBuild aceita o objeto do `eas build:view --json` e usa conta e slug do app.json", () => {
  const [objeto] = buildDoEas({ app: undefined });
  const build = normalizarBuild(objeto, { conta: "agendasus", slug: "app-agendasus" });
  assert.match(build.url, /^https:\/\/expo\.dev\/accounts\/agendasus\/projects\/app-agendasus\/builds\//);
});

test("normalizarBuild escolhe o build Android quando há mais de uma plataforma", () => {
  const ios = { ...buildDoEas()[0], id: "ios-1", platform: "IOS" };
  assert.equal(normalizarBuild([ios, ...buildDoEas()]).plataforma, "android");
});

test("normalizarBuild recusa arquivo sem build", () => {
  assert.throws(() => normalizarBuild([]), /nenhum build/);
});

test("conferirBuild aprova build terminado, com APK, do mesmo commit", () => {
  assert.deepEqual(conferirBuild(normalizarBuild(buildDoEas()), COMMIT), []);
});

test("conferirBuild recusa build de outro commit", () => {
  const problemas = conferirBuild(normalizarBuild(buildDoEas()), "f".repeat(40));
  assert.equal(problemas.length, 1);
  assert.match(problemas[0], /não do commit testado/);
});

test("conferirBuild recusa build que falhou, sem APK ou com arquivos não commitados", () => {
  const falhou = normalizarBuild(buildDoEas({ status: "ERRORED", artifacts: {} }));
  assert.equal(conferirBuild(falhou, COMMIT).length, 2);

  const sujo = conferirBuild(normalizarBuild(buildDoEas()), COMMIT, { arvoreSuja: true });
  assert.match(sujo[0], /não commitados/);

  const semCommit = normalizarBuild(buildDoEas({ gitCommitHash: undefined }));
  assert.match(conferirBuild(semCommit, COMMIT)[0], /não registrou o commit/);
});

test("lerJUnit conta os fluxos e lê a mensagem de falha", () => {
  const junit = lerJUnit(JUNIT);
  assert.equal(junit.total, 3);
  assert.equal(junit.passaram, 2);
  assert.equal(junit.falharam, 1);
  assert.equal(junit.fluxos[1].nome, "us02 disponibilidade por profissional");
  assert.equal(junit.fluxos[2].status, "falhou");
  assert.equal(junit.fluxos[2].erro, "Element not found: Text matching regex: Olá, .*! | tela <inicial>");
});

test("lerJUnit devolve zero fluxos para um XML vazio", () => {
  assert.equal(lerJUnit("<testsuites></testsuites>").total, 0);
});

test("montarRelatorio cita o commit, o link do build e o resultado de cada fluxo", () => {
  const texto = montarRelatorio({
    build: normalizarBuild(buildDoEas()),
    junit: lerJUnit(JUNIT),
    commit: COMMIT,
    repositorio: "joaopedrogehlen25/FabricaDeSoftware",
    execucaoUrl: "https://github.com/joaopedrogehlen25/FabricaDeSoftware/actions/runs/1",
    maestroVersao: "2.0.10",
    data: "2026-12-08",
  });
  assert.match(texto, new RegExp(`https://github.com/joaopedrogehlen25/FabricaDeSoftware/commit/${COMMIT}`));
  assert.match(texto, /https:\/\/expo\.dev\/accounts\/agendasus\/projects\/app-agendasus\/builds\/0f1e2d3c/);
  assert.match(texto, /✅ igual ao commit testado/);
  assert.match(texto, /❌ 2 de 3 fluxos passaram \(Maestro 2\.0\.10\)/);
  assert.match(texto, /\| us03-impede-dupla-marcacao \| ❌ falhou \| 1 min 11 s \|/);
  // O "|" da mensagem de erro não pode quebrar a tabela nem a lista.
  assert.match(texto, /tela <inicial>/);
  assert.match(texto, /Olá, \.\*! \\\| tela/);
});

test("montarRelatorio avisa quando o build é de outro commit ou o Maestro não rodou", () => {
  const texto = montarRelatorio({
    build: normalizarBuild(buildDoEas()),
    junit: null,
    commit: "f".repeat(40),
  });
  assert.match(texto, /❌ diferente do commit testado/);
  assert.match(texto, /O build não serve de evidência/);
  assert.match(texto, /O Maestro não gerou resultado/);
});

test("montarRelatorio marca tudo certo quando todos os fluxos passam", () => {
  const junit = lerJUnit(JUNIT.replace('status="ERROR"', 'status="SUCCESS"').replace(/<failure>.*<\/failure>/, ""));
  const texto = montarRelatorio({ build: normalizarBuild(buildDoEas()), junit, commit: COMMIT });
  assert.match(texto, /✅ 3 de 3 fluxos passaram/);
  assert.doesNotMatch(texto, /Falhas/);
});
