import React, { useState } from 'react';
import { submitContact } from '../../lib/api';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

export interface ContactFormProps {
  className?: string;
  defaultSubject?: string;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  className = '',
  defaultSubject = '',
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: defaultSubject || '',
    message: '',
    honeypot: '', // Hidden honeypot field
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Your name is required';
    } else if (formData.name.length > 150) {
      newErrors.name = 'Name must be under 150 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 5) {
      newErrors.message = 'Message must be at least 5 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        honeypot: formData.honeypot,
      });

      setIsSuccess(true);
    } catch (err: any) {
      const msg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Unable to send your message. Please check your connection or contact directly via email.';
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      subject: defaultSubject || '',
      message: '',
      honeypot: '',
    });
    setErrors({});
    setIsSuccess(false);
    setServerError(null);
  };

  if (isSuccess) {
    return (
      <div className={`p-8 md:p-10 rounded-xl bg-surface border border-border shadow-sm text-center ${className}`}>
        <div className="w-16 h-16 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <h3 className="text-h3 font-display font-semibold text-text-base mb-3">
          Message Received!
        </h3>

        <p className="text-body text-text-muted max-w-md mx-auto mb-8 leading-relaxed">
          Thank you for reaching out. I have received your message and will review it promptly. You can expect a response within 24–48 hours.
        </p>

        <Button variant="secondary" onClick={handleReset}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <div className={`p-6 md:p-8 rounded-xl bg-surface border border-border shadow-sm ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Anti-spam honeypot - invisible to humans */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="hp-field">Leave this field blank</label>
          <input
            id="hp-field"
            type="text"
            name="honeypot"
            value={formData.honeypot}
            onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="p-4 rounded-lg bg-error/10 border border-error/20 text-error text-body-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Failed to send message</p>
              <p className="text-caption mt-0.5 opacity-90">{serverError}</p>
            </div>
          </div>
        )}

        {/* Row: Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Name */}
          <div>
            <label htmlFor="contact-name" className="block text-body-sm font-medium text-text-base mb-1.5">
              Your Name <span className="text-primary">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              placeholder="e.g. Alex Chen"
              disabled={isSubmitting}
              className={`w-full px-3.5 py-2.5 rounded-lg bg-background border text-text-base text-body-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.name ? 'border-error focus:ring-error' : 'border-border'
              }`}
            />
            {errors.name && <p className="mt-1 text-caption text-error">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="contact-email" className="block text-body-sm font-medium text-text-base mb-1.5">
              Email Address <span className="text-primary">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
              placeholder="alex@example.com"
              disabled={isSubmitting}
              className={`w-full px-3.5 py-2.5 rounded-lg bg-background border text-text-base text-body-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
                errors.email ? 'border-error focus:ring-error' : 'border-border'
              }`}
            />
            {errors.email && <p className="mt-1 text-caption text-error">{errors.email}</p>}
          </div>
        </div>

        {/* Subject */}
        <div>
          <label htmlFor="contact-subject" className="block text-body-sm font-medium text-text-base mb-1.5">
            Subject <span className="text-primary">*</span>
          </label>
          <input
            id="contact-subject"
            type="text"
            value={formData.subject}
            onChange={(e) => {
              setFormData({ ...formData, subject: e.target.value });
              if (errors.subject) setErrors({ ...errors, subject: '' });
            }}
            placeholder="e.g. Technical consultation or project inquiry"
            disabled={isSubmitting}
            className={`w-full px-3.5 py-2.5 rounded-lg bg-background border text-text-base text-body-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.subject ? 'border-error focus:ring-error' : 'border-border'
            }`}
          />
          {errors.subject && <p className="mt-1 text-caption text-error">{errors.subject}</p>}
        </div>

        {/* Message */}
        <div>
          <label htmlFor="contact-message" className="block text-body-sm font-medium text-text-base mb-1.5">
            Message <span className="text-primary">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={formData.message}
            onChange={(e) => {
              setFormData({ ...formData, message: e.target.value });
              if (errors.message) setErrors({ ...errors, message: '' });
            }}
            placeholder="Describe your inquiry, project scope, technical requirements, or timeline..."
            disabled={isSubmitting}
            className={`w-full px-3.5 py-2.5 rounded-lg bg-background border text-text-base text-body-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary resize-y ${
              errors.message ? 'border-error focus:ring-error' : 'border-border'
            }`}
          />
          {errors.message && <p className="mt-1 text-caption text-error">{errors.message}</p>}
        </div>

        {/* Submit Button */}
        <div>
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-w-[160px]"
          >
            {isSubmitting ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Sending Message...
              </>
            ) : (
              <>
                Send Message
                <Send className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

