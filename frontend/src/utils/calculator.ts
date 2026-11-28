import { Room, CostCalculationInput, CostBreakdown } from '../types/room';

export function calculateCostBreakdown(input: CostCalculationInput): CostBreakdown {
  const { room, occupantsCount, estimatedKwh, estimatedWaterUnits, hasMotorbike } = input;
  const occupants = Math.max(1, occupantsCount);
  
  // Electricity
  const electricityCost = Math.round(estimatedKwh * (room.utilities?.electricityPerKwh || 3500));
  
  // Water
  let waterCost = 0;
  if (room.utilities?.waterBillingType === 'per_person') {
    waterCost = (room.utilities?.waterPrice || 80000) * occupants;
  } else {
    waterCost = Math.round((room.utilities?.waterPrice || 25000) * Math.max(1, estimatedWaterUnits));
  }
  
  // Internet
  const internetCost = room.utilities?.internetPerRoom || 100000;
  
  // Service (cleaning, trash, elevator)
  const serviceCost = room.utilities?.serviceFee || 50000;
  
  // Parking
  const parkingCost = hasMotorbike ? (room.utilities?.parkingFee || 0) : 0;
  
  // Total
  const totalEstimatedMonthly = room.baseRent + electricityCost + waterCost + internetCost + serviceCost + parkingCost;
  const costPerPerson = Math.round(totalEstimatedMonthly / occupants);
  
  return {
    baseRent: room.baseRent,
    electricityCost,
    waterCost,
    internetCost,
    serviceCost,
    parkingCost,
    totalEstimatedMonthly,
    costPerPerson,
  };
}

export function getDefaultEstimatedTotal(room: Room): number {
  // Realistic default: 1 occupant, 80 kWh electricity, standard water, 1 motorbike
  const breakdown = calculateCostBreakdown({
    room,
    occupantsCount: 1,
    estimatedKwh: 80,
    estimatedWaterUnits: 3,
    hasMotorbike: true,
  });
  return breakdown.totalEstimatedMonthly;
}
