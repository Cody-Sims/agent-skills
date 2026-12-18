import { gradeLineageReport } from './lineage-report.mjs';

gradeLineageReport(new URL('./lineage-budget-washhouse.expected.json', import.meta.url));
