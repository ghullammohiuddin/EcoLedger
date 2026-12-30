'use client';

import { useState, type FormEvent } from 'react';
import { apiFetch } from '@/lib/api';
import { Button, Input, Textarea } from '@/components/ui';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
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
          type: 'CONTACT',
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          details: subject.trim() ? { subject: subject.trim() } : undefined,
        }),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please try again.'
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
        <h3 className="font-title text-title-lg text-forest-green">Message Received</h3>
        <p className="mt-2 font-body text-body-md text-charcoal">
          Thank you for reaching out to EcoLedger. Our team will respond using the email address
          you provided.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="font-label text-label-md text-charcoal">
            Full Name *
          </label>
          <Input
            id="contact-name"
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
          <label htmlFor="contact-email" className="font-label text-label-md text-charcoal">
            Email Address *
          </label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className="font-label text-label-md text-charcoal">
          Subject
        </label>
        <Input
          id="contact-subject"
          name="subject"
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="How can we help?"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="font-label text-label-md text-charcoal">
          Message *
        </label>
        <Textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your question or sustainability reporting needs..."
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
        {submitting ? 'Sending…' : 'Send Message'}
      </Button>
    </form>
  );
}
