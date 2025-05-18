import mongoose, { Schema, Model } from 'mongoose';
import { IUser } from '../interfaces/IUser';
import { randomUUID } from 'crypto';

const userSchema = new Schema<IUser>(
  {
    telegramId: {
      type: Number,
      required: true,
      unique: true,
    },
    sessionId: {
      type: String,
      default: (): string => randomUUID(),
    },
    firstName: {
      type: String,
      required: true,
    },
    lastFirstNameChange: {
      type: Date,
      default: new Date(0),
    },
    aboutText: {
      type: String,
      default: '',
    },
    username: {
      type: String,
      required: true,
    },
    photoUrl: {
      type: String,
      default: '',
    },
    color: {
      type: Number,
      min: 1,
      max: 20,
      default: 1,
    },
    city: {
      type: String,
      default: '',
    },
    purpose: {
      type: Number,
      enum: [1, 2, 3, 4],
      default: 1,
    },
    age: {
      type: Number,
      default: null,
      validate: {
        validator: (value: number | null): boolean => value === null || value >= 16,
        message: 'Возраст должен быть 16 или старше (или null, если не указан).',
      },
    },
    gender: {
      type: String,
      enum: ['male', 'female', ''],
      default: '',
    },
    lastGenderChange: {
      type: Date,
      default: new Date(0),
    },
    coords: {
      lat: { type: Number, default: 0 },
      lon: { type: Number, default: 0 },
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    premiumExpireAt: {
      type: Date,
      default: null,
    },
    dailyReactionsUsed: {
      type: Number,
      default: 0,
    },
    lastReactionsResetAt: {
      type: Date,
      default: new Date(),
    },
    minAgePreference: {
      type: Number,
      default: 16,
    },
    maxAgePreference: {
      type: Number,
      default: 99,
    },
    complaintsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ coords: '2dsphere' });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
