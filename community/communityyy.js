const express = require("express");
const mysql = require("mysql2");

const app = express();

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sunshine12345",
    database: "bolle_med_ost"
});

connection.connect((err) => {
    if (err) {
        console.error("Fejl ved forbindelse:", err.message);
        return;
    }

    console.log("Forbundet til MySQL!");

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Chart.js Bar Chart'
                }
            }
        },
    };










    app.listen(3000, () => {
        console.log("Server kører på port 3000");
    });
});