'use client';

import { Waste } from '@/types/database';
import { upsertWaste } from '@/lib/actions/waste';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFormStatus } from 'react-dom';

interface WasteFormProps {
  waste: Waste | null;
  currentYear: number;
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Saving...' : 'Save Waste Data'}
    </Button>
  );
}

export function WasteForm({ waste, currentYear }: WasteFormProps) {
  return (
    <form action={upsertWaste} className="space-y-6">
      <input type="hidden" name="reporting_year" value={currentYear} />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="recyclable_tons">Recyclable Waste (tons/year)</Label>
          <Input
            id="recyclable_tons"
            name="recyclable_tons"
            type="number"
            step="0.01"
            defaultValue={waste?.recyclable_tons || ''}
            placeholder="e.g. 500"
          />
          <p className="text-xs text-muted-foreground">
            Recycled materials - reduces total emissions
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="landfill_tons">Landfill Waste (tons/year)</Label>
          <Input
            id="landfill_tons"
            name="landfill_tons"
            type="number"
            step="0.01"
            defaultValue={waste?.landfill_tons || ''}
            placeholder="e.g. 200"
          />
          <p className="text-xs text-muted-foreground">
            Waste sent to landfill - highest emissions
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="incinerated_tons">
            Incinerated Waste (tons/year)
          </Label>
          <Input
            id="incinerated_tons"
            name="incinerated_tons"
            type="number"
            step="0.01"
            defaultValue={waste?.incinerated_tons || ''}
            placeholder="e.g. 100"
          />
          <p className="text-xs text-muted-foreground">
            Waste incinerated with energy recovery
          </p>
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
