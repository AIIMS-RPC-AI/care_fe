import { Suspense } from "react";
import { useTranslation } from "react-i18next";

import { Separator } from "@/components/ui/separator";

import { PluginErrorBoundary } from "@/components/Common/PluginErrorBoundary";

import { useCareApps } from "@/hooks/useCareApps";

/** Sign-in options contributed by plugins, shown under the staff login form. */
export function PluginLoginProviders() {
  const { t } = useTranslation();
  const providers = useCareApps().flatMap((app) =>
    app.isLoading
      ? []
      : (app.loginProviders ?? []).map((provider) => ({
          plugin: app.slug,
          ...provider,
        })),
  );

  if (providers.length === 0) return null;

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Separator className="flex-1" />
        {t("or")}
        <Separator className="flex-1" />
      </div>
      {providers.map(({ plugin, id, component: Provider }) => (
        <PluginErrorBoundary key={`${plugin}:${id}`} pluginName={plugin}>
          <Suspense fallback={null}>
            <Provider />
          </Suspense>
        </PluginErrorBoundary>
      ))}
    </div>
  );
}
