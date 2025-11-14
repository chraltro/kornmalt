'use client';

import { Vehicle } from '@/types/database';
import { createVehicle, updateVehicle, deleteVehicle } from '@/lib/actions/vehicles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';

interface VehicleFormProps {
  vehicle?: Vehicle;
}

export function VehicleForm({ vehicle }: VehicleFormProps) {
  const [fuelType, setFuelType] = useState(vehicle?.fuel_type || 'diesel');
  const [isDeleting, setIsDeleting] = useState(false);

  const currentYear = new Date().getFullYear();

  const handleDelete = async () => {
    if (!vehicle) return;

    if (confirm('Are you sure you want to delete this vehicle?')) {
      setIsDeleting(true);
      await deleteVehicle(vehicle.id);
    }
  };

  return (
    <form
      action={vehicle ? updateVehicle.bind(null, vehicle.id) : createVehicle}
      className="space-y-6"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Vehicle Name/ID *</Label>
          <Input
            id="name"
            name="name"
            defaultValue={vehicle?.name}
            required
            placeholder="e.g. Bus #12 or Truck A"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="vehicle_type">Vehicle Type</Label>
          <Select name="vehicle_type" defaultValue={vehicle?.vehicle_type || ''}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Car</SelectItem>
              <SelectItem value="bus">Bus</SelectItem>
              <SelectItem value="truck">Truck</SelectItem>
              <SelectItem value="van">Van</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reporting_year">Reporting Year *</Label>
          <Input
            id="reporting_year"
            name="reporting_year"
            type="number"
            defaultValue={vehicle?.reporting_year || currentYear}
            required
            min="2000"
            max="2100"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="fuel_type">Fuel Type *</Label>
          <Select
            name="fuel_type"
            defaultValue={fuelType}
            onValueChange={(value) => setFuelType(value as any)}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select fuel type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="diesel">Diesel</SelectItem>
              <SelectItem value="petrol">Petrol</SelectItem>
              <SelectItem value="electric">Electric</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-4">Fuel Consumption</h3>

        {(fuelType === 'diesel' || fuelType === 'petrol') && (
          <div className="space-y-2">
            <Label htmlFor="fuel_liters">Fuel Consumption (liters/year)</Label>
            <Input
              id="fuel_liters"
              name="fuel_liters"
              type="number"
              step="0.01"
              defaultValue={vehicle?.fuel_liters || ''}
              placeholder="e.g. 2000"
            />
          </div>
        )}

        {fuelType === 'electric' && (
          <div className="space-y-2">
            <Label htmlFor="electricity_kwh">
              Electricity Usage (kWh/year)
            </Label>
            <Input
              id="electricity_kwh"
              name="electricity_kwh"
              type="number"
              step="0.01"
              defaultValue={vehicle?.electricity_kwh || ''}
              placeholder="e.g. 3000"
            />
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <Button type="submit" className="flex-1">
          {vehicle ? 'Update Vehicle' : 'Add Vehicle'}
        </Button>

        {vehicle && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </form>
  );
}
