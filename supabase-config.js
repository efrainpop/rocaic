// Configuración pública de Supabase para el portal de ROCA.
// SOLO LECTURA: aquí va únicamente la Project URL y la clave
// anon/publishable (pública por diseño; protege RLS, que solo deja
// ver inmuebles estado='disponible').
// NUNCA pegar la clave secret/service_role ni contraseñas en este
// archivo: esas claves saltan la seguridad y no van en el navegador.
//
// Proyecto creado manualmente por Efrain el 2027-01-02. Si Supabase
// no responde o todavía no hay inmuebles disponibles, el portal usa
// inmuebles.js como respaldo.
var ROCA_SUPABASE_CONFIG = {
  supabaseUrl: "https://nxhuniifedrxheqksgav.supabase.co",
  supabaseAnonKey: "sb_publishable_twnOOgk-m99oK3e4fhsMmQ_0hl2fFvJ"
};
