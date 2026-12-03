export interface IdGenerator {
  next(prefix: string): string;
}

export function createIdGenerator(
  random: () => number = Math.random,
): IdGenerator {
  let counter = 0;
  return {
    next(prefix: string): string {
      counter = (counter + 1) % Number.MAX_SAFE_INTEGER;
      const randomPart = Math.floor(Math.abs(random()) * 0x100000000)
        .toString(36)
        .padStart(7, '0');
      const counterPart = counter.toString(36).padStart(4, '0');
      return `${prefix}_${randomPart}${counterPart}`;
    },
  };
}
