'use server';

import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';
import { calculateVehicleEmissions } from '@/lib/calculations';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createVehicle(formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  const vehicleData = {
    tenant_id: profile.tenant_id,
    reporting_year: parseInt(formData.get('reporting_year') as string),
    name: formData.get('name') as string,
    vehicle_type: formData.get('vehicle_type') as string,
    fuel_type: formData.get('fuel_type') as any,
    fuel_liters: formData.get('fuel_liters')
      ? parseFloat(formData.get('fuel_liters') as string)
      : null,
    electricity_kwh: formData.get('electricity_kwh')
      ? parseFloat(formData.get('electricity_kwh') as string)
      : null,
  };

  const calculated_emissions_kg = calculateVehicleEmissions(vehicleData);

  await supabase.from('vehicles').insert({
    ...vehicleData,
    calculated_emissions_kg,
  });

  revalidatePath('/dashboard/vehicles');
  revalidatePath('/dashboard');
  redirect('/dashboard/vehicles');
}

export async function updateVehicle(id: string, formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  const vehicleData = {
    reporting_year: parseInt(formData.get('reporting_year') as string),
    name: formData.get('name') as string,
    vehicle_type: formData.get('vehicle_type') as string,
    fuel_type: formData.get('fuel_type') as any,
    fuel_liters: formData.get('fuel_liters')
      ? parseFloat(formData.get('fuel_liters') as string)
      : null,
    electricity_kwh: formData.get('electricity_kwh')
      ? parseFloat(formData.get('electricity_kwh') as string)
      : null,
  };

  const calculated_emissions_kg = calculateVehicleEmissions(vehicleData);

  await supabase
    .from('vehicles')
    .update({
      ...vehicleData,
      calculated_emissions_kg,
    })
    .eq('id', id)
    .eq('tenant_id', profile.tenant_id);

  revalidatePath('/dashboard/vehicles');
  revalidatePath('/dashboard');
  redirect('/dashboard/vehicles');
}

export async function deleteVehicle(id: string) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (!profile || !profile.tenant_id) {
    redirect('/dashboard');
  }

  await supabase
    .from('vehicles')
    .delete()
    .eq('id', id)
    .eq('tenant_id', profile.tenant_id);

  revalidatePath('/dashboard/vehicles');
  revalidatePath('/dashboard');
  redirect('/dashboard/vehicles');
}
