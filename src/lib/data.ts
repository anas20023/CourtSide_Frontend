import courts from '../../data/courts.json';
import reviews from '../../data/reviews.json';
import slots from '../../data/slots.json';
import { cacheLife } from 'next/cache';

export type Court = (typeof courts)[number];
export type Review = (typeof reviews)[number];
export type Slot = (typeof slots)[number];

export async function getCourts() {
  'use cache';
  cacheLife('minutes');
  return courts;
}
export async function getReviews() {
  'use cache';
  cacheLife('minutes');
  return reviews;
}
export async function getSlots() {
  'use cache';
  cacheLife('minutes');
  return slots;
}
