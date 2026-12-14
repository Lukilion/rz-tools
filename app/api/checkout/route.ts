import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { SITE_URL } from '@/lib/siteConfig';

function sanitizeReturnPath(value: unknown): string {
  if (typeof value !== 'string') return '/pricing';
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return '/pricing';
  }
  return trimmed.slice(0, 200);
}

function resolveOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  if (host) {
    return `${proto}://${host}`;
  }
  return SITE_URL;
}

export async function POST(request: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const priceId = process.env.STRIPE_PRICE_ID?.trim();

  if (!secretKey) {
    return NextResponse.json({
      demo: true,
      message: 'Stripe is not configured; falling back to local Pro demo mode.',
    });
  }

  let returnPath = '/pricing';
  try {
    const body = (await request.json()) as { returnPath?: unknown };
    returnPath = sanitizeReturnPath(body?.returnPath);
  } catch {
    // Empty or non-JSON body defaults to /pricing
  }

  try {
    const stripe = new Stripe(secretKey);
    const origin = resolveOrigin(request);
    const separator = returnPath.includes('?') ? '&' : '?';

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = priceId
      ? [{ price: priceId, quantity: 1 }]
      : [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Reliablzz Tools Pro',
                description:
                  'Unlimited daily sessions, up to 20 files per batch (ZIP), and 100 MB max file size.',
              },
              unit_amount: 900,
              recurring: { interval: 'month' },
            },
            quantity: 1,
          },
        ];

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: lineItems,
      success_url: `${origin}${returnPath}${separator}upgraded=true`,
      cancel_url: `${origin}${returnPath}`,
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: 'Unable to create Stripe checkout URL.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url, demo: false });
  } catch {
    return NextResponse.json(
      { error: 'Stripe checkout could not be initialized. Please verify your Stripe configuration.' },
      { status: 500 }
    );
  }
}
