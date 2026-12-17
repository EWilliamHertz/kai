import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LessonRunner } from '@/components/learning/LessonRunner';
import { LESSON_IDS, getLessonById } from '@/data/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSON_IDS.map((lessonId) => ({ lessonId }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  if (!lesson) {
    return { title: 'Lesson not found' };
  }
  return {
    title: `${lesson.title} (${lesson.hanziTitle})`,
    description: lesson.description,
    alternates: { canonical: `/learn/${lesson.id}/` },
    openGraph: {
      title: `${lesson.title} (${lesson.hanziTitle}) · Huang (黄)`,
      description: lesson.description,
      url: `/learn/${lesson.id}/`,
      type: 'article',
    },
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  if (!lesson) notFound();

  return <LessonRunner lesson={lesson} />;
}
