import { AlertCircle, LoaderCircle } from 'lucide-react';

export function QueryLoading({
  label = 'Carregando dados...',
}: {
  label?: string;
}) {
  return (
    <div className="query-feedback">
      <LoaderCircle className="animate-spin" size={18} />
      <span>{label}</span>
    </div>
  );
}

export function QueryError({ message }: { message: string }) {
  return (
    <div className="query-error" role="alert">
      <AlertCircle size={18} />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <div className="empty-state">{message}</div>;
}
