'use client';

import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Loader2, LogIn, Mail, Send } from 'lucide-react';
import { useFirebase } from '@/context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { CONTACT_EMAIL, MARKETPLACE_URL } from '@/lib/siteConfig';

export function ContactForm() {
  const { user, signInWithGoogle } = useFirebase();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedToFirestore, setSavedToFirestore] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveName = name || user?.displayName || '';
  const effectiveEmail = email || user?.email || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = effectiveName.trim().slice(0, 120);
    const cleanEmail = effectiveEmail.trim().slice(0, 180);
    const cleanMsg = message.trim().slice(0, 2000);

    if (!cleanName || !cleanEmail || cleanMsg.length < 5) {
      setError('Please enter your name, email, and a message of at least 5 characters.');
      return;
    }

    if (user && user.emailVerified) {
      setSubmitting(true);
      try {
        await addDoc(collection(db, 'contactSubmissions'), {
          authorUid: user.uid,
          name: cleanName,
          email: cleanEmail,
          message: cleanMsg,
          status: 'open',
          createdAt: serverTimestamp(),
        });
        setSavedToFirestore(true);
        setSubmitted(true);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, 'contactSubmissions');
        } catch {
          setError('Could not save directly right now. You can still send via email below.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSavedToFirestore(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="glass-card p-7 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
        <h2 className="mt-3 text-xl font-semibold text-[#18191B] dark:text-white">
          {savedToFirestore ? 'Message Received' : 'Message Prepared'}
        </h2>
        <p className="mt-2 text-sm text-[#2E3035] dark:text-[#E5E7EB]">
          {savedToFirestore ? (
            <>
              Thank you, {effectiveName}. Your note has been logged securely in Reliablz
              Tools support. You can also follow up anytime at{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-[#18191B] dark:text-white underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </>
          ) : (
            <>
              Thank you, {effectiveName}. Click below to send your note directly via your
              email app—or write to{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-[#18191B] dark:text-white underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </>
          )}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {!savedToFirestore && (
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                `Reliablz Tools Inquiry from ${effectiveName}`
              )}&body=${encodeURIComponent(`${message}\n\nReply-to: ${effectiveEmail}`)}`}
              className="btn-primary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Open in Email App
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setSavedToFirestore(false);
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E5E7] dark:border-[#2A2C30] pb-4 text-xs text-[#5F6268] dark:text-[#95979D]">
        <span>
          {user
            ? `Signed in as ${user.email} — submissions save directly to Firebase.`
            : 'Send via email app, or sign in with Google to submit directly.'}
        </span>
        {!user && (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center gap-1.5 font-medium text-[#18191B] dark:text-white hover:underline cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in with Google
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
            Your Name
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={effectiveName}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex Rivera"
            className="rz-input mt-1.5"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
            Email Address
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={effectiveEmail}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. alex@studio.com"
            className="rz-input mt-1.5"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs font-medium text-[#2E3035] dark:text-[#E5E7EB]">
          How can we help?
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about a new tool request, format suggestion, or bug report…"
          className="rz-input mt-1.5 resize-none"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-amber-900 dark:text-amber-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-xs text-[#5F6268] dark:text-[#95979D]">
          Or email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#18191B] dark:text-white hover:underline">
            {CONTACT_EMAIL}
          </a>{' '}
          ·{' '}
          <a
            href={MARKETPLACE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#18191B] dark:text-white hover:underline"
          >
            Need an Expert? Visit Marketplace
          </a>
        </p>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              {user ? 'Submit Message' : 'Continue to Send'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
