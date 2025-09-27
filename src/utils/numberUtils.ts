export const toNumber = (input: any) => {
  if (Number.isNaN(Number(input))) return 0;
  return Number(input);
};

export const numberBetween = (input: number, min: number, max: number) => {
  return input >= min && input <= max;
};

export const numberExclusiveBetween = (
  input: number,
  min: number,
  max: number,
) => {
  return input > min && input < max;
};
