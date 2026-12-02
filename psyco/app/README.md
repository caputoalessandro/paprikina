# PSYCO 心

Una piccola app personale per accompagnare la terapia: respirazione e meditazione ogni giorno, un diario delle emozioni, quesiti su cui riflettere e note da un libro.
Stile *carta e inchiostro*, minimal giapponese, con Ishi 石, un sassolino che cambia espressione con il tuo umore.

## Cosa c'è
- **Oggi**: la pratica del giorno (un respiro e una meditazione), il diario di mattina, pomeriggio e sera, il quesito del giorno e una nota da ricordare.
- **Pratica**
  - Respirazione: 4·7·8, respiro quadrato, coerenza cardiaca, sospiro calmante. Un cerchio a pennello (ensō) che si espande e si contrae.
  - Meditazioni guidate, ognuna con una tecnica diversa: respiro consapevole (mindfulness), contare i respiri (zen, susokukan), body scan (MBSR), rilassamento muscolare (Jacobson), gentilezza amorevole (metta), RAIN, pensieri come nuvole (ACT), 5·4·3·2·1 (grounding), il luogo sicuro (visualizzazione), camminata (zen, kinhin), silenzio (shikantaza).
  - Campana all'inizio e alla fine, schermo sempre acceso durante la pratica, giorni di pratica di fila.
- **Diario**: per ogni fascia del giorno scegli gioia, rabbia, tristezza, paura e disgusto, con una nota. Grafico settimanale dell'andamento (linee) e barre per ogni emozione, più il calendario del mese.
- **Quesiti**: domande da porti, con una risposta per ogni giorno e lo storico delle risposte. Si possono aggiungere, modificare ed eliminare.
- **Note**: consigli dal libro che stai leggendo, con libro e pagina, ricerca, filtro per libro e note in evidenza.
- **Impostazioni** (tocca il sigillo rosso 心): palette Washi, Sumi (notte) e Wabi (terra), campana, backup ed esportazione.

## Dati
Tutto resta sul telefono (`localStorage`, chiave `psyco.v1`): niente account, niente server. Fai ogni tanto un backup dalle impostazioni.

## Installazione
È una PWA statica: `index.html`, `sw.js`, `manifest.webmanifest` e le icone. Pubblicala con GitHub Pages e aggiungila alla schermata Home: funziona anche offline.

Per ogni aggiornamento alza `VERSION` in `sw.js`.

---
PSYCO è uno strumento di supporto e non sostituisce la terapia.
