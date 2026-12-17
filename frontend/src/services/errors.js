export function getApiErrorMessages(error) {
  const data = error?.response?.data;
  const details = Array.isArray(data?.errors)
    ? data.errors.map((entry) => {
        if (typeof entry === 'string') return entry;
        const field = entry.field ? `${entry.field}: ` : '';
        return `${field}${entry.message || 'Invalid value'}`;
      })
    : [];
  const message = data?.message || error?.message || 'Something went wrong.';
  return [...new Set([message, ...details])];
}

export function getApiErrorMessage(error) {
  return getApiErrorMessages(error)[0];
}
