export interface TaskSeed {
  routine: string;
  title: string;
  priority: number;
  estimatedMin: number;
  required: boolean;
}

export const TASK_SEEDS: TaskSeed[] = [
  {
    routine: 'Manhã',
    title: 'Estudar 30 min',
    priority: 3,
    estimatedMin: 30,
    required: true,
  },
  {
    routine: 'Manhã',
    title: 'Organizar o quarto',
    priority: 1,
    estimatedMin: 15,
    required: true,
  },
  {
    routine: 'Manhã',
    title: 'Beber água',
    priority: 1,
    estimatedMin: 5,
    required: false,
  },
  {
    routine: 'Tarde',
    title: 'Treinar 20 min',
    priority: 2,
    estimatedMin: 20,
    required: true,
  },
  {
    routine: 'Tarde',
    title: 'Revisar o dia',
    priority: 1,
    estimatedMin: 10,
    required: false,
  },
  {
    routine: 'Noite',
    title: 'Ler 20 min',
    priority: 2,
    estimatedMin: 20,
    required: true,
  },
  {
    routine: 'Noite',
    title: 'Planejar amanhã',
    priority: 2,
    estimatedMin: 10,
    required: true,
  },
];
