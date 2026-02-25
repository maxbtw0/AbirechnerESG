let data = {
    "lk1": [0, 0, 0, 0],
    "lk2": [0, 0, 0, 0],
    "gk1": [0, 0, 0, 0],
    "gk2": [0, 0, 0, 0],
    "gk3": [0, 0, 0, 0],
    "gk4": [0, 0, 0, 0],
    "gk5": [0, 0, 0, 0],
    "gk6": [0, 0, 0, 0],
    "gk7": [0, 0, 0, 0],
    "gk8": [0, 0, 0, 0],
    "gk9": [0, 0, 0, 0]
};
let dataP = {
    "abip": [0, 0, 0, 0],
    "abim": [0, 0, 0, 0],
    "bll": 0
};
const abiTable = {
    823: 1.0,
    805: 1.1,
    787: 1.2,
    769: 1.3,
    751: 1.4,
    733: 1.5,
    715: 1.6,
    697: 1.7,
    679: 1.8,
    661: 1.9,
    643: 2.0,
    625: 2.1,
    607: 2.2,
    589: 2.3,
    571: 2.4,
    553: 2.5,
    535: 2.6,
    517: 2.7,
    499: 2.8,
    481: 2.9,
    463: 3.0,
    445: 3.1,
    427: 3.2,
    409: 3.3,
    391: 3.4,
    373: 3.5,
    355: 3.6,
    337: 3.7,
    319: 3.8,
    301: 3.9,
    300: 4.0,
    0: null
};
const maxGKs = 30;
let isMobile = false;


const logos = document.querySelectorAll("[data-light][data-dark]");
const mq = window.matchMedia("(prefers-color-scheme: dark)");

function setLogo() {
    logos.forEach((logo) => {
        logo.src = mq.matches ? logo.dataset.dark : logo.dataset.light;
    });
}

if (logos.length) {
    setLogo();
    mq.addEventListener("change", setLogo);
}

//Laden aus localStorage 
function loadState() {
    //data laden
    const rawData = localStorage.getItem("data");
    if (rawData) {
        try {
            const parsed = JSON.parse(rawData);
            if (parsed && typeof parsed === "object") {
                for (const key of Object.keys(data)) {
                    if (Array.isArray(parsed[key]) && parsed[key].length === 4) {
                        data[key] = parsed[key].map(v => validateInput(Number(v) || 0));
                    }
                }
            }
        } catch (e) {
        }
    }

    // dataP laden
    const rawDataP = localStorage.getItem("dataP");
    if (rawDataP) {
        try {
            const parsedP = JSON.parse(rawDataP);
            if (parsedP && typeof parsedP === "object") {
                if (Array.isArray(parsedP.abip) && parsedP.abip.length === 4) {
                    dataP.abip = parsedP.abip.map(v => validateInput(Number(v) || 0));
                }
                if (Array.isArray(parsedP.abim) && parsedP.abim.length === 4) {
                    dataP.abim = parsedP.abim.map(v => validateInput(Number(v) || 0));
                }
                dataP.bll = validateInput(Number(parsedP.bll) || 0);
            }
        } catch (e) {
        }
    }
}

// inputs schreiben
function applyStateToInputs() {
    for (const key of Object.keys(data)) {
        const inputs = document.querySelectorAll("." + key);
        inputs.forEach((inp, i) => {
            inp.value = data[key][i] === 0 ? "" : data[key][i];
        });
    }

    for (let i = 0; i < 4; i++) {
        const abipEl = document.getElementById("abip" + (i + 1));
        const abimEl = document.getElementById("abim" + (i + 1));
        if (abipEl) abipEl.value = dataP.abip[i] ?? 0;

        if (abimEl) abimEl.value = (dataP.abim[i] ?? 0) === 0 ? "" : dataP.abim[i];
    }

    const bllEl = document.getElementById("bll");
    if (bllEl) bllEl.value = dataP.bll === 0 ? "" : dataP.bll;
}




function validateInput(input) {
    if (input < 0) input = 0;
    else if (input > 15) input = 15;
    return input;
}

function calcGrade(points) {
    const keys = Object.keys(abiTable);
    keys.sort((a, b) => parseInt(b) - parseInt(a));
    for (const min of keys) {
        if (points >= min) {
            return abiTable[min];
        }
    }
}

function calculate() {
    let countGKs = 0;
    let countLKs = 0;
    let gesamt = 0;
    let countUnterpunktungAbi = 0;
    // LK und GK Berechnung
    for (const key of Object.keys(data)) {
        document.querySelectorAll("." + key).forEach((input, index) => {
            if (input.value !== "") {
                const num = validateInput(Number(input.value)) || 0;
                data[key][index] = num;
                input.value = num;
                if (!key.startsWith("lk")) countGKs += 1;
                if (key.startsWith("lk") && input.value > 0) countLKs += 1;
            } else {
                data[key][index] = 0; // alten Wert löschen
                if (key.startsWith("lk")) input.value = 0;
            }

            let sum = data[key].reduce((a, b) => a + b, 0);
            if (key.startsWith("lk")) sum *= 2;
            document.getElementById(key + "Gesamt").textContent = sum;
        });

    };


    // Gesamtsumme Qualifikationsphase

    for (const [key, list] of Object.entries(data)) {
        for (const value of list) {
            if (key.startsWith("lk")) {
                gesamt += (Number(value) * 2);
            }
            else {
                gesamt += Number(value);
            };

        }
    };
    document.getElementById("gkanzahl").textContent = String(countGKs) + "/" + String(maxGKs) + " GKs"
    if (countGKs > maxGKs) {
        document.getElementById("gkanzahl").style.borderColor = "#ff5f5f"
    }
    else if (countGKs == maxGKs) {
        document.getElementById("gkanzahl").style.borderColor = "var(--accent)"
    }
    else {
        document.getElementById("gkanzahl").style.borderColor = "var(--text-weich)"
    }
    document.getElementById("QualiEndeRaw").textContent = gesamt;
    gesamt = Math.round((gesamt * 40) / 46);
    document.getElementById("QualiEndeFinal").textContent = gesamt;


    // Abiturprüfungen Berechnung
    let bllValue = document.getElementById("bll").value;
    document.getElementById("bll").value = validateInput(bllValue) || "";
    let wichtungAbi = 5;
    if (bllValue != "") {
        wichtungAbi = 4;
    }
    else {
        wichtungAbi = 5;
    }
    dataP["bll"] = validateInput(bllValue) || 0;
    bllValue = (validateInput(bllValue) || 0) * wichtungAbi;
    document.getElementById("Abip5").textContent = bllValue;
    //console.log(wichtungAbi);

    document.querySelectorAll(".wichtungabip").forEach((element) => {
        element.textContent = wichtungAbi;
    });
    let abiGes = Number(dataP["bll"]) * wichtungAbi;
    for (let i = 0; i < 4; i++) {
        let abipValue = document.getElementById("abip" + (i + 1)).value;
        let abimValue = document.getElementById("abim" + (i + 1)).value;
        if (abimValue != "") {
            let abipNum = validateInput(Number(abipValue)) || 0;
            let abimNum = validateInput(Number(abimValue)) || 0;
            document.getElementById("abip" + (i + 1)).value = abipNum;
            document.getElementById("abim" + (i + 1)).value = abimNum;
            dataP["abip"][i] = abipNum;
            dataP["abim"][i] = abimNum;
            let gesAbii = Math.round((((abipNum * 2) + abimNum) / 3) * wichtungAbi);
            document.getElementById("Abip" + (i + 1)).textContent = gesAbii;
            abiGes += Number(gesAbii);
            if (Number(abipNum) < 5) {
                countUnterpunktungAbi += 1;
            }
        }
        else {
            let abipNum = validateInput(Number(abipValue)) || 0;
            document.getElementById("abip" + (i + 1)).value = abipNum;
            dataP["abip"][i] = abipNum;
            dataP["abim"][i] = 0;
            let gesAbii = (abipNum) * wichtungAbi;
            document.getElementById("Abip" + (i + 1)).textContent = gesAbii;
            abiGes += Number(gesAbii);
             if (Number(abipNum) < 5) {
                countUnterpunktungAbi += 1;
            }
        }
    }
    //console.log(abiGes);
    //console.log(countUnterpunktungAbi)
    //display Abischnitt
    document.getElementById("AbiGes").textContent = abiGes;

    const final = abiGes + Number(gesamt);
    document.getElementById("Endpunktzahl").textContent = final;
    const finalGrade = calcGrade(final);
    const errors = [];
    if (countGKs > maxGKs) errors.push("zu viele GKs");
    if (countGKs < maxGKs) errors.push("zu wenig GKs");
    if (countLKs < 8)      errors.push("zu wenig LKs");
    if (gesamt < 200)      errors.push("zu wenig Punkte in Quali");
    if (abiGes < 100)      errors.push("zu wenig Punkte im Abi");
    if (countUnterpunktungAbi > 1) errors.push(">1 mal <5pt im Abi");
    
    if (finalGrade != null && errors.length == 0) {
        document.getElementById("Notenschnitt").textContent = finalGrade;
    }
    else {
        document.getElementById("Notenschnitt").textContent = String(errors[0]);
    }
    


    //localstorage
    localStorage.setItem("data", JSON.stringify(data));
    localStorage.setItem("dataP", JSON.stringify(dataP));
}
function reset() {

    localStorage.removeItem("dataP");
    localStorage.removeItem("data");
    for (const key of Object.keys(data)) {
        data[key] = [0, 0, 0, 0];
    }
    dataP.abip = [0, 0, 0, 0];
    dataP.abim = [0, 0, 0, 0];
    dataP.bll = 0;

    applyStateToInputs();
    calculate();
}
function buildTable() {
    let vorher = 0;
    const notenTabelle = document.getElementById("notentabelle");

    const entries = Object.entries(abiTable)
        .map(([k, v]) => [Number(k), v])
        .filter(([k]) => k !== 0)
        .sort((a, b) => b[0] - a[0]);

    for (const [key, value] of entries) {
        //console.log(key, value);
        const td1 = document.createElement("td");
        const td2 = document.createElement("td");
        const td3 = document.createElement("td");
        const td4 = document.createElement("td");
        const tr = document.createElement("tr");
        td4.textContent = value;
        td3.textContent = key;
        td1.textContent = vorher;
        if (value == 1) {
            td1.textContent = 900;
            tr.append(td1, td2, td3, td4);
            notenTabelle.append(tr);
            vorher = key - 1;
        }
        else if (value == 4) {
            td1.textContent = "";
            tr.append(td1, td2, td3, td4);
            notenTabelle.append(tr);
        }
        else {
            tr.append(td1, td2, td3, td4);
            notenTabelle.append(tr);
            vorher = key - 1;
        }
    };
};
function resizeHandler() {
    if (window.innerWidth < 900 && isMobile == false) {
        isMobile = true;
        document.querySelectorAll(".gkText").forEach((text, index) => {
            text.textContent = String(index + 1) + ". GK";
        });
        document.querySelectorAll(".lkText").forEach((text, index) => {
            text.textContent = String(index + 1) + ". LK";
        });
    }
    else if (window.innerWidth >= 900 && isMobile == true) {
        isMobile = false;
        document.querySelectorAll(".gkText").forEach((text, index) => {
            text.textContent = String(index + 1) + ". Grundkurs";
        });
        document.querySelectorAll(".lkText").forEach((text, index) => {
            text.textContent = String(index + 1) + ". Leistungskurs";
        });
    }
};

window.addEventListener("resize", resizeHandler);
// --- Start ---
resizeHandler();
loadState();
applyStateToInputs();
calculate();
addEventListener("input", calculate);
buildTable();
