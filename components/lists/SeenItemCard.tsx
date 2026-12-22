import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ListTitle } from "@/lib/list-scenes";
import { MemberRatings, type MemberRating } from "./MemberRatings";

// Un título ya visto: póster chico y, al lado, qué les pareció
export function SeenItemCard({
  item,
  ratings,
  children,
}: {
  item: ListTitle;
  ratings: MemberRating[];
  children: ReactNode;
}) {
  return (
    <div className="flex h-full gap-4 transition-opacity has-[[aria-busy=true]]:pointer-events-none has-[[aria-busy=true]]:opacity-40">
      <Link href={item.href} aria-hidden tabIndex={-1} className="relative aspect-[2/3] w-24 shrink-0 self-start overflow-hidden bg-black">
        {item.posterUrl && <Image src={item.posterUrl} alt="" fill sizes="96px" className="object-cover" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h4 className="line-clamp-2 font-bold leading-tight">
          <Link href={item.href} className="underline-offset-4 hover:underline">
            {item.title}
          </Link>
          {item.year && <span className="ml-2 text-sm font-normal text-muted-foreground">{item.year}</span>}
        </h4>
        <MemberRatings ratings={ratings} />
        <div className="mt-auto">{children}</div>
      </div>
    </div>
  );
}
