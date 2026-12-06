import { EmptyState } from './EmptyState';
interface Props { message?: string; onRetry?: () => void; }
export function ErrorFallback({ message = 'Something went wrong.', onRetry }: Props) {
  return <EmptyState icon="⚠️" title="Something went wrong" body={message} actionLabel={onRetry ? 'Try again' : undefined} onAction={onRetry} />;
}
