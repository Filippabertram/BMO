const bread = document.getElementById("bread");
const cheese = document.getElementById("cheese");
const butter = document.getElementById("butter");

const breadValue = document.getElementById("bread-value");
const cheeseValue = document.getElementById("cheese-value");
const butterValue = document.getElementById("butter-value");

const bmoScore = document.getElementById("bmo-score");

function updateValues() {

    // Opdater karaktererne ved sliderne
    breadValue.textContent = bread.value;
    cheeseValue.textContent = cheese.value;
    butterValue.textContent = butter.value;

    // Konverter tekst til tal
    const b = Number(bread.value);
    const o = Number(cheese.value);
    const s = Number(butter.value);

    // Beregn vægtet gennemsnit
    const weightedAverage = (3 * b + 2 * o + s) / 6;

    // Find højeste og laveste karakter
    const highest = Math.max(b, o, s);
    const lowest = Math.min(b, o, s);

    // Beregn strafpoint
    const penalty = (highest - lowest) / 12;

    // Beregn den endelige BMO-score
    const score = weightedAverage - penalty;

    // Vis resultatet
    bmoScore.textContent = (
        Math.round((score + Number.EPSILON) * 10) / 10
    ).toFixed(1);
}

bread.addEventListener("input", updateValues);
cheese.addEventListener("input", updateValues);
butter.addEventListener("input", updateValues);

updateValues();