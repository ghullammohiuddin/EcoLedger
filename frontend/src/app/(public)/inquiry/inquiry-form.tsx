'use client';

import { useState, type FormEvent } from 'react';
import { apiFetch } from '@/lib/api';
import { Button, Input, Select, Textarea } from '@/components/ui';

export function InquiryForm() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [branches, setBranches] = useState('');
  const [interest, setInterest] = useState('ESG Reporting');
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
          type: 'BUSINESS_INQUIRY',
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          phone: phone.trim() || undefined,
          message: message.trim(),
          details: {
            industry: industry.trim() || undefined,
            branches: branches ? Number(branches) : undefined,
            interest,
          },
        }),
      });
      setSubmitted(true);
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setIndustry('');
      setBranches('');
      setInterest('ESG Reporting');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your inquiry right now. Please try again.'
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
          Business Inquiry Received
        </h3>
        <p className="mt-2 font-body text-body-md text-charcoal">
          Thank you for your interest in EcoLedger. Our team will follow up with next steps and
          onboarding details.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setSubmitted(false)}
        >
          Submit another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="inq-name" className="font-label text-label-md text-charcoal">
            Full Name *
          </label>
          <Input
            id="inq-name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-company" className="font-label text-label-md text-charcoal">
            Company Name *
          </label>
          <Input
            id="inq-company"
            name="company"
            required
            minLength={2}
            maxLength={160}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organization name"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-email" className="font-label text-label-md text-charcoal">
            Business Email *
          </label>
          <Input
            id="inq-email"
            name="email"
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-phone" className="font-label text-label-md text-charcoal">
            Phone Number
          </label>
          <Input
            id="inq-phone"
            name="phone"
            type="tel"
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 0000000"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-industry" className="font-label text-label-md text-charcoal">
            Industry
          </label>
          <Input
            id="inq-industry"
            name="industry"
            maxLength={120}
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. Manufacturing, Logistics"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inq-branches" className="font-label text-label-md text-charcoal">
            Number of Branches
          </label>
          <Input
            id="inq-branches"
            name="branches"
            type="number"
            min={1}
            value={branches}
            onChange={(e) => setBranches(e.target.value)}
            placeholder="e.g. 5"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-interest" className="font-label text-label-md text-charcoal">
          Primary Area of Interest
        </label>
        <Select
          id="inq-interest"
          name="interest"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
        >
          <option value="Carbon Accounting (Scope 1/2/3)">Carbon Accounting (Scope 1/2/3)</option>
          <option value="Multi-Branch Resource Tracking">Multi-Branch Resource Tracking</option>
          <option value="Supplier Assessments">Supplier Assessments</option>
          <option value="Auditor Verification Workflow">Auditor Verification Workflow</option>
          <option value="ESG Reporting">ESG Reporting</option>
          <option value="Full Platform Demo">Full Platform Demo</option>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inq-message" className="font-label text-label-md text-charcoal">
          Message *
        </label>
        <Textarea
          id="inq-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your branches, reporting timeline, and sustainability goals..."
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
        {submitting ? 'Submitting…' : 'Submit Business Inquiry'}
      </Button>
    </form>
  );
}
