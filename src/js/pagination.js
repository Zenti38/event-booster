import {researchDemande} from "../js/hero" 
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

export async function renderPagination_hero(currentPage = 1, data) {
    // console.log(data);
        //Перевірка на те щоб ліміт не міг привищувати максимальну кількість сторінок
        const last = Math.min(data?.page.totalPages, Math.floor(limit/data?.page.size));

        //Перевіряє чи кінець пагінації не перевіщує кількість сторінок, та шукає його
        let end = Math.min(last, Math.max(paginLimit, currentPage + 2));
        //Шукає початковий елемент в пагінації. Якщо кінець змінюється, початок збільшується на 1
        let start = Math.max(1, end - paginLimit + 1);

        pagination_pages_list.innerHTML = "";
        
        if(last <= 1 ) { 
            return
        };
        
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
    }




    pagination_pages_list.addEventListener("click", async (e) => {
    if(!e.target.classList.contains("ppl_page")) {
        return
    }
    const data = await researchDemande("");
    console.log(data);
    let pagius = e.target.textContent;
    renderPagination_hero(Number(pagius), data)
})