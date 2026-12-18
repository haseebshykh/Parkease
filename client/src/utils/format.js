export function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export function titleCase(value) {
  return String(value || "").toLowerCase().replace(/(^|[_\s-])\w/g, (match) => match.toUpperCase()).replaceAll("_", " ");
}
