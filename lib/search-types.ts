export type SearchTask = {
  id: string;
  title: string;
  type: string;
  week: number;
  day: number;
  order: number;
  blockDay: number;
  blockOrder: number;
  /** Block day/order for each focus count, indexed by layoutIndex(): 5, 4, 3, 6. */
  blockDays: number[];
  blockOrders: number[];
  minutes: number;
  optional?: boolean;
  nc150?: boolean;
  summary?: string;
};

export type SearchWeek = { week: number; month: number; theme: string; goal: string };

export type SearchBook = {
  slug: string;
  title: string;
  author: string;
  category: string;
};

export type SearchProject = {
  id: string;
  title: string;
  objective: string;
  kind: "tier1" | "tier2";
  month?: number;
};

export type SearchIndex = {
  tasks: SearchTask[];
  weeks: SearchWeek[];
  books: SearchBook[];
  projects: SearchProject[];
};
