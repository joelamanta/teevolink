const STORAGE_KEY = 'teevolink_receiver_unlocked'

/** Base64 of demo gate password — client-side deterrent only. */
const EXPECTED_B64 = 'RGVtb0RvbmdsZQ=='

function expectedPassword(): string {
  return atob(EXPECTED_B64)
}

export function isReceiverUnlocked(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markReceiverUnlocked(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    /* private mode / blocked storage */
  }
}

export function verifyReceiverPassword(input: string): boolean {
  const expected = expectedPassword()
  if (input.length !== expected.length) return false
  let match = true
  for (let i = 0; i < expected.length; i++) {
    match &&= input.charCodeAt(i) === expected.charCodeAt(i)
  }
  return match
}