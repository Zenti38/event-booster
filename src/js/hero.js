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
    let info = e.target.value.toLowerCase()
    optionRender(countries, info)
}, 1000));

function optionRender(massive, info) {
    const markup = massive.filter((country) => {
        return country.name.toLowerCase().includes(info);
    }).map(({countryCode, name}) => {
        return `<p class="hero_form_select_countries-item" id="${countryCode}">${name}</p>`
    }).join(" ")

    hero_form_select_countries.innerHTML = markup
};

optionRender(countries, "")

concertAPI_get()



hero_form_Country.addEventListener("focus", (e) => {
    hero_form_select_countries.style.display = "block"
});

hero_form_Country.addEventListener("blur", (e) => {
    hero_form_select_countries.style.display = "none"
})

//Добавити анімацію на свг
//Доробити Пошук