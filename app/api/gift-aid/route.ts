import { NextRequest, NextResponse } from 'next/server';
import { EMAIL_REGEX, detailsEmailHtml, hasOversizedField, looksLikeBot, sendSiteEmail } from '@/app/lib/mailer';

interface GiftAidFormData {
  firstName: string;
  surname: string;
  email: string;
  contact: string;
  address: string;
  postCode: string;
  cause: string;
  donationAmount: string;
  modeOfDonation: string;
  dateOfDonation: string;
  giftAidConsent: boolean;
  website: string; // honeypot
  loadedAt: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: GiftAidFormData = await request.json();

    // Silently accept bot submissions so they get no signal
    if (looksLikeBot(body.website, body.loadedAt)) {
      return NextResponse.json({ success: true });
    }
    if (hasOversizedField(body as unknown as Record<string, unknown>)) {
      return NextResponse.json({ error: 'One of the fields is too long.' }, { status: 400 });
    }

    const { firstName, surname, email, contact, address, donationAmount, giftAidConsent } = body;
    if (!firstName || !surname || !email || !contact || !address || !donationAmount) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 });
    }
    if (!giftAidConsent) {
      return NextResponse.json({ error: 'Please tick the Gift Aid declaration.' }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    await sendSiteEmail({
      replyTo: email,
      subject: `Gift Aid Declaration from ${firstName} ${surname}`,
      html: detailsEmailHtml('New Gift Aid Declaration', [
        ['First Name', firstName],
        ['Surname', surname],
        ['Email', email],
        ['Phone', contact],
        ['Address', address],
        ['Post Code', body.postCode],
        ['Cause', body.cause],
        ['Donation Amount', `£${donationAmount}`],
        ['Mode of Donation', body.modeOfDonation],
        ['Date of Donation', body.dateOfDonation],
        ['Gift Aid Consent', 'Yes'],
      ]),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Gift Aid submission error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
