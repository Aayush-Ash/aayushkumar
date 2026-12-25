import { useSyncExternalStore } from 'react';

/** Subject line carried from a service, estimate or case page to the contact form. */
let subject = '';
const listeners = new Set<() => void>();

export function setInquiry(next: string) {
  subject = next;
  listeners.forEach((l) => l());
}
export const useInquiry = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => subject,
  );
