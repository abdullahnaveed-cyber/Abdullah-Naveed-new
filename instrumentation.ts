import type { Instrumentation } from 'next';
import { requestErrorEvent } from './lib/production-telemetry';

// Next.js 15 server error hook; Vercel runtime logs collect the structured event.
// No additional database writes, provider calls, or client tracking.
export const onRequestError: Instrumentation.onRequestError = (_error, _request, context) => {
  console.error(JSON.stringify(requestErrorEvent(context)));
};
