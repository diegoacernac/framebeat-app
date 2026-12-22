import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { Input } from "./input";

// Buscador grande que comparte fila con el título de su sección. Se limpia a
// mano: los resultados se quedan al añadir, para elegir varios seguidos.
export function SearchField({
  placeholder,
  label,
  value,
  onChange,
}: {
  placeholder: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative w-full min-[50rem]:w-auto min-[50rem]:flex-1">
      <MagnifyingGlassIcon
        size={18}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 px-11 text-base md:h-12 md:text-base"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpiar búsqueda"
          className="absolute right-0 top-0 flex size-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
        >
          <XIcon size={16} />
        </button>
      )}
    </div>
  );
}
