/** Page-wide events that let static buttons open the island dialogs, and tell islands the access code changed. */
export const EVENTS = {
  openRoadmap: 'roadmap:open', openSearch: 'search:open', openDiagram: 'diagram:open',
  openAccessCode: 'access-code:open', accessCodeChanged: 'access-code:changed',
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export function emit(name: EventName): void {
  window.dispatchEvent(new CustomEvent(name));
}
