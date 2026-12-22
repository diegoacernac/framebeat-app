// Medidas de la cabecera grande (fichas, álbum, portada de Inicio y sus
// esqueletos): texto a la izquierda e imagen hasta el borde derecho.
export const stageGridClass =
  "grid gap-x-[4vw] gap-y-6 pb-10 min-[50rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[50rem]:pt-8";
export const stageCopyClass =
  "min-w-0 space-y-5 px-4 sm:px-8 min-[50rem]:pr-0 min-[50rem]:pl-[var(--gutter)]";
// En móvil la imagen va primero, aunque en el HTML el título esté antes
export const stageProjectionClass = "min-w-0 max-[49.99rem]:order-first";
