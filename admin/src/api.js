
const API_BASE = '/api';
const WEBSITE_BASE = 'http://localhost/car-rental-frontend/';

export async function getCars() {
  const response = await fetch(`${API_BASE}/cars.php`);

  if (!response.ok) {
    throw new Error('Could not connect to the CarRent API.');
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.cars)) {
    throw new Error('The cars API returned an unexpected response.');
  }

  return data.cars.map((car) => ({
    ...car,
    price: Number(car.price_per_day ?? car.price ?? 0),
    available: Number(car.available) === 1 || car.available === true,
    image: car.image
      ? new URL(car.image.replace(/^\/+/, ''), WEBSITE_BASE).href
      : '',
  }));
}
