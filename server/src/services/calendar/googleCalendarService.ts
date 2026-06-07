export function getGoogleAuthUrl() {
  return 'https://accounts.google.com/o/oauth2/v2/auth';
}

export async function syncGoogleCalendar() {
  return {
    connected: false,
    message: 'Google Calendar sync is scaffolded but not connected yet.',
  };
}
