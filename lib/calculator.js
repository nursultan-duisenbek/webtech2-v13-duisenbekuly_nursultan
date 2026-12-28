const SEASON_FACTORS = { low: 0.8, mid: 1, high: 1.3 };
const EXTRA_BED_PRICE = 5000; // KZT за ночь
const TOURIST_FEE_RATE = 0.02;
const WEEKLY_NIGHTS = 7;
const WEEKLY_DISCOUNT_RATE = 0.1;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function calculate({ nightlyRate, checkIn, checkOut, extraBed, season }) {
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / MS_PER_DAY;
  const extraBedPerNight = extraBed ? EXTRA_BED_PRICE : 0;
  const subtotal =
    nights * (nightlyRate * SEASON_FACTORS[season] + extraBedPerNight);
  const discounts =
    nights >= WEEKLY_NIGHTS ? subtotal * WEEKLY_DISCOUNT_RATE : 0;
  const fees = subtotal * TOURIST_FEE_RATE;
  const total = subtotal - discounts + fees;
  const category = nights >= WEEKLY_NIGHTS ? "weekly_stay" : "short_stay";

  return { nights, subtotal, discounts, fees, total, category };
}

module.exports = { calculate, SEASON_FACTORS };
