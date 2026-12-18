export const pagination_pages_list = document.querySelector(".pagination_pages_list");
export const con_API = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${import.meta.env.VITE_apikey}`;

export const limit = 1000;
export const paginLimit = 5;

export function createDots() {
  const dots = document.createElement("span");
  dots.classList.add("ppl_dots");
  dots.textContent = "...";
  return dots;
};

export function createPages(page, currentPage) {
    const btn = document.createElement("li");
    btn.textContent = page;
    btn.classList.add("ppl_page")
    btn.disabled = page === currentPage;
    if(page === currentPage) {
        btn.classList.add("active")
    }
    return btn
}

async function renderPagination(currentPage = 1) {
    try {
        const response = await fetch(`${con_API}&page=${currentPage}`);
        const data = await response.json();




        //Перевірка на те щоб ліміт не міг привищувати максимальну кількість сторінок
        const last = Math.min(data.page.totalPages, Math.floor(limit/data.page.size));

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
        console.log(data);
    } catch (error) {
        throw new Error(error.status)
    }
}

renderPagination()

// pagination_pages_list.addEventListener("click", (e) => {
//     if(!e.target.classList.contains("ppl_page")) {
//         return
//     }

//     let page = e.target.textContent;
//     renderPagination(Number(page))
// })
