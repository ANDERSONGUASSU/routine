export interface RoutinePreset {
  id: string;
  name: string;
  startMin: number;
  endMin: number;
}

const at = (hour: number, minute: number): number => hour * 60 + minute;

export const ROUTINE_PRESETS: readonly RoutinePreset[] = [
  { id: 'morning', name: 'Manhã', startMin: at(5, 30), endMin: at(12, 0) },
  { id: 'afternoon', name: 'Tarde', startMin: at(12, 0), endMin: at(18, 0) },
  { id: 'evening', name: 'Noite', startMin: at(18, 0), endMin: at(22, 0) },
  { id: 'sleep', name: 'Sono', startMin: at(22, 0), endMin: at(5, 30) },
];
