import { VStack } from '@nkzw/stack';

export default function ErrorMessage({ error: initialError }: { error: unknown }) {
  const error = initialError instanceof Error ? initialError : null;
  return (
    <VStack gap={12}>
      <h3 className="text-xl font-semibold text-red-700">
        <fbt desc="Error: Error">Error</fbt>
      </h3>
      <code>{error ? error.stack || `fate Error: ${error.message}` : String(initialError)}</code>
      <div>
        <button
          type="button"
          className="cursor-pointer underline decoration-gray-300 hover:no-underline"
          onClick={() => window.location.reload()}
        >
          <fbt desc="Try again button">Try again</fbt>{' '}
        </button>
      </div>
    </VStack>
  );
}
