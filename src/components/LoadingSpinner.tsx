import { Loader2 } from 'lucide-react';
import { useLoading } from '../lib/LoadingContext';

export const LoadingSpinner = () => {
  const { isLoading } = useLoading();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Loader2 className="animate-spin text-white" size={48} />
    </div>
  );
};
