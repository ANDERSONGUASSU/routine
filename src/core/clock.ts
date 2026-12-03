export interface Clock {
  now(): number;
}

// The only production source of time; everything else receives a Clock.
export const systemClock: Clock = {
  now: () => Date.now(),
};
