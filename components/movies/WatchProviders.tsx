import { Suspense } from "react";
import Image from "next/image";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import {
  getProviderLogoUrl,
  type WatchProvider,
  type WatchProvidersByCountry,
} from "@/lib/tmdb";
import { getTitleLinks, type MediaKind, type TitleLinks } from "@/lib/title-links";
import { getProviderLink } from "@/lib/watchLinks";
import { sectionTitleClass } from "@/components/layout/FullSection";
import { SectionLabel } from "@/components/ui/section-label";

type ProviderEntry = { provider: WatchProvider; note?: string };

function ProviderList({
  title,
  providers,
  mediaTitle,
  titleLinks,
  aggregateLink,
}: {
  title: string;
  providers: ProviderEntry[];
  mediaTitle: string;
  titleLinks: TitleLinks;
  aggregateLink: string;
}) {
  if (!providers.length) return null;

  const sorted = [...providers].sort(
    (a, b) => a.provider.display_priority - b.provider.display_priority
  );

  return (
    <div className="space-y-2">
      <SectionLabel as="h3">
        {title}
      </SectionLabel>

      <div className="divide-y border-y">
        {sorted.map(({ provider: p, note }) => {
          const logo = getProviderLogoUrl(p.logo_path, "w92");
          const href = getProviderLink(p, mediaTitle, titleLinks, aggregateLink);
          return (
            <a
              key={p.provider_id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 py-3 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              title={`Ver en ${p.provider_name}`}
            >
              {logo && (
                <Image
                  src={logo}
                  // El nombre ya va al lado en texto: el logo es decorativo
                  alt=""
                  width={48}
                  height={48}
                  className="rounded-lg"
                />
              )}
              <span className="min-w-0">
                <span className="block text-lg font-semibold leading-tight">{p.provider_name}</span>
                {note && <span className="text-sm text-muted-foreground">{note}</span>}
              </span>
              <ArrowUpRightIcon
                size={20}
                className="ml-auto shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
              />
            </a>
          );
        })}
      </div>
    </div>
  );
}

// Casi siempre las mismas tiendas alquilan y venden: una sola tarjeta por
// plataforma, con una nota de qué ofrece ("alquiler", "compra" o ambas)
function rentOrBuy(providers: WatchProvidersByCountry): ProviderEntry[] {
  const byId = new Map<number, { provider: WatchProvider; rent: boolean; buy: boolean }>();
  for (const p of providers.rent ?? []) byId.set(p.provider_id, { provider: p, rent: true, buy: false });
  for (const p of providers.buy ?? []) {
    const entry = byId.get(p.provider_id);
    if (entry) entry.buy = true;
    else byId.set(p.provider_id, { provider: p, rent: false, buy: true });
  }
  return [...byId.values()].map(({ provider, rent, buy }) => ({
    provider,
    note: rent && buy ? "alquiler y compra" : rent ? "alquiler" : "compra",
  }));
}

type WatchProvidersProps = {
  providers: WatchProvidersByCountry | null;
  title: string;
  // Las que marcó en su perfil: van primero y aparte
  myPlatformIds: number[];
};

// La lista sale al instante con enlaces a la búsqueda de cada plataforma, y se
// reemplaza cuando llegan los de la ficha exacta
export function WatchProviders({
  kind,
  tmdbId,
  ...props
}: WatchProvidersProps & { kind: MediaKind; tmdbId: number }) {
  return (
    <Suspense fallback={<ProviderSections {...props} titleLinks={{}} />}>
      <ExactProviderSections {...props} kind={kind} tmdbId={tmdbId} />
    </Suspense>
  );
}

async function ExactProviderSections({
  kind,
  tmdbId,
  ...props
}: WatchProvidersProps & { kind: MediaKind; tmdbId: number }) {
  const titleLinks = await getTitleLinks(kind, tmdbId).catch(() => ({}));
  return <ProviderSections {...props} titleLinks={titleLinks} />;
}

function ProviderSections({
  providers,
  title,
  titleLinks,
  myPlatformIds,
}: WatchProvidersProps & { titleLinks: TitleLinks }) {
  const hasAny =
    (providers?.flatrate?.length ?? 0) > 0 ||
    (providers?.rent?.length ?? 0) > 0 ||
    (providers?.buy?.length ?? 0) > 0;

  if (!providers || !hasAny) {
    return (
      <section className="space-y-4">
        <h2 className={sectionTitleClass}>Dónde verla</h2>
        <p className="text-sm text-muted-foreground">
          {providers
            ? "No disponible en streaming, alquiler ni compra en Perú (según TMDB)."
            : "No hay datos de streaming para Perú."}
        </p>
      </section>
    );
  }

  const subscriptions = (providers.flatrate ?? []).map((provider) => ({ provider }));
  const isMine = ({ provider }: ProviderEntry) => myPlatformIds.includes(provider.provider_id);
  const mine = subscriptions.filter(isMine);

  return (
    <section className="space-y-6">
      <h2 className={sectionTitleClass}>Dónde verla</h2>
      <ProviderList
        title="En tus plataformas"
        providers={mine}
        mediaTitle={title}
        titleLinks={titleLinks}
        aggregateLink={providers.link}
      />
      <ProviderList
        title={mine.length > 0 ? "Otras suscripciones" : "Suscripción"}
        providers={subscriptions.filter((entry) => !isMine(entry))}
        mediaTitle={title}
        titleLinks={titleLinks}
        aggregateLink={providers.link}
      />
      <ProviderList
        title="Alquiler o compra"
        providers={rentOrBuy(providers)}
        mediaTitle={title}
        titleLinks={titleLinks}
        aggregateLink={providers.link}
      />
      {providers.link && (
        <a 
          href={providers.link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground underline"
        >
          Ver en TMDB / JustWatch
        </a>
      )}
    </section>
  );
}