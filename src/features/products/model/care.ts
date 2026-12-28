const fertilizerNames = new Map([
  ["nitrogen", "nitrógeno"],
  ["phosphorus", "fósforo"],
]);

export function formatWaterings(wateringsPerWeek: number): string {
  const unit = wateringsPerWeek === 1 ? "vez" : "veces";
  return `Regar ${wateringsPerWeek} ${unit} por semana`;
}

export function formatFertilizer(fertilizerType: string): string {
  const name = fertilizerNames.get(fertilizerType) ?? fertilizerType;
  return `Fertilizar con ${name}`;
}
