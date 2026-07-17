export const ROUTES = {
  SESSIONS: 'Sessions',
  SESSION_TERMINALS: 'SessionTerminals'
} as const;

export type RootStackParamList = {
  Sessions: undefined;
  SessionTerminals: { sessionId: string; sessionName: string };
};
