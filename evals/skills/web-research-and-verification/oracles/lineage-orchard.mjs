import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-orchard.expected.json', import.meta.url));
