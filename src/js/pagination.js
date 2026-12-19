import { renderEvents, renderEventLoading, renderEventError } from './events.js';

export const pagination_pages_list = document.querySelector('.pagination_pages_list');
export const con_API = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${import.meta.env.VITE_apikey}`;

export const limit = 1000;
export const paginLimit = 5;

const searchState = {
  keyword: '',
  countryCode: '',
  page: 0,
};

export function createDots() {
  const dots = document.createElement('li');
  dots.className = 'ppl_dots';
  dots.textContent = '...';
  dots.setAttribute('aria-hidden', 'true');
  return dots;
}

export function createPages(page, currentPage) {
  const item = document.createElement('li');
  item.textContent = page;
  item.className = 'ppl_page';

  if (page === currentPage) {
    item.classList.add('active');
    item.setAttribute('aria-current', 'page');
  }

  return item;
}

function renderPagination(pageInfo) {
  if (!pagination_pages_list) return;

  const last = Math.min(
    pageInfo?.totalPages || 1,
    Math.floor(limit / (pageInfo?.size || 20)),
  );
  const currentPage = (pageInfo?.number || 0) + 1;
  const end = Math.min(last, Math.max(paginLimit, currentPage + 2));
  const start = Math.max(1, end - paginLimit + 1);

  pagination_pages_list.replaceChildren();

  if (start > 1) {
    pagination_pages_list.append(createPages(1, currentPage));
    if (start > 2) pagination_pages_list.append(createDots());
  }

  for (let page = start; page <= end; page += 1) {
    pagination_pages_list.append(createPages(page, currentPage));
  }

  if (end < last) {
    if (end < last - 1) pagination_pages_list.append(createDots());
    pagination_pages_list.append(createPages(last, currentPage));
  }
}

export async function loadEvents({ keyword = '', countryCode = '', page = 0 } = {}) {
  searchState.keyword = keyword;
  searchState.countryCode = countryCode;
  searchState.page = page;
  renderEventLoading();

  try {
    const params = new URLSearchParams({
      apikey: import.meta.env.VITE_apikey,
      size: '20',
      page: String(page),
    });

    if (keyword) params.set('keyword', keyword);
    if (countryCode) params.set('countryCode', countryCode);

    const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`);
    if (!response.ok) throw new Error(`Ticketmaster request failed (${response.status})`);

    const data = await response.json();
    renderEvents(data._embedded?.events || []);
    renderPagination(data.page);
  } catch (error) {
    console.error(error);
    renderEventError();
  }
}

pagination_pages_list?.addEventListener('click', event => {
  const pageItem = event.target.closest('.ppl_page');
  if (!pageItem) return;

  const page = Number(pageItem.textContent);
  if (!Number.isInteger(page)) return;

  loadEvents({
    keyword: searchState.keyword,
    countryCode: searchState.countryCode,
    page: page - 1,
  });
  window.scrollTo({ top: 387, behavior: 'smooth' });
});

loadEvents();

