import fallbackImage from '../../imgs/Rectangle 8.png';
import eurovisionImage from '../../imgs/figma/eurovision.png';
import atlasWeekendImage from '../../imgs/figma/atlas-weekend.png';
import lpImage from '../../imgs/figma/lp.png';
import monatikImage from '../../imgs/figma/monatik.png';
import { openEventModal } from './modal.js';

const eventList = document.querySelector('.event-list');

const fallbackImages = [
  eurovisionImage,
  atlasWeekendImage,
  lpImage,
  monatikImage,
];

function safeText(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function getEventImage(event, index) {
  const images = event?.images;

  if (Array.isArray(images)) {
    const image = images.find(item => item.ratio === '16_9') || images[0];
    if (image?.url) return image.url;
  }

  return fallbackImages[index % fallbackImages.length];
}

function getEventLogo(event, index) {
  const images = event?.images;

  if (Array.isArray(images)) {
    const image = images.find(item => item.ratio === '1_1');
    if (image?.url) return image.url;
  }

  return getEventImage(event, index);
}

function getEventPoster(event, index) {
  const images = event?.images;

  if (Array.isArray(images)) {
    const image = images.find(item => item.ratio === '2_3')
      || images.find(item => item.ratio === '1_1');
    if (image?.url) return image.url;
  }

  return getEventImage(event, index);
}

function getVenue(event) {
  return event?._embedded?.venues?.[0];
}

function formatDate(dateString) {
  if (!dateString) return '';
  return dateString;
}

function getModalDescription(event) {
  return [
    safeText(event?.info),
    safeText(event?.pleaseNote),
  ].filter(Boolean);
}

function getModalData(event, index) {
  const venue = getVenue(event);
  const prices = Array.isArray(event?.priceRanges)
    ? event.priceRanges.map(range => {
        const currency = range.currency ? ` ${range.currency}` : '';
        const min = typeof range.min === 'number' ? range.min : null;
        const max = typeof range.max === 'number' ? range.max : null;
        let label = safeText(range.type, 'Standard');

        if (min !== null && max !== null) {
          label += `: ${min}${min !== max ? `-${max}` : ''}${currency}`;
        } else if (min !== null) {
          label += `: ${min}${currency}`;
        }

        return { label, url: event.url };
      })
    : [{ label: 'Ticket availability', url: event.url }];

  return {
    name: safeText(event?.name, 'Event'),
    imageUrl: getEventLogo(event, index),
    posterUrl: getEventPoster(event, index),
    description: getModalDescription(event),
    date: formatDate(event?.dates?.start?.localDate),
    time: event?.dates?.start?.localTime,
    timezone: event?.dates?.timezone,
    city: venue?.city?.name,
    country: venue?.country?.name,
    venue: venue?.name,
    performers: event?.name,
    tickets: prices,
    authorUrl: event?.url,
  };
}

export function renderEventLoading() {
  if (!eventList) return;
  eventList.innerHTML = '<li class="events-state">Loading events...</li>';
}

export function renderEventError(message = 'Events could not be loaded. Please try again.') {
  if (!eventList) return;
  eventList.innerHTML = `<li class="events-state">${safeText(message).replace(/[<>]/g, '')}</li>`;
}

export function renderEvents(events) {
  if (!eventList) return;

  if (!Array.isArray(events) || events.length === 0) {
    eventList.innerHTML = '<li class="events-state">No events found</li>';
    return;
  }

  eventList.replaceChildren(...events.map((event, index) => {
    const venue = getVenue(event);
    const card = document.createElement('li');
    const article = document.createElement('article');
    const imageButton = document.createElement('button');
    const image = document.createElement('img');
    const title = document.createElement('h2');
    const date = document.createElement('p');
    const place = document.createElement('p');

    card.className = 'event-card-item';
    article.className = 'event-card';
    imageButton.className = 'event-card__button';
    imageButton.type = 'button';
    imageButton.setAttribute('aria-label', `Open details for ${safeText(event.name, 'event')}`);

    image.className = 'evenet-photo';
    image.src = getEventImage(event, index);
    image.alt = safeText(event.name, 'Event');
    image.loading = 'lazy';
    image.onerror = () => {
      image.onerror = null;
      image.src = fallbackImages[index % fallbackImages.length];
    };

    title.className = 'event-name';
    title.textContent = safeText(event.name, 'Event');

    date.className = 'event-date';
    const dateText = formatDate(event?.dates?.start?.localDate);
    if (dateText) {
      const time = document.createElement('time');
      time.dateTime = dateText;
      time.textContent = dateText;
      date.append(time);
    }

    place.className = 'event-place';
    place.textContent = safeText(venue?.name, 'Venue not specified');

    imageButton.append(image);
    article.append(imageButton, title, date, place);
    card.append(article);

    imageButton.addEventListener('click', () => openEventModal(getModalData(event, index)));

    return card;
  }));
}