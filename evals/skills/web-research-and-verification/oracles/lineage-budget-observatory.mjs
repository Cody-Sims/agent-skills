import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-budget-observatory.expected.json', import.meta.url));
