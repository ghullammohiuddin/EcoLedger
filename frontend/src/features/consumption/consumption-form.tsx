'use client';

import { useState } from 'react';
import { Input, Select } from '@/components/ui';

export type ResourceType =
  | 'ELECTRICITY'
  | 'FUEL'
  | 'WATER'
  | 'TRAVEL'
  | 'PURCHASED_GOODS';

export interface BranchOption {
  id: string;
  name: string;
}

export interface DepartmentOption {
  id: string;
  branchId: string;
  name: string;
}

export interface ConsumptionFormValues {
  branchId: string;
  departmentId: string;
  resourceType: ResourceType;
  quantity: string;
  unit: string;
  periodStart: string;
  periodEnd: string;
}

const DEFAULT_UNITS: Record<ResourceType, string[]> = {
  ELECTRICITY: ['kWh', 'MWh', 'Wh'],
  FUEL: ['liters', 'gallons', 'mL'],
  WATER: ['cubic meters', 'liters'],
  TRAVEL: ['kilometers', 'miles', 'meters'],
  PURCHASED_GOODS: ['USD'],
};

interface ConsumptionFormProps {
  id: string;
  branches: BranchOption[];
  departments: DepartmentOption[];
  initialValues?: Partial<ConsumptionFormValues>;
  error?: string | null;
  onSubmit: (values: ConsumptionFormValues) => void | Promise<void>;
}

export function ConsumptionForm({
  id,
  branches,
  departments,
  initialValues,
  error,
  onSubmit,
}: ConsumptionFormProps) {
  const initialResource = initialValues?.resourceType ?? 'ELECTRICITY';
  const [branchId, setBranchId] = useState(initialValues?.branchId ?? '');
  const [departmentId, setDepartmentId] = useState(initialValues?.departmentId ?? '');
  const [resourceType, setResourceType] = useState<ResourceType>(initialResource);
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? '');
  const [unit, setUnit] = useState(initialValues?.unit ?? DEFAULT_UNITS[initialResource][0]);
  const [periodStart, setPeriodStart] = useState(initialValues?.periodStart ?? '2026-12-01');
  const [periodEnd, setPeriodEnd] = useState(initialValues?.periodEnd ?? '2026-12-31');

  const filteredDepartments = branchId
    ? departments.filter((d) => d.branchId === branchId)
    : departments;

  function handleResourceChange(next: ResourceType) {
    setResourceType(next);
    setUnit(DEFAULT_UNITS[next][0]);
  }

  function handleBranchChange(nextBranchId: string) {
    setBranchId(nextBranchId);
    if (
      departmentId &&
      nextBranchId &&
      !departments.some((d) => d.id === departmentId && d.branchId === nextBranchId)
    ) {
      setDepartmentId('');
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void onSubmit({
      branchId,
      departmentId,
      resourceType,
      quantity,
      unit,
      periodStart,
      periodEnd,
    });
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor={`${id}-branch`} className="text-sm font-medium text-slate-700">
            Branch
          </label>
          <Select
            id={`${id}-branch`}
            value={branchId}
            onChange={(e) => handleBranchChange(e.target.value)}
          >
            <option value="">Select branch…</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1">
          <label htmlFor={`${id}-dept`} className="text-sm font-medium text-slate-700">
            Department
          </label>
          <Select
            id={`${id}-dept`}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            <option value="">Select department…</option>
            {filteredDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor={`${id}-resource`} className="text-sm font-medium text-slate-700">
            Resource type
          </label>
          <Select
            id={`${id}-resource`}
            value={resourceType}
            onChange={(e) => handleResourceChange(e.target.value as ResourceType)}
          >
            <option value="ELECTRICITY">Electricity (Scope 2)</option>
            <option value="FUEL">Fuel (Scope 1)</option>
            <option value="WATER">Water (Scope 3)</option>
            <option value="TRAVEL">Business Travel (Scope 3)</option>
            <option value="PURCHASED_GOODS">Purchased Goods (Scope 3)</option>
          </Select>
        </div>

        <div className="space-y-1">
          <label htmlFor={`${id}-quantity`} className="text-sm font-medium text-slate-700">
            Quantity
          </label>
          <Input
            id={`${id}-quantity`}
            type="number"
            min="0.0001"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 1200"
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor={`${id}-unit`} className="text-sm font-medium text-slate-700">
            Unit
          </label>
          <Select id={`${id}-unit`} value={unit} onChange={(e) => setUnit(e.target.value)}>
            {DEFAULT_UNITS[resourceType].map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor={`${id}-start`} className="text-sm font-medium text-slate-700">
            Period start
          </label>
          <Input
            id={`${id}-start`}
            type="date"
            value={periodStart}
            onChange={(e) => setPeriodStart(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor={`${id}-end`} className="text-sm font-medium text-slate-700">
            Period end
          </label>
          <Input
            id={`${id}-end`}
            type="date"
            value={periodEnd}
            onChange={(e) => setPeriodEnd(e.target.value)}
            required
          />
        </div>
      </div>
    </form>
  );
}
