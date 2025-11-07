// Data structure to hold flood impact statistics for different regions and severity levels
const floodImpactData = {
  all: {
    all: {
      homesAffected: 38650,
      livesLost: 151200,
      peopleDisplaced: 315200,
      economicLoss: 30, // in billions
      majorEvents: 25,
    },
    high: {
      homesAffected: 25000,
      livesLost: 100000,
      peopleDisplaced: 200000,
      economicLoss: 20,
      majorEvents: 15,
    },
    medium: {
      homesAffected: 13650,
      livesLost: 51200,
      peopleDisplaced: 115200,
      economicLoss: 10,
      majorEvents: 10,
    },
  },
  kpk: {
    all: {
      homesAffected: 8000,
      livesLost: 30000,
      peopleDisplaced: 65000,
      economicLoss: 6,
      majorEvents: 6,
    },
    high: {
      homesAffected: 5000,
      livesLost: 20000,
      peopleDisplaced: 40000,
      economicLoss: 4,
      majorEvents: 4,
    },
    medium: {
      homesAffected: 3000,
      livesLost: 10000,
      peopleDisplaced: 25000,
      economicLoss: 2,
      majorEvents: 2,
    },
  },
  punjab: {
    all: {
      homesAffected: 12000,
      livesLost: 45000,
      peopleDisplaced: 95000,
      economicLoss: 9,
      majorEvents: 7,
    },
    high: {
      homesAffected: 8000,
      livesLost: 30000,
      peopleDisplaced: 60000,
      economicLoss: 6,
      majorEvents: 4,
    },
    medium: {
      homesAffected: 4000,
      livesLost: 15000,
      peopleDisplaced: 35000,
      economicLoss: 3,
      majorEvents: 3,
    },
  },
  sindh: {
    all: {
      homesAffected: 10650,
      livesLost: 46200,
      peopleDisplaced: 90200,
      economicLoss: 8,
      majorEvents: 7,
    },
    high: {
      homesAffected: 7000,
      livesLost: 30000,
      peopleDisplaced: 60000,
      economicLoss: 5,
      majorEvents: 4,
    },
    medium: {
      homesAffected: 3650,
      livesLost: 16200,
      peopleDisplaced: 30200,
      economicLoss: 3,
      majorEvents: 3,
    },
  },
  balochistan: {
    all: {
      homesAffected: 8000,
      livesLost: 30000,
      peopleDisplaced: 65000,
      economicLoss: 7,
      majorEvents: 5,
    },
    high: {
      homesAffected: 5000,
      livesLost: 20000,
      peopleDisplaced: 40000,
      economicLoss: 5,
      majorEvents: 3,
    },
    medium: {
      homesAffected: 3000,
      livesLost: 10000,
      peopleDisplaced: 25000,
      economicLoss: 2,
      majorEvents: 2,
    },
  },
};

// Function to update statistics based on selected filters
function updateStatistics(province = "all", severity = "all") {
  const stats = floodImpactData[province][severity];

  // Update homes affected
  document.querySelector(
    ".summary-card:nth-child(1) .summary-number"
  ).textContent = stats.homesAffected.toLocaleString() + "+";

  // Update lives lost
  document.querySelector(
    ".summary-card:nth-child(2) .summary-number"
  ).textContent = stats.livesLost.toLocaleString() + "+";

  // Update people displaced
  document.querySelector(
    ".summary-card:nth-child(3) .summary-number"
  ).textContent = stats.peopleDisplaced.toLocaleString() + "+";

  // Update economic loss
  document.querySelector(
    ".summary-card:nth-child(4) .summary-number"
  ).textContent = "$" + stats.economicLoss.toLocaleString() + "B+";

  // Update major events
  document.querySelector(
    ".summary-card:nth-child(5) .summary-number"
  ).textContent = stats.majorEvents.toLocaleString() + "+";
}

// Event listeners for filter buttons
document.addEventListener("DOMContentLoaded", function () {
  let currentProvince = "all";
  let currentSeverity = "all";

  // Add click event listeners to severity filter buttons
  document
    .querySelectorAll(".filter-section:nth-child(1) .filter-btn")
    .forEach((button) => {
      button.addEventListener("click", function () {
        // Remove active class from all buttons in this section
        this.parentElement.querySelectorAll(".filter-btn").forEach((btn) => {
          btn.classList.remove("active");
        });

        // Add active class to clicked button
        this.classList.add("active");

        // Update current severity
        currentSeverity = this.dataset.severity;

        // Update statistics
        updateStatistics(currentProvince, currentSeverity);
      });
    });

  // Add click event listeners to province filter buttons
  document
    .querySelectorAll(".filter-section:nth-child(2) .filter-btn")
    .forEach((button) => {
      button.addEventListener("click", function () {
        // Remove active class from all buttons in this section
        this.parentElement.querySelectorAll(".filter-btn").forEach((btn) => {
          btn.classList.remove("active");
        });

        // Add active class to clicked button
        this.classList.add("active");

        // Update current province
        currentProvince = this.dataset.province;

        // Update statistics
        updateStatistics(currentProvince, currentSeverity);
      });
    });

  // Initialize with default values
  updateStatistics("all", "all");
});
