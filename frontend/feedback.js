// Initialize EmailJS
(function () {
  emailjs.init("xKc1r4Q3CM-FjVsuU");
  console.log("EmailJS initialized"); // Debug log
})();

document.addEventListener("DOMContentLoaded", function () {
  // Get DOM elements
  const feedbackBtn = document.getElementById("feedbackBtn");
  const feedbackPopup = document.getElementById("feedbackPopup");
  const closeBtn = document.querySelector(".close-btn");
  const form = document.getElementById("feedback-form");
  const ratingText = document.querySelector(".star-rating-text");

  // Show feedback popup
  feedbackBtn.addEventListener("click", () => {
    console.log("Feedback button clicked"); // Debug log
    feedbackPopup.classList.toggle("active");
  });

  // ✅ Close feedback popup and reset form
  closeBtn.addEventListener("click", () => {
    feedbackPopup.classList.remove("active");
    form.reset();
    ratingText.textContent = "";
  });

  // ✅ Close popup if clicked outside and reset form
  window.addEventListener("click", (e) => {
    if (e.target === feedbackPopup) {
      feedbackPopup.classList.remove("active");
      form.reset();
      ratingText.textContent = "";
    }
  });

  // Handle mobile viewport changes
  function handleMobileViewport() {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      // On mobile, ensure the popup is centered
      feedbackPopup.style.position = "fixed";
      feedbackPopup.style.top = "50%";
      feedbackPopup.style.left = "50%";
      feedbackPopup.style.transform = "translate(-50%, -50%)";
      feedbackPopup.style.right = "auto";
      feedbackPopup.style.bottom = "auto";
    } else {
      // On desktop, use original positioning
      feedbackPopup.style.position = "fixed";
      feedbackPopup.style.bottom = "30px";
      feedbackPopup.style.right = "300px";
      feedbackPopup.style.top = "auto";
      feedbackPopup.style.left = "auto";
      feedbackPopup.style.transform = "none";
    }
  }

  // Check viewport on load and resize
  window.addEventListener("load", handleMobileViewport);
  window.addEventListener("resize", handleMobileViewport);

  // Star rating interaction
  const ratingTexts = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent",
  };

  const starInputs = document.querySelectorAll(".star-rating input");
  starInputs.forEach((input) => {
    input.addEventListener("change", function () {
      const value = this.value;
      ratingText.textContent = ratingTexts[value] || "";
    });
  });

  // Reset rating text when form is reset
  form.addEventListener("reset", function () {
    ratingText.textContent = "";
  });

  // Form submission
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    console.log("Form submitted"); // Debug log

    // Show loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    // Gather form data
    const templateParams = {
      to_name: "Admin",
      from_name: document.getElementById("name").value,
      from_email: document.getElementById("email").value,
      rating:
        document.querySelector('input[name="rating"]:checked')?.value ||
        "Not rated",
      message: document.getElementById("comments").value,
      recommendation:
        document.querySelector('input[name="recommend"]:checked')?.value ||
        "No response",
    };

    console.log("Sending email with params:", templateParams); // Debug log

    // Send email
    emailjs
      .sendForm("service_78ymfq6", "template_u9uqk8l", form)
      .then(function (response) {
        console.log("Email sent successfully:", response.status, response.text); // Debug log

        // Show success message
        const successMessage = document.createElement("div");
        successMessage.className = "alert alert-success";
        successMessage.innerHTML = "✅ Feedback sent successfully. Thank you!";
        form.insertBefore(successMessage, form.firstChild);

        // Clear form fields and reset
        form.reset();
        ratingText.textContent = "";

        // Close popup after delay
        setTimeout(() => {
          feedbackPopup.classList.remove("active");
          successMessage.remove();
        }, 3000);
      })
      .catch(function (error) {
        console.error("Email send failed:", error); // Debug log

        // Show error message
        const errorMessage = document.createElement("div");
        errorMessage.className = "alert alert-error";
        errorMessage.innerHTML = `❌ Failed to send feedback: ${error.text}`;
        form.insertBefore(errorMessage, form.firstChild);

        // Remove error message after delay
        setTimeout(() => {
          errorMessage.remove();
        }, 5000);
      })
      .finally(() => {
        // Reset button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      });
  });
});
