import fallbackImage from '../../imgs/Rectangle 8.png';

const backdrop = document.querySelector('[data-modal-backdrop]');
const dialog = backdrop?.querySelector('[data-modal-dialog]');
const closeButton = dialog?.querySelector('[data-modal-close]');
const image = dialog?.querySelector('[data-modal-image]');
const poster = dialog?.querySelector('[data-modal-poster]');
const title = dialog?.querySelector('[data-modal-title]');
const ticketList = dialog?.querySelector('[data-modal-tickets]');
const ticketTemplate = dialog?.querySelector('[data-modal-ticket-template]');
const authorLink = dialog?.querySelector('[data-modal-author-link]');

let previouslyFocusedElement = null;

/**
 * @typedef {object} EventModalTicket
 * @property {string} label - Display text for the price or ticket type.
 * @property {string} [url] - Optional ticket purchase URL.
 */

/**
 * Data contract consumed by openEventModal. The event renderer should map its
 * event record to this shape without changing the modal's internal markup.
 *
 * @typedef {object} EventModalData
 * @property {string} [name]
 * @property {string} [imageUrl]
 * @property {string} [posterUrl]
 * @property {string|string[]} [description]
 * @property {string} [date]
 * @property {string} [time]
 * @property {string} [timezone]
 * @property {string} [city]
 * @property {string} [country]
 * @property {string} [venue]
 * @property {string|string[]} [performers]
 * @property {EventModalTicket[]} [tickets]
 * @property {string} [authorUrl]
 */

function getText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function getTextList(value) {
  const values = Array.isArray(value) ? value : [value];

  return values.map(getText).filter(Boolean).join(', ');
}

function getSafeUrl(value) {
  const candidate = getText(value);

  if (!candidate) {
    return '';
  }

  try {
    const url = new URL(candidate, document.baseURI);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function setSection(sectionName, values) {
  const section = dialog.querySelector(`[data-modal-section="${sectionName}"]`);

  if (!section) {
    return;
  }

  let hasContent = false;

  for (const [selector, value] of Object.entries(values)) {
    const element = dialog.querySelector(selector);

    if (!element) {
      continue;
    }

    element.textContent = value;
    hasContent ||= Boolean(value);
  }

  section.hidden = !hasContent;
}

function createTicketItem(ticket) {
  const item = ticketTemplate.content.firstElementChild.cloneNode(true);
  const label = item.querySelector('[data-modal-ticket-label]');
  const link = item.querySelector('[data-modal-ticket-link]');
  const ticketUrl = getSafeUrl(ticket.url);

  label.textContent = getText(ticket.label);

  if (ticketUrl) {
    link.href = ticketUrl;
  } else {
    link.remove();
  }

  return item;
}

function renderTickets(tickets) {
  if (!ticketList || !ticketTemplate?.content.firstElementChild) {
    return;
  }

  const validTickets = Array.isArray(tickets)
    ? tickets.filter(ticket => ticket && typeof ticket === 'object' && getText(ticket.label))
    : [];

  ticketList.replaceChildren(...validTickets.map(createTicketItem));

  const section = dialog.querySelector('[data-modal-section="prices"]');

  if (section) {
    section.hidden = validTickets.length === 0;
  }
}

function renderDescription(value) {
  const description = dialog.querySelector('[data-modal-description]');
  const section = dialog.querySelector('[data-modal-section="info"]');

  if (!description || !section) {
    return;
  }

  const sourceParagraphs = Array.isArray(value) ? value : [value];
  const paragraphs = sourceParagraphs
    .flatMap(paragraph => getText(paragraph).split(/\r?\n/))
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
    .map(text => {
      const paragraph = document.createElement('p');
      paragraph.className = 'modal-text';
      paragraph.textContent = text;
      return paragraph;
    });

  description.replaceChildren(...paragraphs);
  section.hidden = paragraphs.length === 0;
}

function renderEvent(eventData) {
  const eventName = getText(eventData.name);
  if (title) {
    title.textContent = eventName || 'Event details';
  }

  const eventImageUrl = getSafeUrl(eventData.imageUrl);
  if (image) {
    image.src = eventImageUrl || fallbackImage;
    image.alt = eventName;
    image.onerror = () => {
      image.onerror = null;
      image.src = fallbackImage;
    };
  }

  const eventPosterUrl = getSafeUrl(eventData.posterUrl) || eventImageUrl || fallbackImage;
  if (poster) {
    poster.src = eventPosterUrl;
    poster.alt = eventName ? `${eventName} event poster` : 'Event poster';
    poster.onerror = () => {
      poster.onerror = null;
      poster.src = fallbackImage;
    };
  }

  renderDescription(eventData.description);

  const date = getText(eventData.date);
  const time = getText(eventData.time);
  const timezone = getText(eventData.timezone);
  const timeLabel = [time, timezone ? `(${timezone})` : ''].filter(Boolean).join(' ');

  setSection('when', {
    '[data-modal-date]': date,
    '[data-modal-time]': timeLabel,
  });

  const location = getTextList([eventData.city, eventData.country]);
  const venue = getText(eventData.venue);

  setSection('where', {
    '[data-modal-location]': location,
    '[data-modal-venue]': venue,
  });

  setSection('who', {
    '[data-modal-performers]': getTextList(eventData.performers),
  });

  renderTickets(eventData.tickets);

  const safeAuthorUrl = getSafeUrl(eventData.authorUrl);
  if (!authorLink) {
    return;
  }

  authorLink.hidden = !safeAuthorUrl;
  if (safeAuthorUrl) {
    authorLink.href = safeAuthorUrl;
  } else {
    authorLink.removeAttribute('href');
  }
}

function getFocusableElements() {
  return [...dialog.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )].filter(element => !element.hidden && element.getClientRects().length > 0);
}

/**
 * Opens the modal with event data shaped as EventModalData.
 * Import this function from the event renderer when event cards are added.
 *
 * @param {EventModalData} eventData
 */
export function openEventModal(eventData) {
  if (!backdrop || !dialog) {
    throw new Error('The event modal markup is missing from the page.');
  }

  if (!eventData || typeof eventData !== 'object' || Array.isArray(eventData)) {
    throw new TypeError('openEventModal expects an event data object.');
  }

  renderEvent(eventData);

  if (backdrop.hidden) {
    previouslyFocusedElement = document.activeElement;
  }

  backdrop.hidden = false;
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  (closeButton || dialog).focus({ preventScroll: true });
}

export function closeEventModal() {
  if (!backdrop || !dialog || backdrop.hidden) {
    return;
  }

  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');

  if (previouslyFocusedElement instanceof HTMLElement && previouslyFocusedElement.isConnected) {
    previouslyFocusedElement.focus({ preventScroll: true });
  }

  previouslyFocusedElement = null;
}

closeButton?.addEventListener('click', closeEventModal);

backdrop?.addEventListener('click', event => {
  if (event.target === backdrop) {
    closeEventModal();
  }
});

document.addEventListener('keydown', event => {
  if (!backdrop || backdrop.hidden) {
    return;
  }

  if (event.key === 'Escape') {
    closeEventModal();
    return;
  }

  if (event.key !== 'Tab') {
    return;
  }

  const focusableElements = getFocusableElements();

  if (focusableElements.length === 0) {
    event.preventDefault();
    dialog.focus();
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
});
