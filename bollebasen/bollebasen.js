
// ==========================================
// BMO-BASEN
// ==========================================

// API-forbindelse
const API_URL = "http://127.0.0.1:3000/api/reviews";
// ==========================================
// HJÆLPEFUNKTIONER
// ==========================================

function getElement(id) {
    return document.getElementById(id);
}

function formatNumber(value, decimals = 1) {

    if (
        value === null ||
        value === undefined ||
        value === "" ||
        !Number.isFinite(Number(value))
    ) {
        return "–";
    }

    return Number(value).toLocaleString("da-DK", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

// ==========================================
// MATEMATIKKEN BAG BOLLEN
// ==========================================

function calculateScore(ratings, weights) {

    let totalWeight = 0;
    let weightedSum = 0;

    // Beregn summen af vægtene og karaktererne
    for (let i = 0; i < ratings.length; i++) {

        totalWeight += weights[i];

        weightedSum += ratings[i] * weights[i];

    }

    // Beregn vægtet gennemsnit
    const average = weightedSum / totalWeight;

    const highest = Math.max(...ratings);

    const lowest = Math.min(...ratings);

    const difference = highest - lowest;

    // Beregn strafpoint
    const penalty = difference / (2 * totalWeight);

    // Beregn den samlede score
    const score = average - penalty;


    const rounded =
        Math.round(score * 10 + 1e-10) / 10;

    // Returner alle beregninger
    return {
        average,
        highest,
        lowest,
        difference,
        penalty,
        score,
        rounded,
        totalWeight
    };

}


// ==========================================
// BMO- og KIT-beregnere
// ==========================================

function setupCalculator(mode, ids, weights) {

    const sliders = ids.map(id => getElement(id));

    function update() {

        // Hent karaktererne fra sliderne
        const ratings = sliders.map(slider =>
            Number(slider.value)
        );

        // Beregn resultatet
        const result = calculateScore(ratings, weights);

        // Opdater tallene ved sliderne
        ids.forEach((id, index) => {

            getElement(id + "-value").textContent =
                formatNumber(ratings[index]);

        });

        // Vis den samlede score
        getElement(mode + "-score").textContent =
            formatNumber(result.rounded);

        // Vis det vægtede gennemsnit
        getElement(mode + "-average").textContent =
            formatNumber(result.average, 3);

        // Vis højeste karakter
        getElement(mode + "-highest").textContent =
            formatNumber(result.highest);

        // Vis laveste karakter
        getElement(mode + "-lowest").textContent =
            formatNumber(result.lowest);

        // Vis forskellen
        getElement(mode + "-difference").textContent =
            formatNumber(result.difference);

        // Vis strafpoint
        getElement(mode + "-penalty").textContent =
            formatNumber(result.penalty, 3);


        // Opbyg den dynamiske formel

        const terms = ratings.map((rating, index) => {

            if (weights[index] === 1) {

                return formatNumber(rating);

            }

            return weights[index] +
                " × " +
                formatNumber(rating);

        });

        getElement(mode + "-formula").textContent =

            `(${terms.join(" + ")}) / ${result.totalWeight}` +

            ` − (${formatNumber(result.highest)} − ` +

            `${formatNumber(result.lowest)}) / ` +

            `${2 * result.totalWeight}`;


        // Vis mellemregningen

        getElement(mode + "-formula-result").textContent =

            `${formatNumber(result.average, 3)} − ` +

            `${formatNumber(result.penalty, 3)} ≈ ` +

            `${formatNumber(result.score, 3)} → ` +

            `${formatNumber(result.rounded)}`;

    }


    // Lyt efter ændringer på sliderne

    sliders.forEach(slider => {

        slider.addEventListener("input", update);

    });


    // Nulstil beregneren

    getElement(mode + "-reset").addEventListener(
        "click",
        function () {

            sliders.forEach(slider => {

                slider.value = slider.defaultValue;

            });

            update();

        }
    );

    // Beregn automatisk når siden åbnes
    update();

}


// ==========================================
// BMO-BEREGNER
// ==========================================

setupCalculator(

    "bmo",

    [
        "bread",
        "cheese",
        "butter"
    ],

    [3, 2, 1]

);


// ==========================================
// KIT-BEREGNER
// ==========================================

setupCalculator(

    "kit",

    [
        "kit-bread",
        "kit-cheese",
        "kit-butter",
        "kit-coffee",
        "kit-sweet"
    ],

    [3, 2, 1, 1, 2]

);

// ==========================================
// VARIABLER TIL ANMELDELSESTABELLEN
// ==========================================

let reviews = [];

let currentPage = 1;

const pageSize = 12;



// ==========================================
// VIS ANMELDELSER
// ==========================================

function renderReviews() {

    const search =
        getElement("review-search").value
            .trim()
            .toLowerCase();

    const city =
        getElement("city-filter").value;

    const sort =
        getElement("sort-filter").value;

    const history =
        getElement("show-history").checked;


    // Søgning og filtrering

    const filtered = reviews.filter(review => {

        const matchesSearch =

            (
                review.location_name +
                " " +
                review.city_name
            )

                .toLowerCase()
                .includes(search);


        const matchesCity =

            city === "" ||

            review.city_name === city;


        const matchesHistory =

            history ||

            Number(review.is_newest) === 1;


        return matchesSearch &&
            matchesCity &&
            matchesHistory;

    });


    // Sortering

    filtered.sort((a, b) => {

        if (sort === "location_name") {

            return a.location_name.localeCompare(
                b.location_name,
                "da-DK"
            );

        }

        if (sort === "visit_date") {

            return String(b.visit_date || "")
                .localeCompare(String(a.visit_date || ""));

        }

        if (a[sort] == null || a[sort] === "") {
            return b[sort] == null || b[sort] === "" ? 0 : 1;
        }

        if (b[sort] == null || b[sort] === "") {
            return -1;
        }

        return Number(b[sort]) - Number(a[sort]);

    });


    // Beregn antallet af sider

    const totalPages = Math.max(

        1,

        Math.ceil(filtered.length / pageSize)

    );

    currentPage = Math.max(

        1,

        Math.min(currentPage, totalPages)

    );

    const start = (currentPage - 1) * pageSize;

    const end = start + pageSize;

    const visibleReviews = filtered.slice(start, end);


    // Find og tøm tabellens indhold

    const tbody = getElement("review-rows");

    tbody.replaceChildren();


    // Opret en række for hver anmeldelse

    visibleReviews.forEach(review => {

        const row = document.createElement("tr");

        const values = [

            review.location_name,

            review.city_name,

            formatNumber(review.bread),

            formatNumber(review.butter),

            formatNumber(review.cheese),

            formatNumber(review.coffee),

            formatNumber(review.sweet),

            formatNumber(review.bmo_score),

            formatNumber(review.kit_score)

        ];


        // Opret cellerne

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            if (value === null || value === undefined) {
                cell.textContent = "–";
            } else {
                cell.textContent = value;
            }


            // Fremhæv BMO og KIT

            if (index === 7 || index === 8) {

                cell.classList.add("score-cell");

            }

            row.appendChild(cell);

        });


        // Opret en knap til detaljevisning

        const detailCell = document.createElement("td");

        const button = document.createElement("button");

        button.type = "button";

        button.className = "detail-button";

        button.textContent = "Se mere";

        button.setAttribute(
            "aria-label",
            `Se anmeldelse af ${review.location_name}`
        );


        button.addEventListener("click", function () {

            showDetails(review);

        });


        detailCell.appendChild(button);

        row.appendChild(detailCell);

        tbody.appendChild(row);

    });


    // Hvis ingen anmeldelser matcher

    if (filtered.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 10;

        cell.textContent =
            "Ingen anmeldelser matcher din søgning.";

        row.appendChild(cell);

        tbody.appendChild(row);

    }


    // Vis antallet af anmeldelser

    getElement("review-count").textContent =

        `Viser ${filtered.length === 0 ? 0 : start + 1}–` +

        `${Math.min(end, filtered.length)} af ` +

        `${filtered.length} anmeldelser`;


    // Vis sidenummer

    getElement("page-info").textContent =

        `Side ${currentPage} af ${totalPages}`;


    // Deaktiver knapper ved første og sidste side

    getElement("previous-page").disabled =
        currentPage === 1;

    getElement("next-page").disabled =
        currentPage === totalPages;

}


// ==========================================
// VIS DETALJER OM EN ANMELDELSE
// ==========================================

function showDetails(review) {

    getElement("detail-title").textContent =
        review.location_name;

    const content = getElement("detail-content");

    content.replaceChildren();


    const details = [

        ["Område", review.city_name],

        [
            "Besøgsdato",
            String(review.visit_date || "–").slice(0, 10)
        ],

        ["Bolle", formatNumber(review.bread)],

        ["Smør", formatNumber(review.butter)],

        ["Ost", formatNumber(review.cheese)],

        ["Kaffe", formatNumber(review.coffee)],

        ["Sødt", formatNumber(review.sweet)],

        ["BMO-score", formatNumber(review.bmo_score)],

        ["KIT-score", formatNumber(review.kit_score)],

        ["Ostetype", review.cheese_name],

        [
            "BMO-pris",
            review.bmo_price == null || review.bmo_price === ""
                ? "–"
                : formatNumber(review.bmo_price, 2) + " kr."
        ],

        [
            "KIT-pris",
            review.kit_price == null || review.kit_price === ""
                ? "–"
                : formatNumber(review.kit_price, 2) + " kr."
        ],

        [
            "Anmeldelse",
            Number(review.is_newest) === 1
                ? "Nyeste anmeldelse"
                : "Tidligere anmeldelse"
        ]

    ];


    // Opret oplysningerne i detaljevinduet

    details.forEach(([label, value]) => {

        const dt = document.createElement("dt");

        const dd = document.createElement("dd");

        dt.textContent = label;

        dd.textContent = value ?? "–";

        content.appendChild(dt);

        content.appendChild(dd);

    });


    // Instagram-link

    const link = getElement("detail-link");

    link.hidden = true;

    link.removeAttribute("href");

    try {

        const url = new URL(review.instagram_url);

        if (

            url.protocol === "https:" &&

            (
                url.hostname === "www.instagram.com" ||
                url.hostname === "instagram.com"
            )

        ) {

            link.href = url.href;

            link.hidden = false;

        }

    } catch (error) {

        // Skjul linket, hvis adressen ikke er gyldig

        link.hidden = true;

    }


    // Åbn detaljevinduet

    getElement("review-dialog").showModal();

}


// ==========================================
// OPRET BYFILTER
// ==========================================

function createCityFilter() {

    const cityFilter = getElement("city-filter");

    cityFilter.replaceChildren();

    const allOption = document.createElement("option");

    allOption.value = "";

    allOption.textContent = "Alle områder";

    cityFilter.appendChild(allOption);


    // Find unikke byer

    const cities = [];

    for (let i = 0; i < reviews.length; i++) {

        const city = reviews[i].city_name;

        if (city && !cities.includes(city)) {
            cities.push(city);
        }

    }

    // Sorter byerne alfabetisk

    cities.sort((a, b) => a.localeCompare(b, "da-DK"));


    // Opret en option til hver by

    cities.forEach(city => {

        const option = document.createElement("option");

        option.value = city;

        option.textContent = city;

        cityFilter.appendChild(option);

    });

}


// ==========================================
// HENT ANMELDELSER
// ==========================================


async function loadReviews() {

    try {

        // Vis besked, mens data hentes
        getElement("data-source").textContent =
            "Henter anmeldelser...";

        // Hent anmeldelser fra vores API
        const response = await fetch(API_URL);

        // Kontrollér om forespørgslen lykkedes
        if (!response.ok) {
            throw new Error("Kunne ikke hente anmeldelser");
        }

        // Konverter JSON til et JavaScript-array
        const data = await response.json();

        // Kontrollér dataformatet
        if (!Array.isArray(data)) {
            throw new Error("Ugyldigt dataformat");
        }


        reviews = data;

        // Vis datakilden
        getElement("data-source").textContent =
            "Datakilde: MySQL-database via API.";

        // Vis antal hentede anmeldelser i Console
        console.log("Antal hentede anmeldelser:", reviews.length);

        createCityFilter();

        renderReviews();


    } catch (error) {

        console.error(error);

        reviews = [];

        createCityFilter();
        renderReviews();

        getElement("data-source").textContent =
            "Kunne ikke hente anmeldelser. Kontrollér serverforbindelsen.";

        getElement("review-rows").textContent = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 10;
        cell.textContent = "Anmeldelserne er midlertidigt utilgængelige.";

        row.appendChild(cell);
        getElement("review-rows").appendChild(row);

    }

}



// ==========================================
// EVENT LISTENERS TIL ANMELDELSER
// ==========================================

// Søgning

getElement("review-search").addEventListener(
    "input",
    function () {

        currentPage = 1;

        renderReviews();

    }
);


// Byfilter

getElement("city-filter").addEventListener(
    "change",
    function () {

        currentPage = 1;

        renderReviews();

    }
);


// Sortering

getElement("sort-filter").addEventListener(
    "change",
    function () {

        currentPage = 1;

        renderReviews();

    }
);


// Vis tidligere anmeldelser

getElement("show-history").addEventListener(
    "change",
    function () {

        currentPage = 1;

        renderReviews();

    }
);


// Forrige side

getElement("previous-page").addEventListener(
    "click",
    function () {

        currentPage--;

        renderReviews();

    }
);


// Næste side

getElement("next-page").addEventListener(
    "click",
    function () {

        currentPage++;

        renderReviews();

    }
);
// Tabel - Top 3 bedste caféer

fetch("http://127.0.0.1:3000/api/anmeldeser")
    .then(response => response.json())
    .then(data => {

        const top3 = data
            .filter(cafe => Number(cafe.is_newest) === 1)
            .sort((a, b) => b.bmo_score - a.bmo_score)
            .slice(0, 3);

        new Chart(document.getElementById("bedsteCafe"), {
            type: "bar",
            data: {
                labels: top3.map(cafe => cafe.location_name),
                datasets: [{
                    label: "Bedømmelse",
                    data: top3.map(cafe => Number(cafe.bmo_score)),
                    backgroundColor: "orange"
                }]
            }
        });
    });

fetch("http://127.0.0.1:3000/api/anmeldeser")
    .then(response => response.json())
    .then(data =>{
        const top3 = data.filter(cafe => Number(cafe.is_newest) === 1
            && Number(cafe.bmo_price)>0)
            .sort((a,b)=> a.bmo_price - b.bmo_price)
            .slice(0,3);
        new Chart(document.getElementById("billigsteCafe"), {
            type: "bar",
            data: {
                labels: top3.map(cafe => cafe.location_name),
            datasets:[{
                label: "Pris i kr.",
            data: top3.map(cafe => Number (cafe.bmo_price)),
            backgroundColor: "orange"

        }]
    }
        });
    });
fetch("http://127.0.0.1:3000/api/anmeldeser")
    .then(response =>response.json())
    .then(data => {
        const oste = {};
        data.forEach(ost => {
            if (!oste[ost.cheese_name]) {
                oste[ost.cheese_name]=[];

            }
                oste[ost.cheese_name].push(Number(ost.cheese));

});
        const top3 =Object.keys(oste).map(navn => ({
            navn: navn,
            score: oste[navn].reduce((a,b) => a+b,0)
            / oste[navn].length
        }))
            .sort((a,b)=> b.score - a.score)
            .slice(0,3);
        new Chart(document.getElementById("bedsteOst"), {
            type: "bar",
            data: {
                labels: top3.map(ost => ost.navn),
                datasets: [{
                    label: "Bedømmelse",
                    data: top3.map(ost => ost.score.toFixed(2)),
                    backgroundColor: "orange"
                }]
            }
        });
});

// Hent anmeldelser når siden indlæses
loadReviews();

