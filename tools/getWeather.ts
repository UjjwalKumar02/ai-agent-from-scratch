export async function getWeather({ city }: { city: string }): Promise<any> {
  const res = await fetch(`http://localhost:3000/city/${city}`);

  const jsonData: any = await res.json();

  return {
    city: jsonData.city,
    temperature: jsonData.temperature,
    units: jsonData.units,
  };
}
