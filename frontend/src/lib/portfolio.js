// price is null when USD pricing is unavailable
export const tokenValue = (t) => (t.price == null ? 0 : t.price * t.balance);
export const totalValue = (tokens) => tokens.reduce((sum, t) => sum + tokenValue(t), 0);
export const hasPrices = (tokens) => tokens.some((t) => t.price != null);