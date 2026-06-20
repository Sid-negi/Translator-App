/**
 * PolyGlot - Language Translator
 * Vanilla JavaScript App Logic
 */

// Language list supported by the application
const languages = {
    "auto": "Auto Detect",
    "en": "English",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "hi": "Hindi",
    "ar": "Arabic",
    "zh-CN": "Chinese (Simplified)",
    "zh-TW": "Chinese (Traditional)",
    "ja": "Japanese",
    "ko": "Korean",
    "ru": "Russian",
    "nl": "Dutch",
    "tr": "Turkish",
    "pl": "Polish",
    "sv": "Swedish",
    "vi": "Vietnamese",
    "el": "Greek",
    "he": "Hebrew",
    "th": "Thai",
    "id": "Indonesian",
    "ms": "Malay",
    "uk": "Ukrainian",
    "no": "Norwegian",
    "fi": "Finnish",
    "da": "Danish",
    "cs": "Czech",
    "hu": "Hungarian",
    "ro": "Romanian"
};

// Map ISO-639-1 language codes to Speech Synthesis locales
const langSpeechMap = {
    "en": "en-US",
    "es": "es-ES",
    "fr": "fr-FR",
    "de": "de-DE",
    "it": "it-IT",
    "pt": "pt-PT",
    "hi": "hi-IN",
    "ar": "ar-SA",
    "zh-CN": "zh-CN",
    "zh-TW": "zh-TW",
    "ja": "ja-JP",
    "ko": "ko-KR",
    "ru": "ru-RU",
    "nl": "nl-NL",
    "tr": "tr-TR",
    "pl": "pl-PL",
    "sv": "sv-SE",
    "vi": "vi-VN",
    "el": "el-GR",
    "he": "he-IL",
    "th": "th-TH",
    "id": "id-ID",
    "ms": "ms-MY",
    "uk": "uk-UA",
    "no": "no-NO",
    "fi": "fi-FI",
    "da": "da-DK",
    "cs": "cs-CZ",
    "hu": "hu-HU",
    "ro": "ro-RO"
};

// DOM Elements
const sourceLangSelect = document.getElementById("source-lang");
const targetLangSelect = document.getElementById("target-lang");
const sourceTextarea = document.getElementById("source-text");
const targetTextarea = document.getElementById("target-text");
const clearBtn = document.getElementById("clear-text");
const swapBtn = document.getElementById("swap-languages");
const translateBtn = document.getElementById("translate-btn");
const charCountSpan = document.getElementById("char-count");
const loader = document.getElementById("loader");
const toast = document.getElementById("toast");

// Action Buttons
const sourceSpeakBtn = document.getElementById("source-speak");
const sourceCopyBtn = document.getElementById("source-copy");
const targetSpeakBtn = document.getElementById("target-speak");
const targetCopyBtn = document.getElementById("target-copy");

// State Variables
let translationTimeout = null;
let detectedSourceLang = null;
let activeUtterance = null;

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
    populateLanguageSelects();
    setupEventListeners();
    updateButtonStates();
});

// Populate Language Dropdowns
function populateLanguageSelects() {
    Object.entries(languages).forEach(([code, name]) => {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = name;
        if (code === "auto") {
            option.selected = true;
        }
        sourceLangSelect.appendChild(option);
    });

    Object.entries(languages).forEach(([code, name]) => {
        if (code === "auto") return;
        const option = document.createElement("option");
        option.value = code;
        option.textContent = name;
        if (code === "es") {
            option.selected = true;
        }
        targetLangSelect.appendChild(option);
    });
}

// Setup Event Listeners
function setupEventListeners() {
    sourceTextarea.addEventListener("input", () => {
        const text = sourceTextarea.value.trim();
        charCountSpan.textContent = sourceTextarea.value.length;
        
        if (translationTimeout) clearTimeout(translationTimeout);
        
        if (text === "") {
            targetTextarea.value = "";
            detectedSourceLang = null;
            updateButtonStates();
            return;
        }

        translationTimeout = setTimeout(() => {
            performTranslation();
        }, 800);
    });

    clearBtn.addEventListener("click", () => {
        sourceTextarea.value = "";
        targetTextarea.value = "";
        charCountSpan.textContent = "0";
        detectedSourceLang = null;
        updateButtonStates();
        sourceTextarea.focus();
    });

    swapBtn.addEventListener("click", () => {
        const sourceVal = sourceLangSelect.value;
        const targetVal = targetLangSelect.value;
        
        if (sourceVal === "auto") {
            if (detectedSourceLang && detectedSourceLang !== targetVal) {
                sourceLangSelect.value = targetVal;
                targetLangSelect.value = detectedSourceLang;
            } else {
                const fallbackLang = targetVal === "en" ? "es" : "en";
                sourceLangSelect.value = targetVal;
                targetLangSelect.value = fallbackLang;
            }
        } else {
            sourceLangSelect.value = targetVal;
            targetLangSelect.value = sourceVal;
        }

        const sourceText = sourceTextarea.value;
        const targetText = targetTextarea.value;
        sourceTextarea.value = targetText;
        targetTextarea.value = sourceText;
        charCountSpan.textContent = sourceTextarea.value.length;

        updateButtonStates();
        
        if (sourceTextarea.value.trim() !== "") {
            performTranslation();
        }
    });

    sourceLangSelect.addEventListener("change", () => {
        if (sourceTextarea.value.trim() !== "") performTranslation();
    });

    targetLangSelect.addEventListener("change", () => {
        if (sourceTextarea.value.trim() !== "") performTranslation();
    });

    translateBtn.addEventListener("click", () => {
        if (translationTimeout) clearTimeout(translationTimeout);
        performTranslation();
    });

    sourceCopyBtn.addEventListener("click", () => copyToClipboard(sourceTextarea.value, sourceCopyBtn));
    targetCopyBtn.addEventListener("click", () => copyToClipboard(targetTextarea.value, targetCopyBtn));

    sourceSpeakBtn.addEventListener("click", () => {
        const langCode = sourceLangSelect.value === "auto" ? (detectedSourceLang || "en") : sourceLangSelect.value;
        speakText(sourceTextarea.value, langCode, sourceSpeakBtn);
    });
    
    targetSpeakBtn.addEventListener("click", () => {
        speakText(targetTextarea.value, targetLangSelect.value, targetSpeakBtn);
    });
}

function updateButtonStates() {
    const hasSourceText = sourceTextarea.value.trim() !== "";
    const hasTargetText = targetTextarea.value.trim() !== "";

    targetCopyBtn.disabled = !hasTargetText;
    targetSpeakBtn.disabled = !hasTargetText;
    sourceCopyBtn.disabled = !hasSourceText;
    sourceSpeakBtn.disabled = !hasSourceText;
}

// ---------- Translation Engines ----------

// 1. Google Translate (unofficial, but very accurate)
async function translateWithGoogle(text, source, target) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${source}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Google Translate failed: ${response.status}`);
    const data = await response.json();
    // data structure: [ [ [translated, original, ...] ], ... ]
    if (Array.isArray(data) && data[0] && data[0][0]) {
        // Concatenate all segments if multiple sentences
        let fullTranslation = data[0].map(segment => segment[0]).join('');
        // If source was auto, the detected language is in data[2] (optional)
        if (source === "auto" && data[2]) {
            detectedSourceLang = data[2];
        }
        return fullTranslation;
    }
    throw new Error("Unexpected Google Translate response");
}

// 2. LibreTranslate (free, but often rate-limited)
async function translateWithLibre(text, source, target) {
    const body = {
        q: text,
        source: source,
        target: target,
        format: "text"
    };
    const res = await fetch(`https://libretranslate.de/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(`LibreTranslate HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.translatedText) {
        return data.translatedText;
    }
    throw new Error("LibreTranslate no translation");
}

// 3. MyMemory (last resort, with quality filter)
async function translateWithMyMemory(text, source, target) {
    const langPair = `${source}|${target}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const data = await res.json();
    let candidate = null;
    if (data.responseData && data.responseData.translatedText) {
        candidate = data.responseData.translatedText;
    }
    if (!candidate) throw new Error("MyMemory no translation");
    // Quality check: if translation is identical or contains too many original words, reject
    if (candidate === text) throw new Error("MyMemory returned identical text");
    const originalWords = text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const candidateLower = candidate.toLowerCase();
    let matchCount = 0;
    for (const word of originalWords) {
        if (candidateLower.includes(word)) matchCount++;
    }
    if (originalWords.length > 0 && matchCount / originalWords.length > 0.5) {
        throw new Error("MyMemory translation suspicious (too many original words)");
    }
    return candidate;
}

// ---------- Main Translation Flow ----------
async function performTranslation() {
    const text = sourceTextarea.value.trim();
    if (text === "") {
        targetTextarea.value = "";
        updateButtonStates();
        return;
    }

    const sourceLang = sourceLangSelect.value;
    const targetLang = targetLangSelect.value;

    loader.classList.add("active");
    loader.setAttribute("aria-hidden", "false");

    // Determine actual source language (if auto)
    let actualSource = sourceLang;
    if (sourceLang === "auto") {
        // Try to detect with LibreTranslate (fast and free)
        try {
            const detectRes = await fetch(`https://libretranslate.de/detect`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ q: text })
            });
            if (detectRes.ok) {
                const det = await detectRes.json();
                if (Array.isArray(det) && det.length > 0 && det[0].language) {
                    detectedSourceLang = det[0].language.toLowerCase();
                    actualSource = detectedSourceLang;
                }
            }
        } catch (e) {
            console.warn("Detection failed, defaulting to English", e);
        }
        if (actualSource === "auto") {
            actualSource = "en";
            detectedSourceLang = "en";
        }
    } else {
        actualSource = sourceLang;
        detectedSourceLang = sourceLang;
    }

    let translated = null;
    let errorMessages = [];

    // Try engines in order of quality: Google → Libre → MyMemory
    try {
        translated = await translateWithGoogle(text, actualSource, targetLang);
        console.log("Google Translate success");
    } catch (e) {
        console.warn("Google Translate failed:", e.message);
        errorMessages.push("Google: " + e.message);
        // Fallback to Libre
        try {
            translated = await translateWithLibre(text, actualSource, targetLang);
            console.log("LibreTranslate success");
        } catch (e2) {
            console.warn("LibreTranslate failed:", e2.message);
            errorMessages.push("Libre: " + e2.message);
            // Fallback to MyMemory
            try {
                translated = await translateWithMyMemory(text, actualSource, targetLang);
                console.log("MyMemory success");
            } catch (e3) {
                console.warn("MyMemory failed:", e3.message);
                errorMessages.push("MyMemory: " + e3.message);
            }
        }
    }

    if (translated) {
        targetTextarea.value = translated;
    } else {
        // All failed
        targetTextarea.value = "⚠️ Translation failed. All services unavailable. Please try again later.";
        console.error("All translation engines failed:", errorMessages);
    }

    loader.classList.remove("active");
    loader.setAttribute("aria-hidden", "true");
    updateButtonStates();
}

// ---------- Clipboard, Speech, Toast (unchanged) ----------
function copyToClipboard(text, buttonElement) {
    if (!text || text.trim() === "") return;

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => showToast("Copied to clipboard!"))
            .catch(err => {
                console.error("Clipboard API copy failed: ", err);
                fallbackCopy(text);
            });
    } else {
        fallbackCopy(text);
    }

    buttonElement.style.transform = "scale(0.9)";
    setTimeout(() => {
        buttonElement.style.transform = "";
    }, 150);
}

function fallbackCopy(text) {
    const tempTextArea = document.createElement("textarea");
    tempTextArea.value = text;
    tempTextArea.style.position = "fixed";
    tempTextArea.style.opacity = "0";
    document.body.appendChild(tempTextArea);
    tempTextArea.focus();
    tempTextArea.select();
    
    try {
        const successful = document.execCommand('copy');
        if (successful) {
            showToast("Copied to clipboard!");
        } else {
            showToast("Failed to copy text.");
        }
    } catch (err) {
        console.error("Fallback copy failed: ", err);
        showToast("Failed to copy text.");
    }
    
    document.body.removeChild(tempTextArea);
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

function speakText(text, langCode, buttonElement) {
    if (!text || text.trim() === "") return;

    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (buttonElement.classList.contains("speaking")) {
            buttonElement.classList.remove("speaking");
            buttonElement.title = "Listen";
            return;
        }
    }

    document.querySelectorAll(".icon-btn.speaking").forEach(btn => {
        btn.classList.remove("speaking");
        btn.title = "Listen";
    });

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance;

    const speechLocale = langSpeechMap[langCode] || langCode;
    utterance.lang = speechLocale;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(voice => voice.lang.toLowerCase() === speechLocale.toLowerCase() || voice.lang.toLowerCase().startsWith(langCode.toLowerCase()));
    
    if (matchedVoice) {
        utterance.voice = matchedVoice;
    }

    buttonElement.classList.add("speaking");
    buttonElement.title = "Stop Listening";

    utterance.onend = () => {
        buttonElement.classList.remove("speaking");
        buttonElement.title = "Listen";
        activeUtterance = null;
    };

    utterance.onerror = (event) => {
        console.error("SpeechSynthesisUtterance Error: ", event);
        buttonElement.classList.remove("speaking");
        buttonElement.title = "Listen";
        activeUtterance = null;
        
        if (event.error !== "interrupted") {
            showToast("Unable to play voice for this language.");
        }
    };

    window.speechSynthesis.speak(utterance);
}