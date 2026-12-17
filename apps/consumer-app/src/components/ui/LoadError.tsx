import React from "react";
import { ErrorState } from "./StateView";
import { NetworkError } from "../../lib/api-client";

/**
 * What a list shows when its fetch fails. Kept for existing callers that
 * pass a message string; new code should use ErrorState with the error.
 */
export function LoadError({
  title = "Couldn't load this",
  message,
  onRetry,
}: {
  title?: string;
  message?: string | null;
  onRetry?: () => void;
}) {
  const err = message === "network" ? new NetworkError() : undefined;
  return <ErrorState error={err} title={title} onRetry={onRetry} style={{ marginTop: 24 }} />;
}
