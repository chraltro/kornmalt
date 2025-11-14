import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Car, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { kgToTons } from '@/lib/calculations';

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Welcome to Kornmalt</h1>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              You don't have a municipality assigned. Please contact your administrator.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentYear = new Date().getFullYear();

  // Fetch buildings emissions
  const { data: buildings } = await supabase
    .from('buildings')
    .select('calculated_emissions_kg')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear);

  // Fetch vehicles emissions
  const { data: vehicles } = await supabase
    .from('vehicles')
    .select('calculated_emissions_kg')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear);

  // Fetch waste emissions
  const { data: waste } = await supabase
    .from('waste')
    .select('calculated_emissions_kg')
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

  // Per capita calculation
  const population = profile.tenant?.population || 0;
  const perCapita = population > 0 ? totalEmissions / population : 0;

  const stats = [
    {
      title: 'Total Emissions',
      value: `${kgToTons(totalEmissions).toLocaleString()} tons`,
      description: `CO₂ equivalent for ${currentYear}`,
      icon: TrendingUp,
    },
    {
      title: 'Buildings',
      value: `${kgToTons(buildingsEmissions).toLocaleString()} tons`,
      description: `${buildings?.length || 0} buildings tracked`,
      icon: Building2,
    },
    {
      title: 'Transport',
      value: `${kgToTons(vehiclesEmissions).toLocaleString()} tons`,
      description: `${vehicles?.length || 0} vehicles tracked`,
      icon: Car,
    },
    {
      title: 'Waste',
      value: `${kgToTons(wasteEmissions).toLocaleString()} tons`,
      description: 'CO₂ from waste management',
      icon: Trash2,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          {profile.tenant?.name || 'Dashboard'}
        </h1>
        <p className="text-muted-foreground">
          Climate data overview for {currentYear}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {population > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Per Capita Emissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.round(perCapita).toLocaleString()} kg CO₂
            </div>
            <p className="text-sm text-muted-foreground">
              per resident (population: {population.toLocaleString()})
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
            <a
              href="/dashboard/buildings/new"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Building2 className="mr-2 h-4 w-4" />
              Add Building
            </a>
            <a
              href="/dashboard/vehicles/new"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              <Car className="mr-2 h-4 w-4" />
              Add Vehicle
            </a>
            <a
              href="/dashboard/reports"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              Generate Report
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
