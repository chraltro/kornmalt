import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Building } from '@/types/database';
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

export default async function BuildingsPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const currentYear = new Date().getFullYear();

  const { data: buildings } = await supabase
    .from('buildings')
    .select('*')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', currentYear)
    .order('name');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Buildings</h1>
          <p className="text-muted-foreground">
            Manage your municipality's buildings and their emissions
          </p>
        </div>
        <Link href="/dashboard/buildings/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Building
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buildings for {currentYear}</CardTitle>
        </CardHeader>
        <CardContent>
          {!buildings || buildings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No buildings added yet. Click "Add Building" to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Area (m²)</TableHead>
                  <TableHead>Heating Source</TableHead>
                  <TableHead className="text-right">Emissions</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buildings.map((building) => (
                  <TableRow key={building.id}>
                    <TableCell className="font-medium">{building.name}</TableCell>
                    <TableCell>{building.building_type || '-'}</TableCell>
                    <TableCell>
                      {building.area_sqm
                        ? building.area_sqm.toLocaleString()
                        : '-'}
                    </TableCell>
                    <TableCell>
                      {building.heating_source
                        ? building.heating_source.replace('_', ' ')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {building.calculated_emissions_kg
                        ? `${kgToTons(building.calculated_emissions_kg)} tons`
                        : '-'}
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/buildings/${building.id}`}>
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
