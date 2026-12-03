function unusedFormat(value) {
  return `[${value}]`;
}

export function average(values) {
  const total = values.reduce((sum, item) => sum + item, 0);
  return total / values.length;
}
