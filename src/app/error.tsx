"use client";

import { ErrorScreen } from "@/components/error-screen";

// Errors of any page under the root layout (issue #113, U2).
export default function Error(props: { error: unknown; retry: () => void }) {
  return <ErrorScreen {...props} />;
}
