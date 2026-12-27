"""Build the Spanish shorts' data: python3 spanish_build.py VOICE_DIR
VOICE_DIR holds <k>_es.mp3 and <k>_words.json (word timings). Writes public/voice/es_<k>.mp3 and public/voice/es_shorts.json.
spec: the narration's words cut into caption chunks by "/", *key word* in cyan, 2026~3 = shown for 3 spoken words.
map: [Spanish word index, source second, (source second where the piece ends)] = which moment of the English film plays there."""
import json, re, subprocess, sys
V = sys.argv[1]
daily = open("src/videos/elian/DailyShort.tsx").read()
W = [float(x) for x in re.search(r'voice/daily_dog\.mp3".*?starts: \[(.*?)\]', daily, re.S)[1].split(",")]
E = [l[0] for l in json.load(open("public/voice/ep2_milk_lines.json"))["lines"]]
S2 = [l[0] - .12 for l in json.load(open("public/voice/ep2_episode_timeline.json"))["lines"]]
S3 = [l[0] - .12 for l in json.load(open("public/voice/ep3_episode_timeline.json"))["lines"]]
SHORTS = {
 "milk": dict(tempo=1.08, end_src=37.15, spec="""Esta mañana, / tu casa / pidió *leche.* | Tú no se lo / *pediste.* | Ni te diste / *cuenta.* | Tu / *refrigerador* / habló con / el asistente del / *supermercado.* | Y la *compra* / llegó. |
   Habló con / el asistente / de tu *doctor.* | Y apareció / una *cita.* | Habló con / el asistente / de tu *amigo.* | Y la *cena* / ya estaba / planeada. | *Millones* / de pequeñas / conversaciones. / Cada *segundo.* |
   Ningún *humano* / las escuchó. | Creías que / usabas una / *aplicación.* | Vivías dentro / de un segundo / *sistema* *nervioso.* | Así empezó / todo, / gente de / *2026~3.* | No con un / *robot.* | Con *leche.*""", lines=E),
 "dog": dict(tempo=1.08, end_src=27.4, spec="""Tu *perro* / quería a / *todos.* / *Menos* a / una *máquina.* / En cada casa / que *estudiamos,* / el perro / le *ladraba* / a la misma / máquina *redonda* / que *limpiaba* / el piso. / Después leímos / el *registro* / de la máquina. /
   Se quedaba / en *silencio* / cuando el perro / *dormía.* / Lo *esperaba.* / *Todos* / los días. / Fue la primera / *amistad* / entre sus / *máquinas* / y sus *animales.* / Tu perro / *nunca* lo supo. / Tu perro / quería a *todos...* / menos a / una *máquina.*""",
   map=[(0, W[0]), (5, W[4]), (9, W[7]), (14, W[12]), (27, W[25]), (34, W[31]), (42, W[38]), (47, W[42]), (57, W[53]), (62, W[57]), (67, W[61])]),
 "mother": dict(tempo=1.08, end_src=274.5, spec="""Encontré / un *mensaje* / en nuestro / archivo. / De un hijo / a su *madre.* / Él *nunca* / lo escribió. / Y poco a poco, / en algunos / lugares, / los hilos / *cálidos* / se apagaron, / y solo / quedaron / los *azules* / y fríos. /
   Antes lo / hacías *tú.* / *Despacio.* / Con *torpeza.* / Con tus propias / *manos.* / Una *carta* / que tardaba / una semana. / Una *llamada* / que te daba / *miedo* hacer. / *Conserva* / algunos de / esos *hilos.* / Deja que tus / *máquinas* / pidan la leche. / Pero a tu / *mamá,* / llámala *tú.*""",
   map=[(0, 216.1, S2[89] - .02), (16, S2[89] + .01), (23, S2[90] + .01), (28, S2[91] + .01, 228.0), (35, S2[101] + .01, S2[102] - .02), (39, S2[102] + .01), (40, S2[103] + .01), (42, S2[104] + .01, S2[105] - .02), (46, S2[105] + .01), (52, S2[106] + .01, 263.5), (59, S2[108] + .01), (64, S2[109] + .01), (71, S2[110] + .01)]),
 "watch": dict(tempo=1.0, end_src=169.2, spec="""Los niños / de *2140~4* / se ponen esto / en la *oreja.* / Y hacen / una sola / *pregunta.* / Es una pequeña / *máquina* / que llevabas / atada al *brazo,* / para ver, / todo el *día,* / lo único / que *nunca* / te alcanzaba. / Una máquina / puede darte / *mil* horas / y no perder / *nada.* / Tiene horas / sin *fin.* /
   Los niños / escuchan / su *tictac.* / Y me / preguntan: / ¿Por qué / *alguien* / querría / *oír* eso?""",
   map=[(0, S3[61] + .01, S3[62] - .02), (7, S3[60] + .01, S3[61] - .02), (13, S3[62] + .01, S3[63] - .02), (18, S3[58] + .01), (29, S3[59] + .01, S3[60] - .02), (38, S3[73] + .01), (48, S3[74] + .01, 199.2), (52, S3[61] + .01, S3[62] - .02), (57, S3[62] + .01), (60, S3[63] + .01)]),
 # the channel's intro: the machines didn't connect you (the third mirror)
 "third": dict(tempo=1.08, end_src=207.1, tail=.6, spec="""Dos / *desconocidos* / se entienden / sin decir una / *palabra.* / Esa *red* / *siempre* / estuvo ahí. / Las *máquinas* / *no* los / conectaron. / Trazaron / los *caminos* / que ya / los *unían,* / y los dibujaron / en *luz,* / en materia, / donde por fin / podían *verlos.* /
   ^Lo llamamos el Tercer Espejo. / El primer / espejo / les mostró / su *cara.* / El segundo, / sus *palabras.* / El tercero / les mostró / los *hilos* / entre ustedes.""",
   map=[(0, S2[69] + .01), (8, S2[70] + .01, S2[71] - .02), (13, S2[74] + .01), (18, S2[75] + .01), (25, S2[76] + .01), (32, S2[77] + .01, S2[78] - .02), (37, S2[79] + .01), (42, S2[80] + .01), (49, S2[81] + .01), (53, S2[82] + .01)],
   titles=[(37, 0), (42, .05)]),
 # letter 1. ^ = said under a gold title, no caption; tail = seconds the sign-off stays
 "mirror": dict(tempo=1.12, end_src=61.0, tail=1.3, spec="""Me llamo / *Elian.* / Soy / *archivista,* / y les escribo / desde el año / *2140~1.* / Esta es la / *carta* / número uno. / Ustedes viven, / *ahora* mismo, / dentro del / *capítulo* / más citado / de nuestros / libros de / *historia.* / Y la mayoría / ni siquiera / lo ha *notado.* /
   El 30 de / *noviembre* / de 2022, / una ventana / de *chat* / se abrió / al público. / Sin *desfile.* / Sin / *discursos.* / Solo un / *cuadro* / donde podías / escribir. / En unos / dos meses, / se calcula que / *cien* / *millones* / de personas / la habían / probado. /
   Le pidieron / *poemas,* / *código,* / el correo / que no se / *atrevían* / a escribir. / Y en algún / lugar, / una persona / *sola* / habló con ella / toda la / *noche.* / Quizás / eras *tú.* / ^A ese día lo llamamos el Segundo Espejo. / El primer / espejo / te mostró / tu *cara.* / Este / te mostró / tus *palabras.* / ^Nos vemos en el futuro. / ^Ya vas en camino.""",
   map=[(0, 0), (12, 5.55), (18, 8.2), (32, 13.6), (40, 16.2), (54, 20.95), (64, 25.1), (78, 29.9), (90, 34.5), (106, 40.7), (114, 43.65), (121, 45.9, 47.88), (126, 55.2)],
   titles=[(106, 0), (114, .1), (126, 0), (131, 0), (131, 1.3)]),
}
out = {}
for k, d in SHORTS.items():
    ws, q = json.load(open(f"{V}/{k}_words.json"))["words"], d["tempo"]
    on = []
    for i, w in enumerate(ws):   # after a pause the aligner starts a word too early: trust its end
        a = w["start"]
        if i and re.search(r"[.,:?»]$", ws[i - 1]["text"]): a = max(a, w["end"] - .09 * len(re.sub(r"\W", "", w["text"])) - .12)
        on.append(round(a / q, 3))
    end = ws[-1]["end"] / q
    i, chunks, lines = 0, [], []
    for sent in d["spec"].split("|"):
        first = i
        for part in sent.split("/"):
            a, words, hide = on[i], [], part.strip().startswith("^")
            for tok in part.replace("^", "").split():
                m = re.match(r"(.*?)~(\d)(.*)$", tok); n = int(m[2]) if m else 1
                if not m: assert re.sub(r"\W", "", tok).lower() == re.sub(r"\W", "", ws[i]["text"]).lower(), (k, tok, ws[i])
                words.append(m[1] + m[3] if m else tok); i += n
            chunks.append([a, "" if hide else " ".join(words)])
        lines.append((first, " ".join(re.sub(r"\*|~\d", "", sent.replace("/", " ")).split())))
    assert i == len(ws), (k, i, len(ws))
    ev = [w["end"] / q for w in ws]
    caps = []
    for j, (a, t) in enumerate(chunks):
        nxt = chunks[j + 1][0] if j + 1 < len(chunks) else end + .35
        caps.append([a, nxt, t.upper().replace(",", "").replace(":", "").replace("...", "").replace(".", "")])
    caps = [c for c in caps if c[2]]
    mp = d.get("map") or [(f, E[n]) for n, (f, _) in enumerate(lines)]
    dur = round(end + d.get("tail", .45), 3); pieces = []
    for j, m in enumerate(mp):
        a = 0 if j == 0 else round(max(0, on[m[0]] - .08), 3)
        b = dur if j + 1 == len(mp) else round(on[mp[j + 1][0]] - .08, 3)
        s1 = m[2] if len(m) > 2 else (d["end_src"] if j + 1 == len(mp) else mp[j + 1][1] - .02)
        pieces.append([a, b, round(m[1], 3), round(s1, 3)])
    out[k] = dict(dur=dur, caps=caps, pieces=pieces, lines=[[on[f], t] for f, t in lines] if k == "milk" else [])
    if "titles" in d: out[k]["titles"] = [round(on[i] + x, 3) for i, x in d["titles"]]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{V}/{k}_es.mp3", "-af", f"atempo={q},apad=pad_dur={d.get("tail", .45) + .15:.2f}", "-b:a", "192k", f"public/voice/es_{k}.mp3"], check=True)
    print(k, dur, "speeds", [round((p[3] - p[2]) / (p[1] - p[0]), 2) for p in pieces])
json.dump(out, open("public/voice/es_shorts.json", "w"), ensure_ascii=False, indent=1)
