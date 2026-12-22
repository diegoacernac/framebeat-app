// Frame (el cuadro de cine) + Beat (el disco)
export function Logo() {
  return (
    <span className="flex items-center text-lg font-extrabold leading-none">
      <span aria-hidden className="h-4 w-6 bg-foreground" />
      <span aria-hidden className="ml-0.5 mr-2.5 size-4 rounded-full bg-primary transition-colors duration-700" />
      FrameBeat
    </span>
  );
}
