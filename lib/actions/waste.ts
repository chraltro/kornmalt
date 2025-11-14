'use server';

import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';
import { calculateWasteEmissions } from '@/lib/calculations';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function upsertWaste(formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  const reporting_year = parseInt(formData.get('reporting_year') as string);

  const wasteData = {
    tenant_id: profile.tenant_id,
    reporting_year,
    recyclable_tons: formData.get('recyclable_tons')
      ? parseFloat(formData.get('recyclable_tons') as string)
      : null,
    landfill_tons: formData.get('landfill_tons')
      ? parseFloat(formData.get('landfill_tons') as string)
      : null,
    incinerated_tons: formData.get('incinerated_tons')
      ? parseFloat(formData.get('incinerated_tons') as string)
      : null,
  };

  const calculated_emissions_kg = calculateWasteEmissions(wasteData);

  // Check if record exists for this year
  const { data: existing } = await supabase
    .from('waste')
    .select('id')
    .eq('tenant_id', profile.tenant_id)
    .eq('reporting_year', reporting_year)
    .single();

  if (existing) {
    // Update existing
    await supabase
      .from('waste')
      .update({
        ...wasteData,
        calculated_emissions_kg,
      })
      .eq('id', existing.id);
  } else {
    // Insert new
    await supabase.from('waste').insert({
      ...wasteData,
      calculated_emissions_kg,
    });
  }

  revalidatePath('/dashboard/waste');
  revalidatePath('/dashboard');
  redirect('/dashboard/waste');
}
