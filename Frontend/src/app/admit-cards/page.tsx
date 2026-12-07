import ExamUpdatesPage, { examUpdatesMetadata } from '@/components/ExamUpdatesPage';
import { ADMIT_CARDS } from '@/lib/exam-updates';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => examUpdatesMetadata(ADMIT_CARDS);

export default function AdmitCardsPage() {
  return <ExamUpdatesPage cfg={ADMIT_CARDS} />;
}
