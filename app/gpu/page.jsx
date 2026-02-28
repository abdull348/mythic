'use client';
import { useState } from 'react';
import { TermsModal } from '@/components/projects/TermsModal';
import { GPUManagement } from '@/components/GPU';

export default function GPUPage() {
  const [termsAccepted, setTermsAccepted] = useState(false);
  return (
    <div>
      {!termsAccepted && <TermsModal onAccept={() => setTermsAccepted(true)} />}

      {termsAccepted && <GPUManagement />}
    </div>
  );
}
