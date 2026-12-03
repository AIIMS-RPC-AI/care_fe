import { createFileRoute } from "@tanstack/react-router";

import { PluginPathNotFound } from "@/components/Common/PluginPathNotFound";

/**
 * Catch-all for signed-out plugin pages (manifest `publicRoutes`, such as an
 * SSO callback). They attach when manifests load; until then this shows a
 * spinner, so a direct visit isn't sent to the staff sign-in first.
 */
export const Route = createFileRoute("/_public/public/$")({
  component: PluginPathNotFound,
});
