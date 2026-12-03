import { format, getHours, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function greeting(now: number): string {
  const hour = getHours(new Date(now));
  if (hour < 12) {
    return 'Bom dia';
  }
  if (hour < 18) {
    return 'Boa tarde';
  }
  return 'Boa noite';
}

export function longDate(date: string): string {
  const label = format(parseISO(date), "EEEE, d 'de' MMMM", { locale: ptBR });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
