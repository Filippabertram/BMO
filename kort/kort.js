
// Opret Google Maps
function initMap() {

    const map = new google.maps.Map(
        document.getElementById("map"), {
            center: {
                lat: 55.6761,
                lng: 12.5683
            },
            zoom: 11,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true
        }
    );

    // Opret popup
    const popup = new google.maps.InfoWindow({
        maxWidth: 350
    });

    // Integrer søgefeltet i Google Maps
    const searchContainer =
        document.getElementById("search-container");

    map.controls[
        google.maps.ControlPosition.TOP_LEFT
        ].push(searchContainer);

    // Hent lokationer fra JSON
    fetch("BMO.json")
        .then(response => response.json())
        .then(data => {
            map.data.addGeoJson(data);

            console.log("Antal lokationer:", data.features.length);
        })
        .catch(error => {
            console.log("Fejl ved indlæsning:", error);
        });




// Vis originale BMO-ikoner
    map.data.setStyle(function(feature) {

        const ikon = feature.getProperty("icon");

        if (!ikon) {
            return {
                clickable: true
            };
        }
        return {
            clickable: true,
            icon: {
                url: ikon,
                scaledSize: new google.maps.Size(35, 35),
                anchor: new google.maps.Point(17, 35)
            }
        };
    });



    // Åbn popup ved klik på markør
    map.data.addListener("click", function(event) {

        const navn = event.feature.getProperty("name");
        const beskrivelse =
            event.feature.getProperty("description");

        const position = event.feature.getGeometry().get();

        const lat = position.lat();
        const lng = position.lng();

        // Link til Google Maps
        const mapsLink =
            "https://www.google.com/maps/search/?api=1&query="
            + lat + "," + lng;

        // Opret indhold til popup
        const content = document.createElement("div");
        content.className = "map-popup";

        const overskrift = document.createElement("h3");
        overskrift.textContent = navn;

        const tekst = document.createElement("p");
        tekst.textContent = (beskrivelse || "")
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<[^>]*>/g, "");

        const link = document.createElement("a");
        link.href = mapsLink;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "google-maps-button";
        link.textContent = "Åbn i Google Maps ↗";

        content.append(overskrift, tekst, link);

        // Vis popup på kortet
        popup.setContent(content);
        popup.setPosition(position);
        popup.open(map);
    });

    // Luk popup ved klik på kortet
    map.addListener("click", function() {
        popup.close();
    });

    // Søgefunktion
    const searchInput =
        document.getElementById("map-search");

    const searchButton =
        document.getElementById("search-map");

    function searchPlaces() {

        popup.close();

        const search =
            searchInput.value.toLowerCase().trim();

        const bounds = new google.maps.LatLngBounds();

        let antal = 0;
        let position;

        map.data.forEach(function(feature) {

            const navn =
                (feature.getProperty("name") || "")
                    .toLowerCase();

            const beskrivelse =
                (feature.getProperty("description") || "")
                    .toLowerCase();

            if (navn.includes(search) ||
                beskrivelse.includes(search)) {

                map.data.overrideStyle(feature, {
                    visible: true
                });

                position = feature.getGeometry().get();

                bounds.extend(position);

                antal++;

            } else {

                map.data.overrideStyle(feature, {
                    visible: false
                });
            }
        });

        if (antal === 1) {

            map.setCenter(position);
            map.setZoom(16);

        } else if (antal > 1) {

            map.fitBounds(bounds);

        } else {

            alert("Ingen bagerier matcher din søgning.");
        }
    }

    // Søg ved klik på knap
    searchButton.addEventListener("click", searchPlaces);

    // Søg ved tryk på Enter
    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            searchPlaces();
        }
    });

    // Vis alle steder igen, når søgefeltet tømmes
    searchInput.addEventListener("input", function() {

        if (searchInput.value === "") {
            searchPlaces();
        }
    });
}
