import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-footpath.expected.json', import.meta.url));
