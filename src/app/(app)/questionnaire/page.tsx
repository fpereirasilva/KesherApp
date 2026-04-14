"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';


/**
 * CompleteQuestionnairePage agora redireciona para o questionnaire principal
 * que usa o novo sistema data-driven A/B (questionnaireData.ts).
 */
export default function CompleteQuestionnairePage() {
  const router = useRouter();

  useEffect(() => {
    router.push('/questionnaire', { replace: true });
  }, [router]);

  return null;
}
