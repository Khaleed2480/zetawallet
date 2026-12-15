// Returns an array whatever the API sent back. Accepts an array, or an object
// holding the array under `key`. Anything else becomes an empty list.
export const asArray = (value, key) => {
  if (Array.isArray(value)) return value;
  if (key && Array.isArray(value?.[key])) return value[key];
  return [];
};