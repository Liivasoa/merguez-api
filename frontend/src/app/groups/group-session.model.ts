export type SessionDay = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export interface GroupSession {
  groupId: string;
  id: string;
  name: string;
  day: SessionDay;
  startTime: string;
}
