import { grade } from './report.mjs';

grade('integration', { migration: ['reconcile-read-only'], release: ['hold'] });
