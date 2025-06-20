const fromText = document.querySelector(".from-text"),
toText = document.querySelector(".to-text"),
exchageIcon = document.querySelector(".exchange"),
selectTag = document.querySelectorAll("select"),
icons = document.querySelectorAll(".row i");
translateBtn = document.querySelector("button"),
spinner = document.querySelector('.spinner');

// Enable/disable button based on input
function updateButtonState() {
  if (fromText.value.trim()) {
    translateBtn.disabled = false;
  } else {
    translateBtn.disabled = true;
  }
}
fromText.addEventListener('input', updateButtonState);
document.addEventListener('DOMContentLoaded', updateButtonState);

selectTag.forEach((tag, id) => {
    for (let country_code in countries) {
        let selected = id == 0 ? country_code == "en-GB" ? "selected" : "" : country_code == "bn-IN" ? "selected" : "";
        let option = `<option ${selected} value="${country_code}">${countries[country_code]}</option>`;
        tag.insertAdjacentHTML("beforeend", option);
    }
});

exchageIcon.addEventListener("click", () => {
    let tempText = fromText.value,
    tempLang = selectTag[0].value;
    fromText.value = toText.value;
    toText.value = tempText;
    selectTag[0].value = selectTag[1].value;
    selectTag[1].value = tempLang;
    updateButtonState();
    // Animate exchange icon
    const icon = exchageIcon.querySelector('i');
    icon.style.transition = 'transform 0.4s cubic-bezier(.68,-0.55,.27,1.55)';
    icon.style.transform = 'rotate(360deg) scale(1.2)';
    setTimeout(() => {
      icon.style.transform = '';
    }, 400);
});

fromText.addEventListener("keyup", () => {
    if(!fromText.value) {
        toText.value = "";
    }
});

translateBtn.addEventListener("click", () => {
    let text = fromText.value.trim(),
    translateFrom = selectTag[0].value,
    translateTo = selectTag[1].value;
    if(!text) return;
    toText.setAttribute("placeholder", "Translating...");
    // Show spinner, hide button text
    spinner.style.display = 'block';
    translateBtn.style.opacity = '0.5';
    translateBtn.disabled = true;
    translateBtn.innerText = '';
    let apiUrl = `https://api.mymemory.translated.net/get?q=${text}&langpair=${translateFrom}|${translateTo}`;
    fetch(apiUrl).then(res => res.json()).then(data => {
        toText.value = data.responseData.translatedText;
        data.matches.forEach(data => {
            if(data.id === 0) {
                toText.value = data.translation;
            }
        });
        toText.setAttribute("placeholder", "Translation");
    }).finally(() => {
        spinner.style.display = 'none';
        translateBtn.innerText = 'Translate Text';
        translateBtn.style.opacity = '1';
        updateButtonState();
    });
});

icons.forEach(icon => {
    icon.addEventListener("click", ({target}) => {
        if(!fromText.value && !toText.value) return;
        if(target.classList.contains("fa-copy")) {
            if(target.id == "from" && fromText.value) {
                navigator.clipboard.writeText(fromText.value);
            } else if (target.id == "to" && toText.value) {
                navigator.clipboard.writeText(toText.value);
            }
        } else {
            let utterance;
            if(target.id == "from" && fromText.value) {
                utterance = new SpeechSynthesisUtterance(fromText.value);
                utterance.lang = selectTag[0].value;
            } else if (target.id == "to" && toText.value) {
                utterance = new SpeechSynthesisUtterance(toText.value);
                utterance.lang = selectTag[1].value;
            }
            if (utterance) speechSynthesis.speak(utterance);
        }
    });
    // Keyboard accessibility for icons
    icon.tabIndex = 0;
    icon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        icon.click();
      }
    });
});
