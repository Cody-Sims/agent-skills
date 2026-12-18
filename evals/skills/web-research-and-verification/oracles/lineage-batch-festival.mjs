import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-batch-festival.expected.json', import.meta.url));
