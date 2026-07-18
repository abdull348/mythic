'use client';
import { useState } from 'react';
import { TermsModal } from '@/components/projects/TermsModal';
import { GPUManagement } from '@/components/GPU';
import RequireAuth from '@/components/shared/RequireAuth';

export default function GPUPage() {
  const [termsAccepted, setTermsAccepted] = useState(false);

  return (
    <RequireAuth>
      <div>
        {!termsAccepted && (
          <TermsModal onAccept={() => setTermsAccepted(true)} />
        )}

        {termsAccepted && <GPUManagement />}
      </div>
    </RequireAuth>
  );
}
