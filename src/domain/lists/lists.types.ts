export interface TaskList {
  id: string;
  name: string;
  color: string | null;
  icon: string | null;
  position: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}
