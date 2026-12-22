export type MemberRating = {
  userId: string;
  username: string;
  stars: number;
  review: string | null;
};

// Las notas de quienes comparten la lista y la primera reseña que haya
export function MemberRatings({ ratings }: { ratings: MemberRating[] }) {
  if (ratings.length === 0) return null;
  const review = ratings.find((rating) => rating.review)?.review;

  return (
    <div className="space-y-1 text-xs">
      <p className="flex flex-wrap gap-x-3">
        {ratings.map((rating) => (
          <span key={rating.userId}>
            @{rating.username} <span className="text-primary">★ {rating.stars}</span>
          </span>
        ))}
      </p>
      {review && <p className="line-clamp-2 font-sans opacity-80">“{review}”</p>}
    </div>
  );
}
