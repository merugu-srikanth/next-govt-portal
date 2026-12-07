import ExamUpdatesPage, { examUpdatesMetadata } from '@/components/ExamUpdatesPage';
import { ANSWER_KEYS } from '@/lib/exam-updates';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => examUpdatesMetadata(ANSWER_KEYS);

export default function AnswerKeysPage() {
  return <ExamUpdatesPage cfg={ANSWER_KEYS} />;
}
