/** Access codes from the environment. Admin codes work wherever an access code does, and Arcade opens everything for them. */
type Env = Record<string, string | undefined>;

const split = (value: string | undefined) => (value ?? '').split(',').map(s => s.trim()).filter(Boolean);

/** `fallback` stands in for ACCESS_CODES when it is not set, as the local server does with "dev". */
export function readCodes(env: Env, fallback?: string): { codes: string[]; adminCodes: string[] } {
  const adminCodes = [...new Set(split(env.ARCADE_ADMIN_CODES))];
  const access = env.ACCESS_CODES === undefined ? split(fallback) : split(env.ACCESS_CODES);
  return { codes: [...new Set([...access, ...adminCodes])], adminCodes };
}
