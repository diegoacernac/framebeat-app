import type { ComponentProps } from "react";
import { ReviewList } from "./ReviewList";

export function ReviewSection({ reviews }: ComponentProps<typeof ReviewList>) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">Reseñas</h2>
        <p className="text-xs text-muted-foreground">
          Solo ves tus reseñas y las de quienes comparten contigo una lista con este título.
        </p>
      </div>
      <ReviewList reviews={reviews} />
    </section>
  );
}
