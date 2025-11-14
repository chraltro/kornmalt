import { requireProfile } from '@/lib/auth';
import { BuildingForm } from '@/components/dashboard/building-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewBuildingPage() {
  await requireProfile();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Add Building</h1>
        <p className="text-muted-foreground">
          Add a new building to track its energy usage and emissions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Building Information</CardTitle>
        </CardHeader>
        <CardContent>
          <BuildingForm />
        </CardContent>
      </Card>
    </div>
  );
}
