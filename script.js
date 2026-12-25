


/* 1. SELECT HTML ELEMENTS */

// DNA input and buttons
const dnaInput = document.getElementById("dna-sequence");

const analyzeBtn = document.getElementById("analyze-btn");
const sampleBtn = document.getElementById("sample-btn");
const clearBtn = document.getElementById("clear-btn");

const message = document.getElementById("message");
const inputLength = document.getElementById("input-length");

// Dashboard
const totalBases = document.getElementById("total-bases");
const uniqueBases = document.getElementById("unique-bases");
const sequenceLength = document.getElementById("sequence-length");

const gcContent = document.getElementById("gc-content");
const atContent = document.getElementById("at-content");

// Nucleotide counts
const countA = document.getElementById("count-a");
const countT = document.getElementById("count-t");
const countG = document.getElementById("count-g");
const countC = document.getElementById("count-c");

// DNA tools
const complementBtn = document.getElementById("complement-btn");
const transcribeBtn = document.getElementById("transcribe-btn");
const translateBtn = document.getElementById("translate-btn");

const complementOutput = document.getElementById("complement-output");
const rnaOutput = document.getElementById("rna-output");
const proteinOutput = document.getElementById("protein-output");

// Transcription animation
const transcriptionStatus =
    document.getElementById("transcription-status");

const transcriptionSteps =
    document.getElementById("transcription-steps");

// Advanced analysis
const gcChartBtn = document.getElementById("gc-chart-btn");
const codonBtn = document.getElementById("codon-btn");
const orfBtn = document.getElementById("orf-btn");

const codonTable = document.getElementById("codon-table");
const codonSummary = document.getElementById("codon-summary");

const orfTable = document.getElementById("orf-table");
const orfSummary = document.getElementById("orf-summary");

// Download buttons
const downloadTxt = document.getElementById("download-txt");
const downloadCsv = document.getElementById("download-csv");


/* 2. PROJECT DATA */

let currentSequence = "";
let analysisResults = null;

let transcriptionInterval = null;


/* 3. STANDARD GENETIC CODE */

const geneticCode = {

    TTT: "F", TTC: "F",
    TTA: "L", TTG: "L",

    TCT: "S", TCC: "S",
    TCA: "S", TCG: "S",

    TAT: "Y", TAC: "Y",
    TAA: "*", TAG: "*",

    TGT: "C", TGC: "C",
    TGA: "*", TGG: "W",

    CTT: "L", CTC: "L",
    CTA: "L", CTG: "L",

    CCT: "P", CCC: "P",
    CCA: "P", CCG: "P",

    CAT: "H", CAC: "H",
    CAA: "Q", CAG: "Q",

    CGT: "R", CGC: "R",
    CGA: "R", CGG: "R",

    ATT: "I", ATC: "I",
    ATA: "I", ATG: "M",

    ACT: "T", ACC: "T",
    ACA: "T", ACG: "T",

    AAT: "N", AAC: "N",
    AAA: "K", AAG: "K",

    AGT: "S", AGC: "S",
    AGA: "R", AGG: "R",

    GTT: "V", GTC: "V",
    GTA: "V", GTG: "V",

    GCT: "A", GCC: "A",
    GCA: "A", GCG: "A",

    GAT: "D", GAC: "D",
    GAA: "E", GAG: "E",

    GGT: "G", GGC: "G",
    GGA: "G", GGG: "G"

};


/* 4. GET DNA SEQUENCE */

function getDNASequence() {

    return dnaInput.value
        .toUpperCase()
        .replace(/\s+/g, "");

}


/* 5. DISPLAY MESSAGE */

function showMessage(text, type = "") {

    message.textContent = text;

    message.className = "note message";

    if (type) {
        message.classList.add(type);
    }

}


/* 6. INPUT LENGTH COUNTER */
dnaInput.addEventListener("input", function () {

    const sequence = getDNASequence();

    console.log("Current DNA:", sequence);

    inputLength.textContent =
        `${sequence.length} nucleotides`;

});



/* 7. RESET RESULTS */

function resetResults() {

    currentSequence = "";
    analysisResults = null;

    clearInterval(transcriptionInterval);

    totalBases.textContent = "--";
    uniqueBases.textContent = "-- / 4";
    sequenceLength.textContent = "-- nt";

    gcContent.textContent = "-- %";
    atContent.textContent = "-- %";

    countA.textContent = "---";
    countT.textContent = "---";
    countG.textContent = "---";
    countC.textContent = "---";

    complementOutput.value = "";
    rnaOutput.value = "";
    proteinOutput.value = "";

    // Reset transcription animation
    if (transcriptionSteps) {
        transcriptionSteps.innerHTML = "";
    }

    if (transcriptionStatus) {
        transcriptionStatus.textContent =
            "Ready to start transcription...";
    }

    transcribeBtn.disabled = false;

    // Reset GC chart
    const canvas = document.getElementById("gc-chart");

    if (canvas) {

        const context = canvas.getContext("2d");

        context.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

    }

    document.getElementById("chart-message").textContent =
        "GC visualization will appear here after analysis.";

    codonSummary.textContent =
        "Codon analysis results will appear here.";

    orfSummary.textContent =
        "ORF results will appear here.";

    codonTable.innerHTML =
        '<tr><td colspan="3">No analysis performed yet.</td></tr>';

    orfTable.innerHTML =
        '<tr><td colspan="6">No ORFs detected yet.</td></tr>';

}


/* 8. DNA SEQUENCE VALIDATION */

function validateDNA(sequence) {

    if (sequence.length === 0) {

        return {
            valid: false,
            error: "Please enter a DNA sequence."
        };

    }

    const invalidBases = sequence.match(/[^ATGC]/g);

    if (invalidBases) {

        const uniqueInvalidBases = [...new Set(invalidBases)];

        return {
            valid: false,
            error:
                "Invalid characters detected: " +
                uniqueInvalidBases.join(", ")
        };

    }

    return {
        valid: true,
        error: ""
    };

}


/* 9. DNA SEQUENCE ANALYSIS */

function analyzeDNA(sequence) {

    const count = {
        A: 0,
        T: 0,
        G: 0,
        C: 0
    };

    for (const base of sequence) {
        count[base]++;
    }

    const total = sequence.length;

    const unique = Object.values(count)
        .filter(value => value > 0).length;

    const gc = count.G + count.C;
    const at = count.A + count.T;

    const gcPercentage = (gc / total) * 100;
    const atPercentage = (at / total) * 100;

    return {
        count,
        total,
        unique,
        gc,
        at,
        gcPercentage,
        atPercentage
    };

}


/* 10. DISPLAY DASHBOARD RESULTS */

function displayResults(results) {

    totalBases.textContent = results.total;

    uniqueBases.textContent =
        `${results.unique} / 4`;

    sequenceLength.textContent =
        `${results.total} nt`;

    gcContent.textContent =
        `${results.gcPercentage.toFixed(2)} %`;

    atContent.textContent =
        `${results.atPercentage.toFixed(2)} %`;

    countA.textContent = results.count.A;
    countT.textContent = results.count.T;
    countG.textContent = results.count.G;
    countC.textContent = results.count.C;

}


/* 11. ANALYZE BUTTON */

analyzeBtn.addEventListener("click", function () {

    const sequence = getDNASequence();

    const validation = validateDNA(sequence);

    if (!validation.valid) {
        resetResults();
        showMessage(validation.error, "error");
        return;
    }

    currentSequence = sequence;

    analysisResults = analyzeDNA(sequence);

    displayResults(analysisResults);

    showMessage(
        "DNA sequence analyzed successfully!",
        "success"
    );

});


/* 12. LOAD SAMPLE DNA */
sampleBtn.addEventListener("click", function () {

    dnaInput.value =
        "ATGTTTGGTCGTCTGAAACATCTGATTAAAGATGGTCCGTCTACTTGGGCTTATCAACATTGT";

    resetAnimation();

    inputLength.textContent =
        `${getDNASequence().length} nucleotides`;

    showMessage(
        "Sample DNA sequence loaded successfully. Click Analyze Sequence.",
        "success"
    );

});






/* 13. CLEAR SEQUENCE */

clearBtn.addEventListener("click", function () {

    dnaInput.value = "";

    resetAnimation();  // ADD HERE

});


/* 14. CHECK ANALYZED SEQUENCE */

function requireAnalyzedSequence() {

    if (!currentSequence || !analysisResults) {

        showMessage(
            "Please analyze a valid DNA sequence first.",
            "error"
        );

        return false;

    }

    return true;

}


/* 15. COMPLEMENTARY DNA */

function getComplement(sequence) {

    const pairing = {
        A: "T",
        T: "A",
        G: "C",
        C: "G"
    };

    return [...sequence]
        .map(base => pairing[base])
        .join("");

}


complementBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const complement = getComplement(currentSequence);

    complementOutput.value = complement;

});


/* 16. DNA TRANSCRIPTION */

function transcribeDNA(sequence) {

    // Coding DNA strand: replace T with U
    return sequence.replace(/T/g, "U");

}


/* 17. TRANSCRIPTION ANIMATION */

function animateTranscription(rnaSequence) {

    // Check that the animation HTML exists
    if (!transcriptionStatus || !transcriptionSteps) {

        console.error(
            "Transcription animation HTML elements are missing."
        );

        return;

    }

    // Stop any previous animation
    clearInterval(transcriptionInterval);

    // Clear previous animation
    transcriptionSteps.innerHTML = "";

    // Display starting message
    transcriptionStatus.textContent =
        "Transcription in progress...";

    // Disable transcription button
    transcribeBtn.disabled = true;

    let index = 0;

    transcriptionInterval = setInterval(function () {

        // Check if all RNA bases are displayed
        if (index >= rnaSequence.length) {

            clearInterval(transcriptionInterval);

            transcriptionStatus.textContent =
                "Transcription completed!";

            transcribeBtn.disabled = false;

            return;

        }

        // Create a new RNA nucleotide
        const base = document.createElement("span");

        base.className = "rna-base";

        base.textContent = rnaSequence[index];

        // Add nucleotide to animation area
        transcriptionSteps.appendChild(base);

        index++;

    }, 250);

}


/* TRANSCRIBE BUTTON */

transcribeBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const rna = transcribeDNA(currentSequence);

    // Display complete RNA sequence
    rnaOutput.value = rna;

    // Start animation
    animateTranscription(rna);

});


/* 18. PROTEIN TRANSLATION */


function translateRNA(rna, frame = 0) {

    let protein = "";

    // Find the first AUG in the selected reading frame.
    let startPosition = -1;

    for (let i = frame; i + 2 < rna.length; i += 3) {
        if (rna.substring(i, i + 3) === "AUG") {
            startPosition = i;
            break;
        }
    }

    if (startPosition === -1) return "";

    // Translate from AUG until the first stop codon.
    for (let i = startPosition; i + 2 < rna.length; i += 3) {

        const codon = rna.substring(i, i + 3);
        const dnaCodon = codon.replace(/U/g, "T");
        const aminoAcid = geneticCode[dnaCodon];

        if (!aminoAcid || aminoAcid === "*") break;

        protein += aminoAcid;
    }

    return protein;
}

translateBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const rna = transcribeDNA(currentSequence);

    const frame = Number(
        document.getElementById("reading-frame").value
    );

    const protein = translateRNA(rna, frame);

    proteinOutput.value = protein ||
        "No complete start-to-stop ORF found.";

});



/* 19. GC CONTENT PROFILE */

function calculateGCProfile(sequence, windowSize) {

    const profile = [];

    for (
        let i = 0;
        i + windowSize <= sequence.length;
        i += windowSize
    ) {

        const window =
            sequence.substring(i, i + windowSize);

        const gcCount =
            (window.match(/[GC]/g) || []).length;

        const percentage =
            (gcCount / window.length) * 100;

        profile.push({
            position: i + 1,
            percentage
        });

    }

    const remainder = sequence.length % windowSize;

    if (remainder > 0) {

        const start = sequence.length - remainder;

        const lastWindow = sequence.substring(start);

        const gcCount =
            (lastWindow.match(/[GC]/g) || []).length;

        profile.push({
            position: start + 1,
            percentage:
                (gcCount / lastWindow.length) * 100
        });

    }

    return profile;

}


/* 20. DRAW GC CHART */

function drawGCChart(profile) {

    const canvas = document.getElementById("gc-chart");

    const context = canvas.getContext("2d");

    const width = canvas.clientWidth || 600;
    const height = 210;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    context.clearRect(0, 0, width, height);

    const left = 42;
    const right = 12;
    const top = 15;
    const bottom = 32;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    context.font = "11px Arial";
    context.textAlign = "right";

    // Horizontal grid lines
    for (let value = 0; value <= 100; value += 25) {

        const y =
            top + chartHeight -
            (value / 100) * chartHeight;

        context.beginPath();

        context.strokeStyle = "#dcebe5";

        context.moveTo(left, y);
        context.lineTo(width - right, y);

        context.stroke();

        context.fillStyle = "#607b7c";

        context.fillText(
            `${value}%`,
            left - 7,
            y + 4
        );

    }

    if (profile.length === 0) return;

    const step =
        profile.length > 1
            ? chartWidth / (profile.length - 1)
            : 0;

    // Draw GC profile line
    context.beginPath();

    profile.forEach((item, index) => {

        const x = left + index * step;

        const y =
            top + chartHeight -
            (item.percentage / 100) * chartHeight;

        if (index === 0) {
            context.moveTo(x, y);
        } else {
            context.lineTo(x, y);
        }

    });

    context.strokeStyle = "#07896c";
    context.lineWidth = 2.5;

    context.stroke();

    // Draw data points
    profile.forEach((item, index) => {

        const x = left + index * step;

        const y =
            top + chartHeight -
            (item.percentage / 100) * chartHeight;

        context.beginPath();

        context.arc(x, y, 3, 0, Math.PI * 2);

        context.fillStyle = "#07896c";

        context.fill();

    });

    // X-axis label
    context.textAlign = "center";
    context.fillStyle = "#607b7c";

    context.fillText(
        "Sequence window",
        left + chartWidth / 2,
        height - 5
    );

}


/* GC CHART BUTTON */

gcChartBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const windowSize = Number(
        document.getElementById("window-size").value
    );

    if (
        !Number.isInteger(windowSize) ||
        windowSize < 5
    ) {

        showMessage(
            "Window size must be an integer of at least 5.",
            "error"
        );

        return;

    }

    const profile = calculateGCProfile(
        currentSequence,
        windowSize
    );

    drawGCChart(profile);

    document.getElementById("chart-message").textContent =
        `${profile.length} sequence windows analyzed.`;

});


/* 21. CODON ANALYSIS */

function analyzeCodons(sequence, frame) {

    const counts = {};

    for (
        let i = frame;
        i + 2 < sequence.length;
        i += 3
    ) {

        const codon = sequence.substring(i, i + 3);

        counts[codon] = (counts[codon] || 0) + 1;

    }

    return counts;

}


codonBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const frame = Number(
        document.getElementById("codon-frame").value
    );

    const counts = analyzeCodons(
        currentSequence,
        frame
    );

    codonTable.innerHTML = "";

    const codons = Object.keys(counts).sort();

    if (codons.length === 0) {

        codonTable.innerHTML =
            '<tr><td colspan="3">No complete codons found.</td></tr>';

        codonSummary.textContent =
            "No complete codons were available in this reading frame.";

        return;

    }

    for (const codon of codons) {

        const row = document.createElement("tr");

        const aminoAcid = geneticCode[codon];

        const aminoName =
            aminoAcid === "*"
                ? "Stop"
                : aminoAcid;

        const values = [
            codon,
            counts[codon],
            aminoName
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        codonTable.appendChild(row);

    }

    const totalCodons = Object.values(counts)
        .reduce((sum, value) => sum + value, 0);

    codonSummary.textContent =
        `${totalCodons} complete codons identified in reading frame ${frame + 1}.`;

});


/* 22. REVERSE COMPLEMENT */

function reverseComplement(sequence) {

    return getComplement(sequence)
        .split("")
        .reverse()
        .join("");

}


/* 23. ORF DETECTION */

function findORFs(sequence, strandName) {

    const stopCodons = ["TAA", "TAG", "TGA"];

    const results = [];

    for (let frame = 0; frame < 3; frame++) {

        for (
            let i = frame;
            i + 2 < sequence.length;
            i += 3
        ) {

            if (sequence.substring(i, i + 3) !== "ATG") {
                continue;
            }

            for (
                let j = i + 3;
                j + 2 < sequence.length;
                j += 3
            ) {

                const codon = sequence.substring(j, j + 3);

                if (!stopCodons.includes(codon)) {
                    continue;
                }

                const orfSequence =
                    sequence.substring(i, j + 3);

                const protein = translateRNA(
                    transcribeDNA(orfSequence)
                );

                results.push({

                    strand: strandName,
                    frame: frame + 1,
                    start: i + 1,
                    end: j + 3,
                    length: orfSequence.length,
                    protein

                });

                break;

            }

        }

    }

    return results;

}


/* ORF BUTTON */

orfBtn.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const strandChoice =
        document.getElementById("orf-strand").value;

    let results = [];

    // Forward strand
    if (
        strandChoice === "forward" ||
        strandChoice === "both"
    ) {

        results.push(
            ...findORFs(currentSequence, "+")
        );

    }

    // Reverse strand
    if (
        strandChoice === "reverse" ||
        strandChoice === "both"
    ) {

        const reverse = reverseComplement(currentSequence);

        const reverseResults = findORFs(reverse, "-");

        // Convert coordinates to original sequence
        reverseResults.forEach(item => {

            const oldStart = item.start;
            const oldEnd = item.end;

            item.start =
                currentSequence.length - oldEnd + 1;

            item.end =
                currentSequence.length - oldStart + 1;

        });

        results.push(...reverseResults);

    }

    orfTable.innerHTML = "";

    if (results.length === 0) {

        orfTable.innerHTML =
            '<tr><td colspan="6">No candidate ORFs found.</td></tr>';

        orfSummary.textContent =
            "No ORFs containing an ATG start codon and an in-frame stop codon were detected.";

        return;

    }

    results.forEach(item => {

        const row = document.createElement("tr");

        const values = [
            item.strand,
            item.frame,
            item.start,
            item.end,
            item.length,
            item.protein
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        orfTable.appendChild(row);

    });

    orfSummary.textContent =
        `${results.length} candidate ORFs identified. Coordinates are 1-based on the original input sequence.`;

});


/* 24. COPY RESULTS */

document.querySelectorAll("[data-copy]")
    .forEach(button => {

        button.addEventListener("click", async function () {

            const targetId =
                button.getAttribute("data-copy");

            const target =
                document.getElementById(targetId);

            if (!target || !target.value) {

                showMessage(
                    "No result available to copy.",
                    "error"
                );

                return;

            }

            try {

                await navigator.clipboard.writeText(
                    target.value
                );

                showMessage(
                    "Result copied successfully!",
                    "success"
                );

            } catch (error) {

                target.select();

                showMessage(
                    "Select the result and copy it manually.",
                    "error"
                );

            }

        });

    });


/* 25. DOWNLOAD TEXT REPORT */

downloadTxt.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const report = `DNA SEQUENCE ANALYZER REPORT

DNA Sequence:
${currentSequence}

Total Nucleotides:
${analysisResults.total}

Unique Base Types:
${analysisResults.unique}

Adenine (A):
${analysisResults.count.A}

Thymine (T):
${analysisResults.count.T}

Guanine (G):
${analysisResults.count.G}

Cytosine (C):
${analysisResults.count.C}

GC Content:
${analysisResults.gcPercentage.toFixed(2)}%

AT Content:
${analysisResults.atPercentage.toFixed(2)}%

Generated by DNA Sequence Analyzer.
`;

    downloadFile(
        report,
        "DNA_Analysis_Report.txt",
        "text/plain"
    );

});


/* 26. DOWNLOAD CSV REPORT */

downloadCsv.addEventListener("click", function () {

    if (!requireAnalyzedSequence()) return;

    const csv = [

        ["Nucleotide", "Count"],

        ["Adenine (A)", analysisResults.count.A],

        ["Thymine (T)", analysisResults.count.T],

        ["Guanine (G)", analysisResults.count.G],

        ["Cytosine (C)", analysisResults.count.C],

        ["Total", analysisResults.total],

        ["GC Content (%)",
            analysisResults.gcPercentage.toFixed(2)],

        ["AT Content (%)",
            analysisResults.atPercentage.toFixed(2)]

    ];

    const csvContent = csv
        .map(row => row.join(","))
        .join("\n");

    downloadFile(
        csvContent,
        "DNA_Analysis_Counts.csv",
        "text/csv"
    );

});


/* 27. DOWNLOAD FILE FUNCTION */

function downloadFile(content, filename, type) {

    const blob = new Blob(
        [content],
        { type: type }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

}


/* 28. INITIAL WEBSITE STATE */

resetResults();

inputLength.textContent = "0 nucleotides";

showMessage(
    "Enter a DNA sequence to begin your analysis."
);

console.log(
    "DNA Sequence Analyzer initialized successfully."
);


/* ==========================================
   DYNAMIC PROTEIN TRANSLATION ANIMATION
   Uses the existing geneticCode object
========================================== */

let translatedCodons = [];
let currentIndex = 0;
let animationTimer = null;
let isPlaying = false;
let translationPrepared = false;


// Three-letter amino acid names for animation display
const aminoAcidNames = {
    F: "Phe", L: "Leu", I: "Ile", M: "Met",
    V: "Val", S: "Ser", P: "Pro", T: "Thr",
    A: "Ala", Y: "Tyr", H: "His", Q: "Gln",
    N: "Asn", K: "Lys", D: "Asp", E: "Glu",
    C: "Cys", W: "Trp", R: "Arg", G: "Gly"
};


// Get current DNA sequence
function getAnimationDNA() {

    const dna = dnaInput.value
        .toUpperCase()
        .replace(/\s+/g, "");

    if (!dna || !/^[ATGC]+$/.test(dna)) {
        throw new Error("Enter a valid DNA sequence.");
    }

    return dna;
}


// Prepare codons from the actual DNA input
function prepareTranslationAnimation() {

    const dna = getAnimationDNA();

    console.log("DNA received:", dna);

    const rna = dna.replace(/T/g, "U");

    console.log("RNA generated:", rna);

    // ADD THESE TWO LINES
    console.log("DNA LENGTH:", dna.length);
    console.log("RNA LENGTH:", rna.length);

    const frame = Number(
        document.getElementById("reading-frame").value
    );

    translatedCodons = [];
    currentIndex = 0;


    // Find the first AUG in the selected reading frame
    let startPosition = -1;

    for (let i = frame; i + 2 < rna.length; i += 3) {

        if (rna.substring(i, i + 3) === "AUG") {
            startPosition = i;
            break;
        }
    }

    if (startPosition === -1) {
        throw new Error("No AUG start codon found in this reading frame.");
    }

    
   // Generate codons from start to stop

for (let i = startPosition; i + 2 < rna.length; i += 3) {

    const codon = rna.substring(i, i + 3);

    const dnaCodon = codon.replace(/U/g, "T");

    const aminoAcid = geneticCode[dnaCodon];

    if (aminoAcid === undefined) {
        throw new Error("Unknown codon: " + codon);
    }

    // Add codon, including stop codon
    translatedCodons.push({
        codon: codon,
        aminoAcid: aminoAcid
    });

    console.log("Codon:", codon, "Amino acid:", aminoAcid);

    // Stop after adding the stop codon
    if (aminoAcid === "*") {
        console.log("STOP CODON FOUND:", codon);
        break;
    }
}

    translationPrepared = true;

    displayAnimationCodons();

    document.getElementById("protein-chain").innerHTML = "";

    document.getElementById("animation-result").textContent = "";

    document.getElementById("translation-status").textContent =
        "Translation prepared. Starting from AUG.";
}


// Display actual codons
function displayAnimationCodons() {

    const container =
        document.getElementById("mrna-codons");

    container.innerHTML = "";

    translatedCodons.forEach((item, index) => {

        const span = document.createElement("span");

        span.className = "codon";
        span.textContent = item.codon;
        span.dataset.index = index;

        container.appendChild(span);
    });
}


// Animate translation
function translateAnimationStep() {

    if (!isPlaying) return;

    if (currentIndex >= translatedCodons.length) {
        finishAnimation();
        return;
    }

    const item = translatedCodons[currentIndex];

    const codonElements =
        document.querySelectorAll("#mrna-codons .codon");

    codonElements.forEach((element, index) => {
        element.classList.toggle("active", index === currentIndex);
    });

    const status =
        document.getElementById("translation-status");

    const protein =
        document.getElementById("protein-chain");

    document.querySelector(".ribosome")
        ?.classList.add("moving");

    // Stop codon: do not add it to the protein.
    if (item.aminoAcid === "*") {

    status.textContent =
        "🛑 STOP CODON: " + item.codon + " detected!";

    const stopElement = document.createElement("span");

    stopElement.className = "stop-codon";
    stopElement.textContent = "STOP";

    stopElement.title = item.codon + " - Stop codon";

    document.getElementById("animation-result")
        .appendChild(stopElement);

    currentIndex++;

    finishAnimation();
    return;
}

    // Convert one-letter amino acid code to three-letter name.
   const aminoName = aminoAcidNames[item.aminoAcid];

if (!aminoName) {
    status.textContent =
        "Unknown amino acid code: " + item.aminoAcid;

    finishAnimation();
    return;
}

const aminoElement = document.createElement("span");

aminoElement.className = "amino-acid";
aminoElement.textContent = aminoName;

aminoElement.title =
    item.codon + " → " + aminoName;

protein.appendChild(aminoElement);

status.textContent =
    item.codon + " → " + aminoName;

currentIndex++;

animationTimer = setTimeout(
    translateAnimationStep,
    1000
);
}


// Start or resume

function startAnimation() {

    if (isPlaying) return;

    try {

        // Prepare fresh codons before starting
        prepareTranslationAnimation();

        if (translatedCodons.length === 0) {
            document.getElementById("translation-status").textContent =
                "No amino acids found. Check your DNA sequence.";
            return;
        }

        if (currentIndex >= translatedCodons.length) {
            document.getElementById("translation-status").textContent =
                "Translation finished. Click Reset to play again.";
            return;
        }

        isPlaying = true;

        translateAnimationStep();

    } catch (error) {

        document.getElementById("translation-status").textContent =
            error.message;

        console.error("Animation error:", error);

    }
}


// Pause
function pauseAnimation() {

    clearTimeout(animationTimer);

    isPlaying = false;

    document.querySelector(".ribosome")
        ?.classList.remove("moving");

    document.getElementById("translation-status").textContent =
        "Animation paused. Click Start to resume.";
}


// Finish
function finishAnimation() {

    clearTimeout(animationTimer);

    isPlaying = false;

    document.querySelector(".ribosome")
        ?.classList.remove("moving");

    const count = document.querySelectorAll(
        "#protein-chain .amino-acid"
    ).length;

    document.getElementById("animation-result").textContent =
        "Translation completed! Amino acids formed: " + count;

    document.getElementById("translation-status").textContent =
        "Translation completed!";
}


// Reset
function resetAnimation() {

    clearTimeout(animationTimer);

    isPlaying = false;
    currentIndex = 0;
    translatedCodons = [];
    translationPrepared = false;

    document.getElementById("mrna-codons").innerHTML = "";

    document.getElementById("protein-chain").innerHTML =
        '<span class="empty-chain">Amino acids will appear here...</span>';

    document.getElementById("translation-status").textContent =
        "Ready to translate...";

    document.getElementById("animation-result").textContent = "";

    document.querySelector(".ribosome")
        ?.classList.remove("moving");
}


// Animation buttons
document.getElementById("start-animation")
    .addEventListener("click", startAnimation);

document.getElementById("pause-animation")
    .addEventListener("click", pauseAnimation);

document.getElementById("reset-animation")
    .addEventListener("click", resetAnimation);


// Clear animation when DNA input changes
dnaInput.addEventListener("input", resetAnimation);

document.getElementById("reading-frame")
    .addEventListener("change", resetAnimation);


console.log("DNA INPUT ELEMENT:", dnaInput);

dnaInput.addEventListener("input", function () {

    console.log("Manual typing detected!");

    console.log("Typed DNA:", dnaInput.value);

});