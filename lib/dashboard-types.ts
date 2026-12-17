export type DashTask = {
  id: string;
  day: number;
  blockDay: number;
  blockOrder: number;
  blockDays?: number[];
  blockOrders?: number[];
  order: number;
  title: string;
  type: string;
  plannedMinutes: number;
  optional?: boolean;
};

export type DashWeek = {
  week: number;
  theme: string;
  minimumViableWeek?: string | null;
  tasks: DashTask[];
};
