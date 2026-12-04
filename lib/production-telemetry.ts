// Only fixed category labels are logged. Never log URL, request headers, body, error message or stack.
export function requestErrorEvent(context: { routeType?: unknown; routerKind?: unknown } | null | undefined, now = new Date()) {
  const routeType = context?.routeType;
  const routerKind = context?.routerKind;
  return { event: 'website.request_error', version: 1, at: now.toISOString(), routeType: routeType === 'render' || routeType === 'route' || routeType === 'action' || routeType === 'middleware' ? routeType : 'unknown', routerKind: routerKind === 'App Router' || routerKind === 'Pages Router' ? routerKind : 'unknown' };
}
