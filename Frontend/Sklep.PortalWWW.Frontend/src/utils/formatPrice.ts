export function formatPrice(price: number): string {
  if (price === 0) {
    return "Bezpłatny";
  }

  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
  }).format(price);
}
