const pagination_pages_list = document.querySelector("#pagination_pages_list");
const con_API = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${import.meta.env.VITE_apikey}`
// let total_pages = 0;
// async function concertAPI_get() {
//     try {
//         const response = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?apikey=${import.meta.env.VITE_apikey}`);

//     const data = await response.json();
//     total_pages = data.page.totalPages;
//     return total_pages
//     } catch (error) {
//         throw new Error(error.status)
//     }
// }
// concertAPI_get();
// renderPagination()

// async function renderPagination() {
//     let total_Pages = await concertAPI_get();

//     if(total_Pages >= 5) {
//         for(let i = 0; i <= total_Pages; i++) {
//         pagination_pages_list.append(createLi(i));
//         if(i >= 5) {
//             const points3 = document.createElement("p")
//             const endLi = document.createElement("li")

//             endLi.textContent = total_Pages;
//             points3.textContent = "...";

//             pagination_pages_list.append(points3);
//             pagination_pages_list.append(endLi);
//             break
//         }
//     }
//     }
// }


// function createLi(pageNB) {
//     const li = document.createElement("li");
//     li.classList.add("ppl_page");
//     li.textContent = pageNB;
//     return li
// };

// pagination_pages_list.addEventListener("click", (e) => {
//     if(!e.target.classList.contains(".ppl_page")) {
//         return false
//     }
// })

const limit = 1000;

async function renderPagination(currentPage = 1) {
    try {
        const response = await fetch(`${con_API}&page=${currentPage}`);
        const data = await response.json();


        const total_pages = limit / data.page.size;

        pagination_pages_list.innerHTML = "";

        for(let i = 1; i <= total_pages; i++) {
            const pagination_btn = document.createElement("button");
            pagination_btn.classList.add("ppl_page")

            pagination_btn.textContent = i;
            pagination_btn.disable = i === currentPage;

            pagination_pages_list.append(pagination_btn)
            
            
        }
    } catch (error) {
        throw new Error(error.status)
    }
}

renderPagination()

pagination_pages_list.addEventListener("click", (e) => {
    if(!e.target.classList.contains("ppl_page")) {
        return
    }

    console.log("object");
    const page = e.target.textContent;
    renderPagination(page)
})
