'use server';

import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';
import { calculateBuildingEmissions } from '@/lib/calculations';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { BuildingInsert, BuildingUpdate } from '@/types/database';

export async function createBuilding(formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  const buildingData = {
    tenant_id: profile.tenant_id,
    reporting_year: parseInt(formData.get('reporting_year') as string),
    name: formData.get('name') as string,
    building_type: formData.get('building_type') as string,
    area_sqm: formData.get('area_sqm')
      ? parseFloat(formData.get('area_sqm') as string)
      : null,
    electricity_kwh: formData.get('electricity_kwh')
      ? parseFloat(formData.get('electricity_kwh') as string)
      : null,
    heating_source: formData.get('heating_source') as any,
    heating_kwh: formData.get('heating_kwh')
      ? parseFloat(formData.get('heating_kwh') as string)
      : null,
    oil_liters: formData.get('oil_liters')
      ? parseFloat(formData.get('oil_liters') as string)
      : null,
    gas_m3: formData.get('gas_m3')
      ? parseFloat(formData.get('gas_m3') as string)
      : null,
  };

  // Calculate emissions
  const calculated_emissions_kg = calculateBuildingEmissions(buildingData);

  await supabase.from('buildings').insert({
    ...buildingData,
    calculated_emissions_kg,
  });

  revalidatePath('/dashboard/buildings');
  revalidatePath('/dashboard');
  redirect('/dashboard/buildings');
}

export async function updateBuilding(id: string, formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  const buildingData = {
    reporting_year: parseInt(formData.get('reporting_year') as string),
    name: formData.get('name') as string,
    building_type: formData.get('building_type') as string,
    area_sqm: formData.get('area_sqm')
      ? parseFloat(formData.get('area_sqm') as string)
      : null,
    electricity_kwh: formData.get('electricity_kwh')
      ? parseFloat(formData.get('electricity_kwh') as string)
      : null,
    heating_source: formData.get('heating_source') as any,
    heating_kwh: formData.get('heating_kwh')
      ? parseFloat(formData.get('heating_kwh') as string)
      : null,
    oil_liters: formData.get('oil_liters')
      ? parseFloat(formData.get('oil_liters') as string)
      : null,
    gas_m3: formData.get('gas_m3')
      ? parseFloat(formData.get('gas_m3') as string)
      : null,
  };

  // Calculate emissions
  const calculated_emissions_kg = calculateBuildingEmissions(buildingData);

  await supabase
    .from('buildings')
    .update({
      ...buildingData,
      calculated_emissions_kg,
    })
    .eq('id', id)
    .eq('tenant_id', profile.tenant_id);

  revalidatePath('/dashboard/buildings');
  revalidatePath('/dashboard');
  redirect('/dashboard/buildings');
}

export async function deleteBuilding(id: string) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  await supabase
    .from('buildings')
    .delete()
    .eq('id', id)
    .eq('tenant_id', profile.tenant_id);

  revalidatePath('/dashboard/buildings');
  revalidatePath('/dashboard');
  redirect('/dashboard/buildings');
}
