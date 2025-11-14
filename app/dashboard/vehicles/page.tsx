import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { kgToTons } from '@/lib/calculations';

export default async function VehiclesPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const currentYear = new Date().getFullYear();

  const { data: vehicles } = await supabase
    .from('vehicles')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear)
    .order('name');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vehicles</h1>
          <p className="text-muted-foreground">
            Manage your municipal vehicle fleet and their emissions
          </p>
        </div>
        <Link href="/dashboard/vehicles/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Vehicle
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fleet for {currentYear}</CardTitle>
        </CardHeader>
        <CardContent>
          {!vehicles || vehicles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No vehicles added yet. Click "Add Vehicle" to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Fuel Type</TableHead>
                  <TableHead className="text-right">Emissions</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-medium">{vehicle.name}</TableCell>
                    <TableCell>{vehicle.vehicle_type || '-'}</TableCell>
                    <TableCell>
                      {vehicle.fuel_type
                        ? vehicle.fuel_type.charAt(0).toUpperCase() +
                          vehicle.fuel_type.slice(1)
                        : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {vehicle.calculated_emissions_kg
                        ? `${kgToTons(vehicle.calculated_emissions_kg)} tons`
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/vehicles/${vehicle.id}`}>
                        <Button variant="ghost" size="sm">
                          Edit
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
