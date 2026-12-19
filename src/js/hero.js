import {con_API} from "../js/pagination.js";
import throttle from 'lodash/throttle';

import countries from "../data/ticketmaster_countries.json"

import {limit, paginLimit, pagination_pages_list} from "../js/pagination.js"
import {createDots, createPages} from "../js/pagination.js"
const hero_form_name = document.querySelector("#hero_form_name");

const hero_form_country = document.querySelector("#hero_form_Country");

const hero_form_select_countries = document.querySelector("#hero_form_select-countries");

const hero_form_select = document.querySelector("#hero_form-select");

const hero_form_arrow_bottom = document.querySelector("#hero_form_arrow_bottom");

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

hero_form_select_countries.addEventListener("click", (e) => {
     if(!e.target.classList.contains("hero_form_select_countries-item")) {
        return
    }
    const id = e.target.id
    researchDemande(id).then((result) => {
        renderPagination_hero(1,result)
    })
})

optionRender(countries, "")

concertAPI_get()

async function researchDemande(code = "") {
    try {
        const value = hero_form_name.value;
        const response = await fetch(`${con_API}&countryCode=${code}&keyword=${value}`);

        const data = await response.json()
        

        return data
    } catch (error) {
        throw new Error(error.status)
    }
}

// async function researchDemande_name(name) {
//     try {
//         const response = await fetch(`${con_API}&keyword=${name}`);

//     const data = await response.json();
//     console.log(data);
//     return data
//     } catch (error) {
//         throw new Error(error.status);
//     }
// }



async function renderPagination_hero(currentPage = 1, callback) {
    
        //Перевірка на те щоб ліміт не міг привищувати максимальну кількість сторінок
        const last = Math.min(callback.page.totalPages, Math.floor(limit/callback.page.size));

        //Перевіряє чи кінець пагінації не перевіщує кількість сторінок, та шукає його
        let end = Math.min(last, Math.max(paginLimit, currentPage + 2));
        //Шукає початковий елемент в пагінації. Якщо кінець змінюється, початок збільшується на 1
        let start = Math.max(1, end - paginLimit + 1);

        pagination_pages_list.innerHTML = "";
        
        if(start > 1) {
            pagination_pages_list.append(createPages(1, currentPage));

            if(start > 2) {
                pagination_pages_list.append(createDots());
            };
        };

        for(let i = start; i <= end; i++) {
            pagination_pages_list.append(createPages(i, currentPage));
        }

        if(end < last) {
            if(end < last - 1) {
                pagination_pages_list.append(createDots())
            }
            pagination_pages_list.append(createPages(last, currentPage))
        }
        console.log(callback);
    }


//     pagination_pages_list.addEventListener("click", (e) => {
//     if(!e.target.classList.contains("ppl_page")) {
//         return
//     }

//     let page = e.target.textContent;
//     renderPagination_hero(Number(page, ""))
// })


hero_form_name.addEventListener("input", throttle(e => {
    if(e.target.value === "" || e.target.value.length < 2) {
        return
    };

    const value = e.target.value;
    researchDemande().then((result) => {
        renderPagination_hero(1,result)
    })
    

}, 1000));

hero_form_Country.addEventListener("focus", (e) => {
    hero_form_select_countries.style.display = "block";
    // hero_form_arrow_bottom.style.top = -25 + "%";
    // hero_form_arrow_bottom.style.right = 9 + "%";
    hero_form_arrow_bottom.style.rotate = 180+ "deg";
    
});

hero_form_Country.addEventListener("blur", (e) => {
    setTimeout((e) => {
        hero_form_select_countries.style.display = "none";
        // hero_form_arrow_bottom.style.top = 50 + "%";
        // hero_form_arrow_bottom.style.right = 5+ "%";
        hero_form_arrow_bottom.style.rotate = 0+ "deg";


    }, 100)
})

//Добавити анімацію на свг
//Доробити Пошук
