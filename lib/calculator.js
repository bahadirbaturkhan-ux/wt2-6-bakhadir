// All calculations use unrounded intermediate values.
const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
function calculate({ distance, consumption, fuelPrice, passengers, tolls }) {
  const fuel = distance * consumption / 100;
  const total = fuel * fuelPrice + tolls;
  return { fuelLitres: round(fuel), totalCostKzt: round(total), costPerPassengerKzt: round(total / passengers), roundTripCostKzt: round(total * 2), category: 'one-way trip' };
}
module.exports = { calculate };
