-- Seed Data for Norwegian Municipal Climate Data Platform
-- This file contains demo data for testing and development

-- ============================================================================
-- IMPORTANT NOTES
-- ============================================================================
-- Before running this script:
-- 1. Replace 'YOUR-USER-UUID-HERE' with actual user UUIDs from auth.users
-- 2. Create auth users first via Supabase Auth UI or signup page
-- 3. Update email addresses to match your test accounts
-- ============================================================================

-- ============================================================================
-- DEMO MUNICIPALITIES
-- ============================================================================

INSERT INTO tenants (id, name, slug, population, baseline_year, created_at)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Oslo Kommune',
    'oslo',
    700000,
    2015,
    NOW()
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'Bergen Kommune',
    'bergen',
    285000,
    2015,
    NOW()
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'Stavanger Kommune',
    'stavanger',
    145000,
    2016,
    NOW()
  );

-- ============================================================================
-- DEMO USER PROFILES
-- ============================================================================
-- NOTE: You need to create users in Supabase Auth first, then add their profiles here
-- Example users you should create:
-- - super@kornmalt.no (Super Admin)
-- - oslo@kornmalt.no (Oslo Municipality Admin)
-- - bergen@kornmalt.no (Bergen Municipality Admin)

-- After creating auth users, uncomment and update these inserts:

-- INSERT INTO user_profiles (id, tenant_id, role, full_name)
-- VALUES
--   (
--     'YOUR-SUPER-ADMIN-UUID',
--     NULL,
--     'super_admin',
--     'Super Administrator'
--   ),
--   (
--     'YOUR-OSLO-ADMIN-UUID',
--     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
--     'municipality_admin',
--     'Oslo Administrator'
--   ),
--   (
--     'YOUR-BERGEN-STAFF-UUID',
--     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
--     'staff',
--     'Bergen Staff Member'
--   );

-- ============================================================================
-- DEMO BUILDINGS (Oslo)
-- ============================================================================

INSERT INTO buildings (
  tenant_id,
  reporting_year,
  name,
  building_type,
  area_sqm,
  electricity_kwh,
  heating_source,
  heating_kwh,
  oil_liters,
  gas_m3,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Oslo City Hall',
    'office',
    15000,
    450000,
    'district_heating',
    800000,
    NULL,
    NULL,
    43600.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Grünnerløkka School',
    'school',
    5000,
    120000,
    'electricity',
    200000,
    NULL,
    NULL,
    2560.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Tøyen Sports Center',
    'sports_facility',
    8000,
    280000,
    'district_heating',
    500000,
    NULL,
    NULL,
    27240.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Deichman Library',
    'library',
    3500,
    95000,
    'electricity',
    150000,
    NULL,
    NULL,
    1960.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Gamle Oslo Community Center',
    'community_center',
    2000,
    60000,
    'oil',
    NULL,
    5000,
    NULL,
    13980.00
  );

-- ============================================================================
-- DEMO VEHICLES (Oslo)
-- ============================================================================

INSERT INTO vehicles (
  tenant_id,
  reporting_year,
  name,
  vehicle_type,
  fuel_type,
  fuel_liters,
  electricity_kwh,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Bus #101',
    'bus',
    'diesel',
    15000,
    NULL,
    40500.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Bus #102',
    'bus',
    'diesel',
    14500,
    NULL,
    39150.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Service Van A',
    'van',
    'diesel',
    3000,
    NULL,
    8100.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Electric Car #1',
    'car',
    'electric',
    NULL,
    2500,
    20.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Electric Car #2',
    'car',
    'electric',
    NULL,
    2800,
    22.40
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Maintenance Truck',
    'truck',
    'diesel',
    5000,
    NULL,
    13500.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    'Admin Car #1',
    'car',
    'petrol',
    1500,
    NULL,
    3450.00
  );

-- ============================================================================
-- DEMO WASTE (Oslo)
-- ============================================================================

INSERT INTO waste (
  tenant_id,
  reporting_year,
  recyclable_tons,
  landfill_tons,
  incinerated_tons,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    2024,
    850,
    120,
    200,
    -15000.00
  );

-- ============================================================================
-- DEMO BUILDINGS (Bergen)
-- ============================================================================

INSERT INTO buildings (
  tenant_id,
  reporting_year,
  name,
  building_type,
  area_sqm,
  electricity_kwh,
  heating_source,
  heating_kwh,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Bergen Town Hall',
    'office',
    8000,
    240000,
    'district_heating',
    450000,
    24420.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Sandviken School',
    'school',
    4000,
    110000,
    'electricity',
    180000,
    2320.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Bergen Public Library',
    'library',
    2500,
    75000,
    'electricity',
    120000,
    1560.00
  );

-- ============================================================================
-- DEMO VEHICLES (Bergen)
-- ============================================================================

INSERT INTO vehicles (
  tenant_id,
  reporting_year,
  name,
  vehicle_type,
  fuel_type,
  fuel_liters,
  electricity_kwh,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Bergen Bus #1',
    'bus',
    'diesel',
    12000,
    NULL,
    32400.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Service Car',
    'car',
    'electric',
    NULL,
    2000,
    16.00
  ),
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    'Utility Truck',
    'truck',
    'diesel',
    4000,
    NULL,
    10800.00
  );

-- ============================================================================
-- DEMO WASTE (Bergen)
-- ============================================================================

INSERT INTO waste (
  tenant_id,
  reporting_year,
  recyclable_tons,
  landfill_tons,
  incinerated_tons,
  calculated_emissions_kg
)
VALUES
  (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    2024,
    450,
    80,
    150,
    -5000.00
  );

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================
-- Run these to verify the seed data was inserted correctly:

-- SELECT * FROM tenants;
-- SELECT * FROM user_profiles;
-- SELECT * FROM buildings ORDER BY tenant_id, name;
-- SELECT * FROM vehicles ORDER BY tenant_id, name;
-- SELECT * FROM waste ORDER BY tenant_id;

-- Check total emissions by tenant:
-- SELECT
--   t.name,
--   COUNT(DISTINCT b.id) as buildings_count,
--   COUNT(DISTINCT v.id) as vehicles_count,
--   COALESCE(SUM(b.calculated_emissions_kg), 0) as buildings_emissions,
--   COALESCE(SUM(v.calculated_emissions_kg), 0) as vehicles_emissions,
--   COALESCE(MAX(w.calculated_emissions_kg), 0) as waste_emissions
-- FROM tenants t
-- LEFT JOIN buildings b ON t.id = b.tenant_id
-- LEFT JOIN vehicles v ON t.id = v.tenant_id
-- LEFT JOIN waste w ON t.id = w.tenant_id
-- GROUP BY t.id, t.name
-- ORDER BY t.name;
