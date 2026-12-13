import {con_API} from "../js/pagination.js";
import throttle from 'lodash/throttle';

import countries from "../data/ticketmaster_countries.json"
const hero_form_name = document.querySelector("#hero_form_name");

const hero_form_country = document.querySelector("#hero_form_Country");

const hero_form_select_countries = document.querySelector("#hero_form_select-countries");


async function concertAPI_get() {
    const response = await fetch(`${con_API}`);

    const data = await response.json();
    return data
}

hero_form_country.addEventListener("input", throttle(e => {
    let info = e.target.value
    console.log(info);
}, 1000));

function optionRender(massive) {
    const markup = massive.map(({countryCode, name}) => {
        return `<p class="hero_form_select_countries-item" id="${countryCode}">${name}</p>`
    }).join(" ")

    hero_form_select_countries.insertAdjacentHTML("beforeend", markup)
};

optionRender(countries)

concertAPI_get()

