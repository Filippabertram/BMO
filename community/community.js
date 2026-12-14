
const suggestionForm = document.querySelector("#suggestionForm");

suggestionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.querySelector("#bakeryName").value;
    const city = document.querySelector("#city").value;
    const description = document.querySelector("#description").value;

    const suggestion = {
        name: name,
        city: city,
        description: description
    };

    console.log("Nyt BMO-forslag:", suggestion);

    document.querySelector("#successMessage").textContent =
        "Tak for dit forslag! Vi glæder os til at prøve stedet.";

    suggestionForm.reset();

});

