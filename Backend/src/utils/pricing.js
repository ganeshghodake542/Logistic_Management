const RATES = {
  sameCityBase: 50,
  intercityBase: 150,
  perKg: 8,
  expressMultiplier: 1.5,
};

const calculatePrice = ({ pickupCity, dropCity, weightKg, serviceType }) => {
  const sameCity = pickupCity.trim().toLowerCase() === dropCity.trim().toLowerCase();
  const base = sameCity ? RATES.sameCityBase : RATES.intercityBase;
  const multiplier = serviceType === "express" ? RATES.expressMultiplier : 1;
  return Math.round((base + weightKg * RATES.perKg) * multiplier);
};

module.exports = { calculatePrice };