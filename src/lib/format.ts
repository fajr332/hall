const numberFormat = new Intl.NumberFormat("ar-SA-u-nu-arab", {
  useGrouping: false,
});
const paddedFormat = new Intl.NumberFormat("ar-SA-u-nu-arab", {
  minimumIntegerDigits: 3,
  useGrouping: false,
});
const dateFormat = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Riyadh",
});

export function formatProblemNumber(id: number) {
  return paddedFormat.format(id);
}

export function formatCount(value: number) {
  return numberFormat.format(value);
}

export function formatDate(iso: string) {
  return dateFormat.format(new Date(iso));
}