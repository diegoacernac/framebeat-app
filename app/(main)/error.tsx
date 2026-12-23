"use client";

import { ErrorScreen } from "@/components/layout/ErrorScreen";

export default function MainError({ retry }: { retry: () => void }) {
  return <ErrorScreen onRetry={retry} />;
}
