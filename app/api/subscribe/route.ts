import { NextRequest, NextResponse } from 'next/server';
import { EMAIL_REGEX, detailsEmailHtml, looksLikeBot, sendSiteEmail } from '@/app/lib/mailer';

export async function POST(request: NextRequest) {
  try {
    const { email, website, loadedAt } = await request.json();

    // Silently accept bot submissions so they get no signal
    if (looksLikeBot(website, loadedAt)) {
      return NextResponse.json({ success: true });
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
