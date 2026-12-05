import {hostingErrors} from './hosting-policy.mjs';
const errors=hostingErrors(process.env);for(const e of errors)console.error(e);if(errors.length)process.exitCode=1;else console.log('Hosting configuration checks passed. Runtime, provider access, capacity and DNS still require testing.');
