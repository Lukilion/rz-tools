'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { CONTACT_EMAIL, MARKETPLACE_URL } from '@/lib/siteConfig';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="glass-card p-7 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-semibold text-white">Message Prepared</h2>
        <p className="mt-2 text-sm text-[#e1e4e6]">
          Thank you, {name}. Because Reliablzz Tools runs without storing user form
          data on a server, click below to send your note directly via your email
          client—or write to{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-white underline underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
              `Reliablzz Tools Inquiry from ${name}`
            )}&body=${encodeURIComponent(`${message}\n\nReply-to: ${email}`)}`}
            className="btn-primary"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Open in Email App
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName('');
              setEmail('');
              setMessage('');
            }}
            className="btn-secondary"
          >
            Send Another Note
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card space-y-4 p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-medium text-[#e1e4e6]">
            Your Name
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="rz-input mt-1.5"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-medium text-[#e1e4e6]">
            Email Address
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@studio.com"
            className="rz-input mt-1.5"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs font-medium text-[#e1e4e6]">
          How can we help?
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Feature request, billing question, or bug report…"
          className="rz-input mt-1.5 resize-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-[#9da7b3]">
          Or email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-white hover:underline">
            {CONTACT_EMAIL}
          </a>{' '}
          ·{' '}
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-white hover:underline"
          >
            reliablzz.com
          </a>
        </p>
        <button type="submit" className="btn-primary">
          <Send className="h-4 w-4" aria-hidden="true" />
          Continue to Send
        </button>
      </div>
    </form>
  );
}
