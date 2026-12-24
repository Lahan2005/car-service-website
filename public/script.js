
const serviceContainer =
    document.getElementById("serviceContainer");

const serviceSelect =
    document.getElementById("serviceSelect");

const bookingForm =
    document.getElementById("bookingForm");

const bookingMessage =
    document.getElementById("bookingMessage");

const bookingDate =
    document.getElementById("bookingDate");

// Set minimum booking date to today
const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

bookingDate.min = localToday;


// Load services from backend
async function loadServices() {

    try {

        const response = await fetch("/api/services");

        if (!response.ok) {
            throw new Error("Unable to load services");
        }

        const services = await response.json();

        serviceContainer.innerHTML = "";
        serviceSelect.innerHTML =
            '<option value="">Select a service</option>';

        services.forEach(service => {

            // Display service card
            const card = document.createElement("div");
            card.className = "service-card";

            const title = document.createElement("h3");
            title.textContent = service.service_name;

            const description = document.createElement("p");
            description.textContent = service.description;

            const price = document.createElement("span");
            price.className = "price";
            price.textContent =
                "LKR " + Number(service.price).toLocaleString("en-LK");

            card.append(title, description, price);
            serviceContainer.appendChild(card);

            // Add service to booking dropdown
            const option = document.createElement("option");

            option.value = service.id;
            option.textContent = service.service_name;

            serviceSelect.appendChild(option);

        });

    } catch (error) {

        serviceContainer.textContent =
            "Unable to load services. Please try again.";

        console.error(error);

    }
}


// Submit booking
bookingForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    bookingMessage.textContent = "Submitting booking...";

    const formData = new FormData(bookingForm);

    const bookingData = Object.fromEntries(formData.entries());

    bookingData.service_id = Number(bookingData.service_id);

    try {

        const response = await fetch("/api/bookings", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bookingData)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        bookingMessage.style.color = "green";

        bookingMessage.textContent =
            result.message +
            " Your booking ID is: " + result.booking_id;

        bookingForm.reset();

        bookingDate.min = localToday;

    } catch (error) {

        bookingMessage.style.color = "red";

        bookingMessage.textContent =
            error.message || "Something went wrong.";

    }

});


// Start website
loadServices();
