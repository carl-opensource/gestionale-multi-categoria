import { allEntityKeys } from '@/config/sectors';
import { CORE_MODULE_IDS, SYSTEM_MODULE_IDS } from '@/core/config/resolve';
import { ModuleHost } from '@/components/shell/ModuleHost';

/**
 * Export statico: una pagina per ogni modulo core/sistema e per ogni entità di tutti i settori.
 * Aggiungere un settore aggiunge automaticamente le sue route.
 */
export function generateStaticParams() {
  return Array.from(new Set([...CORE_MODULE_IDS, ...SYSTEM_MODULE_IDS, ...allEntityKeys()])).map((module) => ({ module }));
}

export const dynamicParams = false;

export default function ModulePage({ params }: { params: { module: string } }) {
  return <ModuleHost id={params.module} />;
}
