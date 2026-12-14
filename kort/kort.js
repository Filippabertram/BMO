
// Opret Google Maps
function initMap() {
    const startPosition = {
        lat: 55.6761,
        lng: 12.5683
    };

    const map = new google.maps.Map(document.getElementById("map"), {
        center: startPosition,
        zoom: 11,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        gestureHandling: "cooperative",
        zoomControl: true
    });

    const popup = new google.maps.InfoWindow({
        maxWidth: 350
    });

    // Hent elementer fra HTML
    const searchContainer = document.getElementById("search-container");
    const searchInput = document.getElementById("map-search");
    const searchButton = document.getElementById("search-map");
    const searchResults = document.getElementById("search-results");

    map.controls[google.maps.ControlPosition.TOP_LEFT].push(searchContainer);

    const places = [];

    // Gruppering af markører
    const clusterer = new markerClusterer.MarkerClusterer({
        map: map,
        markers: [],
        algorithmOptions: {
            maxZoom: 15,
            radius: 60
        },
        renderer: {
            render: function(cluster) {
                return new google.maps.Marker({
                    position: cluster.position,
                    icon: {
                        path: google.maps.SymbolPath.CIRCLE,
                        fillColor: "#ff6136",
                        fillOpacity: 0.9,
                        strokeColor: "white",
                        strokeWeight: 3,
                        scale: 22
                    },
                    label: {
                        text: String(cluster.count),
                        color: "white",
                        fontSize: "15px",
                        fontWeight: "bold"
                    },
                    zIndex: 1000 + cluster.count
                });
            }
        }
    });

    // Hent bagerier fra JSON
    fetch("BMO.json")
        .then(response => {
            if (!response.ok) {
                throw new Error("JSON kunne ikke indlæses");
            }

            return response.json();
        })
        .then(data => {
            data.features.forEach(function(feature) {
                const properties = feature.properties;
                const coordinates = feature.geometry.coordinates;

                const position = {
                    lat: coordinates[1],
                    lng: coordinates[0]
                };

                const marker = new google.maps.Marker({
                    position: position,
                    title: properties.name
                });

                if (properties.icon) {
                    marker.setIcon({
                        url: properties.icon,
                        scaledSize: new google.maps.Size(35, 35),
                        anchor: new google.maps.Point(17, 35)
                    });
                }

                const description = properties.description || "";
                const details = getPlaceDetails(description);

                const place = {
                    name: properties.name || "",
                    description: description,
                    icon: properties.icon,
                    position: position,
                    marker: marker,
                    rating: details.rating,
                    area: details.area
                };

                places.push(place);

                marker.addListener("click", function() {
                    openPopup(place);
                });
            });

            showPlaces(places);

            console.log("Antal lokationer:", places.length);
        })
        .catch(error => {
            console.log("Fejl:", error);
        });


    // Find område og bedømmelse
    function getPlaceDetails(description) {
        const firstLine = description.split(/<br\s*\/?>|\n/i)[0];
        const ratingMatch = firstLine.match(/(\d+(?:[,.]\d+)?)\s*\/\s*6\b/);

        let rating = "–";
        let area = "";

        if (ratingMatch) {
            rating = "★ " + ratingMatch[1] + "/6";
        }

        const comma = firstLine.indexOf(",");


        if (comma !== -1) {
            area = firstLine.substring(comma + 1).trim();

            if (area.includes(";")) {
                area = area.split(";")[0];
            }

            if (area.includes("|")) {
                area = area.split("|")[0];
            }

            if (area.includes("(")) {
                area = area.split("(")[0];
            }

            area = area.trim();
        }


        return {
            rating: rating,
            area: area
        };
    }


    // Vis markører
    function showPlaces(matches) {
        const markers = [];

        matches.forEach(function(place) {
            markers.push(place.marker);
        });

        clusterer.clearMarkers();
        clusterer.addMarkers(markers);
    }


    // Vis anmeldelse
    function openPopup(place) {
        const content = document.createElement("div");
        content.className = "map-popup";

        const title = document.createElement("h3");
        title.textContent = place.name;

        const text = document.createElement("p");
        text.textContent = place.description
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<[^>]*>/g, "");

        const link = document.createElement("a");
        link.href = "https://www.google.com/maps/search/?api=1&query="
            + place.position.lat + "," + place.position.lng;

        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "google-maps-button";
        link.textContent = "Åbn i Google Maps ↗";

        content.append(title, text, link);

        popup.setContent(content);
        popup.setPosition(place.position);
        popup.open(map);
    }



// Alternative stavemåder
    function normalizeSearch(text) {
        text = text.toLowerCase();

        text = text.replaceAll("kbh", "københavn");
        text = text.replaceAll("copenhagen", "københavn");
        text = text.replaceAll("århus", "aarhus");

        return text.trim();
    }


    // Find bagerier
    function findPlaces(search) {
        const matches = [];
        search = normalizeSearch(search);

        places.forEach(function(place) {
            const name = normalizeSearch(place.name);
            const area = normalizeSearch(place.area);

            if (name.includes(search) || area.includes(search)) {
                matches.push(place);
            }
        });

        matches.sort(function(a, b) {
            return a.name.localeCompare(b.name, "da");
        });

        return matches;
    }


    // Zoom ind på et bageri
    function zoomToPlace(place) {
        map.setCenter(place.position);
        map.setZoom(17);
        openPopup(place);
    }


    // Vis besked
    function showMessage(message) {
        const text = document.createElement("p");
        text.className = "Intet resultat";
        text.textContent = message;

        searchResults.appendChild(text);
    }


    // Vis søgeforslag
    function liveSearch() {
        searchResults.replaceChildren();

        const search = searchInput.value.trim();

        if (search === "") {
            resetMap();
            return;
        }

        const matches = findPlaces(search);

        const count = document.createElement("p");
        count.className = "search-count";
        count.textContent = matches.length + " steder fundet";

        searchResults.appendChild(count);

        matches.forEach(function(place) {
            const result = document.createElement("button");
            result.type = "button";
            result.className = "search-result";

            const image = document.createElement("img");
            image.alt = "";

            if (place.icon) {
                image.src = place.icon;
            }

            const info = document.createElement("div");
            info.className = "search-result-info";

            const title = document.createElement("h3");
            title.textContent = place.name;

            const area = document.createElement("p");
            area.textContent = place.area;

            const rating = document.createElement("span");
            rating.className = "search-rating";
            rating.textContent = place.rating;

            info.append(title, area);
            result.append(image, info, rating);

            result.addEventListener("click", function() {
                showPlaces(places);

                searchInput.value = place.name;
                searchResults.replaceChildren();

                zoomToPlace(place);
            });

            searchResults.appendChild(result);
        });

        if (matches.length === 0) {
            showMessage("Ingen steder fundet.");
        }
    }


    // Søg med søgeknappen
    function searchPlaces() {
        popup.close();
        searchResults.replaceChildren();

        const search = searchInput.value.trim();

        if (search === "") {
            resetMap();
            return;
        }

        const matches = findPlaces(search);

        if (matches.length === 0) {
            showMessage("Ingen steder fundet.");
        } else {
            showPlaces(matches);

            if (matches.length === 1) {
                zoomToPlace(matches[0]);
            } else {
                const bounds = new google.maps.LatLngBounds();

                matches.forEach(function(place) {
                    bounds.extend(place.position);
                });

                map.fitBounds(bounds);
            }
        }
    }


    // Nulstil kortet
    function resetMap() {
        popup.close();
        searchResults.replaceChildren();

        showPlaces(places);

        map.setCenter(startPosition);
        map.setZoom(11);
    }


    // Events
    searchInput.addEventListener("input", liveSearch);

    searchButton.addEventListener("click", searchPlaces);

    searchInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            searchPlaces();
        }
    });

    map.addListener("click", function() {
        popup.close();
        searchResults.replaceChildren();
    });
}
