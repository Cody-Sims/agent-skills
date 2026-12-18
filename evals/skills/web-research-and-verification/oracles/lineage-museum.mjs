import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-museum.expected.json', import.meta.url));
