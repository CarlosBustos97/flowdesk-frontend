const resets: Array<() => void> = []

export function registerReset(reset: () => void) {
  resets.push(reset)
}

export function resetClientState() {
  for (const reset of resets) reset()
}
