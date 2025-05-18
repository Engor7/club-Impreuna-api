import { Document, Types } from 'mongoose';

interface Coordinates {
  lat: number; // Географическая широта
  lon: number; // Географическая долгота
}

interface Region {
  // Название региона на русском
  name: string;

  // Тип региона (например, "Город")
  type: string;

  // Полное название региона
  fullname: string;

  // Название региона на английском
  name_en: string;
}

export interface ICity extends Document {
  _id: Types.ObjectId;

  // Название города на русском
  name: string;

  // Тип населенного пункта (например, "Город")
  type: string;

  // Название города на английском
  name_en: string;

  // Координаты (широта и долгота)
  coords: Coordinates;

  // Регион, в котором находится город
  region: Region;

  population: number;
}
