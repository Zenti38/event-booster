import throttle from 'lodash/throttle';
import countries from '../data/ticketmaster_countries.json';
import { loadEvents } from './pagination.js';

const heroFormName = document.querySelector('#hero_form_name');
const heroFormCountry = document.querySelector('#hero_form_Country');
const countryList = document.querySelector('#hero_form_select-countries');
const arrow = document.querySelector('#hero_form_arrow_bottom');

let selectedCountryCode = '';

function renderCountries(value = '') {
  if (!countryList) return;

  const query = value.trim().toLowerCase();
  const matches = countries
    .filter(country => country.name.toLowerCase().includes(query))
    .slice(0, 50);

  countryList.replaceChildren(...matches.map(country => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'hero_form_select_countries-item';
    option.id = country.countryCode;
    option.textContent = country.name;
    return option;
  }));
}

renderCountries();

heroFormName?.addEventListener('input', throttle(event => {
  const value = event.target.value.trim();
  if (value && value.length < 2) return;

  loadEvents({
    keyword: value,
    countryCode: selectedCountryCode,
    page: 0,
  });
}, 700));

heroFormCountry?.addEventListener('input', event => {
  selectedCountryCode = '';
  renderCountries(event.target.value);
  countryList.style.display = 'block';
  arrow?.classList.add('is-open');
});

heroFormCountry?.addEventListener('focus', () => {
  countryList.style.display = 'block';
  arrow?.classList.add('is-open');
});

heroFormCountry?.addEventListener('blur', () => {
  window.setTimeout(() => {
    countryList.style.display = 'none';
    arrow?.classList.remove('is-open');
  }, 120);
});

countryList?.addEventListener('mousedown', event => {
  const option = event.target.closest('.hero_form_select_countries-item');
  if (!option) return;

  event.preventDefault();
  selectedCountryCode = option.id;
  heroFormCountry.value = option.textContent;
  countryList.style.display = 'none';
  arrow?.classList.remove('is-open');

  loadEvents({
    keyword: heroFormName.value.trim(),
    countryCode: selectedCountryCode,
    page: 0,
  });
});
