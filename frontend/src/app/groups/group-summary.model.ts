export interface GroupSummary {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  scheduledSessionCount: number;
  admin: boolean;
}
