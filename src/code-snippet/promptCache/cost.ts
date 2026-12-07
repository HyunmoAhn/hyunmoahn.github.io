import { Price, Usage } from './types';

const MILLION = 1_000_000;

/** What a request costs with the cache, by what the money goes to. */
export const costParts = (price: Price, usage: Usage) => {
  const times = usage.times ?? 1;
  return {
    read: ((usage.read * price.read) / MILLION) * times,
    write: ((usage.write * price.write) / MILLION) * times,
    output: (((usage.output ?? 0) * price.output) / MILLION) * times,
  };
};

/** What a request costs with the cache. */
export const usageCost = (price: Price, usage: Usage) =>
  sum(Object.values(costParts(price, usage)));

/** What the same request costs when every input token is billed at the normal rate. */
export const uncachedCost = (price: Price, usage: Usage) =>
  (((usage.read + usage.write) * price.input + (usage.output ?? 0) * price.output) / MILLION) *
  (usage.times ?? 1);

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const formatUsd = (usd: number, digits = 3) => `$${usd.toFixed(digits)}`;

export const formatCount = (tokens: number) => tokens.toLocaleString('en-US');
