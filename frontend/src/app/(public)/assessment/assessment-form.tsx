'use client';

import { useState, type FormEvent } from 'react';
import { apiFetch } from '@/lib/api';
import { Button, Input, Select, Textarea } from '@/components/ui';

export function AssessmentForm() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [branchCount, setBranchCount] = useState('');
  const [electricityUsage, setElectricityUsage] = useState('Moderate');
  const [fuelUsage, setFuelUsage] = useState('Low');
  const [waterUsage, setWaterUsage] = useState('Moderate');
  const [energyPractice, setEnergyPractice] = useState('Partially tracked');
  const [waterPractice, setWaterPractice] = useState('Partially tracked');
  const [wastePractice, setWastePractice] = useState('Not yet tracked');
  const [supplierPractice, setSupplierPractice] = useState('Not yet assessed');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          type: 'SUSTAINABILITY_ASSESSMENT',
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          phone: phone.trim() || undefined,
          message: message.trim(),
          details: {
            industry: industry.trim() || undefined,
            branchCount: branchCount ? Number(branchCount) : undefined,
            electricityUsage,
            fuelUsage,
            waterUsage,
            energyPractice,
            waterPractice,
            wastePractice,
            supplierPractice,
          },
        }),
      });
      setSubmitted(true);
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setIndustry('');
      setBranchCount('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your assessment right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-eco-lg border border-sage-green bg-primary-container/50 p-6 text-center"
      >
        <h3 className="font-title text-title-lg text-forest-green">
          Sustainability Assessment Submitted
        </h3>
        <p className="mt-2 font-body text-body-md text-charcoal">
          Your environmental readiness assessment has been saved. Our team will review your
          structured responses and follow up by email.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setSubmitted(false)}
        >
          Submit another assessment
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-4">
        <h3 className="border-b border-outline-variant pb-2 font-title text-title-lg text-forest-green">
          1. Organization Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="asmt-name" className="font-label text-label-md text-charcoal">
              Contact Name *
            </label>
            <Input
              id="asmt-name"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-company" className="font-label text-label-md text-charcoal">
              Company Name *
            </label>
            <Input
              id="asmt-company"
              required
              minLength={2}
              maxLength={160}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Organization name"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-email" className="font-label text-label-md text-charcoal">
              Contact Email *
            </label>
            <Input
              id="asmt-email"
              type="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-phone" className="font-label text-label-md text-charcoal">
              Phone Number
            </label>
            <Input
              id="asmt-phone"
              type="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-industry" className="font-label text-label-md text-charcoal">
              Industry
            </label>
            <Input
              id="asmt-industry"
              maxLength={120}
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Textiles, Technology"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-branches" className="font-label text-label-md text-charcoal">
              Number of Branches
            </label>
            <Input
              id="asmt-branches"
              type="number"
              min={1}
              value={branchCount}
              onChange={(e) => setBranchCount(e.target.value)}
              placeholder="e.g. 4"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="border-b border-outline-variant pb-2 font-title text-title-lg text-forest-green">
          2. Resource Usage Profile
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="asmt-elec" className="font-label text-label-md text-charcoal">
              Electricity Usage
            </label>
            <Select
              id="asmt-elec"
              value={electricityUsage}
              onChange={(e) => setElectricityUsage(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-fuel" className="font-label text-label-md text-charcoal">
              Fuel Usage
            </label>
            <Select id="asmt-fuel" value={fuelUsage} onChange={(e) => setFuelUsage(e.target.value)}>
              <option value="None / Minimal">None / Minimal</option>
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-water" className="font-label text-label-md text-charcoal">
              Water Usage
            </label>
            <Select
              id="asmt-water"
              value={waterUsage}
              onChange={(e) => setWaterUsage(e.target.value)}
            >
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="border-b border-outline-variant pb-2 font-title text-title-lg text-forest-green">
          3. Current Environmental Practices
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="asmt-ep" className="font-label text-label-md text-charcoal">
              Energy Tracking
            </label>
            <Select
              id="asmt-ep"
              value={energyPractice}
              onChange={(e) => setEnergyPractice(e.target.value)}
            >
              <option value="Not yet tracked">Not yet tracked</option>
              <option value="Partially tracked">Partially tracked</option>
              <option value="Tracked across all branches">Tracked across all branches</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-wp" className="font-label text-label-md text-charcoal">
              Water Tracking
            </label>
            <Select
              id="asmt-wp"
              value={waterPractice}
              onChange={(e) => setWaterPractice(e.target.value)}
            >
              <option value="Not yet tracked">Not yet tracked</option>
              <option value="Partially tracked">Partially tracked</option>
              <option value="Tracked across all branches">Tracked across all branches</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-wastep" className="font-label text-label-md text-charcoal">
              Evidence &amp; Verification
            </label>
            <Select
              id="asmt-wastep"
              value={wastePractice}
              onChange={(e) => setWastePractice(e.target.value)}
            >
              <option value="Not yet tracked">Not yet tracked</option>
              <option value="Internal spreadsheets">Internal spreadsheets</option>
              <option value="Audited with supporting bills">Audited with supporting bills</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="asmt-sp" className="font-label text-label-md text-charcoal">
              Supplier Assessments
            </label>
            <Select
              id="asmt-sp"
              value={supplierPractice}
              onChange={(e) => setSupplierPractice(e.target.value)}
            >
              <option value="Not yet assessed">Not yet assessed</option>
              <option value="Key suppliers only">Key suppliers only</option>
              <option value="Annual assessment program">Annual assessment program</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="asmt-goals" className="font-label text-label-md text-charcoal">
          Sustainability Goals &amp; Notes *
        </label>
        <Textarea
          id="asmt-goals"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your carbon reduction goals, target reporting period, or questions..."
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-eco-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="w-full rounded-full bg-forest-green hover:bg-secondary sm:w-auto"
      >
        {submitting ? 'Submitting…' : 'Submit Sustainability Assessment'}
      </Button>
    </form>
  );
}
