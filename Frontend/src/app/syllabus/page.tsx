import ExamUpdatesPage, { examUpdatesMetadata } from '@/components/ExamUpdatesPage';
import { SYLLABUS } from '@/lib/exam-updates';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => examUpdatesMetadata(SYLLABUS);

export default function SyllabusPage() {
  return <ExamUpdatesPage cfg={SYLLABUS} />;
}
