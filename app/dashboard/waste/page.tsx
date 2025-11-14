import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WasteForm } from '@/components/dashboard/waste-form';
import { kgToTons } from '@/lib/calculations';

export default async function WastePage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const currentYear = new Date().getFullYear();

  const { data: waste } = await supabase
    .from('waste')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear)
    .single();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Waste Management</h1>
        <p className="text-muted-foreground">
          Track waste management and calculate associated emissions
        </p>
      </div>

      {waste && waste.calculated_emissions_kg !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Current Emissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {kgToTons(waste.calculated_emissions_kg).toLocaleString()} tons CO₂
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              From waste management for {currentYear}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Waste Data for {currentYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <WasteForm waste={waste} currentYear={currentYear} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Emission Factors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <strong>Landfill:</strong> 500 kg CO₂/ton (methane emissions)
          </p>
          <p>
            <strong>Incineration:</strong> 50 kg CO₂/ton (with energy recovery)
          </p>
          <p>
            <strong>Recycling:</strong> -100 kg CO₂/ton (avoided emissions credit)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
