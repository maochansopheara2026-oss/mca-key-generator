// Mobile License Key Generator Engine (100% Cryptographically Compatible with B2_license_key.py)

const MASTER_SECRET = "EditingCopyrightStudio_Secure_Salt_2026_!@#$%^&*()_NOCopyRightPro";

// Calculate HMAC-SHA256 matching Python B2_license_key.py _compute_hmac
function computeHmacSig(payloadStr) {
    if (typeof CryptoJS !== "undefined") {
        const hmac = CryptoJS.HmacSHA256(payloadStr, MASTER_SECRET);
        return hmac.toString(CryptoJS.enc.Hex).substring(0, 12).toUpperCase();
    } else {
        alert("CryptoJS library failed to load! Please check internet connection.");
        return "";
    }
}

// Generate license key for HWID and Expiry Date
function generateLicenseKey(hwid, expiryDateStr, plan) {
    const payload = {
        "h": hwid.trim(),
        "e": expiryDateStr,
        "p": plan
    };

    const jsonStr = JSON.stringify(payload);
    
    // Base64 urlsafe encoding (matching Python base64.urlsafe_b64encode)
    let b64 = CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(jsonStr));
    let b64UrlSafe = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    
    const sig = computeHmacSig(b64UrlSafe);
    
    return `LIC-${b64UrlSafe}-${sig}`;
}

// Helper to format date YYYY-MM-DD
function formatDate(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

// DOM Elements
document.addEventListener("DOMContentLoaded", () => {
    const hwidInput = document.getElementById("hwid");
    const durationSelect = document.getElementById("duration");
    const customDaysGroup = document.getElementById("custom-days-group");
    const customDaysInput = document.getElementById("customDays");
    const resultKeyInput = document.getElementById("resultKey");
    const btnGenerate = document.getElementById("btnGenerate");
    const btnCopy = document.getElementById("btnCopy");
    const btnShareTelegram = document.getElementById("btnShareTelegram");

    // Toggle custom days input
    durationSelect.addEventListener("change", () => {
        if (durationSelect.value === "CUSTOM") {
            customDaysGroup.style.display = "flex";
        } else {
            customDaysGroup.style.display = "none";
        }
    });

    // Generate Button Click Event
    btnGenerate.addEventListener("click", () => {
        const hwid = hwidInput.value.trim();
        if (!hwid) {
            alert("⚠️ Please enter User Hardware ID (HWID)!");
            hwidInput.focus();
            return;
        }

        const durVal = durationSelect.value;
        let days = 30;
        let plan = "PRO";
        let expDateStr = "";

        if (durVal === "3") {
            days = 3;
            plan = "TRIAL-3D";
        } else if (durVal === "7") {
            days = 7;
            plan = "TRIAL-7D";
        } else if (durVal === "30") {
            days = 30;
            plan = "MONTHLY";
        } else if (durVal === "90") {
            days = 90;
            plan = "PRO-90D";
        } else if (durVal === "365") {
            days = 365;
            plan = "PRO-1YEAR";
        } else if (durVal === "LIFETIME") {
            plan = "LIFETIME";
            expDateStr = "2099-12-31";
        } else if (durVal === "CUSTOM") {
            days = parseInt(customDaysInput.value.trim(), 10);
            if (isNaN(days) || days <= 0) {
                alert("⚠️ Please enter a valid number for custom days!");
                return;
            }
            plan = `CUSTOM-${days}D`;
        }

        if (durVal !== "LIFETIME") {
            const expDate = new Date();
            expDate.setDate(expDate.getDate() + days);
            expDateStr = formatDate(expDate);
        }

        const generatedKey = generateLicenseKey(hwid, expDateStr, plan);
        
        resultKeyInput.value = generatedKey;
        btnCopy.disabled = false;
        btnShareTelegram.disabled = false;

        // Auto copy to Mobile Clipboard
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(generatedKey).then(() => {
                // Toast alert
            }).catch(() => {});
        }

        alert(`✅ License Key Generated Successfully!\n\nExpires: ${expDateStr}\nKey has been generated and ready to copy/share!`);
    });

    // Copy Button Click Event
    btnCopy.addEventListener("click", () => {
        if (!resultKeyInput.value) return;
        
        resultKeyInput.select();
        resultKeyInput.setSelectionRange(0, 99999); // Mobile compatibility

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(resultKeyInput.value).then(() => {
                alert("📋 License Key copied to Clipboard!");
            });
        } else {
            document.execCommand("copy");
            alert("📋 License Key copied to Clipboard!");
        }
    });

    // Share to Telegram Event
    btnShareTelegram.addEventListener("click", () => {
        if (!resultKeyInput.value) return;
        const msg = encodeURIComponent(`🔑 MCA DRAMA PRO LICENSE KEY:\n\n${resultKeyInput.value}`);
        window.open(`https://t.me/share/url?url=${msg}`, '_blank');
    });
});
