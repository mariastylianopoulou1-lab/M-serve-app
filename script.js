document.addEventListener("DOMContentLoaded", function () {
// ΕΛΕΓΧΟΣ ΕΓΚΥΡΟΤΗΤΑΣ ΤΗΛΕΦΩΝΟΥ

const phoneInput = document.getElementById("phone");

if (phoneInput) {
    phoneInput.addEventListener("blur", function () {

        if (phoneInput.value.length > 0 && phoneInput.value.length < 10) {
            alert("Μη έγκυρος αριθμός τηλεφώνου. Πρέπει να περιλαμβάνει ακριβώς 10 ψηφία.");
            phoneInput.focus();
        }

    });
}


// ΑΝΑΖΗΤΗΣΗ ΥΠΗΡΕΣΙΩΝ

const serviceSearch = document.getElementById("service-search");
const serviceSuggestions = document.getElementById("service-suggestions");

if (serviceSearch && serviceSuggestions) {

    const services = [
        "Προληπτική συντήρηση",
        "Επισκευές",
        "Τεχνική διάγνωση"
    ];

    serviceSearch.addEventListener("input", function () {

        const query = serviceSearch.value.trim().toLocaleLowerCase("el");

        serviceSuggestions.innerHTML = "";

        if (query.length === 0) {
            serviceSuggestions.hidden = true;
            return;
        }

        const matches = services.filter(service =>
            service.toLocaleLowerCase("el").includes(query)
        );

        if (matches.length === 0) {
            serviceSuggestions.hidden = true;
            return;
        }

        matches.forEach(service => {

            const suggestion = document.createElement("button");

            suggestion.type = "button";
            suggestion.className = "service-suggestion";
            suggestion.textContent = service;

            suggestion.addEventListener("click", function () {

                serviceSearch.value = service;
                serviceSuggestions.hidden = true;

                const cards = document.querySelectorAll(".services-detail-card");

                cards.forEach(card => {
                    const title = card.querySelector("h2");

                    if (title && title.textContent.trim().toLocaleLowerCase("el") === service.toLocaleLowerCase("el")) {
                        card.scrollIntoView({
                            behavior: "smooth",
                            block: "center"
                        });
                    }
                });

            });

            serviceSuggestions.appendChild(suggestion);

        });

        serviceSuggestions.hidden = false;
    });
}    
// ΜΕΤΡΗΤΗΣ ΧΑΡΑΚΤΗΡΩΝ ΠΕΡΙΓΡΑΦΗΣ

const problemInput = document.getElementById("problem");
const problemCount = document.getElementById("problem-count");

if (problemInput && problemCount) {

    problemInput.addEventListener("input", function () {
        problemCount.textContent = problemInput.value.length;
    });

}

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }

    const pages = document.querySelectorAll(".page");
    const pageButtons = document.querySelectorAll("[data-page]");
    const navItems = document.querySelectorAll(".nav-item");
let currentPage = "home";
let pageHistory = [];    
let serviceMap = null;
    let point1 = null;
    let point2 = null;
let searchMarker = null;

    // ΔΗΜΙΟΥΡΓΙΑ ΧΑΡΤΗ
    function initializeMap() {

        if (serviceMap) {
            return;
        }

        if (typeof L === "undefined") {
            console.error("Δεν φορτώθηκε η βιβλιοθήκη Leaflet.");
            return;
        }

        serviceMap = L.map("service-map").setView([37.9838, 23.7275], 13);

    L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
).addTo(serviceMap);

        // ΣΗΜΕΙΟ 1
        point1 = L.marker([37.9900, 23.7300]).addTo(serviceMap);

       point1.bindPopup(
    `<strong>Σημείο Τεχνικής Υποστήριξης 1</strong>
    <br>Αθήνα
    <br><br>
    <button onclick="openDirections(point1)">
        Οδηγίες
    </button>`
);
        // ΣΗΜΕΙΟ 2
        point2 = L.marker([37.9750, 23.7150]).addTo(serviceMap);

       point2.bindPopup(
    `<strong>Σημείο Τεχνικής Υποστήριξης 2</strong>
    <br>Αθήνα
    <br><br>
    <button onclick="openDirections(point2)">
        Οδηγίες
    </button>`
);

  } 
    // ΕΣΤΙΑΣΗ ΣΕ ΣΗΜΕΙΟ ΤΟΥ ΧΑΡΤΗ
    function focusOnPoint(marker) {

        if (!marker || !serviceMap) {
            return;
        }

        serviceMap.invalidateSize();

       console.log("Μπαίνω στην εστίαση:", marker);

serviceMap.setView(marker.getLatLng(), 16);

console.log("Έγινε setView");

marker.openPopup();

console.log("Άνοιξε το popup");
    }
// ΟΔΗΓΙΕΣ ΠΡΟΣ ΤΟ ΣΗΜΕΙΟ ΕΞΥΠΗΡΕΤΗΣΗΣ

function openDirections(marker) {

    if (!marker) {
        return;
    }

    if (!navigator.geolocation) {
        alert("Η συσκευή σας δεν υποστηρίζει εντοπισμό τοποθεσίας.");
        return;
    }

    navigator.geolocation.getCurrentPosition(

        function (position) {

            const startLat = position.coords.latitude;
            const startLng = position.coords.longitude;

            const destination = marker.getLatLng();

            const route =
                `${startLat},${startLng};${destination.lat},${destination.lng}`;

            const url =
                "https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route="
                + encodeURIComponent(route);

            window.open(url, "_blank", "noopener");

        },

        function () {
            alert("Δεν ήταν δυνατή η πρόσβαση στην τοποθεσία σας. Ελέγξτε τις άδειες τοποθεσίας.");
        }

    );
}
// ΑΝΑΖΗΤΗΣΗ ΔΙΕΥΘΥΝΣΗΣ

async function searchAddress() {

    const addressInput = document.getElementById("address-search");

    if (!addressInput) return;

    const address = addressInput.value.trim();

    if (!address) {
        alert("Παρακαλώ πληκτρολογήστε μια διεύθυνση.");
        return;
    }

    initializeMap();

    if (!serviceMap) {
        alert("Ο χάρτης δεν είναι διαθέσιμος.");
        return;
    }

    try {

        // Πρώτη προσπάθεια: αναζήτηση ολόκληρης της διεύθυνσης
        let url =
            "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=gr&q="
            + encodeURIComponent(address);

        let response = await fetch(url);

        if (!response.ok) {
            throw new Error("Σφάλμα αναζήτησης.");
        }

        let results = await response.json();

        // Δεύτερη προσπάθεια: δομημένη αναζήτηση
        if (results.length === 0) {

            const parts = address.split(",").map(part => part.trim());

            const structuredParams = new URLSearchParams({
    format: "jsonv2",
    limit: "5",
    countrycodes: "gr",
    street: parts[0] || "",
    city: parts[2] || parts[1] || "Αθήνα",
    country: "Ελλάδα"
});

            url =
                "https://nominatim.openstreetmap.org/search?"
                + structuredParams.toString();

            response = await fetch(url);

            if (!response.ok) {
                throw new Error("Σφάλμα αναζήτησης.");
            }

            results = await response.json();
        }

        if (results.length === 0) {
            alert("Δεν βρέθηκε η συγκεκριμένη διεύθυνση.");
            return;
        }

        const location = results[0];

        const latitude = Number(location.lat);
        const longitude = Number(location.lon);

        serviceMap.invalidateSize();

        serviceMap.setView([latitude, longitude], 16);

        if (searchMarker) {
            serviceMap.removeLayer(searchMarker);
        }

        searchMarker = L.marker([latitude, longitude])
            .addTo(serviceMap);

        const popupContent = document.createElement("div");
        popupContent.textContent = location.display_name;

        searchMarker.bindPopup(popupContent).openPopup();

    } catch (error) {

        console.error("Σφάλμα αναζήτησης:", error);

        alert("Παρουσιάστηκε πρόβλημα κατά την αναζήτηση. Δοκιμάστε ξανά.");

    }
}

       // ΣΥΝΔΕΣΗ ΣΗΜΕΙΩΝ ΜΕ ΤΟΝ ΧΑΡΤΗ

    const mapPointsContainer = document.querySelector(".map-points");

    if (mapPointsContainer) {

        mapPointsContainer.addEventListener("click", function (event) {

    const clickedPoint = event.target.closest(".map-point");

    if (!clickedPoint) {
        return;
    }
// ΕΛΕΓΧΟΣ ΚΟΥΜΠΙΟΥ ΟΔΗΓΙΩΝ

const directionsButton = event.target.closest("[data-directions]");

if (directionsButton) {

    initializeMap();

    const pointNumber = directionsButton.getAttribute("data-directions");

    if (pointNumber === "1") {
        openDirections(point1);
    }

    if (pointNumber === "2") {
        openDirections(point2);
    }

    return;
}

    console.log("Το click καταγράφηκε:", clickedPoint.id);

    initializeMap();

    console.log("serviceMap:", serviceMap);
    console.log("point1:", point1);
    console.log("point2:", point2);

    if (clickedPoint.id === "map-point-1") {
        focusOnPoint(point1);
    }

    if (clickedPoint.id === "map-point-2") {
        focusOnPoint(point2);
    }

});
}

    // ΕΜΦΑΝΙΣΗ ΟΘΟΝΗΣ
    function showPage(pageName) {
if (pageName !== currentPage) {
    pageHistory.push(currentPage);
    currentPage = pageName;
}
console.log("Επιλέχθηκε οθόνη:", pageName);

        pages.forEach(function (page) {
            page.hidden = true;
        });

        const selectedPage = document.getElementById("page-" + pageName);

        if (selectedPage) {
            selectedPage.hidden = false;
        }

        navItems.forEach(function (item) {
            item.classList.remove("active");
        });

        const activeNavItem = document.querySelector(
            '.nav-item[data-page="' + pageName + '"]'
        );

        if (activeNavItem) {
            activeNavItem.classList.add("active");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }

        // ΟΤΑΝ ΑΝΟΙΓΕΙ Ο ΧΑΡΤΗΣ
        if (pageName === "map") {

    initializeMap();

    if (serviceMap) {

        setTimeout(function () {
            serviceMap.invalidateSize();
        }, 200);
    }

    console.log("Ο χάρτης άνοιξε");
}
}
// ΚΟΥΜΠΙ ΕΠΙΣΤΡΟΦΗΣ
const backButtons = document.querySelectorAll("[data-back]");

backButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        if (pageHistory.length > 0) {
            const previousPage = pageHistory.pop();
            currentPage = previousPage;
            showPage(previousPage);
        }

    });
});
// ΚΟΥΜΠΙ ΑΝΑΖΗΤΗΣΗΣ ΔΙΕΥΘΥΝΣΗΣ
const searchButton = document.getElementById("search-address-btn");

const addressInput = document.getElementById("address-search");

if (searchButton) {

    searchButton.addEventListener("click", searchAddress);

}

if (addressInput) {

    addressInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            searchAddress();
        }

    });

}
    // ΠΛΟΗΓΗΣΗ
    pageButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const pageName = button.getAttribute("data-page");

            showPage(pageName);
        });
    });

    // ΥΠΟΒΟΛΗ ΑΙΤΗΜΑΤΟΣ
    const submitButton = document.getElementById("submitRequest");
if (submitButton) {
    submitButton.addEventListener("click", function () {

        const equipment = document.getElementById("equipment");
        const problem = document.getElementById("problem");
        const name = document.getElementById("name");
        const email = document.getElementById("email");
        const phone = document.getElementById("phone");

        const priority = document.querySelector(
            'input[name="priority"]:checked'
        );

        const fields = [equipment, problem, name, email, phone];

        for (const field of fields) {
            if (!field.checkValidity()) {
                field.reportValidity();
                return;
            }
        }

        if (!priority) {
            alert("Παρακαλώ επιλέξτε προτεραιότητα.");
            return;
        }

        // Δημιουργία σύνοψης
        const priorityNames = {
            low: "Χαμηλή",
            medium: "Μεσαία",
            high: "Υψηλή"
        };

        document.getElementById("confirmation-summary").innerHTML = `
            <strong>Εξοπλισμός:</strong> ${equipment.value}<br>
            <strong>Πρόβλημα:</strong> ${problem.value}<br>
            <strong>Προτεραιότητα:</strong> ${priorityNames[priority.value]}<br>
            <strong>Ονοματεπώνυμο:</strong> ${name.value}<br>
            <strong>Email:</strong> ${email.value}<br>
            <strong>Τηλέφωνο:</strong> ${phone.value}
        `;

        document.getElementById("confirmation-modal").hidden = false;

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    });
}

// ΚΟΥΜΠΙΑ ΕΠΙΒΕΒΑΙΩΣΗΣ
const confirmationModal = document.getElementById("confirmation-modal");
const confirmButton = document.getElementById("confirm-submission");
const cancelButton = document.getElementById("cancel-confirmation");

// Τελική επιβεβαίωση
if (confirmButton) {
    confirmButton.addEventListener("click", function () {

        confirmationModal.hidden = true;

        const message = document.getElementById("request-message");
        message.hidden = false;

        submitButton.disabled = true;
        submitButton.textContent = "ΤΟ ΑΙΤΗΜΑ ΥΠΟΒΛΗΘΗΚΕ";

        message.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}

// Ακύρωση επιβεβαίωσης
if (cancelButton) {
    cancelButton.addEventListener("click", function () {
        confirmationModal.hidden = true;
    });
}
});