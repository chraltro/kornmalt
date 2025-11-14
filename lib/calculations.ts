/**
 * Emission calculation functions using Norwegian emission factors
 * All calculations return kg CO2 equivalent
 */

// Norwegian emission factors
const EMISSION_FACTORS = {
  // Electricity (Norwegian low-carbon grid)
  ELECTRICITY_KWH: 0.008, // kg CO2/kWh

  // Heating sources
  OIL_LITER: 2.7,           // kg CO2/liter
  DISTRICT_HEATING_KWH: 0.05, // kg CO2/kWh
  GAS_M3: 2.3,              // kg CO2/m³

  // Vehicle fuels
  DIESEL_LITER: 2.7,        // kg CO2/liter
  PETROL_LITER: 2.3,        // kg CO2/liter

  // Waste treatment
  LANDFILL_TON: 500,        // kg CO2/ton (methane emissions)
  INCINERATION_TON: 50,     // kg CO2/ton (with energy recovery)
  RECYCLING_TON: -100,      // kg CO2/ton (avoided emissions credit)
} as const;

export interface BuildingData {
  electricity_kwh?: number | null;
  heating_source?: 'electricity' | 'oil' | 'district_heating' | 'gas' | null;
  heating_kwh?: number | null;
  oil_liters?: number | null;
  gas_m3?: number | null;
}

export interface VehicleData {
  fuel_type?: 'diesel' | 'petrol' | 'electric' | null;
  fuel_liters?: number | null;
  electricity_kwh?: number | null;
}

export interface WasteData {
  recyclable_tons?: number | null;
  landfill_tons?: number | null;
  incinerated_tons?: number | null;
}

/**
 * Calculate emissions for a building
 */
export function calculateBuildingEmissions(building: BuildingData): number {
  let emissions = 0;

  // Electricity emissions (kg CO2)
  if (building.electricity_kwh) {
    emissions += building.electricity_kwh * EMISSION_FACTORS.ELECTRICITY_KWH;
  }

  // Heating emissions based on source
  if (building.heating_source) {
    switch (building.heating_source) {
      case 'electricity':
        if (building.heating_kwh) {
          emissions += building.heating_kwh * EMISSION_FACTORS.ELECTRICITY_KWH;
        }
        break;
      case 'oil':
        if (building.oil_liters) {
          emissions += building.oil_liters * EMISSION_FACTORS.OIL_LITER;
        }
        break;
      case 'district_heating':
        if (building.heating_kwh) {
          emissions += building.heating_kwh * EMISSION_FACTORS.DISTRICT_HEATING_KWH;
        }
        break;
      case 'gas':
        if (building.gas_m3) {
          emissions += building.gas_m3 * EMISSION_FACTORS.GAS_M3;
        }
        break;
    }
  }

  return Math.round(emissions * 100) / 100; // Round to 2 decimals
}

/**
 * Calculate emissions for a vehicle
 */
export function calculateVehicleEmissions(vehicle: VehicleData): number {
  let emissions = 0;

  if (!vehicle.fuel_type) {
    return 0;
  }

  switch (vehicle.fuel_type) {
    case 'diesel':
      if (vehicle.fuel_liters) {
        emissions = vehicle.fuel_liters * EMISSION_FACTORS.DIESEL_LITER;
      }
      break;
    case 'petrol':
      if (vehicle.fuel_liters) {
        emissions = vehicle.fuel_liters * EMISSION_FACTORS.PETROL_LITER;
      }
      break;
    case 'electric':
      if (vehicle.electricity_kwh) {
        emissions = vehicle.electricity_kwh * EMISSION_FACTORS.ELECTRICITY_KWH;
      }
      break;
  }

  return Math.round(emissions * 100) / 100; // Round to 2 decimals
}

/**
 * Calculate emissions for waste management
 */
export function calculateWasteEmissions(waste: WasteData): number {
  let emissions = 0;

  // Landfill emissions (positive - adds emissions)
  if (waste.landfill_tons) {
    emissions += waste.landfill_tons * EMISSION_FACTORS.LANDFILL_TON;
  }

  // Incineration emissions (positive - adds emissions, but less than landfill)
  if (waste.incinerated_tons) {
    emissions += waste.incinerated_tons * EMISSION_FACTORS.INCINERATION_TON;
  }

  // Recycling emissions (negative - reduces total emissions)
  if (waste.recyclable_tons) {
    emissions += waste.recyclable_tons * EMISSION_FACTORS.RECYCLING_TON;
  }

  return Math.round(emissions * 100) / 100; // Round to 2 decimals
}

/**
 * Calculate per capita emissions
 */
export function calculatePerCapitaEmissions(
  totalEmissions: number,
  population: number
): number {
  if (population <= 0) {
    return 0;
  }

  // Convert from kg to kg and divide by population
  const perCapita = totalEmissions / population;

  return Math.round(perCapita * 100) / 100; // Round to 2 decimals
}

/**
 * Calculate percentage change from baseline
 */
export function calculateBaselineComparison(
  currentEmissions: number,
  baselineEmissions: number
): number {
  if (baselineEmissions <= 0) {
    return 0;
  }

  const change = ((currentEmissions - baselineEmissions) / baselineEmissions) * 100;

  return Math.round(change * 100) / 100; // Round to 2 decimals
}

/**
 * Convert kg to tons
 */
export function kgToTons(kg: number): number {
  return Math.round((kg / 1000) * 100) / 100;
}

/**
 * Format emissions for display
 */
export function formatEmissions(kg: number, unit: 'kg' | 'tons' = 'tons'): string {
  if (unit === 'tons') {
    return `${kgToTons(kg).toLocaleString()} tons CO₂`;
  }
  return `${Math.round(kg).toLocaleString()} kg CO₂`;
}
