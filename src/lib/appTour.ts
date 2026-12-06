export const DASHBOARD_TOUR_STORAGE_KEY = 'panenpulse_dashboard_tour_done_v1';
export const APP_TOUR_START_EVENT = 'panenpulse:start-app-tour';

export function triggerAppTour(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(APP_TOUR_START_EVENT));
}
