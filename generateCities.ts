import * as fs from 'fs';

// Определяем интерфейсы для типов данных
interface Coordinates {
  lat: number;
  lon: number;
}

interface Region {
  name: string;
  type: string;
  fullname: string;
  name_en: string;
}

interface City {
  name: string;
  type: string;
  name_en: string;
  coords: Coordinates;
  region: Region;
  population: number;
}

// Читаем файл
const rawData: string = fs.readFileSync('cities.json', 'utf8');
const cities: City[] = JSON.parse(rawData);

// Преобразуем данные
const filteredCities = cities.map((city) => ({
  name: city.name,
  type: city.type,
  name_en: city.name_en,
  coords: city.coords,
  region: {
    name: city.region.name,
    type: city.region.type,
    fullname: city.region.fullname,
    name_en: city.region.name_en,
  },
  population: city.population, // Оставляем поле population
}));

// Сортируем по убыванию населения
filteredCities.sort((a, b) => b.population - a.population);

// Сохраняем результат
fs.writeFileSync('sorted_cities.json', JSON.stringify(filteredCities, null, 2), 'utf8');

console.log('Файл sorted_cities.json создан!');
