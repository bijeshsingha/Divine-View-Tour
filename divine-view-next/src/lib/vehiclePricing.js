const highlights = [
  { group: "localAndTransfers", id: "airport-transfer", name: "Airport Transfer (One-Way)" },
  { group: "localAndTransfers", id: "ghy-local", name: "Guwahati Local Sightseeing (8 Hours / 80 KM)" },
  { group: "sameDayReturns", id: "sameday-shillong", name: "Same-Day Shillong Return" },
  { group: "multiDayPerDay", id: "multiday-meghalaya", name: "Meghalaya Multi-Day Circuit (Per Day)", perDay: true },
  { group: "multiDayPerDay", id: "multiday-arunachal", name: "Arunachal Multi-Day Circuit (Per Day)", perDay: true },
];

export function formatVehicleFare(price) {
  return price == null ? "On request" : `₹${price.toLocaleString("en-IN")}`;
}

export function featuredVehicleFares(vehicleRates, key) {
  return highlights.map((line) => ({
    ...line,
    price: vehicleRates.posterFares[line.group].find((fare) => fare.id === line.id)?.[key],
  }));
}
