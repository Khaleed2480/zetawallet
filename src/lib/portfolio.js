export const tokenValue = (t) => t.price * t.balance;
export const totalValue = (tokens) => tokens.reduce((sum, t) => sum + tokenValue(t), 0);