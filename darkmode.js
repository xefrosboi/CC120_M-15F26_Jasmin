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