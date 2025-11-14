import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { BuildingForm } from '@/components/dashboard/building-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { notFound } from 'next/navigation';

export default async function EditBuildingPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await requireProfile();
  const supabase = await createClient();

  if (!profile.tenant_id) {
    return <div>No municipality assigned</div>;
  }

  const { data: building } = await supabase
    .from('buildings')
    .select('*')
    .eq('id', params.id)
    .eq('tenant_id', profile.tenant_id)
    .single();

  if (!building) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Edit Building</h1>
        <p className="text-muted-foreground">
          Update building information and emissions data
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{building.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <BuildingForm building={building} />
        </CardContent>
      </Card>
    </div>
  );
}
