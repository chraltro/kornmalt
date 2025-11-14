import { requireProfile } from '@/lib/auth';
import { VehicleForm } from '@/components/dashboard/vehicle-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewVehiclePage() {
  await requireProfile();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Add Vehicle</h1>
        <p className="text-muted-foreground">
          Add a new vehicle to track its fuel consumption and emissions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Information</CardTitle>
        </CardHeader>
        <CardContent>
          <VehicleForm />
        </CardContent>
      </Card>
    </div>
  );
}
