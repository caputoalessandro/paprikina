# PSYCO — Stile "Carta e inchiostro"

Reference scelte: 13 (ensō), 14 (ramo e spazio vuoto), 16 (diario in serif), 7 (MUJI), e 10 (quesiti uno alla volta).

## Atmosfera
Carta di riso, inchiostro sumi, un solo accento rosso hanko (timbro). Tanto spazio vuoto (*ma*), pochi elementi, niente ombre forti: separazioni con linee sottili d'inchiostro. Calmo, lento, intimo come un quaderno.

## Palette (token)
| token | Washi (default) | Sumi (notte) | Wabi (terrosa) |
|---|---|---|---|
| `--bg` carta | `#F4EFE6` | `#1A1815` | `#EFE9DF` |
| `--card` | `#FBF8F2` | `#24211D` | `#F7F2EA` |
| `--ink` inchiostro | `#1F1B16` | `#EDE6DA` | `#2B2620` |
| `--muted` | `#6B6157` | `#A79D90` | `#6A5F53` |
| `--line` | `#D9D0C2` | `#3A352F` | `#D6CCBC` |
| `--accent` hanko | `#A8322A` | `#D9685C` | `#8A5A3C` |
| `--deep` / `--on-deep` | `#1F1B16` / `#F4EFE6` | `#EDE6DA` / `#1A1815` | `#5E6B4E` / `#F7F2EA` |

Emozioni (colori tradizionali giapponesi, usati solo come piccoli punti/inchiostri):
- Gioia — yamabuki `#B8801A`
- Rabbia — beni `#A8322A`
- Tristezza — ai `#2E4A62`
- Paura — fuji `#6B5B8C`
- Disgusto — koke `#5E6B3A`

## Font
- Titoli, quesiti, date: **Shippori Mincho** (serif mincho), fallback `"Hiragino Mincho ProN", Georgia, serif`.
- Testo e interfaccia: **Zen Kaku Gothic New**, fallback `system-ui, sans-serif`.
- Etichette piccole in maiuscoletto spaziato (`letter-spacing: .18em`).

## Forme e componenti
- Card: sfondo `--card`, bordo 1px `--line`, raggio 4px (quasi squadrato, come carta).
- Pulsante principale: pieno `--deep`, testo `--on-deep`, raggio 999px, sottile.
- Sigillo hanko: quadratino rosso con carattere 心 (mente/cuore), è il logo.
- Ensō (cerchio a pennello) per respirazione e meditazione: si espande e contrae col respiro.
- Numerazione dei quesiti a due cifre in serif (`01 / 12`).
- Tab bar: icone a tratto sottile, etichetta piccola, attivo = punto rosso sotto.

## Mascotte — Ishi (石, "sasso")
Un sassolino tondo disegnato con un tratto di pennello d'inchiostro, guance rosse appena accennate.
Espressioni: calma (default), gioia, rabbia, tristezza, paura, disgusto. Reagisce al mood della fascia della giornata.
