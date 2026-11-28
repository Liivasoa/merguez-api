export interface GroupSummary {
  name: string;
  description: string | null;
  memberCount: number;
  scheduledSessionCount: number;
  admin: boolean;
}
