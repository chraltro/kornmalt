'use client';

import { Building } from '@/types/database';
import { createBuilding, updateBuilding, deleteBuilding } from '@/lib/actions/buildings';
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

interface BuildingFormProps {
  building?: Building;
}

export function BuildingForm({ building }: BuildingFormProps) {
  const [heatingSource, setHeatingSource] = useState(
    building?.heating_source || 'electricity'
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const currentYear = new Date().getFullYear();

  const handleDelete = async () => {
    if (!building) return;

    if (confirm('Are you sure you want to delete this building?')) {
      setIsDeleting(true);
      await deleteBuilding(building.id);
    }
  };

  return (
    <form
      action={building ? updateBuilding.bind(null, building.id) : createBuilding}
      className="space-y-6"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Building Name *</Label>
          <Input
            id="name"
            name="name"
            defaultValue={building?.name}
            required
            placeholder="e.g. City Hall"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="building_type">Building Type</Label>
          <Select name="building_type" defaultValue={building?.building_type || ''}>
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="office">Office</SelectItem>
              <SelectItem value="school">School</SelectItem>
              <SelectItem value="sports_facility">Sports Facility</SelectItem>
              <SelectItem value="library">Library</SelectItem>
              <SelectItem value="community_center">Community Center</SelectItem>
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
            defaultValue={building?.reporting_year || currentYear}
            required
            min="2000"
            max="2100"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="area_sqm">Area (m²)</Label>
          <Input
            id="area_sqm"
            name="area_sqm"
            type="number"
            step="0.01"
            defaultValue={building?.area_sqm || ''}
            placeholder="e.g. 1500"
          />
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold mb-4">Energy Consumption</h3>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="electricity_kwh">Electricity Usage (kWh/year)</Label>
            <Input
              id="electricity_kwh"
              name="electricity_kwh"
              type="number"
              step="0.01"
              defaultValue={building?.electricity_kwh || ''}
              placeholder="e.g. 50000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="heating_source">Heating Source</Label>
            <Select
              name="heating_source"
              defaultValue={heatingSource}
              onValueChange={(value) => setHeatingSource(value as any)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select heating source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electricity">Electricity</SelectItem>
                <SelectItem value="oil">Oil</SelectItem>
                <SelectItem value="district_heating">District Heating</SelectItem>
                <SelectItem value="gas">Gas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {heatingSource === 'electricity' && (
            <div className="space-y-2">
              <Label htmlFor="heating_kwh">Heating (kWh/year)</Label>
              <Input
                id="heating_kwh"
                name="heating_kwh"
                type="number"
                step="0.01"
                defaultValue={building?.heating_kwh || ''}
                placeholder="e.g. 30000"
              />
            </div>
          )}

          {heatingSource === 'district_heating' && (
            <div className="space-y-2">
              <Label htmlFor="heating_kwh">District Heating (kWh/year)</Label>
              <Input
                id="heating_kwh"
                name="heating_kwh"
                type="number"
                step="0.01"
                defaultValue={building?.heating_kwh || ''}
                placeholder="e.g. 30000"
              />
            </div>
          )}

          {heatingSource === 'oil' && (
            <div className="space-y-2">
              <Label htmlFor="oil_liters">Oil (liters/year)</Label>
              <Input
                id="oil_liters"
                name="oil_liters"
                type="number"
                step="0.01"
                defaultValue={building?.oil_liters || ''}
                placeholder="e.g. 5000"
              />
            </div>
          )}

          {heatingSource === 'gas' && (
            <div className="space-y-2">
              <Label htmlFor="gas_m3">Gas (m³/year)</Label>
              <Input
                id="gas_m3"
                name="gas_m3"
                type="number"
                step="0.01"
                defaultValue={building?.gas_m3 || ''}
                placeholder="e.g. 10000"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" className="flex-1">
          {building ? 'Update Building' : 'Add Building'}
        </Button>

        {building && (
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
