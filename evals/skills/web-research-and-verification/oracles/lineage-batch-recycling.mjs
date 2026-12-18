import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-batch-recycling.expected.json', import.meta.url));
