/*
 * US03 (critério 2) - simula outra pessoa ocupando o horário que o paciente
 * já escolheu na tela, antes de ele tocar em "Confirmar Agendamento".
 *
 * Usa o dia/horário escolhidos por consultar-grade.js (output.diaDoMes,
 * output.mesesNavegados, output.horario) e cria uma consulta para o mesmo
 * profissional nesse horário, com SERVICE_ROLE_KEY.
 * A consulta tem especialidade "TESTE US03 UI" e é apagada por
 * us03-horario-indisponivel-cleanup.js no fim do fluxo.
 * Não imprimir a SERVICE_ROLE_KEY no console.
 */

const SERVICE_KEY = SERVICE_ROLE_KEY;
const ANON_KEY = SUPABASE_ANON_KEY;
const MARCADOR = "TESTE US03 UI";

function headersService() {
  return { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY, "Content-Type": "application/json" };
}
function dois(n) { return n < 10 ? "0" + n : "" + n; }

const prof = json(
  http.get(SUPABASE_URL + "/rest/v1/profissional?select=id,unidade_saude_id&nome=eq." + encodeURIComponent("Murilo de Araújo"), {
    headers: { apikey: ANON_KEY, Authorization: "Bearer " + ANON_KEY }
  }).body
)[0];

const paciente = json(
  http.get(SUPABASE_URL + "/rest/v1/paciente?select=id&cpf=eq." + String(PACIENTE_CPF).replace(/\D/g, ""), {
    headers: headersService()
  }).body
)[0];

const hoje = new Date();
const d = new Date(hoje.getFullYear(), hoje.getMonth() + Number(output.mesesNavegados), Number(output.diaDoMes));
const dataStr = d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate());
const horario = String(output.horario).substring(0, 5);

const res = http.post(SUPABASE_URL + "/rest/v1/consulta", {
  headers: headersService(),
  body: JSON.stringify({
    paciente_id: paciente.id,
    profissional_id: prof.id,
    unidade_saude_id: prof.unidade_saude_id,
    status: "agendada",
    data_hora: dataStr + "T" + horario + ":00-03:00",
    especialidade: MARCADOR
  })
});
console.log("Horário " + dataStr + " " + horario + " ocupado por outra consulta: " + res.status);
if (res.status !== 201) {
  console.log("Corpo: " + res.body);
  throw new Error("Não foi possível ocupar o horário para o teste");
}
