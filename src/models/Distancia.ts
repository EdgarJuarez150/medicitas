export function distanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const rad = (g: number) => (g * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function textoDistancia(km: number): string {
  if (km < 1) return 'Estás a ' + Math.round(km * 1000) + ' m de la clínica';
  return 'Estás a ' + km.toFixed(1) + ' km de la clínica';
}
