
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

require("dotenv").config({
    path: __dirname + "/.env"
});

// opret Express-server
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Forbind til MySQL

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: true
});


// Test databaseforbindelsen
connection.connect(function (error) {

    if (error) {
        console.error("Ikke forbundet til MySQL:", error.message);
        return;
    }

    console.log("Oprettet forbindelse til MySQL!");
    console.log("Forbundet til databasen");

    // Start kun serveren, hvis databasen er forbundet
    app.listen(port, "127.0.0.1", function () {
        console.log("Server kører på http://localhost:" + port);
    });

});

// Første API-endpoint test
app.get("/", function (req, res) {

    res.send("BMO API virker!");

});

// Hent alle anmeldelser fra MySQL
app.get("/api/reviews", function (req, res) {

    const sql = `
        SELECT
            reviews.review_id,
            locations.location_name,
            cities.city_name,
            reviews.bread,
            reviews.butter,
            reviews.cheese,
            reviews.coffee,
            reviews.sweet,
            reviews.bmo_score,
            reviews.kit_score,
            cheese_types.cheese_name,
            reviews.bmo_price,
            reviews.kit_price,
            reviews.visit_date,
            reviews.is_newest,
            reviews.instagram_url

        FROM reviews

                 JOIN locations
                      ON reviews.location_id = locations.location_id

                 JOIN cities
                      ON locations.city_id = cities.city_id

                 JOIN cheese_types
                           ON reviews.cheese_id = cheese_types.cheese_id

        ORDER BY reviews.bmo_score DESC
    `;

    connection.query(sql, function (error, results) {

        if (error) {
            console.error(error);

            return res.status(500).json({
                message: "Kan ikke hente anmeldelser"
            });
        }

        res.json(results);

    });

});
