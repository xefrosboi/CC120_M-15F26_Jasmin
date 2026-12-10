document.addEventListener("DOMContentLoaded", function() {
  var toggleButton = document.getElementById("themeToggleButton");
    
  toggleButton.addEventListener("click", function() {
    if (document.body.classList.toggle("dark-mode")) {
      toggleButton.textContent = "Light Mode";  
    } else {
      toggleButton.textContent = "Dark Mode";
    }
  });
}); 

const showPhotoBtn = document.getElementById("showPhotoBtn");
const craftPhotoBox = document.getElementById("craftPhotoBox");

if (showPhotoBtn && craftPhotoBox) {
  showPhotoBtn.addEventListener("click", () => {
    const isHidden = craftPhotoBox.classList.toggle("d-none");
    showPhotoBtn.setAttribute("aria-expanded", String(!isHidden));
  });
}

const contactForm = document.getElementById("contactForm");
const senderName = document.getElementById("senderName");
const senderEmail = document.getElementById("senderEmail");
const senderMsg = document.getElementById("senderMsg");
const contactFeedback = document.getElementById("contactFeedback");


if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var nameVal = senderName.value.trim();
    var emailVal = senderEmail.value.trim();
    var msgVal = senderMsg.value.trim();

    // Simple regular expressions
    var namePattern = /^[A-Za-z -]{2,}$/;
    var emailPattern = /^[^@]+@[^@]+\.[a-z]{2,}$/i;

    if (!namePattern.test(nameVal)) {
      contactFeedback.style.color = "red";
      contactFeedback.textContent = "Please enter a valid name (at least 2 letters).";
      return;
    }

    if (!emailPattern.test(emailVal)) {
      contactFeedback.style.color = "red";
      contactFeedback.textContent = "Please enter a valid email address.";
      return;
    }

    if (msgVal === "") {
      contactFeedback.style.color = "red";
      contactFeedback.textContent = "Please write a message before sending.";
      return;
    }

    // If all checks pass:
    contactFeedback.style.color = "green";
    contactFeedback.textContent = "Thanks, " + nameVal + "! Your crafting note has been sent.";
    contactForm.reset();
  });
}