const startButton = document.getElementById("start-button");
const stopButton = document.getElementById("stop-button");
const statusElement = document.getElementById("status");
const transcriptElement = document.getElementById("transcript");
const errorElement = document.getElementById("error");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
    startButton.disabled = true;

    statusElement.textContent = "Prepoznavanje govora nije dostupno.";
    errorElement.textContent =
        "Ovaj preglednik ne podržava potrebno prepoznavanje govora.";
} else {
    const recognition = new SpeechRecognition();

    recognition.lang = "hr-HR";
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = "";

    function renderTranscript(interimText = "") {
        transcriptElement.textContent = "";

        const finalSpan = document.createElement("span");
        finalSpan.className = "final";
        finalSpan.textContent = finalTranscript;

        const interimSpan = document.createElement("span");
        interimSpan.className = "interim";
        interimSpan.textContent = interimText;

        transcriptElement.append(finalSpan, interimSpan);
    }

    startButton.addEventListener("click", () => {
        errorElement.textContent = "";

        if (!finalTranscript) {
            transcriptElement.textContent = "";
        }

        startButton.disabled = true;
        statusElement.textContent = "Pokretanje slušanja...";

        try {
            recognition.start();
        } catch (error) {
            startButton.disabled = false;
            statusElement.textContent = "Slušanje nije pokrenuto.";
            errorElement.textContent =
                "Pokretanje nije uspjelo. Pokušajte ponovno.";

            console.error(error);
        }
    });

    recognition.onstart = () => {
        statusElement.textContent = "Slušanje je uključeno.";
        stopButton.disabled = false;
    };

    recognition.onresult = (event) => {
        let interimTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const text = result[0].transcript;

            if (result.isFinal) {
                finalTranscript += text.trim() + " ";
            } else {
                interimTranscript += text;
            }
        }

        renderTranscript(interimTranscript);
    };

    stopButton.addEventListener("click", () => {
        stopButton.disabled = true;
        statusElement.textContent = "Zaustavljanje slušanja...";

        recognition.stop();
    });

    recognition.onerror = (event) => {
        const errorMessages = {
            "not-allowed":
                "Pristup mikrofonu nije dopušten. Provjerite dopuštenja preglednika.",
            "audio-capture":
                "Mikrofon nije dostupan. Provjerite je li spojen i dopušten.",
            "no-speech":
                "Govor nije prepoznat. Ponovno pokrenite slušanje i pokušajte govoriti.",
            "network":
                "Došlo je do mrežne pogreške. Provjerite internetsku vezu.",
            "language-not-supported":
                "Odabrani servis ne podržava hrvatski jezik.",
            "service-not-allowed":
                "Preglednik ili sustav ne dopušta korištenje servisa za prepoznavanje.",
            "aborted":
                "Prepoznavanje govora je prekinuto."
        };

        errorElement.textContent =
            errorMessages[event.error] ||
            `Prepoznavanje nije uspjelo. Oznaka pogreške: ${event.error}`;

        console.error("Speech recognition error:", event.error);
    };

    recognition.onend = () => {
        renderTranscript();

        startButton.disabled = false;
        stopButton.disabled = true;

        statusElement.textContent = errorElement.textContent
            ? "Slušanje je završeno zbog pogreške."
            : "Slušanje je zaustavljeno.";
    };
}