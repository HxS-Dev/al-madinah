'use client';
import React, { useState } from 'react';
import { useFormSubmit } from '../lib/useFormSubmit';
import HoneypotField from './HoneypotField';

const ContactForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const { status, error, submit, honeypot, setHoneypot } = useFormSubmit('/api/contact');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await submit({ name, email, message })) {
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  if (status === 'success') {
    return (
      <p className='text-center text-base md:text-lg text-primary font-medium py-8'>
        Thank you for your message. We will be in touch shortly.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className='w-full space-y-4 md:space-y-6 relative'>
      <HoneypotField value={honeypot} onChange={setHoneypot} />

      <input type="text"
      name='name'
      value={name}
      onChange={(e) => setName(e.target.value)}
       placeholder='Name'
      className='w-full border border-gray-400 rounded py-2 px-4' />

        <input type="email"
        name='email'
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
       placeholder='Email'
      className='w-full border border-gray-400 rounded py-2 px-4' />

      <textarea name="message" id="message"
       required
       value={message}
       onChange={(e) => setMessage(e.target.value)}
       className='h-[120px] md:h-[150px] border border-gray-400 rounded py-2 px-4 w-full'
       placeholder='Message'
      ></textarea>

      {error && <p className='text-sm text-red-600'>{error}</p>}

      <button type='submit' disabled={status === 'submitting'} className='bg-primary text-white text-base font-medium w-full py-2 rounded transition-all duration-300 hover:bg-transparent border border-primary hover:text-primary cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'>
        {status === 'submitting' ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
};

export default ContactForm;
