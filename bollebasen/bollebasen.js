
// API-forbindelse
const API_URL = "http://127.0.0.1:3000/api/reviews";

let reviews = [];
let currentPage = 1;
const pageSize = 12;

// Hjælpefunktioner

function getElement(id) {
    return document.getElementById(id);
}

function hasNumber(value) {
    return value != null && String(value).trim() !== "" &&
        Number.isFinite(Number(value));
}

function formatNumber(value, decimals = 1) {
    if (!hasNumber(value)) {
        return "–";
    }

    return Number(value).toLocaleString("da-DK", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

// Beregn BMO og KIT

function calculateScore(ratings, weights) {
    let totalWeight = 0;
    let weightedSum = 0;

    for (let i = 0; i < ratings.length; i++) {
        totalWeight += weights[i];
        weightedSum += ratings[i] * weights[i];
    }

    const average = weightedSum / totalWeight;
    const highest = Math.max(...ratings);
    const lowest = Math.min(...ratings);
    const difference = highest - lowest;
    const penalty = difference / (2 * totalWeight);
    const score = average - penalty;
    const rounded = Math.round(score * 10 + 1e-10) / 10;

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

// Opsæt beregner

function setupCalculator(mode, ids, weights) {
    const sliders = [];

    ids.forEach(function(id) {
        sliders.push(getElement(id));
    });

    function update() {
        const ratings = [];

        sliders.forEach(function(slider) {
            ratings.push(Number(slider.value));
        });

        const result = calculateScore(ratings, weights);

        // Vis karaktererne ved sliderne
        ids.forEach(function(id, index) {
            getElement(id + "-value").textContent =
                formatNumber(ratings[index]);
        });

        // Vis mellemregningerne
        getElement(mode + "-score").textContent =
            formatNumber(result.rounded);

        getElement(mode + "-average").textContent =
            formatNumber(result.average, 3);

        getElement(mode + "-highest").textContent =
            formatNumber(result.highest);

        getElement(mode + "-lowest").textContent =
            formatNumber(result.lowest);

        getElement(mode + "-difference").textContent =
            formatNumber(result.difference);

        getElement(mode + "-penalty").textContent =
            formatNumber(result.penalty, 3);

        // Vis formlen med de valgte karakterer
        const terms = [];

        ratings.forEach(function(rating, index) {
            if (weights[index] === 1) {
                terms.push(formatNumber(rating));
            } else {
                terms.push(weights[index] + " × " +
                    formatNumber(rating));
            }
        });

        getElement(mode + "-formula").textContent =
            "(" + terms.join(" + ") + ") / " +
            result.totalWeight +
            " − (" + formatNumber(result.highest) +
            " − " + formatNumber(result.lowest) + ") / " +
            (2 * result.totalWeight);

        getElement(mode + "-formula-result").textContent =
            formatNumber(result.average, 3) + " − " +
            formatNumber(result.penalty, 3) + " ≈ " +
            formatNumber(result.score, 3) + " → " +
            formatNumber(result.rounded);
    }

    sliders.forEach(function(slider) {
        slider.addEventListener("input", update);
    });

    // Nulstil sliderne
    getElement(mode + "-reset").addEventListener("click", function() {
        sliders.forEach(function(slider) {
            slider.value = slider.defaultValue;
        });

        update();
    });

    update();
}

// BMO-beregner

setupCalculator(
    "bmo",
    ["bread", "cheese", "butter"],
    [3, 2, 1]
);

// KIT-beregner

setupCalculator(
    "kit",
    ["kit-bread", "kit-cheese", "kit-butter",
        "kit-coffee", "kit-sweet"],
    [3, 2, 1, 1, 2]
);

// Find anmeldelser

function filterReviews() {
    const search = getElement("review-search").value
        .trim().toLowerCase();

    const city = getElement("city-filter").value;
    const history = getElement("show-history").checked;

    const filtered = [];

    reviews.forEach(function(review) {
        const name = review.location_name + " " + review.city_name;

        const matchesSearch = name.toLowerCase().includes(search);
        const matchesCity = city === "" || review.city_name === city;
        const matchesHistory = history || Number(review.is_newest) === 1;

        if (matchesSearch && matchesCity && matchesHistory) {
            filtered.push(review);
        }
    });

    return filtered;
}

// Sorter anmeldelser

function sortReviews(filtered) {
    const sort = getElement("sort-filter").value;

    filtered.sort(function(a, b) {

        if (sort === "location_name") {
            return a.location_name.localeCompare(b.location_name, "da");
        }

        if (sort === "visit_date") {
            return String(b.visit_date || "")
                .localeCompare(String(a.visit_date || ""));
        }

        // Manglende karakterer placeres nederst
        const missingA = !hasNumber(a[sort]);
        const missingB = !hasNumber(b[sort]);

        if (missingA && missingB) {
            return 0;
        }

        if (missingA) {
            return 1;
        }

        if (missingB) {
            return -1;
        }

        return Number(b[sort]) - Number(a[sort]);
    });
}

// Vis besked i tabellen

function showTableMessage(message) {
    const tbody = getElement("review-rows");

    tbody.replaceChildren();

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 10;
    cell.textContent = message;

    row.appendChild(cell);
    tbody.appendChild(row);
}

// Opret en række i tabellen

function createReviewRow(review) {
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

    values.forEach(function(value) {
        const cell = document.createElement("td");

        cell.textContent = value ?? "–";

        row.appendChild(cell);
    });

    // Knap til anmeldelsens detaljer
    const detailCell = document.createElement("td");
    const button = document.createElement("button");

    button.type = "button";
    button.className = "detail-button";
    button.textContent = "Se mere";

    button.setAttribute(
        "aria-label",
        "Se anmeldelse af " + review.location_name
    );

    button.addEventListener("click", function() {
        showDetails(review);
    });

    detailCell.appendChild(button);
    row.appendChild(detailCell);

    return row;
}

// Vis anmeldelser

function renderReviews() {
    const filtered = filterReviews();

    sortReviews(filtered);

    const totalPages = Math.max(
        1, Math.ceil(filtered.length / pageSize)
    );

    currentPage = Math.max(
        1, Math.min(currentPage, totalPages)
    );

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;

    const visibleReviews = filtered.slice(start, end);

    const tbody = getElement("review-rows");
    tbody.replaceChildren();

    visibleReviews.forEach(function(review) {
        tbody.appendChild(createReviewRow(review));
    });

    let firstReview = start + 1;

    if (filtered.length === 0) {
        firstReview = 0;
        showTableMessage("Ingen anmeldelser matcher din søgning.");
    }

    getElement("review-count").textContent =
        "Viser " + firstReview + "–" +
        Math.min(end, filtered.length) +
        " af " + filtered.length + " anmeldelser";

    getElement("page-info").textContent =
        "Side " + currentPage + " af " + totalPages;

    getElement("previous-page").disabled = currentPage === 1;
    getElement("next-page").disabled = currentPage === totalPages;
}

// Formater pris

function formatPrice(price) {
    const formattedPrice = formatNumber(price, 2);

    if (formattedPrice === "–") {
        return "–";
    }

    return formattedPrice + " kr.";
}

// Vis anmeldelsens detaljer

function showDetails(review) {
    getElement("detail-title").textContent = review.location_name;

    const content = getElement("detail-content");
    content.replaceChildren();

    let status = "Tidligere anmeldelse";

    if (Number(review.is_newest) === 1) {
        status = "Nyeste anmeldelse";
    }

    const details = [
        ["Område", review.city_name],
        ["Besøgsdato", String(review.visit_date || "–").slice(0, 10)],
        ["Bolle", formatNumber(review.bread)],
        ["Smør", formatNumber(review.butter)],
        ["Ost", formatNumber(review.cheese)],
        ["Kaffe", formatNumber(review.coffee)],
        ["Sødt", formatNumber(review.sweet)],
        ["BMO-score", formatNumber(review.bmo_score)],
        ["KIT-score", formatNumber(review.kit_score)],
        ["Ostetype", review.cheese_name],
        ["BMO-pris", formatPrice(review.bmo_price)],
        ["KIT-pris", formatPrice(review.kit_price)],
        ["Anmeldelse", status]
    ];

    details.forEach(function(detail) {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");

        dt.textContent = detail[0];
        dd.textContent = detail[1] ?? "–";

        content.append(dt, dd);
    });

    // Instagram-link
    const link = getElement("detail-link");

    link.hidden = true;
    link.removeAttribute("href");

    try {
        const url = new URL(review.instagram_url);

        if (url.protocol === "https:" &&
            (url.hostname === "www.instagram.com" ||
                url.hostname === "instagram.com")) {

            link.href = url.href;
            link.hidden = false;
        }
    } catch (error) {
        link.hidden = true;
    }

    getElement("review-dialog").showModal();
}

// Opret filter med byer

function createCityFilter() {
    const cityFilter = getElement("city-filter");
    cityFilter.replaceChildren();

    const allOption = document.createElement("option");

    allOption.value = "";
    allOption.textContent = "Alle områder";

    cityFilter.appendChild(allOption);

    const cities = [];

    reviews.forEach(function(review) {
        const city = review.city_name;

        if (city && !cities.includes(city)) {
            cities.push(city);
        }
    });

    cities.sort(function(a, b) {
        return a.localeCompare(b, "da");
    });

    cities.forEach(function(city) {
        const option = document.createElement("option");

        option.value = city;
        option.textContent = city;

        cityFilter.appendChild(option);
    });
}

// Top 3 bedste caféer

function showBestCafes(data) {
    const top3 = data
        .filter(cafe => Number(cafe.is_newest) === 1 &&
            hasNumber(cafe.bmo_score))
        .sort((a, b) => b.bmo_score - a.bmo_score)
        .slice(0, 3);

    new Chart(getElement("bedsteCafe"), {
        type: "bar",
        data: {
            labels: top3.map(cafe => cafe.location_name),
            datasets: [{
                label: "Bedømmelse",
                data: top3.map(cafe => Number(cafe.bmo_score)),
                backgroundColor: "#ff6136"
            }]
        }
    });
}

// Top 3 billigste caféer

function showCheapestCafes(data) {
    const top3 = data
        .filter(cafe => Number(cafe.is_newest) === 1 &&
            hasNumber(cafe.bmo_price) && Number(cafe.bmo_price) > 0)
        .sort((a, b) => a.bmo_price - b.bmo_price)
        .slice(0, 3);

    new Chart(getElement("billigsteCafe"), {
        type: "bar",
        data: {
            labels: top3.map(cafe => cafe.location_name),
            datasets: [{
                label: "Pris i kr.",
                data: top3.map(cafe => Number(cafe.bmo_price)),
                backgroundColor: "#ff6136"
            }]
        }
    });
}

// Top 3 bedste oste

function showBestCheeses(data) {
    const oste = Object.create(null);

    data.forEach(function(ost) {
        const navn = String(ost.cheese_name || "").trim();

        // Spring anmeldelser uden ostetype eller karakter over
        if (navn === "" || !hasNumber(ost.cheese)) {
            return;
        }

        if (!oste[navn]) {
            oste[navn] = [];
        }

        oste[navn].push(Number(ost.cheese));
    });

    const gennemsnit = [];

    Object.keys(oste).forEach(function(navn) {
        let sum = 0;

        oste[navn].forEach(function(karakter) {
            sum += karakter;
        });

        gennemsnit.push({
            navn: navn,
            score: sum / oste[navn].length
        });
    });

    gennemsnit.sort((a, b) => b.score - a.score);

    const top3 = gennemsnit.slice(0, 3);

    new Chart(getElement("bedsteOst"), {
        type: "bar",
        data: {
            labels: top3.map(ost => ost.navn.split("fra")),
            datasets: [{
                label: "Bedømmelse",
                data: top3.map(ost => Number(ost.score.toFixed(2))),
                backgroundColor: "#ff6136"
            }]
        },
        options: {
            responsive: true,
            scales:{
                x:{
                    ticks:{
                        maxRotation:0,
                        minRotation:0
                    }
                }
            }
        }
    });
}

// Hent anmeldelser fra API

function loadReviews() {
    getElement("data-source").textContent = "Henter anmeldelser...";

    fetch(API_URL)
        .then(response => {
            if (!response.ok) {
                throw new Error("Kunne ikke hente anmeldelser");
            }

            return response.json();
        })
        .then(data => {
            if (!Array.isArray(data)) {
                throw new Error("dataformat ikke tilgængelig");
            }

            reviews = data;

            getElement("data-source").textContent =
                "Datakilde: MySQL-database via API.";

            console.log("Antal anmeldelser:", reviews.length);

            createCityFilter();
            renderReviews();

            return true;
        })
        .catch(error => {
            console.error(error);

            reviews = [];

            createCityFilter();
            renderReviews();

            getElement("data-source").textContent =
                "Kunne ikke hente anmeldelser. Kontrollér serverforbindelsen.";

            showTableMessage("Anmeldelserne er midlertidigt utilgængelige.");

            return false;
        })
        .then(function(loaded) {
            if (!loaded) {
                return;
            }

            showBestCafes(reviews);
            showCheapestCafes(reviews);
            showBestCheeses(reviews);
        })
        .catch(error => {
            console.error("Fejl ved visning af diagrammer:", error);
        });
}

// Nulstil siden ved søgning eller filtrering

function resetPage() {
    currentPage = 1;
    renderReviews();
}

// Events

getElement("review-search").addEventListener("input", resetPage);

getElement("city-filter").addEventListener("change", resetPage);

getElement("sort-filter").addEventListener("change", resetPage);

getElement("show-history").addEventListener("change", resetPage);

// Forrige side

getElement("previous-page").addEventListener("click", function() {
    currentPage--;
    renderReviews();
});

// Næste side

getElement("next-page").addEventListener("click", function() {
    currentPage++;
    renderReviews();
});

// Hent data når siden åbnes

loadReviews();
