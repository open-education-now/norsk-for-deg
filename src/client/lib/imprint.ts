/**
 * Imprint of the person responsible for this copy of the app (1.9.1). The details are not in the source code: the build puts
 * them in from the settings IMPRESSUM_NAME, IMPRESSUM_ADDRESS and IMPRESSUM_EMAIL (scripts/build-lib.ts). Without them: null.
 */
declare const __IMPRINT__: { name: string; address: string[]; email: string } | null | undefined;

export const IMPRINT: { name: string; address: string[]; email: string } | null = typeof __IMPRINT__ === 'object' ? (__IMPRINT__ ?? null) : null;
