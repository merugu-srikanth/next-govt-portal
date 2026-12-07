import ExamUpdatesPage, { examUpdatesMetadata } from '@/components/ExamUpdatesPage';
import { RESULTS } from '@/lib/exam-updates';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => examUpdatesMetadata(RESULTS);

export default function ResultsPage() {
  return <ExamUpdatesPage cfg={RESULTS} />;
}
