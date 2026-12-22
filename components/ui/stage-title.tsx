const SHORT_TITLE = 11;
const MEDIUM_TITLE = 20;
const LONG_WORD = 11;

// Los títulos cortos se ensanchan y los largos se comprimen: todos ocupan el
// mismo bloque sin tener que achicar la letra
function getStretch(title: string) {
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));
  if (title.length <= SHORT_TITLE && longestWord <= SHORT_TITLE - 2) return "130%";
  if (title.length <= MEDIUM_TITLE && longestWord <= LONG_WORD) return "100%";
  return "75%";
}

export function StageTitle({ title }: { title: string }) {
  return (
    <h1
      className="text-[clamp(2.25rem,5.2vw,5.25rem)] font-extrabold leading-[0.95] text-balance break-words"
      style={{ fontStretch: getStretch(title) }}
    >
      {title}
    </h1>
  );
}
