import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { VehicleForm } from '@/components/dashboard/vehicle-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound } from 'next/navigation';

export default async function EditVehiclePage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const { data: vehicle } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', params.id)
    .eq('tenant_id', profile.tenant_id)
    .single();

  if (!vehicle) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Edit Vehicle</h1>
        <p className="text-muted-foreground">
          Update vehicle information and emissions data
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{vehicle.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <VehicleForm vehicle={vehicle} />
        </CardContent>
      </Card>
    </div>
  );
}
