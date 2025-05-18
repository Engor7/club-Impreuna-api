import mongoose, { Schema, Model } from 'mongoose';
import { ICity } from '../interfaces/ICity';

const citySchema = new Schema<ICity>(
  {
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    name_en: {
      type: String,
      required: true,
    },
    coords: {
      lat: {
        type: Number,
        required: true,
      },
      lon: {
        type: Number,
        required: true,
      },
    },
    region: {
      name: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        required: true,
      },
      fullname: {
        type: String,
        required: true,
      },
      name_en: {
        type: String,
        required: true,
      },
    },
    population: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

export const City: Model<ICity> = mongoose.model<ICity>('City', citySchema);
