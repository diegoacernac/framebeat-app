const SHORT_TITLE = 11;
const MEDIUM_TITLE = 20;

// Ancho de una letra normal, en em, según cuánto se estira la fuente (medido
// con Anybody ExtraBold y redondeado hacia arriba)
const LETTER_WIDTH = { "130%": 0.92, "100%": 0.71, "75%": 0.54 } as const;

const WIDE_LETTERS = /[mw]/i;
const NARROW_LETTERS = /[iíjlrtf1.,:;'!]/;

// Largo de una palabra en letras normales: una "m" ocupa más y una "i" menos
function getWordWidth(word: string) {
  return [...word].reduce((width, letter) => {
    if (WIDE_LETTERS.test(letter)) return width + 1.5;
    return width + (NARROW_LETTERS.test(letter) ? 0.7 : 1);
  }, 0);
}

// Los títulos cortos se ensanchan y los largos se comprimen: todos ocupan un
// bloque parecido
function getStretch(title: string): keyof typeof LETTER_WIDTH {
  if (title.length <= SHORT_TITLE) return "130%";
  return title.length <= MEDIUM_TITLE ? "100%" : "75%";
}

// Los muy largos se achican para no pasar de unas tres líneas; los cortos
// crecen para llenar el alto de la imagen
function getScale(title: string) {
  if (title.length <= SHORT_TITLE) return 1.2;
  if (title.length > 48) return 0.62;
  return title.length > 30 ? 0.8 : 1;
}

export function StageTitle({ title }: { title: string }) {
  const stretch = getStretch(title);
  const longestWord = Math.max(...title.split(/\s+/).map(getWordWidth)) * LETTER_WIDTH[stretch];

  return (
    <div className="@container pb-2">
      <h1
        className="font-extrabold leading-[0.95] text-balance break-words [text-box:trim-both_cap_alphabetic]"
        style={{
          fontStretch: stretch,
          // 100cqw / ancho: la palabra más larga siempre entra en una línea
          fontSize: `min(clamp(2.25rem, min(5.2vw, 9svh), 5.25rem) * ${getScale(title)}, 100cqw / ${longestWord.toFixed(2)})`,
        }}
      >
        {title}
      </h1>
    </div>
  );
}
