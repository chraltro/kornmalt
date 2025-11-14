import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText } from 'lucide-react';
import { kgToTons } from '@/lib/calculations';
import Link from 'next/link';

export default async function ReportsPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const currentYear = new Date().getFullYear();

  // Fetch all data for the current year
  const { data: buildings } = await supabase
    .from('buildings')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear);

  const { data: vehicles } = await supabase
    .from('vehicles')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear);

  const { data: waste } = await supabase
    .from('waste')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear)
    .single();

  // Calculate totals
  const buildingsEmissions =
    buildings?.reduce((sum, b) => sum + (b.calculated_emissions_kg || 0), 0) || 0;
  const vehiclesEmissions =
    vehicles?.reduce((sum, v) => sum + (v.calculated_emissions_kg || 0), 0) || 0;
  const wasteEmissions = waste?.calculated_emissions_kg || 0;
  const totalEmissions = buildingsEmissions + vehiclesEmissions + wasteEmissions;

  const population = profile.tenant?.population || 0;
  const perCapita = population > 0 ? totalEmissions / population : 0;

  // Generate CSV data
  const generateCSV = () => {
    const lines = [];

    // Header
    lines.push(`${profile.tenant?.name} - Climate Report ${currentYear}`);
    lines.push('');

    // Summary
    lines.push('SUMMARY');
    lines.push(`Total Emissions,${kgToTons(totalEmissions)} tons CO2`);
    lines.push(
      `Per Capita Emissions,${population > 0 ? Math.round(perCapita) + ' kg CO2' : 'N/A'}`
    );
    lines.push(`Population,${population || 'N/A'}`);
    lines.push('');

    // Buildings
    lines.push('BUILDINGS');
    lines.push(
      'Name,Type,Area (m2),Electricity (kWh),Heating Source,Emissions (tons CO2)'
    );
    buildings?.forEach((b) => {
      lines.push(
        `"${b.name}","${b.building_type || ''}",${b.area_sqm || ''},${
          b.electricity_kwh || ''
        },"${b.heating_source || ''}",${
          b.calculated_emissions_kg ? kgToTons(b.calculated_emissions_kg) : ''
        }`
      );
    });
    lines.push(`Total Building Emissions,,,,,${kgToTons(buildingsEmissions)}`);
    lines.push('');

    // Vehicles
    lines.push('VEHICLES');
    lines.push('Name,Type,Fuel Type,Fuel/Electricity,Emissions (tons CO2)');
    vehicles?.forEach((v) => {
      const fuelAmount =
        v.fuel_type === 'electric'
          ? `${v.electricity_kwh || ''} kWh`
          : `${v.fuel_liters || ''} L`;
      lines.push(
        `"${v.name}","${v.vehicle_type || ''}","${v.fuel_type || ''}",${fuelAmount},${
          v.calculated_emissions_kg ? kgToTons(v.calculated_emissions_kg) : ''
        }`
      );
    });
    lines.push(`Total Vehicle Emissions,,,,${kgToTons(vehiclesEmissions)}`);
    lines.push('');

    // Waste
    lines.push('WASTE MANAGEMENT');
    lines.push('Category,Amount (tons),Emissions (tons CO2)');
    if (waste) {
      if (waste.recyclable_tons)
        lines.push(`Recyclable,${waste.recyclable_tons},-`);
      if (waste.landfill_tons) lines.push(`Landfill,${waste.landfill_tons},-`);
      if (waste.incinerated_tons)
        lines.push(`Incinerated,${waste.incinerated_tons},-`);
    }
    lines.push(`Total Waste Emissions,,${kgToTons(wasteEmissions)}`);

    return lines.join('\n');
  };

  const csvData = generateCSV();
  const csvBlob = `data:text/csv;charset=utf-8,${encodeURIComponent(csvData)}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">
          Annual climate report for {profile.tenant?.name}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Emissions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kgToTons(totalEmissions).toLocaleString()} tons
            </div>
            <p className="text-xs text-muted-foreground">CO₂ equivalent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Per Capita</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(perCapita).toLocaleString()} kg
            </div>
            <p className="text-xs text-muted-foreground">
              CO₂ per resident
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Reporting Year
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentYear}</div>
            <p className="text-xs text-muted-foreground">
              {buildings?.length || 0} buildings, {vehicles?.length || 0}{' '}
              vehicles
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Emissions Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
            <div>
              <p className="font-medium">Buildings</p>
              <p className="text-sm text-muted-foreground">
                {buildings?.length || 0} tracked
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold">
                {kgToTons(buildingsEmissions).toLocaleString()} tons
              </p>
              <p className="text-xs text-muted-foreground">
                {totalEmissions > 0
                  ? ((buildingsEmissions / totalEmissions) * 100).toFixed(1)
                  : 0}
                %
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
            <div>
              <p className="font-medium">Transport</p>
              <p className="text-sm text-muted-foreground">
                {vehicles?.length || 0} vehicles
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold">
                {kgToTons(vehiclesEmissions).toLocaleString()} tons
              </p>
              <p className="text-xs text-muted-foreground">
                {totalEmissions > 0
                  ? ((vehiclesEmissions / totalEmissions) * 100).toFixed(1)
                  : 0}
                %
              </p>
            </div>
          </div>

          <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
            <div>
              <p className="font-medium">Waste</p>
              <p className="text-sm text-muted-foreground">
                {waste ? 'Data entered' : 'No data'}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold">
                {kgToTons(wasteEmissions).toLocaleString()} tons
              </p>
              <p className="text-xs text-muted-foreground">
                {totalEmissions > 0
                  ? ((wasteEmissions / totalEmissions) * 100).toFixed(1)
                  : 0}
                %
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <a href={csvBlob} download={`climate-report-${currentYear}.csv`}>
            <Button className="w-full" variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download CSV Report
            </Button>
          </a>
          <Button className="w-full" variant="outline" onClick={() => window.print()}>
            <FileText className="mr-2 h-4 w-4" />
            Print Report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
