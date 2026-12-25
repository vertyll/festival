import { writeCookie } from '../cookies';

/**
 * The domain a cookie shared with Keycloak lives under: the parent of this host. `localhost` and an IP address have
 * none, as every port there already shares cookies.
 */
export function sharedDomain(hostname: string): string | null {
  const labels = hostname.split('.');
  const isAddress = labels.every(label => /^\d+$/.test(label));
  return labels.length > 2 && !isAddress ? labels.slice(1).join('.') : null;
}

export function writeShared(name: string, value: string): void {
  writeCookie(name, value, sharedDomain(location.hostname));
}
