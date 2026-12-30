import React, { useEffect, useRef, useState } from 'react';
import { CALENDLY_URL, CALENDLY_WIDGET_SRC } from '../../config/booking';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CalendlyApi = { initInlineWidget: (options: { url: string; parentElement: HTMLElement; resize?: boolean }) => void };
declare global {
  interface Window { Calendly?: CalendlyApi }
}

let widgetPromise: Promise<CalendlyApi> | null = null;

/** Loads Calendly's widget script once. Safe to call early (on hover) to warm it up. */
export function preloadCalendly(): Promise<CalendlyApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.Calendly) return Promise.resolve(window.Calendly);
  if (!widgetPromise) {
    widgetPromise = new Promise<CalendlyApi>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = CALENDLY_WIDGET_SRC;
      script.async = true;
      script.onload = () => (window.Calendly ? resolve(window.Calendly) : reject(new Error('Calendly missing')));
      script.onerror = () => { widgetPromise = null; reject(new Error('Calendly failed to load')); };
      document.head.appendChild(script);
    });
  }
  return widgetPromise;
}

const isDark = () => document.documentElement.dataset.theme === 'dark';

/** Calendly URL with colours matched to the current theme. */
function themedUrl() {
  const dark = isDark();
  const params = new URLSearchParams({
    hide_gdpr_banner: '1',
    hide_landing_page_details: '0',
    background_color: dark ? '111020' : 'ffffff',
    text_color: dark ? 'f0eef8' : '1b1830',
    primary_color: dark ? 'f0647f' : 'c4264a',
  });
  return `${CALENDLY_URL}${CALENDLY_URL.includes('?') ? '&' : '?'}${params.toString()}`;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'booked'>('loading');

  useEffect(() => {
    const element = dialog.current;
    if (!isOpen || !element) return;
    element.showModal();
    let cancelled = false;
    setStatus('loading');

    preloadCalendly()
      .then((calendly) => {
        if (cancelled || !mount.current) return;
        mount.current.innerHTML = '';
        calendly.initInlineWidget({ url: themedUrl(), parentElement: mount.current, resize: false });
      })
      .catch(() => !cancelled && setStatus('error'));

    // Calendly reports progress through postMessage.
    const onMessage = (event: MessageEvent) => {
      if (typeof event.origin !== 'string' || !event.origin.includes('calendly.com')) return;
      const name = (event.data as { event?: string })?.event;
      if (name === 'calendly.event_type_viewed' || name === 'calendly.date_and_time_selected') setStatus((value) => (value === 'booked' ? value : 'ready'));
      if (name === 'calendly.event_scheduled') setStatus('booked');
    };
    // If the frame is slow to report, stop showing the loader anyway.
    const fallback = window.setTimeout(() => setStatus((value) => (value === 'loading' ? 'ready' : value)), 6000);

    window.addEventListener('message', onMessage);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      window.removeEventListener('message', onMessage);
      document.body.style.overflow = previousOverflow;
      element.close();
    };
  }, [isOpen]);

  // <dialog> gives focus trapping, Escape and the backdrop natively.
  return (
    <dialog
      ref={dialog}
      className="booking"
      aria-label="Book a 30 minute call with Hassan Nazir"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="booking-panel">
        <header>
          <div>
            <h2>Book 30 minutes</h2>
            <p role="status">{status === 'booked' ? 'Booked. The invite is on its way to your inbox.' : 'Pick a time that suits you.'}</p>
          </div>
          <button type="button" className="more" onClick={onClose}>Close</button>
        </header>
        <div className="booking-body">
          {status === 'loading' && <p className="booking-loading">Loading the calendar</p>}
          {status === 'error' ? (
            <div className="booking-error">
              <h3>The calendar didn't load.</h3>
              <p>It may be blocked by an extension. You can book directly on Calendly, or just email me.</p>
              <div className="actions">
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="btn">Book on Calendly</a>
                <a href="mailto:hassannazir955@gmail.com?subject=Booking%20a%20call" className="more">Email instead</a>
              </div>
            </div>
          ) : (
            <div ref={mount} className="booking-frame" />
          )}
        </div>
      </div>
    </dialog>
  );
};

export default BookingModal;
