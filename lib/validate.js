const LIMITS = {
  nightlyRate: { min: 1, max: 1000000 },
  guests: { min: 1, max: 12 },
  date: { min: "2020-01-01", max: "2100-12-31" },
};

const FIELDS = [
  "nightlyRate",
  "checkIn",
  "checkOut",
  "guests",
  "extraBed",
  "season",
];
const SEASONS = ["low", "mid", "high"];
const BOOLEANS = { yes: true, true: true, no: false, false: false };

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const time = Date.parse(text);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
}

function validate(raw) {
  const values = {};
  const errors = {};
  const text = {};
  for (const field of FIELDS) text[field] = String(raw[field] ?? "").trim();

  const { min, max } = LIMITS.nightlyRate;
  const rate = Number(text.nightlyRate);
  if (!/^\d+(\.\d{1,2})?$/.test(text.nightlyRate) || rate < min || rate > max) {
    errors.nightlyRate = `Nightly rate must be a number from ${min} to ${max}`;
  } else {
    values.nightlyRate = rate;
  }

  for (const field of ["checkIn", "checkOut"]) {
    const value = text[field];
    if (
      !isRealDate(value) ||
      value < LIMITS.date.min ||
      value > LIMITS.date.max
    ) {
      errors[field] =
        `${field} must be a real date (YYYY-MM-DD) from ${LIMITS.date.min} to ${LIMITS.date.max}`;
    } else {
      values[field] = value;
    }
  }
  if (values.checkIn && values.checkOut && values.checkOut <= values.checkIn) {
    errors.checkOut = "Check-out must be at least 1 night after check-in";
  }

  const guests = Number(text.guests);
  if (
    !/^\d+$/.test(text.guests) ||
    guests < LIMITS.guests.min ||
    guests > LIMITS.guests.max
  ) {
    errors.guests = `Guests must be a whole number from ${LIMITS.guests.min} to ${LIMITS.guests.max}`;
  } else {
    values.guests = guests;
  }

  if (!Object.hasOwn(BOOLEANS, text.extraBed)) {
    errors.extraBed = "Extra bed must be yes or no";
  } else {
    values.extraBed = BOOLEANS[text.extraBed];
  }

  if (!SEASONS.includes(text.season)) {
    errors.season = "Season must be low, mid or high";
  } else {
    values.season = text.season;
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { validate, LIMITS };
