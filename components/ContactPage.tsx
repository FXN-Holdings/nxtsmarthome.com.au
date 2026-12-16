import ContactForm from './ContactForm';

export default function ContactPage({ hero, notes }: { hero: string; notes: string }) {
  return (
    <div className="container pb-16 lg:pb-24">
      <header className="contact-hero py-8 sm:py-12" dangerouslySetInnerHTML={{ __html: hero }} />
      <ContactForm />
      <div className="contact-notes mt-12 grid items-start gap-8 border-t border-neutral-300 pt-8 lg:mt-16 lg:grid-cols-3 lg:gap-12 dark:border-neutral-700" dangerouslySetInnerHTML={{ __html: notes }} />
    </div>
  );
}
