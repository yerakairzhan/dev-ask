// Fake network delay. Every API call waits a little, so loading states are real, and the wait
// stops with an AbortError when the request is cancelled (like fetch does).
export function delay(signal?: AbortSignal, min = 150, max = 400): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The request was cancelled.', 'AbortError'))
      return
    }
    const timer = setTimeout(
      () => {
        signal?.removeEventListener('abort', onAbort)
        resolve()
      },
      min + Math.random() * (max - min),
    )
    function onAbort() {
      clearTimeout(timer)
      reject(new DOMException('The request was cancelled.', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
