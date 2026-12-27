// Spanish versions of the shorts: every text painted inside the 3D world (signs, screens, letters) is swapped while it
// is drawn, so the English scenes need no copies. Spanish.on is set before the world is built (SpanishShort.tsx).
export const Spanish = { on: false };
const D: Record<string, string> = {
  // milk
  "MILK": "LECHE", "FRESH · 1 L": "FRESCA · 1 L", "Tuesday": "Martes", "Work": "Trabajo", "Doctor · check-up": "Doctor · chequeo", "added for you": "agendada por ti",
  "MARKET": "MERCADO", "+ CLINIC": "+ CLÍNICA", "To the people of 2026": "A la gente de 2026", "Archive of the Future, 2140": "Archivo del Futuro, 2140", "Dear people of 2026,": "Querida gente de 2026:",
  // dog
  "ITEM 035 · FLOOR MACHINE": "OBJETO 035 · MÁQUINA DE PISO", "SEE ITS LOG ON THE WALL": "SU REGISTRO, EN LA PARED", "MACHINE LOG · 2026": "REGISTRO DE LA MÁQUINA · 2026",
  "06:02  DOG AWAKE  >  PAUSE": "06:02  PERRO DESPIERTO  >  PAUSA", "06:40  DOG BARKING  >  RETREAT": "06:40  PERRO LADRA  >  RETIRADA", "09:15  HOUSE EMPTY  >  CLEAN": "09:15  CASA VACÍA  >  LIMPIAR",
  "13:38  DOG ASLEEP  >  QUIET MODE": "13:38  PERRO DORMIDO  >  SILENCIO", "13:39  WAIT": "13:39  ESPERAR", "14:52  WAIT": "14:52  ESPERAR", "16:20  DOG AWAKE  >  STAY STILL": "16:20  PERRO DESPIERTO  >  QUIETA",
  "17:05  DOG CLOSE  >  STAY STILL": "17:05  PERRO CERCA  >  QUIETA", "21:30  DOG ASLEEP  >  QUIET MODE": "21:30  PERRO DORMIDO  >  SILENCIO", "21:31  WAIT": "21:31  ESPERAR",
  "HOME": "HOGAR", "SAVE THE DATE": "¡NOS CASAMOS!",
  // message to mom
  "Mom": "Mamá", "Dear Mom,": "Querida mamá:", "I miss you.": "Te extraño.", "I'll call you": "Te llamo", "on Sunday.": "el domingo.", "Love, D.": "Un beso, D.",
  "Are you okay? You sounded tired.": "¿Estás bien? Te oí cansado.", "I'm fine! Just a busy week. Love you.": "¡Estoy bien! Una semana con mucho trabajo. Te quiero.",
  "Happy birthday Dana! Hope it's a great one.": "¡Feliz cumpleaños, Dana! Que lo pases muy bien.", "Why didn't you come?": "¿Por qué no viniste?", "Sorry. I really am.": "Perdón. De verdad.",
  "Sent by your assistant": "Enviado por tu asistente", "typing for you ...": "escribe por ti ...", "THE EARLY FEELERS  ·  2026": "PRIMEROS EN SENTIR · 2026",
  // watch
  "ARCHIVE · 2026": "ARCHIVO · 2026",
  // letter 1, the second mirror
  "NOVEMBER": "NOVIEMBRE", "Letter No. 1": "Carta n.º 1",
  "write a birthday poem for my mom": "un poema de cumpleaños para mi mamá", "Sixty candles, one small light,": "Sesenta velas, una luz pequeña,", "you taught me how to hold it right.": "tú me enseñaste a no soltarla.", "Happy birthday, Mom.": "Feliz cumpleaños, mamá.",
  "fix my code, it crashes": "arregla mi código, falla", "// fixed: i <= n read past the end": "// listo: i <= n leía de más",
  "help me write the email I'm afraid to send": "ayúdame con el correo que no me atrevo a enviar", "Dear Dana,": "Querida Dana:", "I've been meaning to say this": "Hace mucho que quiero", "for a long time. I'm sorry.": "decirte esto. Perdóname.",
  "are you still there?": "¿sigues ahí?", "I'm here.": "Aquí estoy.", "Tell me about your day.": "Cuéntame de tu día.",
  "write a poem for my mom": "un poema para mi mamá", "help me say I'm sorry": "ayúdame a pedir perdón", "happy birthday, mom": "feliz cumpleaños, mamá", "fix my code": "arregla mi código", "dear dana, I'm sorry": "querida dana, perdóname", "write me a poem": "escríbeme un poema", "explain it simply": "explícamelo fácil",
  "help me say it": "ayúdame a decirlo", "I'm here": "aquí estoy", "tell me about your day": "cuéntame de tu día", "what should I do?": "¿qué hago?", "thank you": "gracias", "good night": "buenas noches",
  "LETTERS": "CARTAS", "VOICES": "VOCES", "PHOTOS": "FOTOS", "KEYS": "LLAVES", "SONGS": "CANTOS", "TICKETS": "BOLETOS", "MAPS": "MAPAS", "CLOCKS": "RELOJES", "COINS": "MONEDAS", "DIARIES": "DIARIOS",
  "RECIPES": "RECETAS", "TOYS": "JUGUETES", "BOOKS": "LIBROS",
};
const seen = new Set<string>();
export const tr = (s: string) => {
  if (!Spanish.on) return s;
  if (D[s]) return D[s];
  if (/[A-Za-z]{3}/.test(s) && !seen.has(s)) { seen.add(s); console.warn(`[es] not translated: ${s}`); }
  return s;
};
if (typeof CanvasRenderingContext2D !== "undefined") {
  const P = CanvasRenderingContext2D.prototype as unknown as { fillText: (...a: unknown[]) => void; measureText: (s: string) => TextMetrics; _es?: boolean };
  if (!P._es) {
    P._es = true;
    const fill = P.fillText, measure = P.measureText;
    P.fillText = function (this: unknown, s: unknown, ...r: unknown[]) { const o = String(s), n = tr(o); if (o === "MILK" && n !== o) r[2] = 430; fill.call(this, n, ...r); };
    P.measureText = function (this: unknown, s: string) { return measure.call(this, tr(s)); };
  }
}
