#!/usr/bin/env node
// Evidência do E2E: liga um build do EAS à execução do Maestro e ao commit testado.
//
//   node scripts/e2e/evidencia.mjs conferir-build --build build.json --commit <sha>
//       Confere se o build terminou, tem APK, foi gerado a partir do commit informado e se não há
//       arquivos não commitados na pasta (o EAS envia a pasta como está).
//       Sai com erro se não for o caso. No GitHub Actions, grava build_id, build_url e apk_url
//       como saídas do passo.
//
//   node scripts/e2e/evidencia.mjs relatorio --build build.json --junit junit.xml --commit <sha>
//       Escreve o relatório em Markdown (saída padrão, ou no arquivo de --saida).
//
// build.json é a saída de `eas build ... --json` ou de `eas build:view <id> --json`.
// junit.xml é a saída de `maestro test --format junit --output junit.xml ...`.
// Passo a passo completo: docs/build-e-e2e.md.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

/** Aceita a lista devolvida por `eas build --json` ou o objeto de `eas build:view --json`. */
export function normalizarBuild(json, padrao = {}) {
  const lista = Array.isArray(json) ? json : [json];
  const b = lista.find((x) => String(x?.platform).toUpperCase() === "ANDROID") ?? lista[0];
  if (!b || !b.id) throw new Error("O arquivo do build não tem nenhum build do EAS.");

  const conta = b.app?.ownerAccount?.name ?? padrao.conta;
  const slug = b.app?.slug ?? padrao.slug;
  return {
    id: b.id,
    status: b.status ?? "",
    plataforma: String(b.platform ?? "").toLowerCase(),
    perfil: b.buildProfile ?? "",
    commit: b.gitCommitHash ?? "",
    versao: b.appVersion ?? "",
    versaoBuild: b.appBuildVersion ?? "",
    sdk: b.sdkVersion ?? "",
    apkUrl: b.artifacts?.applicationArchiveUrl ?? b.artifacts?.buildUrl ?? "",
    url: conta && slug ? `https://expo.dev/accounts/${conta}/projects/${slug}/builds/${b.id}` : "",
    concluidoEm: b.completedAt ?? "",
  };
}

/**
 * Devolve a lista de motivos pelos quais o build NÃO serve de evidência para o commit.
 * `arvoreSuja`: havia arquivos não commitados na pasta de onde o build foi enviado. O EAS envia a pasta
 * como está, então o build levaria código que não é do commit.
 */
export function conferirBuild(build, commit, { arvoreSuja = false } = {}) {
  const problemas = [];
  if (build.status !== "FINISHED") {
    problemas.push(`o build ${build.id} não terminou com sucesso (status: ${build.status || "desconhecido"})`);
  }
  if (!build.apkUrl) problemas.push(`o build ${build.id} não tem APK para baixar`);
  if (!build.commit) {
    problemas.push(`o EAS não registrou o commit do build ${build.id}`);
  } else if (build.commit !== commit) {
    problemas.push(`o build ${build.id} é do commit ${build.commit}, não do commit testado (${commit})`);
  }
  if (arvoreSuja) {
    problemas.push("há arquivos não commitados nesta pasta: o build pode ter código que não está no commit");
  }
  return problemas;
}

function atributo(tag, nome) {
  const m = tag.match(new RegExp(`\\b${nome}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`));
  return m ? desescapar(m[1] ?? m[2]) : "";
}

function desescapar(texto) {
  return texto
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
}

/** Lê o relatório JUnit do Maestro: um <testcase> por fluxo. */
export function lerJUnit(xml) {
  const fluxos = [];
  const casos = /<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g;
  for (const m of xml.matchAll(casos)) {
    const atributos = m[1];
    const corpo = m[3] ?? "";
    const falha = corpo.match(/<(failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/);
    const ignorado = /<skipped\b/.test(corpo);
    const statusXml = atributo(atributos, "status").toUpperCase();

    let status = "passou";
    if (falha || statusXml === "ERROR" || statusXml === "FAILED") status = "falhou";
    else if (ignorado || (statusXml && statusXml !== "SUCCESS")) status = "não rodou";

    let erro = "";
    if (falha) {
      erro = (atributo(falha[2], "message") || desescapar((falha[3] ?? "").replace(/<!\[CDATA\[|\]\]>/g, ""))).trim();
    }
    fluxos.push({
      nome: atributo(atributos, "name") || atributo(atributos, "id") || "(sem nome)",
      status,
      segundos: Number(atributo(atributos, "time")) || 0,
      erro,
    });
  }
  return {
    fluxos,
    total: fluxos.length,
    passaram: fluxos.filter((f) => f.status === "passou").length,
    falharam: fluxos.filter((f) => f.status === "falhou").length,
  };
}

function celula(texto) {
  return String(texto).replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}

function duracao(segundos) {
  if (!segundos) return "—";
  const s = Math.round(segundos);
  return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
}

/** Monta o Markdown da evidência. `junit` pode ser null quando o Maestro não chegou a rodar. */
export function montarRelatorio({ build, junit, commit, repositorio, execucaoUrl, maestroVersao, data }) {
  const curto = commit.slice(0, 7);
  const linkCommit = repositorio
    ? `[\`${curto}\`](https://github.com/${repositorio}/commit/${commit})`
    : `\`${curto}\``;
  const problemas = conferirBuild(build, commit);
  const mesmoCommit = build.commit === commit;

  const detalhes = [
    build.perfil && `perfil \`${build.perfil}\``,
    build.plataforma,
    build.versao && `app ${build.versao}${build.versaoBuild ? ` (${build.versaoBuild})` : ""}`,
    build.sdk && `Expo SDK ${build.sdk}`,
  ].filter(Boolean);

  let maestro;
  if (!junit || junit.total === 0) maestro = "❌ O Maestro não gerou resultado";
  else if (junit.passaram === junit.total) maestro = `✅ ${junit.passaram} de ${junit.total} fluxos passaram`;
  else maestro = `❌ ${junit.passaram} de ${junit.total} fluxos passaram`;
  if (maestroVersao) maestro += ` (Maestro ${maestroVersao})`;

  const linhas = [
    "## Evidência E2E: build do EAS e Maestro no mesmo commit",
    "",
    "| Item | Valor |",
    "|---|---|",
    `| Commit testado | ${linkCommit} (\`${commit}\`) |`,
    `| Build do EAS | ${build.url ? `[${build.id}](${build.url})` : `\`${build.id}\``}${detalhes.length ? " · " + detalhes.join(" · ") : ""} |`,
    `| Commit registrado no build | \`${build.commit || "não informado"}\` ${mesmoCommit ? "✅ igual ao commit testado" : "❌ diferente do commit testado"} |`,
    `| Maestro | ${maestro} |`,
  ];
  if (execucaoUrl) linhas.push(`| Execução | ${execucaoUrl} |`);
  if (data) linhas.push(`| Data | ${data} |`);

  if (problemas.length) {
    linhas.push("", "**O build não serve de evidência para este commit:**", "");
    for (const p of problemas) linhas.push(`- ${p}`);
  }

  if (junit && junit.total) {
    linhas.push("", "| Fluxo do Maestro | Resultado | Tempo |", "|---|---|---|");
    for (const f of junit.fluxos) {
      const icone = f.status === "passou" ? "✅" : f.status === "falhou" ? "❌" : "⚪";
      linhas.push(`| ${celula(f.nome)} | ${icone} ${f.status} | ${duracao(f.segundos)} |`);
    }
    const comErro = junit.fluxos.filter((f) => f.erro);
    if (comErro.length) {
      linhas.push("", "**Falhas:**", "");
      for (const f of comErro) linhas.push(`- \`${f.nome}\`: ${celula(f.erro).slice(0, 500)}`);
    }
  }
  return linhas.join("\n") + "\n";
}

/** Linhas de `git status --porcelain`. Lista vazia: tudo commitado (arquivos ignorados não contam). */
function arquivosNaoCommitados() {
  try {
    const saida = execFileSync("git", ["status", "--porcelain"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return saida.split("\n").map((linha) => linha.trimEnd()).filter(Boolean);
  } catch {
    return [];
  }
}

function lerPadraoDoApp() {
  try {
    const { expo } = JSON.parse(readFileSync("app.json", "utf8"));
    return { conta: expo.owner, slug: expo.slug };
  } catch {
    return {};
  }
}

function principal(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      build: { type: "string" },
      junit: { type: "string" },
      commit: { type: "string" },
      repositorio: { type: "string" },
      execucao: { type: "string" },
      "maestro-versao": { type: "string" },
      saida: { type: "string" },
    },
  });
  const comando = positionals[0];
  if (!["conferir-build", "relatorio"].includes(comando) || !values.build || !values.commit) {
    console.error(
      "Uso:\n" +
        "  node scripts/e2e/evidencia.mjs conferir-build --build build.json --commit <sha>\n" +
        "  node scripts/e2e/evidencia.mjs relatorio --build build.json --commit <sha> [--junit junit.xml]\n" +
        "       [--repositorio dono/repo] [--execucao <url>] [--maestro-versao <versão>] [--saida arquivo.md]",
    );
    return 2;
  }

  const build = normalizarBuild(JSON.parse(readFileSync(values.build, "utf8")), lerPadraoDoApp());

  if (comando === "conferir-build") {
    const pendentes = arquivosNaoCommitados();
    const problemas = conferirBuild(build, values.commit, { arvoreSuja: pendentes.length > 0 });
    if (problemas.length) {
      for (const p of problemas) console.error(`Erro: ${p}.`);
      for (const linha of pendentes.slice(0, 10)) console.error(`  ${linha}`);
      return 1;
    }
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        `build_id=${build.id}\nbuild_url=${build.url}\napk_url=${build.apkUrl}\n`,
      );
    }
    console.log(`Build ${build.id} confere com o commit ${values.commit}.`);
    console.log(`Página do build: ${build.url}`);
    console.log(`APK: ${build.apkUrl}`);
    return 0;
  }

  const junit = values.junit && existsSync(values.junit) ? lerJUnit(readFileSync(values.junit, "utf8")) : null;
  const relatorio = montarRelatorio({
    build,
    junit,
    commit: values.commit,
    repositorio: values.repositorio,
    execucaoUrl: values.execucao,
    maestroVersao: values["maestro-versao"],
    data: new Date().toISOString().slice(0, 10),
  });
  if (values.saida) {
    writeFileSync(values.saida, relatorio);
    console.error(`Relatório gravado em ${values.saida}`);
  } else {
    process.stdout.write(relatorio);
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = principal(process.argv.slice(2));
}
