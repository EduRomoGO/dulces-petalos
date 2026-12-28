// The design writes prices as "€4.95", which is the format of English in Ireland.
const priceFormat = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

export function formatPrice(price: number): string {
  return priceFormat.format(price);
}
