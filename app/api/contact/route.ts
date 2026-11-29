import { NextRequest, NextResponse } from 'next/server';
import { EMAIL_REGEX, detailsEmailHtml, hasOversizedField, looksLikeBot, sendSiteEmail } from '@/app/lib/mailer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, message, website, loadedAt } = body;

    // Silently accept bot submissions so they get no signal
    if (looksLikeBot(website, loadedAt)) {
      return NextResponse.json({ success: true });
    }
    if (hasOversizedField(body)) {
      return NextResponse.json({ error: 'One of the fields is too long.' }, { status: 400 });
    }

    if (!email || !message) {
      return NextResponse.json({ error: 'Please enter your email and a message.' }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    await sendSiteEmail({
      replyTo: email,
      subject: `Website Enquiry from ${name || email}`,
      html: detailsEmailHtml('New Enquiry - Contact Form', [
        ['Name', name],
        ['Email', email],
        ['Message', message],
      ]),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact submission error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
