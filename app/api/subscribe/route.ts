import { NextRequest, NextResponse } from 'next/server';
import { EMAIL_REGEX, detailsEmailHtml, hasOversizedField, looksLikeBot, sendSiteEmail } from '@/app/lib/mailer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, website, loadedAt } = body;

    // Silently accept bot submissions so they get no signal
    if (looksLikeBot(website, loadedAt)) {
      return NextResponse.json({ success: true });
    }
    if (hasOversizedField(body)) {
      return NextResponse.json({ error: 'One of the fields is too long.' }, { status: 400 });
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    await sendSiteEmail({
      replyTo: email,
      subject: `Quarterly Journal Subscription: ${email}`,
      html: detailsEmailHtml('New Quarterly Journal Subscriber', [['Email', email]]),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Subscribe submission error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
