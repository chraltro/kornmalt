-- Norwegian Municipal Climate Data Platform - Database Schema
-- This schema implements multi-tenant architecture with row-level security

-- ============================================================================
-- ENABLE EXTENSIONS
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- Tenants (municipalities)
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  population INTEGER,
  baseline_year INTEGER DEFAULT 2015,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'municipality_admin', 'staff', 'read_only')),
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buildings
CREATE TABLE IF NOT EXISTS buildings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  reporting_year INTEGER NOT NULL,
  name TEXT NOT NULL,
  building_type TEXT,
  area_sqm DECIMAL(10,2),
  electricity_kwh DECIMAL(12,2),
  heating_kwh DECIMAL(12,2),
  heating_source TEXT CHECK (heating_source IN ('electricity', 'oil', 'district_heating', 'gas')),
  oil_liters DECIMAL(12,2),
  gas_m3 DECIMAL(12,2),
  calculated_emissions_kg DECIMAL(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  reporting_year INTEGER NOT NULL,
  name TEXT NOT NULL,
  vehicle_type TEXT,
  fuel_type TEXT CHECK (fuel_type IN ('diesel', 'petrol', 'electric')),
  fuel_liters DECIMAL(12,2),
  electricity_kwh DECIMAL(12,2),
  calculated_emissions_kg DECIMAL(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Waste
CREATE TABLE IF NOT EXISTS waste (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  reporting_year INTEGER NOT NULL,
  recyclable_tons DECIMAL(10,2),
  landfill_tons DECIMAL(10,2),
  incinerated_tons DECIMAL(10,2),
  calculated_emissions_kg DECIMAL(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, reporting_year)
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_user_profiles_tenant_id ON user_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_buildings_tenant_id ON buildings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_buildings_reporting_year ON buildings(reporting_year);
CREATE INDEX IF NOT EXISTS idx_vehicles_tenant_id ON vehicles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_reporting_year ON vehicles(reporting_year);
CREATE INDEX IF NOT EXISTS idx_waste_tenant_id ON waste(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_reporting_year ON waste(reporting_year);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES - TENANTS
-- ============================================================================

-- Super admins can see all tenants
CREATE POLICY "Super admins can view all tenants" ON tenants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- Super admins can manage all tenants
CREATE POLICY "Super admins can manage tenants" ON tenants
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'super_admin'
    )
  );

-- Users can view their own tenant
CREATE POLICY "Users can view own tenant" ON tenants
  FOR SELECT
  USING (
    id IN (
      SELECT tenant_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

-- ============================================================================
-- RLS POLICIES - USER PROFILES
-- ============================================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT
  USING (id = auth.uid());

-- Super admins can view all profiles
CREATE POLICY "Super admins can view all profiles" ON user_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.role = 'super_admin'
    )
  );

-- Municipality admins can view profiles in their tenant
CREATE POLICY "Municipality admins can view tenant profiles" ON user_profiles
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'super_admin')
    )
  );

-- Super admins can manage all profiles
CREATE POLICY "Super admins can manage profiles" ON user_profiles
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- ============================================================================
-- RLS POLICIES - BUILDINGS
-- ============================================================================

-- Users can view buildings in their tenant
CREATE POLICY "Users can view tenant buildings" ON buildings
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

-- Super admins can view all buildings
CREATE POLICY "Super admins can view all buildings" ON buildings
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- Municipality admins and staff can insert buildings
CREATE POLICY "Admins and staff can insert buildings" ON buildings
  FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins and staff can update buildings
CREATE POLICY "Admins and staff can update buildings" ON buildings
  FOR UPDATE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins can delete buildings
CREATE POLICY "Admins can delete buildings" ON buildings
  FOR DELETE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'super_admin')
    )
  );

-- ============================================================================
-- RLS POLICIES - VEHICLES
-- ============================================================================

-- Users can view vehicles in their tenant
CREATE POLICY "Users can view tenant vehicles" ON vehicles
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

-- Super admins can view all vehicles
CREATE POLICY "Super admins can view all vehicles" ON vehicles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- Municipality admins and staff can insert vehicles
CREATE POLICY "Admins and staff can insert vehicles" ON vehicles
  FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins and staff can update vehicles
CREATE POLICY "Admins and staff can update vehicles" ON vehicles
  FOR UPDATE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins can delete vehicles
CREATE POLICY "Admins can delete vehicles" ON vehicles
  FOR DELETE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'super_admin')
    )
  );

-- ============================================================================
-- RLS POLICIES - WASTE
-- ============================================================================

-- Users can view waste in their tenant
CREATE POLICY "Users can view tenant waste" ON waste
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
    )
  );

-- Super admins can view all waste
CREATE POLICY "Super admins can view all waste" ON waste
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'super_admin'
    )
  );

-- Municipality admins and staff can insert waste
CREATE POLICY "Admins and staff can insert waste" ON waste
  FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins and staff can update waste
CREATE POLICY "Admins and staff can update waste" ON waste
  FOR UPDATE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'staff', 'super_admin')
    )
  );

-- Municipality admins can delete waste
CREATE POLICY "Admins can delete waste" ON waste
  FOR DELETE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_profiles
      WHERE id = auth.uid()
      AND role IN ('municipality_admin', 'super_admin')
    )
  );

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger to update updated_at on tenants
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at on user_profiles
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at on buildings
CREATE TRIGGER update_buildings_updated_at
  BEFORE UPDATE ON buildings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at on vehicles
CREATE TRIGGER update_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at on waste
CREATE TRIGGER update_waste_updated_at
  BEFORE UPDATE ON waste
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
