const SEASON_FACTORS = {
  low: 1.2,
  mid: 1.0,
  high: 0.8,
};
const EXTRA_BED_PRICE = 5000;
const TOURIST_FEE_RATE = 0.2;
const WEEKLY_NIGHTS = 7;
const WEEKLY_DISCOUNT_RATE = 0.1;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function calculate({ nightlyRate, checkIn, checkOut, season, extraBeds }) {
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / MS_PER_DAY;
  const extraBedPerNight = extraBeds ? EXTRA_BED_PRICE : 0;
  const subtotal =
    nights * (nightlyRate * SEASON_FACTORS[season] + extraBedPerNight);
  const discount =
    nights >= WEEKLY_NIGHTS ? subtotal * WEEKLY_DISCOUNT_RATE : 0;
  const fees = subtotal * TOURIST_FEE_RATE;
  const total = subtotal - discount + fees;
  const category = nights >= WEEKLY_NIGHTS ? "weekly" : "daily";

  return {
    nights,
    subtotal,
    discount,
    fees,
    total,
    category,
  };
}

module.exports = {
  calculate,
  SEASON_FACTORS,
};
