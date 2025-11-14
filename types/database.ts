// TypeScript types for database tables

export type UserRole = 'super_admin' | 'municipality_admin' | 'staff' | 'read_only';

export type HeatingSource = 'electricity' | 'oil' | 'district_heating' | 'gas';

export type FuelType = 'diesel' | 'petrol' | 'electric';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  population: number | null;
  baseline_year: number | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  tenant_id: string | null;
  role: UserRole;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Building {
  id: string;
  tenant_id: string;
  reporting_year: number;
  name: string;
  building_type: string | null;
  area_sqm: number | null;
  electricity_kwh: number | null;
  heating_kwh: number | null;
  heating_source: HeatingSource | null;
  oil_liters: number | null;
  gas_m3: number | null;
  calculated_emissions_kg: number | null;
  created_at: string;
  updated_at: string;
}

export interface Vehicle {
  id: string;
  tenant_id: string;
  reporting_year: number;
  name: string;
  vehicle_type: string | null;
  fuel_type: FuelType | null;
  fuel_liters: number | null;
  electricity_kwh: number | null;
  calculated_emissions_kg: number | null;
  created_at: string;
  updated_at: string;
}

export interface Waste {
  id: string;
  tenant_id: string;
  reporting_year: number;
  recyclable_tons: number | null;
  landfill_tons: number | null;
  incinerated_tons: number | null;
  calculated_emissions_kg: number | null;
  created_at: string;
  updated_at: string;
}

// Insert types (for creating new records)
export type BuildingInsert = Omit<Building, 'id' | 'created_at' | 'updated_at'>;
export type VehicleInsert = Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>;
export type WasteInsert = Omit<Waste, 'id' | 'created_at' | 'updated_at'>;
export type TenantInsert = Omit<Tenant, 'id' | 'created_at' | 'updated_at'>;
export type UserProfileInsert = Omit<UserProfile, 'created_at' | 'updated_at'>;

// Update types (for updating records)
export type BuildingUpdate = Partial<Omit<Building, 'id' | 'created_at' | 'updated_at'>>;
export type VehicleUpdate = Partial<Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>>;
export type WasteUpdate = Partial<Omit<Waste, 'id' | 'created_at' | 'updated_at'>>;

// Extended types with relations
export interface UserWithTenant extends UserProfile {
  tenant?: Tenant;
}

// Dashboard summary types
export interface EmissionsSummary {
  totalEmissions: number;
  buildingsEmissions: number;
  vehiclesEmissions: number;
  wasteEmissions: number;
  perCapitaEmissions: number;
  baselineComparison: number | null;
}

export interface DashboardData {
  summary: EmissionsSummary;
  buildingsCount: number;
  vehiclesCount: number;
  wasteData: Waste | null;
}
