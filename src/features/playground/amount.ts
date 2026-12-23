export const minAmount = 10_000;
export const maxAmount = 10_000_000;

export function validAmount(amount: unknown): amount is number {
  return typeof amount === "number" && Number.isInteger(amount) && amount >= minAmount && amount <= maxAmount;
}
