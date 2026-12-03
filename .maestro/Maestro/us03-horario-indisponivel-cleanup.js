// Remove a consulta criada por us03-ocupar-horario.js (roda no fim do fluxo, mesmo se o teste falhar)
const SERVICE_KEY = SERVICE_ROLE_KEY;

const res = http.delete(
  SUPABASE_URL + "/rest/v1/consulta?especialidade=eq." + encodeURIComponent("TESTE US03 UI"),
  { headers: { apikey: SERVICE_KEY, Authorization: "Bearer " + SERVICE_KEY } }
);
console.log("Consulta de teste da US-03 (UI) removida: " + res.status);
