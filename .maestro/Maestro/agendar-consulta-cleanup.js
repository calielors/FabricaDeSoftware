// Apaga a consulta marcada pelo agendar-consulta.yaml (roda no fim do fluxo, mesmo se o teste falhar),
// para os horários do profissional não irem sendo ocupados a cada execução.
// Usa o dia/horário escolhidos por consultar-grade.js. Não imprimir a SERVICE_ROLE_KEY no console.
const SERVICE_KEY = SERVICE_ROLE_KEY;

function dois(n) { return n < 10 ? "0" + n : "" + n; }
function headersService() {
  return { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY };
}

if (output.diaDoMes && output.horario) {
  const prof = json(
    http.get(SUPABASE_URL + "/rest/v1/profissional?select=id&nome=eq." + encodeURIComponent("Murilo de Araújo"), {
      headers: headersService()
    }).body
  )[0];
  const paciente = json(
    http.get(SUPABASE_URL + "/rest/v1/paciente?select=id&cpf=eq." + String(PACIENTE_CPF).replace(/\D/g, ""), {
      headers: headersService()
    }).body
  )[0];

  const hoje = new Date();
  const d = new Date(hoje.getFullYear(), hoje.getMonth() + Number(output.mesesNavegados), Number(output.diaDoMes));
  const dataHora = d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()) +
    "T" + String(output.horario).substring(0, 5) + ":00-03:00";

  const res = http.delete(
    SUPABASE_URL + "/rest/v1/consulta?profissional_id=eq." + prof.id +
      "&paciente_id=eq." + paciente.id +
      "&data_hora=eq." + encodeURIComponent(dataHora),
    { headers: headersService() }
  );
  console.log("Consulta do agendar-consulta removida (" + dataHora + "): " + res.status);
} else {
  console.log("Nenhum horário escolhido: não há consulta para remover.");
}
