let ghsChart = null;
let temperatureChart = null;
let glacierChart = null;
let provinceMap = null;
let temperatureMap = null;
let glacierMap = null;
let ghsData = [];
let temperatureData = [];
let glacierData = [];
let glacierChartData = [];
let temperatureLayer = null;
let provinceLayer;
// API Base URL
const API_BASE = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", function () {
  initializeApp();
  initializeMobileMenu();
  try {
    setupTemperatureFilters(); // Add this line to set up the new filters
  } catch (err) {
    console.error("Error setting up temperature filters:", err);
  }
});

// Mobile Menu Functionality
function initializeMobileMenu() {
  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const mobileNav = document.getElementById("mobileNav");

  if (mobileMenuToggle && mobileNav) {
    mobileMenuToggle.addEventListener("click", function () {
      mobileNav.classList.toggle("active");
      const icon = mobileMenuToggle.querySelector("i");
      if (mobileNav.classList.contains("active")) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-times");
      } else {
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      }
    });

    // Close mobile menu when clicking on a link
    const mobileNavLinks = mobileNav.querySelectorAll("a");
    mobileNavLinks.forEach((link) => {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("active");
        const icon = mobileMenuToggle.querySelector("i");
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      });
    });

    // Handle mobile dropdown menus
    const mobileDropdowns = mobileNav.querySelectorAll(".nav-dropdown");
    mobileDropdowns.forEach((dropdown) => {
      const dropbtn = dropdown.querySelector(".dropbtn");
      const dropdownContent = dropdown.querySelector(".dropdown-content");

      if (dropbtn && dropdownContent) {
        dropbtn.addEventListener("click", function (e) {
          e.preventDefault();
          dropdown.classList.toggle("active");
        });
      }
    });

    // Close mobile menu when clicking outside
    document.addEventListener("click", function (e) {
      if (
        !mobileNav.contains(e.target) &&
        !mobileMenuToggle.contains(e.target)
      ) {
        mobileNav.classList.remove("active");
        const icon = mobileMenuToggle.querySelector("i");
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      }
    });
  }
}

async function initializeApp() {
  showLoading();
  let criticalOk = false;
  try {
    criticalOk = await loadAllData();

    // Initialize UI components with individual error handling
    try {
      initializeTabs();
    } catch (err) {
      console.error("Error initializing tabs:", err);
    }

    try {
      initializeFAQ();
    } catch (err) {
      console.error("Error initializing FAQ:", err);
    }

    try {
      initializeAnimations();
    } catch (err) {
      console.error("Error initializing animations:", err);
    }

    // Year dropdowns removed — year-based filters are no longer used.

    try {
      updateHeroStats();
    } catch (err) {
      console.error("Error updating hero stats:", err);
    }

    // Initialize charts and maps with individual error handling
    try {
      initializeGHSChart();
    } catch (err) {
      console.error("Error initializing GHS chart:", err);
    }

    try {
      initializeTemperatureChart();
    } catch (err) {
      console.error("Error initializing temperature chart:", err);
    }

    try {
      initializeGlacierChart();
    } catch (err) {
      console.error("Error initializing glacier chart:", err);
    }

    try {
      initializeProvinceMap();
    } catch (err) {
      console.error("Error initializing province map:", err);
    }

    try {
      initializeTemperatureMap();
    } catch (err) {
      console.error("Error initializing temperature map:", err);
    }

    try {
      initializeGlacierMap();
    } catch (err) {
      console.error("Error initializing glacier map:", err);
    }

    try {
      handleVideoPlayback();
    } catch (err) {
      console.error("Error handling video playback:", err);
    }

    if (!criticalOk) {
      showError(
        "Failed to load climate data from server. Some features may be unavailable."
      );
    }
  } catch (err) {
    console.error("Critical initialization error:", err);
    showError("Something went wrong while setting up the page.");
  } finally {
    hideLoading();
  }
}

// Data loading functions
async function loadAllData() {
  const results = await Promise.allSettled([
    fetch(`${API_BASE}/ghs`),
    fetch(`${API_BASE}/temperature`),
    fetch(`${API_BASE}/glaciers`),
    fetch(`${API_BASE}/glacier-charts`),
  ]);

  let ghsOk = false;
  let tempOk = false;

  // GHS
  if (results[0].status === "fulfilled" && results[0].value.ok) {
    ghsData = await results[0].value.json();
    ghsOk = true;
  } else {
    console.warn("/ghs failed", results[0]);
    ghsData = [];
  }

  // Temperature
  if (results[1].status === "fulfilled" && results[1].value.ok) {
    temperatureData = await results[1].value.json();
    tempOk = true;
  } else {
    console.warn("/temperature failed", results[1]);
    temperatureData = [];
  }

  // Glaciers (optional)
  if (results[2].status === "fulfilled" && results[2].value.ok) {
    const apiData = await results[2].value.json();
    if (apiData.length > 0 && apiData[0].latitude) {
      glacierData = apiData;
    } else {
      console.warn(
        "/glaciers returned empty or invalid data, using sample data"
      );
      glacierData = getSampleGlacierData();
    }
  } else {
    console.warn("/glaciers failed", results[2]);
    glacierData = getSampleGlacierData();
  }

  // Glacier charts (optional)
  if (results[3].status === "fulfilled" && results[3].value.ok) {
    glacierChartData = await results[3].value.json();
  } else {
    console.warn("/glacier-charts failed", results[3]);
    glacierChartData = [];
  }

  console.log("Data loaded (criticalOk=", ghsOk && tempOk, "):", {
    ghs: ghsData.length,
    temperature: temperatureData.length,
    glaciers: glacierData.length,
    glacierCharts: glacierChartData.length,
  });

  // Debug glacier data structure
  if (glacierData.length > 0) {
    console.log("Sample glacier data:", glacierData[0]);
  }
  if (glacierChartData.length > 0) {
    console.log("Sample glacier chart data:", glacierChartData[0]);
  }

  return ghsOk && tempOk;
}

function getSampleGlacierData() {
  return [
    {
      country: "PK",
      short_name: "BALTORO GLACIER",
      names: "BALTORO GLACIER",
      id: "16218",
      latitude: 35.628399,
      longitude: 76.107903,
      gtng_region: "14_south_asia_west",
      glims_id: "G076107E35562N",
    },
    {
      country: "PK",
      short_name: "BIAFO GLACIER",
      names: "BIAFO GLACIER",
      id: "1630",
      latitude: 35.470001,
      longitude: 76.220001,
      gtng_region: "14_south_asia_west",
      glims_id: "G076220E35470N",
    },
    {
      country: "PK",
      short_name: "HISPAR GLACIER",
      names: "HISPAR GLACIER",
      id: "16434",
      latitude: 36.004799,
      longitude: 75.173103,
      gtng_region: "14_south_asia_west",
      glims_id: "G075173E36004N",
    },
    {
      country: "PK",
      short_name: "SIACHEN GLACIER",
      names: "SIACHEN GLACIER",
      id: "9314",
      latitude: 35.458302,
      longitude: 77.464302,
      gtng_region: "14_south_asia_west",
      glims_id: "G077464E35458N",
    },
    {
      country: "PK",
      short_name: "MINAPIN GLACIER",
      names: "MINAPIN GLACIER",
      id: "5607",
      latitude: 36.158302,
      longitude: 74.664302,
      gtng_region: "14_south_asia_west",
      glims_id: "G074664E36158N",
    },
    {
      country: "PK",
      short_name: "PASU GLACIER",
      names: "PASU GLACIER",
      id: "6219",
      latitude: 36.258302,
      longitude: 74.764302,
      gtng_region: "14_south_asia_west",
      glims_id: "G074764E36258N",
    },
    {
      country: "PK",
      short_name: "RAIKOT GLACIER",
      names: "RAIKOT GLACIER",
      id: "2827",
      latitude: 35.358302,
      longitude: 74.364302,
      gtng_region: "14_south_asia_west",
      glims_id: "G074364E35358N",
    },
    {
      country: "PK",
      short_name: "CHOGOLISA GLACIER",
      names: "CHOGOLISA GLACIER",
      id: "8314",
      latitude: 35.658302,
      longitude: 76.564302,
      gtng_region: "14_south_asia_west",
      glims_id: "G076564E35658N",
    },
    {
      country: "PK",
      short_name: "MASHERBRUM GLACIER",
      names: "MASHERBRUM GLACIER",
      id: "3290",
      latitude: 35.558302,
      longitude: 76.464302,
      gtng_region: "14_south_asia_west",
      glims_id: "G076464E35558N",
    },
    {
      country: "PK",
      short_name: "GHANDOGORO GLACIER",
      names: "GHANDOGORO GLACIER",
      id: "6612",
      latitude: 35.758302,
      longitude: 76.664302,
      gtng_region: "14_south_asia_west",
      glims_id: "G076664E35758N",
    },
  ];
}

function initializeTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.dataset.tab;

      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((content) => content.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(targetTab).classList.add("active");

      // Initialize specific functionality based on tab
      switch (targetTab) {
        case "emissions-tab": {
          setupEmissionsSubTabs();
          break;
        }
        case "temperature-tab": {
          setupTemperatureSubTabs();
          break;
        }
        case "glacier-tab": {
          setupGlacierSubTabs();
          break;
        }
      }
    });
  });

  // --- Fix: Setup sub-tabs if Emissions tab is active on page load ---
  const emissionsTab = document.getElementById("emissions-tab");
  if (emissionsTab && emissionsTab.classList.contains("active")) {
    setupEmissionsSubTabs();
  }

  // --- Fix: Setup sub-tabs if Temperature tab is active on page load ---
  const temperatureTab = document.getElementById("temperature-tab");
  if (temperatureTab && temperatureTab.classList.contains("active")) {
    setupTemperatureSubTabs();
  }

  // --- Fix: Setup sub-tabs if Glacier tab is active on page load ---
  const glacierTab = document.getElementById("glacier-tab");
  if (glacierTab && glacierTab.classList.contains("active")) {
    setupGlacierSubTabs();
  }

  // If the page was opened with a hash (cases.html#emissions etc), activate the corresponding tab
  function activateTabFromHash() {
    try {
      const hash = (location.hash || "").replace("#", "").toLowerCase();
      if (!hash) return;
      const map = {
        emissions: "emissions-tab",
        temperature: "temperature-tab",
        glacier: "glacier-tab",
      };
      if (map[hash]) {
        // deactivate all and activate target
        tabBtns.forEach((b) => b.classList.remove("active"));
        tabContents.forEach((c) => c.classList.remove("active"));
        const targetBtn = Array.from(tabBtns).find(
          (b) => b.dataset.tab === map[hash]
        );
        const targetContent = document.getElementById(map[hash]);
        if (targetBtn) targetBtn.classList.add("active");
        if (targetContent) targetContent.classList.add("active");

        // initialize sub-tabs for the activated tab
        switch (map[hash]) {
          case "emissions-tab":
            setupEmissionsSubTabs();
            break;
          case "temperature-tab":
            setupTemperatureSubTabs();
            break;
          case "glacier-tab":
            setupGlacierSubTabs();
            break;
        }
      }
    } catch (e) {
      console.error("activateTabFromHash error", e);
    }
  }

  // Run once on load
  activateTabFromHash();

  // Listen for hash changes (user clicks dropdown links)
  window.addEventListener("hashchange", activateTabFromHash);

  // Ensure glacier sub-tab handlers are bound even if the tab isn't active yet
  try {
    setupGlacierSubTabs();
  } catch (e) {
    console.warn("setupGlacierSubTabs pre-bind failed", e);
  }
}

// Helper to setup sub-tab listeners and initialize default sub-tab for Emissions
function setupEmissionsSubTabs() {
  const subTabBtns = document.querySelectorAll("#emissions-tab .sub-tab-btn");
  const subTabContents = document.querySelectorAll(
    "#emissions-tab .sub-tab-content"
  );
  subTabBtns.forEach((b) => b.classList.remove("active"));
  subTabContents.forEach((c) => c.classList.remove("active"));
  // Activate the first sub-tab (Graph) by default
  if (subTabBtns[0] && subTabContents[0]) {
    subTabBtns[0].classList.add("active");
    subTabContents[0].classList.add("active");
    initializeGHSChart();
  }
  // Add sub-tab switching logic
  subTabBtns.forEach((subBtn, idx) => {
    subBtn.onclick = () => {
      subTabBtns.forEach((b) => b.classList.remove("active"));
      subTabContents.forEach((c) => c.classList.remove("active"));
      subBtn.classList.add("active");
      subTabContents[idx].classList.add("active");
      if (subBtn.dataset.subTab === "emissions-graph-tab") {
        initializeGHSChart();
      } else if (subBtn.dataset.subTab === "emissions-map-tab") {
        initializeProvinceMap();
      }
    };
  });
}

// Helper to setup sub-tab listeners and initialize default sub-tab for Temperature
function setupTemperatureSubTabs() {
  const subTabBtns = document.querySelectorAll("#temperature-tab .sub-tab-btn");
  const subTabContents = document.querySelectorAll(
    "#temperature-tab .sub-tab-content"
  );
  subTabBtns.forEach((b) => b.classList.remove("active"));
  subTabContents.forEach((c) => c.classList.remove("active"));
  // Activate the first sub-tab (Graph) by default
  if (subTabBtns[0] && subTabContents[0]) {
    subTabBtns[0].classList.add("active");
    subTabContents[0].classList.add("active");
    // Setup filters and initialize chart with filters
    setupTemperatureFilters();
    setTimeout(() => {
      initializeTemperatureChart();
    }, 100);
  }
  // Add sub-tab switching logic
  subTabBtns.forEach((subBtn, idx) => {
    subBtn.onclick = () => {
      subTabBtns.forEach((b) => b.classList.remove("active"));
      subTabContents.forEach((c) => c.classList.remove("active"));
      subBtn.classList.add("active");
      subTabContents[idx].classList.add("active");
      if (subBtn.dataset.subTab === "temperature-graph-tab") {
        // Setup filters and initialize chart with filters
        setupTemperatureFilters();
        setTimeout(() => {
          initializeTemperatureChart();
        }, 100);
      } else if (subBtn.dataset.subTab === "temperature-map-tab") {
        initializeTemperatureMap();
      }
    };
  });
}

// Glacier Sub-tabs functionality
function setupGlacierSubTabs() {
  const container = document.getElementById("glacier-tab");
  if (!container) return;

  const subTabBtns = container.querySelectorAll(".sub-tab-btn");
  const subTabContents = container.querySelectorAll(".sub-tab-content");

  subTabBtns.forEach((b) => b.classList.remove("active"));
  subTabContents.forEach((c) => c.classList.remove("active"));

  // Activate the first sub-tab (Map) by default
  if (subTabBtns[0] && subTabContents[0]) {
    subTabBtns[0].classList.add("active");
    subTabContents[0].classList.add("active");
    initializeGlacierMap();
  }

  // Use event delegation for sub-tab switching (consistent with other tabs)
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".sub-tab-btn");
    if (!btn || !container.contains(btn)) return;
    e.preventDefault();

    const targetId = btn.dataset.subTab;

    // Update active states
    subTabBtns.forEach((b) => b.classList.remove("active"));
    subTabContents.forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");

    const targetEl = container.querySelector(`#${targetId}`);
    if (targetEl) targetEl.classList.add("active");

    // Initialize appropriate component
    if (targetId === "glacier-map-tab") {
      initializeGlacierMap();
      setTimeout(() => {
        if (glacierMap) glacierMap.invalidateSize();
      }, 50);
    } else if (targetId === "glacier-chart-tab") {
      initializeGlacierChart();
      setTimeout(() => {
        if (glacierChart) glacierChart.resize();
      }, 50);
    }
  });
}

// GHS Chart functionality
function initializeGHSChart() {
  const ctx = document.getElementById("ghsChart");
  if (!ctx) return;

  // Initialize gas type filters
  initializeGasFilters();

  // Initialize chart options
  initializeChartOptions();

  // Draw initial chart
  drawGHSChart(["co2"], "all");
}

function initializeGasFilters() {
  const gasCheckboxes = document.querySelectorAll(
    '.gas-option input[type="checkbox"]'
  );
  gasCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", updateGHSChart);
  });
}

function initializeChartOptions() {
  const chartTypeSelect = document.getElementById("chartType");
  const trendlineCheckbox = document.getElementById("showTrendline");

  if (chartTypeSelect) {
    chartTypeSelect.addEventListener("change", updateGHSChart);
  }

  if (trendlineCheckbox) {
    trendlineCheckbox.addEventListener("change", updateGHSChart);
  }

  const provinceFilter = document.getElementById("provinceFilter");
  if (provinceFilter) {
    provinceFilter.addEventListener("change", updateGHSChart);
  }

  // Export functionality
  const exportBtn = document.querySelector(".export-btn");
  const shareBtn = document.querySelector(".share-btn");

  if (exportBtn) {
    exportBtn.addEventListener("click", exportGHSData);
  }

  if (shareBtn) {
    shareBtn.addEventListener("click", shareGHSData);
  }
}

function updateGHSChart() {
  const selectedGases = [];
  const gasCheckboxes = document.querySelectorAll(
    '.gas-option input[type="checkbox"]:checked'
  );
  const provinceFilter = document.getElementById("provinceFilter");
  const selectedProvince = provinceFilter ? provinceFilter.value : "all";

  gasCheckboxes.forEach((checkbox) => {
    selectedGases.push(checkbox.value);
  });

  if (selectedGases.length > 0) {
    drawGHSChart(selectedGases, selectedProvince);
    updateOverviewCards(selectedGases[0], selectedProvince); // Update cards based on first selected gas and province
  }
}

function drawGHSChart(selectedGases, selectedProvince) {
  const ctx = document.getElementById("ghsChart");
  if (!ctx) return;

  // Destroy existing chart
  if (ghsChart) {
    ghsChart.destroy();
  }

  const chartType = document.getElementById("chartType")?.value || "line";
  const showTrendline =
    document.getElementById("showTrendline")?.checked || false;

  const datasets = [];
  const colors = {
    co2: "#e74c3c",
    ch4: "#3498db",
    n2o: "#27ae60",
  };

  // Province-specific colors for better distinction when showing all provinces
  const provinceColors = {
    punjab: "#8e44ad",
    sindh: "#432323",
    kpk: "#F08787",
    balochistan: "#f39c12",
  };

  // Helper to build dataset object
  function buildDataset(label, color, dataPoints) {
    return {
      label,
      data: dataPoints,
      borderColor: color,
      backgroundColor: chartType === "area" ? color + "20" : color,
      fill: chartType === "area",
      tension: 0.4,
      pointRadius: 2,
      pointHoverRadius: 5,
    };
  }

  // Helper function to blend two colors
  function blendColors(color1, color2, ratio) {
    // Convert hex colors to RGB
    const hex1 = color1.replace("#", "");
    const hex2 = color2.replace("#", "");

    const r1 = parseInt(hex1.substr(0, 2), 16);
    const g1 = parseInt(hex1.substr(2, 2), 16);
    const b1 = parseInt(hex1.substr(4, 2), 16);

    const r2 = parseInt(hex2.substr(0, 2), 16);
    const g2 = parseInt(hex2.substr(2, 2), 16);
    const b2 = parseInt(hex2.substr(4, 2), 16);

    // Blend the colors
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);

    return `rgb(${r}, ${g}, ${b})`;
  }

  // If "All Pakistan" is selected, show all provinces for ALL selected gases
  if (selectedProvince === "all") {
    const provinces = ["punjab", "sindh", "kpk", "balochistan"];

    // Show all selected gases for each province
    selectedGases.forEach((gas) => {
      provinces.forEach((prov) => {
        const data = ghsData.map((item) => ({
          x: item.year,
          y: item[`${prov}_${gas}`] || 0, // Use province-specific field from backend
        }));

        // Create a unique color for each gas-province combination
        const gasColor = colors[gas];
        const provinceColor = provinceColors[prov];

        // Blend gas color with province color for better distinction
        const blendedColor = blendColors(gasColor, provinceColor, 0.7);

        // Convert gas name to proper chemical formula
        const gasFormula =
          gas === "co2"
            ? "CO₂"
            : gas === "ch4"
            ? "CH₄"
            : gas === "n2o"
            ? "N₂O"
            : gas.toUpperCase();

        datasets.push(
          buildDataset(
            `${prov.charAt(0).toUpperCase() + prov.slice(1)} ${gasFormula}`,
            blendedColor,
            data
          )
        );
      });
    });
  } else {
    // Specific province selected → show selected gases for that province
    selectedGases.forEach((gas) => {
      const data = ghsData.map((item) => ({
        x: item.year,
        y: item[`${selectedProvince}_${gas}`] || 0, // Use province-specific field from backend
      }));

      // Convert gas name to proper chemical formula
      const gasFormula =
        gas === "co2"
          ? "CO₂"
          : gas === "ch4"
          ? "CH₄"
          : gas === "n2o"
          ? "N₂O"
          : gas.toUpperCase();

      datasets.push(buildDataset(gasFormula, colors[gas], data));
    });
  }

  // Add trendlines if requested
  if (showTrendline && datasets.length > 0) {
    datasets.forEach((dataset) => {
      const trendlineData = calculateTrendline(dataset.data);
      datasets.push({
        label: `${dataset.label} Trend`,
        data: trendlineData,
        borderColor: dataset.borderColor,
        backgroundColor: "transparent",
        borderDash: [5, 5],
        pointRadius: 0,
        tension: 0,
        fill: false,
      });
    });
  }

  // Update chart title
  const chartTitle = document.getElementById("chartTitle");
  if (chartTitle) {
    const gasNames = selectedGases
      .map((gas) => {
        switch (gas.toLowerCase()) {
          case "co2":
            return "CO₂";
          case "ch4":
            return "CH₄";
          case "n2o":
            return "N₂O";
          default:
            return gas.toUpperCase();
        }
      })
      .join(", ");
    const provinceName =
      selectedProvince === "all"
        ? "All Provinces"
        : selectedProvince.charAt(0).toUpperCase() + selectedProvince.slice(1);
    chartTitle.textContent = `${
      gasNames || "CO₂"
    } Emissions in ${provinceName} (1947-2024)`;
  }

  ghsChart = new Chart(ctx, {
    type: chartType === "area" ? "line" : chartType,
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false, // Change this to false to hide the legend
        },
        tooltip: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: function (context) {
              const label = context.dataset.label || "";
              const yVal = context.parsed.y;

              // Convert gas names to proper chemical formulas
              const formattedLabel = label
                .replace(/CO2/g, "CO₂")
                .replace(/CH4/g, "CH₄")
                .replace(/N2O/g, "N₂O");

              return `${formattedLabel}: ${formatNumber(yVal)} Mt`;
            },
          },
        },
      },
      scales: {
        x: {
          type: "linear",
          position: "bottom",
          title: {
            display: true,
            text: "Year",
          },
          ticks: {
            callback: (value) => `${Math.trunc(value)}`,
            maxRotation: 0,
            autoSkip: true,
          },
        },
        y: {
          title: {
            display: true,
            text: "Emissions (Mt)",
          },
          min: 0,
          max: 140,
          ticks: {
            callback: (value) => `${formatNumber(value)}`,
          },
        },
      },
      interaction: {
        mode: "nearest",
        axis: "x",
        intersect: false,
      },
    },
  });

  // Attach click-to-lock behavior (hover remains normal until you click)
  enableLockOnClickForChart(ghsChart, ctx);
}

// Helper: lock tooltip to a clicked year; ignore hover until another point is clicked
function enableLockOnClickForChart(chart, canvas) {
  if (!chart || !canvas) return;

  // Remove previous listeners if any
  if (canvas._lockHandlers) {
    canvas.removeEventListener("click", canvas._lockHandlers.onClick);
  }

  // Remember default interactive events so we can restore hover when unlocked
  const defaultEvents =
    chart.options && chart.options.events
      ? [...chart.options.events]
      : Chart.defaults.events
      ? [...Chart.defaults.events]
      : [
          "mousemove",
          "mouseout",
          "click",
          "touchstart",
          "touchmove",
          "touchend",
        ];

  function stickToIndex(index) {
    if (index == null) return;
    const active = chart.data.datasets.map((_, datasetIndex) => ({
      datasetIndex,
      index,
    }));
    chart.setActiveElements(active);
    // Position tooltip near first dataset element if available
    const firstMeta = chart.getDatasetMeta(0);
    const el = firstMeta && firstMeta.data && firstMeta.data[index];
    const pos = el ? { x: el.x, y: el.y } : undefined;
    if (chart.tooltip && chart.tooltip.setActiveElements) {
      chart.tooltip.setActiveElements(active, pos);
    }
    chart.update();
  }

  const onClick = (event) => {
    const points = chart.getElementsAtEventForMode(
      event,
      "nearest",
      { intersect: true },
      true
    );
    if (points && points.length) {
      canvas._lockedIndex = points[0].index;
      // Disable hover by restricting events to click only while locked
      chart.options.events = ["click"];
      stickToIndex(canvas._lockedIndex);
    } else if (canvas._lockedIndex == null) {
      // If not locked, keep default hover behavior
      chart.options.events = [...defaultEvents];
    } else {
      // Optional: Clicking empty space while locked keeps lock; do nothing
    }
  };

  canvas.addEventListener("click", onClick);
  canvas._lockHandlers = { onClick };

  // If a lock existed before chart re-creation, restore it
  if (canvas._lockedIndex != null) {
    // Delay to ensure meta elements exist
    chart.options.events = ["click"]; // maintain click-only while locked
    setTimeout(() => stickToIndex(canvas._lockedIndex), 0);
  } else {
    chart.options.events = [...defaultEvents];
  }
}

function updateOverviewCards(gasType, selectedProvince) {
  if (!ghsData.length) return;

  const gasData = ghsData
    .map(
      (item) =>
        selectedProvince === "all"
          ? item[gasType] || 0 // Fallback for national totals if available
          : item[`${selectedProvince}_${gasType}`] || 0 // Use province-specific field
    )
    .filter((val) => val !== undefined && val !== null);

  if (gasData.length === 0) return;

  const latest = gasData[gasData.length - 1];
  const average = gasData.reduce((sum, val) => sum + val, 0) / gasData.length;
  const peak = Math.max(...gasData);
  const lowest = Math.min(...gasData);

  // Get proper gas name with subscript
  const getGasDisplayName = (gas) => {
    switch (gas.toLowerCase()) {
      case "co2":
        return "CO₂";
      case "ch4":
        return "CH₄";
      case "n2o":
        return "N₂O";
      default:
        return gas.toUpperCase();
    }
  };

  // Update overview cards
  const overviewCards = document.querySelectorAll(".overview-card");
  if (overviewCards.length >= 4) {
    overviewCards[0].querySelector(
      ".overview-value"
    ).textContent = `${latest.toFixed(3)} Mt`;
    overviewCards[1].querySelector(
      ".overview-value"
    ).textContent = `${average.toFixed(1)} Mt`;
    overviewCards[2].querySelector(
      ".overview-value"
    ).textContent = `${peak.toFixed(3)} Mt`;
    overviewCards[3].querySelector(
      ".overview-value"
    ).textContent = `${lowest.toFixed(3)} Mt`;
  }
}

function exportGHSData() {
  if (!ghsData.length) return;

  const csvContent = convertToCSV(ghsData);
  downloadCSV(csvContent, "pakistan_ghs_emissions.csv");
}

function shareGHSData() {
  if (navigator.share) {
    navigator.share({
      title: "Pakistan GHS Emissions Data",
      text: "Check out this climate data from Pakistan",
      url: window.location.href,
    });
  } else {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert("URL copied to clipboard!");
    });
  }
}

// Temperature Chart
function initializeTemperatureChart() {
  const ctx = document.getElementById("temperatureChart");
  if (!ctx) return;

  // Setup filters first if not already done
  setupTemperatureFilters();
  
  // Ensure default values are set before updating chart (1947-2024)
  const startYearSelect = document.getElementById("temperatureStartYear");
  const endYearSelect = document.getElementById("temperatureEndYear");
  const provinceSelect = document.getElementById("temperatureProvince");
  
  // Force set default values to 1947-2024
  if (startYearSelect) {
    startYearSelect.value = "1947";
  }
  if (endYearSelect) {
    endYearSelect.value = "2024";
  }
  if (provinceSelect && !provinceSelect.value) {
    provinceSelect.value = "all";
  }
  
  // Use the filtered chart function instead of drawing all data
  // Small delay to ensure DOM is ready
  setTimeout(() => {
    updateTemperatureChartWithFilters();
  }, 50);
}

// Glacier Chart Initialization
function initializeGlacierChart() {
  const ctx = document.getElementById("glacierChart");
  if (!ctx) return;

  if (glacierChart) {
    glacierChart.destroy();
  }

  glacierChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
          position: "top",
        },
        title: {
          display: true,
          text: "Glacier Change Analysis",
        },
      },
      scales: {
        x: {
          type: "linear", // treat as numeric axis
          min: 1947,
          max: 2024,
          ticks: {
            stepSize: 5, // 5-year intervals
            callback: function (value) {
              return Math.round(value); // plain year label
            },
            // Force specific tick values for consistent 5-year intervals
            maxTicksLimit: 20,
            autoSkip: false,
          },
          // Generate specific tick values for 5-year intervals
          afterBuildTicks: function (axis) {
            const ticks = [];
            for (let year = 1947; year <= 2024; year += 5) {
              ticks.push({ value: year });
            }
            // Ensure 2024 is included if it's not already there
            if (!ticks.some((tick) => tick.value === 2024)) {
              ticks.push({ value: 2024 });
            }
            axis.ticks = ticks;
          },
          title: {
            display: true,
            text: "Year",
          },
        },
        y: {
          display: true,
          title: {
            display: true,
            text: "Change Value",
          },
        },
      },
    },
  });

  setupGlacierFilters();
  setupGlacierChartOptions();
  updateGlacierChart();
}

function setupGlacierFilters() {
  // Populate glacier names
  const glacierNameFilter = document.getElementById("glacierNameFilter");
  if (glacierNameFilter && glacierChartData.length > 0) {
    // Clear existing options first
    glacierNameFilter.innerHTML = '<option value="all">All Glaciers</option>';

    const uniqueGlaciers = [
      ...new Set(
        glacierChartData
          .map((item) => item.glacier_name || item.name || "Unknown")
          .filter((name) => name !== "Unknown")
      ),
    ];
    uniqueGlaciers.forEach((glacier) => {
      const option = document.createElement("option");
      option.value = glacier;
      option.textContent = glacier;
      glacierNameFilter.appendChild(option);
    });
  }

  // Populate date ranges
  const startDateFilter = document.getElementById("glacierStartDate");
  const endDateFilter = document.getElementById("glacierEndDate");

  if (startDateFilter && endDateFilter && glacierChartData.length > 0) {
    // Clear existing options first
    startDateFilter.innerHTML = '<option value="">Select Start Date</option>';
    endDateFilter.innerHTML = '<option value="">Select End Date</option>';

    const uniqueDates = [
      ...new Set(
        glacierChartData
          .map((item) => item.begin_date || item.start_date)
          .filter((date) => date)
      ),
    ].sort();

    uniqueDates.forEach((date) => {
      const startOption = document.createElement("option");
      startOption.value = date;
      startOption.textContent =
        typeof date === "number"
          ? new Date((date - 25569) * 86400 * 1000).toLocaleDateString()
          : new Date(date).toLocaleDateString();
      startDateFilter.appendChild(startOption);

      const endOption = document.createElement("option");
      endOption.value = date;
      endOption.textContent =
        typeof date === "number"
          ? new Date((date - 25569) * 86400 * 1000).toLocaleDateString()
          : new Date(date).toLocaleDateString();
      endDateFilter.appendChild(endOption);
    });
  }

  // Add event listeners
  if (glacierNameFilter) {
    glacierNameFilter.addEventListener("change", updateGlacierChart);
  }
  if (startDateFilter) {
    startDateFilter.addEventListener("change", updateGlacierChart);
  }
  if (endDateFilter) {
    endDateFilter.addEventListener("change", updateGlacierChart);
  }
}

function setupGlacierChartOptions() {
  const chartTypeSelect = document.getElementById("glacierChartType");
  const chartStyleSelect = document.getElementById("glacierChartStyle");
  const trendlineCheckbox = document.getElementById("showGlacierTrendline");

  if (chartTypeSelect) {
    chartTypeSelect.addEventListener("change", updateGlacierChart);
  }
  if (chartStyleSelect) {
    chartStyleSelect.addEventListener("change", updateGlacierChart);
  }
  if (trendlineCheckbox) {
    trendlineCheckbox.addEventListener("change", updateGlacierChart);
  }

  // Export and share buttons
  const exportBtn = document.getElementById("exportGlacierBtn");
  const shareBtn = document.getElementById("shareGlacierBtn");

  if (exportBtn) {
    exportBtn.addEventListener("click", exportGlacierData);
  }
  if (shareBtn) {
    shareBtn.addEventListener("click", shareGlacierData);
  }
}

function updateGlacierChart() {
  const selectedGlacier =
    document.getElementById("glacierNameFilter")?.value || "all";
  const selectedType =
    document.getElementById("glacierChartType")?.value || "elevation";
  const selectedStyle =
    document.getElementById("glacierChartStyle")?.value || "line";
  const showTrendline =
    document.getElementById("showGlacierTrendline")?.checked || false;

  drawGlacierChart(selectedGlacier, selectedType, selectedStyle, showTrendline);
}

// Province Map with Boundaries
function initializeProvinceMap() {
  const mapContainer = document.getElementById("provinceMap");
  if (!mapContainer) return;

  if (provinceMap) {
    provinceMap.remove();
  }

  // Set proper map container size - responsive
  mapContainer.style.height = "500px";
  mapContainer.style.width = "100%";
  mapContainer.style.overflow = "hidden";
  mapContainer.style.minHeight = "400px";

  provinceMap = L.map("provinceMap", {
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    boxZoom: false,
    keyboard: false,
    dragging: true,
    touchZoom: true,
  }).setView([30.3753, 69.3451], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 18,
    minZoom: 4,
  }).addTo(provinceMap);

  // Populate year dropdown for emissions map
  const yearSelect = document.getElementById("emissionsYearSelect");
  if (yearSelect) {
    // Populate dropdown with years from 1947 to 2024
    populateYearDropdown(yearSelect, 1947, 2024);
    
    // Set default to latest year (2024)
    if (!yearSelect.value || yearSelect.value === "") {
      yearSelect.value = "2024";
    }

    // Add event listener for year selection
    yearSelect.addEventListener("change", function () {
      const selectedYear = this.value;
      const activeGasBtn = document.querySelector(".gas-btn.active");
      const selectedGas = activeGasBtn ? activeGasBtn.dataset.gas : "co2";
      drawProvinceBoundaries(selectedGas);
    });
  }

  initializeProvinceControls();
  drawProvinceBoundaries("co2");

  // Force map resize to prevent overflow and make responsive
  setTimeout(() => {
    provinceMap.invalidateSize();
  }, 100);

  // Handle window resize for map responsiveness (debounced)
  let resizeTimeout;
  const handleResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (provinceMap) {
        provinceMap.invalidateSize();
      }
    }, 150);
  };
  
  // Remove old listener if exists and add new one
  window.removeEventListener("resize", handleResize);
  window.addEventListener("resize", handleResize);
}

// Temperature Map with Boundaries
// Update the initializeTemperatureMap function
function initializeTemperatureMap() {
  const mapContainer = document.getElementById("temperatureMap");
  if (!mapContainer) return;

  if (temperatureMap) {
    temperatureMap.remove();
  }

  mapContainer.style.height = "500px";
  mapContainer.style.width = "100%";
  mapContainer.style.overflow = "hidden";
  mapContainer.style.minHeight = "400px";

  temperatureMap = L.map("temperatureMap", {
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    boxZoom: false,
    keyboard: false,
    dragging: true,
    touchZoom: true,
  }).setView([30.3753, 69.3451], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 18,
    minZoom: 4,
  }).addTo(temperatureMap);

  // Populate year dropdown for temperature map
  const yearSelect = document.getElementById("temperatureYearSelect");
  if (yearSelect) {
    // Populate dropdown with years from 1947 to 2024
    populateYearDropdown(yearSelect, 1947, 2024);
    
    // Set default to latest year (2024)
    if (!yearSelect.value || yearSelect.value === "") {
      yearSelect.value = "2024";
    }

    // Add event listener for year selection
    yearSelect.addEventListener("change", function () {
      const selectedYear = this.value;
      drawTemperatureBoundaries(selectedYear);
      updateTemperatureLegend(selectedYear);
    });
  }

  // Initial draw with default year
  const initialYear = yearSelect?.value || "2024";
  drawTemperatureBoundaries(initialYear);

  setTimeout(() => {
    temperatureMap.invalidateSize();
  }, 100);

  // Handle window resize for map responsiveness (debounced)
  let resizeTimeout;
  const handleResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (temperatureMap) {
        temperatureMap.invalidateSize();
      }
    }, 150);
  };
  
  // Remove old listener if exists and add new one
  window.removeEventListener("resize", handleResize);
  window.addEventListener("resize", handleResize);
}

// Add a new function to update the temperature legend

function updateTemperatureLegend(year) {
  // Find data for this year
  const yearData = temperatureData.find((item) => {
    if (typeof item.year === "string") {
      return item.year === year || item.year.startsWith(year);
    }
    return item.year.toString() === year;
  });

  if (!yearData) return;

  // Province mapping with modern names
  const provinceTemperatures = {
    Punjab: yearData.punjab || 0,
    Sindh: yearData.sindh || 0,
    KPK: yearData.kpk || 0,
    Balochistan: yearData.balochistan || 0,
  };

  // Update the temperature data display above the map
  const tempDataDiv = document.querySelector(".temperature-data");
  if (tempDataDiv) {
    tempDataDiv.innerHTML = `
      <h4>Temperature Data (${year})</h4>
      <div class="temp-scale">
        <span class="temp-item" style="background: #E3F5FF">Punjab: ${provinceTemperatures[
          "Punjab"
        ].toFixed(2)}°C</span>
        <span class="temp-item" style="background: #94D4FF">Sindh: ${provinceTemperatures[
          "Sindh"
        ].toFixed(2)}°C</span>
        <span class="temp-item" style="background: #3AA1FF">KPK: ${provinceTemperatures[
          "KPK"
        ].toFixed(2)}°C</span>
        <span class="temp-item" style="background: #0066CC">Balochistan: ${provinceTemperatures[
          "Balochistan"
        ].toFixed(2)}°C</span>
      </div>
    `;
  }
}

function drawTemperatureBoundaries(year) {
  if (!temperatureMap) return;

  // Clear old province layer (not tiles)
  if (provinceLayer) {
    temperatureMap.removeLayer(provinceLayer);
  }

  // Find year data - handle both string and number formats
  let yearData = temperatureData.find((item) => {
    let itemYear;
    if (typeof item.year === "string") {
      // Extract year from "YYYY-MM" format or plain year string
      itemYear = item.year.split("-")[0];
    } else if (typeof item.year === "number") {
      itemYear = item.year.toString();
    } else {
      itemYear = item.year?.toString() || "";
    }
    return itemYear === year.toString();
  });

  // Fallback to latest data if not found
  if (!yearData && temperatureData.length > 0) {
    yearData = temperatureData[temperatureData.length - 1];
    console.warn(`No temperature data found for year ${year}, using latest available data`);
  }

  if (!yearData) {
    console.error("No temperature data available");
    return;
  }

  // Use modern province names that match GeoJSON
  const mainProvinces = ["Punjab", "Sind", "KPK", "Baluchistan"];

  const provinceTemperatures = {
    Punjab: yearData.punjab || 0,
    Sind: yearData.sindh || 0,
    KPK: yearData.kpk || 0,
    Baluchistan: yearData.balochistan || 0,
  };

  fetch(
    "https://raw.githubusercontent.com/PakData/GISData/master/PAK-GeoJSON/PAK_adm1.json"
  )
    .then((response) => response.json())
    .then((geoData) => {
      // Normalize GeoJSON province names to match our data
      geoData.features.forEach((f) => {
        if (f.properties.NAME_1 === "N.W.F.P.") f.properties.NAME_1 = "KPK";
        // Keep "Sind" as "Sind" to match mainProvinces array
        // Keep "Baluchistan" as "Baluchistan" to match mainProvinces array
      });

      const values = Object.values(provinceTemperatures);
      const max = Math.max(...values);
      const min = Math.min(...values);

      provinceLayer = L.geoJson(geoData, {
        style: (f) => {
          const name = f.properties.NAME_1;
          if (!provinceTemperatures[name]) {
            return {
              fillColor: "#e0e0e0",
              color: "#cccccc",
              weight: 1,
              fillOpacity: 0.2,
            };
          }

          const v = provinceTemperatures[name];
          const intensity = max > min ? (v - min) / (max - min) : 0;
          const color = getTemperatureColor(intensity);

          return {
            fillColor: color,
            color: "#005",
            weight: 2,
            fillOpacity: 0.8,
          };
        },
        onEachFeature: (f, l) => {
          const name = f.properties.NAME_1;
          if (!provinceTemperatures[name]) return;

          const v = provinceTemperatures[name];
          l.bindPopup(
            `<b>${name}</b><br>Temperature: ${v.toFixed(2)}°C<br>Year: ${year}`
          );
          l.on("mouseover", function () {
            this.setStyle({ fillOpacity: 1, color: "#003", weight: 3 });
          });
          l.on("mouseout", function () {
            this.setStyle({ fillOpacity: 0.8, color: "#005", weight: 2 });
          });
        },
      }).addTo(temperatureMap);

      // Update legend
      updateTemperatureLegend(year);
      addTemperatureMapLegend(
        year,
        provinceTemperatures,
        min,
        max,
        Object.keys(provinceTemperatures)
      );
    });
}

function initializeProvinceControls() {
  const gasBtns = document.querySelectorAll(".gas-btn");
  gasBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      gasBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const selectedGas = btn.dataset.gas;
      drawProvinceBoundaries(selectedGas);
    });
  });
}

// --- EMISSIONS MAP: Only 4 main provinces, red scale, dynamic by gas ---
function drawProvinceBoundaries(gasType) {
  if (!provinceMap) return;

  // Clear existing layers
  provinceMap.eachLayer((layer) => {
    if (layer instanceof L.Polygon) {
      provinceMap.removeLayer(layer);
    }
  });

  // Use the actual GeoJSON province names
  const mainProvinces = ["Punjab", "Sind", "N.W.F.P.", "Baluchistan"];

  // Get selected year from dropdown
  const selectedYear =
    document.getElementById("emissionsYearSelect")?.value || "2024";

  // Get data for the selected year
  const yearData =
    ghsData.find((item) => item.year.toString() === selectedYear) ||
    ghsData[ghsData.length - 1];

  console.log("=== EMISSIONS DEBUG ===");
  console.log("Selected year:", selectedYear);
  console.log("Year data found:", yearData);
  console.log("Available fields in year data:", Object.keys(yearData || {}));

  // Province-wise emissions data mapping to database fields
  const provinceEmissions = {
    co2: {
      Punjab: yearData ? yearData.punjab_co2 : 0,
      Sind: yearData ? yearData.sindh_co2 : 0, // Map 'Sind' to 'sindh_co2'
      "N.W.F.P.": yearData ? yearData.kpk_co2 : 0, // Map 'N.W.F.P.' to 'kpk_co2'
      Baluchistan: yearData ? yearData.balochistan_co2 : 0, // Map 'Baluchistan' to 'balochistan_co2'
    },
    ch4: {
      Punjab: yearData ? yearData.punjab_ch4 : 0,
      Sind: yearData ? yearData.sindh_ch4 : 0,
      "N.W.F.P.": yearData ? yearData.kpk_ch4 : 0,
      Baluchistan: yearData ? yearData.balochistan_ch4 : 0,
    },
    n2o: {
      Punjab: yearData ? yearData.punjab_n2o : 0,
      Sind: yearData ? yearData.sindh_n2o : 0,
      "N.W.F.P.": yearData ? yearData.kpk_n2o : 0,
      Baluchistan: yearData ? yearData.balochistan_n2o : 0,
    },
  };

  console.log("Emissions data for", gasType, ":", provinceEmissions[gasType]);

  fetch(
    "https://raw.githubusercontent.com/PakData/GISData/master/PAK-GeoJSON/PAK_adm1.json"
  )
    .then((response) => response.json())
    .then((geoData) => {
      console.log("=== GEOJSON DEBUG ===");
      console.log(
        "All province names in GeoJSON:",
        geoData.features.map((f) => f.properties.NAME_1)
      );

      const values = mainProvinces.map(
        (p) => provinceEmissions[gasType][p] || 0
      );
      const max = Math.max(...values);
      const min = Math.min(...values);

      console.log("Province values:", values);
      console.log("Max:", max, "Min:", min);

      L.geoJson(geoData, {
        style: (f) => {
          const name = f.properties.NAME_1;
          console.log("Processing province:", name);

          if (!mainProvinces.includes(name)) {
            console.log("Province not matched:", name);
            return {
              fillColor: "#e0e0e0",
              color: "#cccccc",
              weight: 1,
              fillOpacity: 0.2,
              opacity: 0.5,
            };
          }

          const v = provinceEmissions[gasType][name] || 0;
          const intensity = max > min ? (v - min) / (max - min) : 0;
          const color = getProvinceBackgroundColor(intensity, gasType);

          console.log(
            "Province:",
            name,
            "Value:",
            v,
            "Intensity:",
            intensity,
            "Color:",
            color
          );

          return {
            fillColor: color,
            color: "#a00",
            weight: 2,
            fillOpacity: 0.8,
            opacity: 1,
          };
        },
        onEachFeature: (f, l) => {
          const originalName = f.properties.NAME_1;
          let name = originalName;

          // ✅ Convert N.W.F.P. to KPK for display
          if (name === "N.W.F.P.") name = "KPK";

          if (!mainProvinces.includes(originalName)) return;

          const v = provinceEmissions[gasType][originalName] || 0;
          const values = mainProvinces.map(
            (p) => provinceEmissions[gasType][p] || 0
          );
          const max = Math.max(...values);
          const min = Math.min(...values);
          const intensity = max > min ? (v - min) / (max - min) : 0;
          const getGasDisplayName = (gas) => {
            switch (gas.toLowerCase()) {
              case "co2":
                return "CO₂";
              case "ch4":
                return "CH₄";
              case "n2o":
                return "N₂O";
              default:
                return gas.toUpperCase();
            }
          };
          l.bindPopup(
            `<b>${name}</b><br>${getGasDisplayName(gasType)}: ${v.toFixed(
              2
            )} Mt<br>Year: ${selectedYear}`
          );
          l.on("mouseover", function (e) {
            this.setStyle({ fillOpacity: 1, color: "#800", weight: 3 });
          });
          l.on("mouseout", function (e) {
            this.setStyle({ fillOpacity: 0.8, color: "#a00", weight: 2 });
          });
        },
      }).addTo(provinceMap);
      addEnhancedMapLegend(
        gasType,
        provinceEmissions[gasType],
        mainProvinces,
        selectedYear
      );
    });
}

// Red color scale for emissions (darker = higher)
function getProvinceBackgroundColor(intensity, gasType) {
  // Red scale for emissions
  const base = [255, 80, 80]; // light red
  const dark = [120, 0, 0]; // dark red
  const r = Math.round(base[0] + (dark[0] - base[0]) * intensity);
  const g = Math.round(base[1] + (dark[1] - base[1]) * intensity);
  const b = Math.round(base[2] + (dark[2] - base[2]) * intensity);
  return `rgb(${r},${g},${b})`;
}

// Legend for emissions map (only 4 provinces)
function addEnhancedMapLegend(gasType, emissionsData, mainProvinces, year) {
  const legendContainer = document.getElementById("mapLegendContainer");
  if (legendContainer) legendContainer.innerHTML = "";
  const values = mainProvinces.map((p) => emissionsData[p] || 0);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const steps = 4;
  const getGasDisplayName = (gas) => {
    switch (gas.toLowerCase()) {
      case "co2":
        return "CO₂";
      case "ch4":
        return "CH₄";
      case "n2o":
        return "N₂O";
      default:
        return gas.toUpperCase();
    }
  };
  let legendHTML = `<h4>${getGasDisplayName(
    gasType
  )} Emissions (Mt) - ${year}</h4><div class='legend-content'>`;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const val = (min + (max - min) * t).toFixed(2);
    legendHTML += `<div class='color-item'><div class='color-box' style='background:${getProvinceBackgroundColor(
      t,
      gasType
    )}; width:20px; height:15px; display:inline-block; margin-right:8px;'></div><span class='color-label'>${val} Mt</span></div>`;
  }
  legendHTML += "</div>";
  if (legendContainer) legendContainer.innerHTML = legendHTML;
}


// Blue color scale for temperature (darker = higher)
function getTemperatureColor(intensity) {
  // Blue scale for temperature
  const base = [180, 220, 255]; // light blue
  const dark = [0, 0, 120]; // dark blue
  const r = Math.round(base[0] + (dark[0] - base[0]) * intensity);
  const g = Math.round(base[1] + (dark[1] - base[1]) * intensity);
  const b = Math.round(base[2] + (dark[2] - base[2]) * intensity);
  return `rgb(${r},${g},${b})`;
}

// Legend for temperature map (only 4 provinces)
function addTemperatureMapLegend(year, temperatures, min, max, mainProvinces) {
  const legendContainer = document.getElementById(
    "temperatureMapLegendContainer"
  );
  if (legendContainer) legendContainer.innerHTML = "";
  const values = mainProvinces.map((p) => temperatures[p] || 0);
  const steps = 4;
  let legendHTML = `<h4>Temperature Data (${year})</h4><div class='legend-content'>`;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const val = (min + (max - min) * t).toFixed(2);
    legendHTML += `<div class='color-item'><div class='color-box' style='background:${getTemperatureColor(
      t
    )}; width:20px; height:15px; display:inline-block; margin-right:8px;'></div><span class='color-label'>${val} °C</span></div>`;
  }
  legendHTML += "</div>";
  if (legendContainer) legendContainer.innerHTML = legendHTML;
}

// Glacier Map
function initializeGlacierMap() {
  const mapContainer = document.getElementById("glacierMap");
  if (!mapContainer) return;

  if (glacierMap) {
    glacierMap.remove();
  }

  glacierMap = L.map("glacierMap", {
    zoomControl: true,
    scrollWheelZoom: true,
  }).setView([35.9078, 74.3441], 7);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(glacierMap);

  // Add all glaciers to map without any filtering
  addAllGlaciersToMap();
}

function addAllGlaciersToMap() {
  if (!glacierData.length) return;

  // Show all glaciers without any limit or filtering
  glacierData.forEach((glacier) => {
    const marker = L.circleMarker([glacier.latitude, glacier.longitude], {
      radius: 4,
      fillColor: "#3498db",
      color: "#2980b9",
      weight: 1,
      opacity: 1,
      fillOpacity: 0.8,
    }).addTo(glacierMap);

    marker.bindPopup(`
      <div style="font-family: Arial, sans-serif; min-width: 180px;">
        <h4 style="margin: 0 0 8px 0; color: #2c3e50; border-bottom: 1px solid #3498db; padding-bottom: 4px;">
          <strong>Name:</strong> ${
            glacier.short_name || glacier.names || "Unnamed Glacier"
          }
        </h4>
        <div style="font-size: 13px; margin-bottom: 4px;">
          <strong>Country:</strong> ${glacier.country || "N/A"}
        </div>
        <div style="font-size: 13px; margin-bottom: 4px;">
          <strong>Region:</strong> ${glacier.gtng_region || "N/A"}
        </div>
         <div style="font-size: 13px; margin-bottom: 4px;">
          <strong>ID:</strong> ${glacier.id || glacier.glims_id || "N/A"}
        </div>
        <div style="font-size: 13px; color: #7f8c8d;">
          <strong>Coordinates:</strong> ${glacier.latitude.toFixed(
            4
          )}, ${glacier.longitude.toFixed(4)}
        </div>
      </div>
    `);
  });

  // Add glacier information panel
  addGlacierInfoPanel(glacierData.length);
}

function addGlacierInfoPanel(totalGlaciers) {
  const info = L.control({ position: "topright" });
  info.onAdd = function () {
    const div = L.DomUtil.create("div", "glacier-info");
    div.innerHTML = `
      <div style="background: white; padding: 12px; border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-family: Arial, sans-serif;">
        <h4 style="margin: 0 0 8px 0; color: #2c3e50; font-size: 14px;">
          <i class="fas fa-mountain" style="color: #3498db; margin-right: 6px;"></i>
          Glacier Information
        </h4>
        <div style="font-size: 13px; color: #34495e;">
          <div style="margin-bottom: 4px;">
            <strong>Total Glaciers:</strong> ${totalGlaciers.toLocaleString()}
          </div>
          <div style="font-size: 11px; color: #7f8c8d; margin-top: 6px;">
            All glaciers are displayed without filtering
          </div>
        </div>
      </div>
    `;
    return div;
  };
  info.addTo(glacierMap);
}

// FAQ functionality
function initializeFAQ() {
  document.querySelectorAll(".faq-question").forEach((question) => {
    question.addEventListener("click", () => {
      const item = question.parentNode;
      item.classList.toggle("active");

      // Close other open items
      document.querySelectorAll(".faq-item").forEach((otherItem) => {
        if (otherItem !== item && otherItem.classList.contains("active")) {
          otherItem.classList.remove("active");
        }
      });
    });
  });
}

// Animation functionality
function initializeAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, observerOptions);

  document.querySelectorAll(".animate-text").forEach((el) => {
    observer.observe(el);
  });
}

// Utility functions
function showLoading() {
  const loading = document.querySelector(".loading-indicator");
  if (loading) {
    loading.classList.add("show");
  }
}

function hideLoading() {
  const loading = document.querySelector(".loading-indicator");
  if (loading) {
    loading.classList.remove("show");
  }
}

function showError(message) {
  const error = document.querySelector(".error-message");
  if (error) {
    error.querySelector("span").textContent = message;
    error.classList.add("show");
    setTimeout(() => {
      error.classList.remove("show");
    }, 5000);
  }
}

function convertToCSV(data) {
  if (!data.length) return "";

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) => headers.map((header) => row[header]).join(",")),
  ].join("\n");

  return csvContent;
}

function downloadCSV(content, filename) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// Number formatting helper for axis ticks and tooltips
function formatNumber(value) {
  const num = Number(value);
  if (!isFinite(num)) return "0";
  const abs = Math.abs(num);
  const decimals = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  });
});

// Add CSS for map legend and glacier info
const style = document.createElement("style");
style.textContent = `
    .map-legend {
        background: white;
        padding: 10px;
        border-radius: 5px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    /* Ensure error toast never blocks clicks on tabs/maps */
    .error-message { pointer-events: none; }
    
    .map-legend h4 {
        margin: 0 0 10px 0;
        font-size: 14px;
    }
    
    .map-legend div {
        display: flex;
        align-items: center;
        margin-bottom: 5px;
    }
    
    .map-legend span {
        width: 20px;
        height: 15px;
        margin-right: 8px;
        border-radius: 3px;
    }
    
    .glacier-info {
        background: white;
        padding: 10px;
        border-radius: 5px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    }
    
    .glacier-info h4 {
        margin: 0 0 5px 0;
        font-size: 14px;
    }
    
    .glacier-info p {
        margin: 0;
        font-size: 12px;
        color: #666;
    }
`;
document.head.appendChild(style);

function handleVideoPlayback() {
  const video = document.querySelector(".hero-video");
  const heroFallback = document.querySelector(".hero-fallback");

  if (video) {
    // Listen for errors during video loading/playback
    video.addEventListener("error", (e) => {
      console.error("Video playback error:", e);
      if (heroFallback) {
        heroFallback.style.display = "block";
      }
    });

    // Attempt to play the video
    video
      .play()
      .then(() => {
        console.log("Video started playing successfully.");
        if (heroFallback) {
          heroFallback.style.display = "none"; // Hide fallback if video plays
        }
      })
      .catch((error) => {
        console.warn("Video autoplay prevented or failed:", error);
        // If autoplay is prevented, ensure the fallback is visible
        if (heroFallback) {
          heroFallback.style.display = "block";
        }
      });
  } else {
    console.warn("Hero video element not found.");
    if (heroFallback) {
      heroFallback.style.display = "block"; // Ensure fallback is visible if video element is missing
    }
  }
}

// Year dropdown helpers removed — year selection UI was removed from effects page.

// Add this function after initializeApp
// Helper function to populate year dropdown
function populateYearDropdown(selectElement, startYear, endYear) {
  if (!selectElement) return;
  
  // Clear existing options
  selectElement.innerHTML = "";
  
  // Add years in descending order (newest first)
  for (let year = endYear; year >= startYear; year--) {
    const option = document.createElement("option");
    option.value = year.toString();
    option.textContent = year.toString();
    selectElement.appendChild(option);
  }
}

// Flag to prevent duplicate filter setup
let temperatureFiltersSetup = false;

function setupTemperatureFilters() {
  const startYearSelect = document.getElementById("temperatureStartYear");
  const endYearSelect = document.getElementById("temperatureEndYear");
  const provinceSelect = document.getElementById("temperatureProvince");
  const chartTypeSelect = document.getElementById("temperatureChartType");
  const trendlineCheckbox = document.getElementById("showTemperatureTrendline");
  const exportBtn = document.getElementById("exportTemperatureBtn");
  const shareBtn = document.getElementById("shareTemperatureBtn");

  // Populate year dropdowns dynamically
  if (startYearSelect && endYearSelect) {
    // Only populate if empty or if we need to reset
    if (startYearSelect.options.length === 0 || !temperatureFiltersSetup) {
      populateYearDropdown(startYearSelect, 1947, 2024);
      populateYearDropdown(endYearSelect, 1947, 2024);
    }

    // Set default values only if not already set
    if (!startYearSelect.value || startYearSelect.value === "") {
      startYearSelect.value = "1947";
    }
    if (!endYearSelect.value || endYearSelect.value === "") {
      endYearSelect.value = "2024";
    }
  }

  // Only add event listeners if not already set up
  if (!temperatureFiltersSetup) {
    // Add event listeners for all controls
    if (startYearSelect) {
      startYearSelect.addEventListener("change", updateTemperatureChartWithFilters);
    }
    if (endYearSelect) {
      endYearSelect.addEventListener("change", updateTemperatureChartWithFilters);
    }
    if (provinceSelect) {
      provinceSelect.addEventListener("change", updateTemperatureChartWithFilters);
    }
    if (chartTypeSelect) {
      chartTypeSelect.addEventListener("change", updateTemperatureChartWithFilters);
    }
    if (trendlineCheckbox) {
      trendlineCheckbox.addEventListener("change", updateTemperatureChartWithFilters);
    }

    // Export functionality
    if (exportBtn) {
      exportBtn.addEventListener("click", exportTemperatureData);
    }

    if (shareBtn) {
      shareBtn.addEventListener("click", shareTemperatureData);
    }

    temperatureFiltersSetup = true;
  }
}

async function updateTemperatureChartWithFilters() {
  const startYear = document.getElementById("temperatureStartYear")?.value;
  const endYear = document.getElementById("temperatureEndYear")?.value;
  const province = document.getElementById("temperatureProvince")?.value || "all";
  const chartType =
    document.getElementById("temperatureChartType")?.value || "line";
  const showTrendline =
    document.getElementById("showTemperatureTrendline")?.checked || false;

  // Use existing temperature data instead of fetching with unsupported parameters
  try {
    if (!temperatureData || temperatureData.length === 0) {
      console.warn("No temperature data available");
      return;
    }

    // Filter existing temperature data on frontend
    const processedData = temperatureData.filter((item) => {
      let itemYear;
      
      if (typeof item.year === "string") {
        // Extract year from "YYYY-MM" format or plain year string
        itemYear = parseInt(item.year.split("-")[0]) || 0;
      } else if (typeof item.year === "number") {
        itemYear = item.year;
      } else {
        return false; // Skip invalid data
      }
      
      const start = parseInt(startYear) || 1947;
      const end = parseInt(endYear) || 2024;
      
      return itemYear >= start && itemYear <= end;
    });

    if (processedData.length === 0) {
      console.warn("No data found for selected year range");
      return;
    }

    drawFilteredTemperatureChart(
      processedData,
      province,
      chartType,
      showTrendline
    );
  } catch (err) {
    console.error("Error updating temperature chart:", err);
  }
}

function drawFilteredTemperatureChart(
  filteredData,
  province,
  chartType = "line",
  showTrendline = false
) {
  const ctx = document.getElementById("temperatureChart");
  if (!ctx) return;
  if (temperatureChart) temperatureChart.destroy();

  // Only show the selected province
  const provinceNames = {
    punjab: "Punjab",
    sindh: "Sindh",
    kpk: "KPK",
    balochistan: "Balochistan",
    all: "All Provinces",
  };
  const provinceColors = {
    punjab: "#e74c3c",
    sindh: "#3498db",
    kpk: "#27ae60",
    balochistan: "#f39c12",
  };

  let datasets = [];
  if (province === "all") {
    datasets = [
      {
        label: "Punjab",
        data: filteredData.map((item) => ({
          x: extractYearFromData(item.year),
          y: item.punjab || 0,
        })),
        borderColor: provinceColors.punjab,
        backgroundColor: provinceColors.punjab + "20",
        pointHoverBackgroundColor: provinceColors.punjab,
        pointHoverBorderColor: provinceColors.punjab,
        tension: 0.4,
        fill: chartType === "area",
      },
      {
        label: "Sindh",
        data: filteredData.map((item) => ({
          x: extractYearFromData(item.year),
          y: item.sindh || 0,
        })),
        borderColor: provinceColors.sindh,
        backgroundColor: provinceColors.sindh + "20",
        pointHoverBackgroundColor: provinceColors.sindh,
        pointHoverBorderColor: provinceColors.sindh,
        tension: 0.4,
        fill: chartType === "area",
      },
      {
        label: "KPK",
        data: filteredData.map((item) => ({
          x: extractYearFromData(item.year),
          y: item.kpk || 0,
        })),
        borderColor: provinceColors.kpk,
        backgroundColor: provinceColors.kpk + "20",
        pointHoverBackgroundColor: provinceColors.kpk,
        pointHoverBorderColor: provinceColors.kpk,
        tension: 0.4,
        fill: chartType === "area",
      },
      {
        label: "Balochistan",
        data: filteredData.map((item) => ({
          x: extractYearFromData(item.year),
          y: item.balochistan || 0,
        })),
        borderColor: provinceColors.balochistan,
        backgroundColor: provinceColors.balochistan + "20",
        pointHoverBackgroundColor: provinceColors.balochistan,
        pointHoverBorderColor: provinceColors.balochistan,
        tension: 0.4,
        fill: chartType === "area",
      },
    ];
  } else {
    // Single province selected
    const provinceKey = province.toLowerCase();
    datasets = [
      {
        label: provinceNames[province] || province,
        data: filteredData.map((item) => ({
          x: extractYearFromData(item.year),
          y: item[provinceKey] || item[province] || 0,
        })),
        borderColor: provinceColors[province] || "#3498db",
        backgroundColor: (provinceColors[province] || "#3498db") + "20",
        pointHoverBackgroundColor: provinceColors[province] || "#3498db",
        pointHoverBorderColor: provinceColors[province] || "#3498db",
        tension: 0.4,
        fill: chartType === "area",
      },
    ];
  }

  // Add trendline if requested
  if (showTrendline && datasets.length > 0) {
    datasets.forEach((dataset) => {
      const trendlineData = calculateTrendline(dataset.data);
      datasets.push({
        label: `${dataset.label} Trend`,
        data: trendlineData,
        borderColor: dataset.borderColor,
        backgroundColor: "transparent",
        borderDash: [5, 5],
        pointRadius: 0,
        tension: 0,
        fill: false,
      });
    });
  }

  temperatureChart = new Chart(ctx, {
    type: chartType === "area" ? "line" : chartType,
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      resizeDelay: 0,
      plugins: {
        legend: { 
          position: "top",
          display: true,
        },
        tooltip: { 
          mode: "index", 
          intersect: false,
        },
      },
      scales: {
        x: {
          type: "linear",
          position: "bottom",
          title: { display: true, text: "Year" },
          ticks: {
            callback: function (value) {
              return value.toString();
            },
          },
        },
        y: {
          title: { display: true, text: "Temperature (°C)" },
        },
      },
    },
  });

  // Handle window resize for chart responsiveness (debounced)
  let resizeTimeout;
  const handleResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (temperatureChart) {
        temperatureChart.resize();
      }
    }, 150);
  };
  
  // Remove old listener if exists and add new one
  window.removeEventListener("resize", handleResize);
  window.addEventListener("resize", handleResize);
}

// Helper function to extract year from data
function extractYearFromData(yearData) {
  if (typeof yearData === "string" && yearData.includes("-")) {
    return parseInt(yearData.split("-")[0]);
  }
  return parseInt(yearData);
}

// Helper function to calculate trendline
function calculateTrendline(data) {
  if (data.length < 2) return data;

  const n = data.length;
  const sumX = data.reduce((sum, point) => sum + point.x, 0);
  const sumY = data.reduce((sum, point) => sum + point.y, 0);
  const sumXY = data.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumXX = data.reduce((sum, point) => sum + point.x * point.x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return data.map((point) => ({
    x: point.x,
    y: slope * point.x + intercept,
  }));
}

function exportTemperatureData() {
  const startYear = document.getElementById("temperatureStartYear").value;
  const endYear = document.getElementById("temperatureEndYear").value;
  const province = document.getElementById("temperatureProvince").value;

  // Filter data based on current selections
  const filteredData = temperatureData.filter((item) => {
    if (item.year && typeof item.year === "string") {
      const itemYear = item.year.split("-")[0];
      return itemYear >= startYear && itemYear <= endYear;
    }
    return true;
  });

  if (!filteredData.length) return;

  const csvContent = convertToCSV(filteredData);
  downloadCSV(
    csvContent,
    `pakistan_temperature_${startYear}_${endYear}_${province}.csv`
  );
}

function shareTemperatureData() {
  const startYear = document.getElementById("temperatureStartYear").value;
  const endYear = document.getElementById("temperatureEndYear").value;
  const province = document.getElementById("temperatureProvince").value;

  if (navigator.share) {
    navigator.share({
      title: "Pakistan Temperature Data",
      text: `Temperature data for ${province} from ${startYear} to ${endYear}`,
      url: window.location.href,
    });
  } else {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert("URL copied to clipboard!");
    });
  }
}

function drawGlacierChart(
  selectedGlacier,
  selectedType,
  selectedStyle,
  showTrendline
) {
  if (!glacierChart || !glacierChartData.length) return;

  // Excel serial → JS Date
  function excelSerialToDate(serial) {
    if (typeof serial === "number") {
      const excelEpoch = new Date(Date.UTC(1899, 11, 30));
      const msOffset = serial * 24 * 60 * 60 * 1000;
      return new Date(excelEpoch.getTime() + msOffset);
    }
    return new Date(serial);
  }

  // Filter by glacier
  let filteredData = glacierChartData;
  if (selectedGlacier !== "all") {
    filteredData = glacierChartData.filter(
      (item) => (item.glacier_name || item.name) === selectedGlacier
    );
  }

  // Sort by date
  filteredData.sort((a, b) => {
    const dateA = a.begin_date || a.start_date || 0;
    const dateB = b.begin_date || b.start_date || 0;
    return dateA - dateB;
  });

  // Build tooltip date ranges
  const dateRanges = filteredData.map((item) => {
    const startDate = excelSerialToDate(item.begin_date || item.start_date);
    const endDate = excelSerialToDate(
      item.end_date || item.finish_date || item.begin_date || item.start_date
    );
    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
  });

  // Build x-y data points
  const dataPoints = filteredData.map((item) => {
    const startDate = excelSerialToDate(item.begin_date || item.start_date);
    const year = startDate.getUTCFullYear();
    const value =
      selectedType === "elevation"
        ? item.elevation_change || item.elevation || 0
        : item.volume_change || item.volume || 0;
    return { x: year, y: value };
  });

  // Update datasets
  const datasets = [
    {
      label:
        selectedType === "elevation"
          ? "Elevation Change (m)"
          : "Volume Change (m³)",
      data: dataPoints, // <<--- now x-y pairs
      borderColor: selectedType === "elevation" ? "#e74c3c" : "#3498db",
      backgroundColor: selectedType === "elevation" ? "#e74c3c20" : "#3498db20",
      pointHoverBackgroundColor:
        selectedType === "elevation" ? "#e74c3c" : "#3498db",
      pointHoverBorderColor:
        selectedType === "elevation" ? "#e74c3c" : "#3498db",
      tension: 0.4,
      fill: selectedStyle === "area",
    },
  ];

  // Trendline (if enabled)
  if (showTrendline) {
    const values = dataPoints.map((p) => p.y);
    const trendlineData = calculateGlacierTrendline(values).map((y, i) => ({
      x: dataPoints[i].x,
      y,
    }));

    datasets.push({
      label: `${
        selectedType === "elevation" ? "Elevation" : "Volume"
      } Change Trend`,
      data: trendlineData,
      borderColor: selectedType === "elevation" ? "#e74c3c" : "#3498db",
      backgroundColor: "transparent",
      borderDash: [5, 5],
      pointRadius: 0,
      tension: 0,
      fill: false,
    });
  }

  // Update chart
  glacierChart.data.labels = []; // clear old string labels
  glacierChart.data.datasets = datasets;
  glacierChart.options.plugins.title.text = `${
    selectedType === "elevation" ? "Elevation" : "Volume"
  } Change Analysis`;
  glacierChart.options.scales.y.title.text =
    selectedType === "elevation"
      ? "Elevation Change (m)"
      : "Volume Change (m³)";
  glacierChart.type = selectedStyle === "area" ? "line" : selectedStyle;

  // Tooltip fix
  glacierChart.options.plugins.tooltip = {
    callbacks: {
      title: function (context) {
        return dateRanges[context[0].dataIndex] || "Unknown Date Range";
      },
      label: function (context) {
        const glacier =
          filteredData[context.dataIndex]?.glacier_name ||
          filteredData[context.dataIndex]?.name ||
          "Unknown Glacier";
        const value = context.formattedValue;
        const metric =
          selectedType === "elevation"
            ? "Elevation Change (m)"
            : "Volume Change (m³)";
        return [`Glacier: ${glacier}`, `${metric}: ${value}`];
      },
    },
  };

  glacierChart.update();
}

function calculateGlacierTrendline(dataValues) {
  if (dataValues.length < 2) return dataValues;

  const n = dataValues.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  const sumX = indices.reduce((sum, x) => sum + x, 0);
  const sumY = dataValues.reduce((sum, y) => sum + y, 0);
  const sumXY = indices.reduce((sum, x, i) => sum + x * dataValues[i], 0);
  const sumXX = indices.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return indices.map((x) => slope * x + intercept);
}

function exportGlacierData() {
  const selectedGlacier =
    document.getElementById("glacierNameFilter")?.value || "all";
  const selectedType =
    document.getElementById("glacierChartType")?.value || "elevation";

  let filteredData = glacierChartData;
  if (selectedGlacier !== "all") {
    filteredData = glacierChartData.filter(
      (item) => (item.glacier_name || item.name) === selectedGlacier
    );
  }

  const csvContent = convertToCSV(filteredData);
  const filename = `glacier_${selectedType}_change_${selectedGlacier}_${
    new Date().toISOString().split("T")[0]
  }.csv`;
  downloadCSV(csvContent, filename);
}

function shareGlacierData() {
  const data = {
    title: "Pakistan Glacier Change Data",
    text: "Check out this glacier change analysis from Pakistan Climate Monitoring Portal",
    url: window.location.href,
  };

  if (navigator.share) {
    navigator.share(data);
  } else {
    // Fallback: copy to clipboard
    const shareText = `${data.title}\n${data.text}\n${data.url}`;
    navigator.clipboard.writeText(shareText).then(() => {
      alert("Share link copied to clipboard!");
    });
  }
}

function updateHeroStats() {
  const yearDisplay = document.getElementById("currentYear");
  const co2Display = document.getElementById("co2Value");
  const ch4Display = document.getElementById("ch4Value");
  const n2oDisplay = document.getElementById("n2oValue");
  const tempDisplay = document.getElementById("tempValue");

  // Add debug logging
  console.log("GHS Data:", ghsData);
  console.log("Temperature Data:", temperatureData);

  if (!ghsData.length || !temperatureData.length) {
    console.warn("No data available for hero stats");
    return;
  }

  let currentIndex = 0;
  const totalYears = ghsData.length;

  function updateDisplay() {
    const ghsYearData = ghsData[currentIndex];
    const tempYearData = temperatureData[currentIndex];

    // Add debug logging
    console.log("Current Index:", currentIndex);
    console.log("GHS Year Data:", ghsYearData);
    console.log("Temperature Year Data:", tempYearData);

    // Update year
    if (ghsYearData && yearDisplay) {
      yearDisplay.textContent = ghsYearData.year;
    }

    // Update emissions values - use national totals if available, otherwise sum provinces
    if (ghsYearData) {
      if (co2Display) {
        const co2Value =
          ghsYearData.co2 ||
          (ghsYearData.punjab_co2 || 0) +
            (ghsYearData.sindh_co2 || 0) +
            (ghsYearData.kpk_co2 || 0) +
            (ghsYearData.balochistan_co2 || 0);
        co2Display.textContent = `${co2Value.toFixed(2)} Mt`;
      }
      if (ch4Display) {
        const ch4Value =
          ghsYearData.ch4 ||
          (ghsYearData.punjab_ch4 || 0) +
            (ghsYearData.sindh_ch4 || 0) +
            (ghsYearData.kpk_ch4 || 0) +
            (ghsYearData.balochistan_ch4 || 0);
        ch4Display.textContent = `${ch4Value.toFixed(2)} Mt`;
      }
      if (n2oDisplay) {
        const n2oValue =
          ghsYearData.n2o ||
          (ghsYearData.punjab_n2o || 0) +
            (ghsYearData.sindh_n2o || 0) +
            (ghsYearData.kpk_n2o || 0) +
            (ghsYearData.balochistan_n2o || 0);
        n2oDisplay.textContent = `${n2oValue.toFixed(2)} Mt`;
      }
    }

    // Calculate average temperature across provinces
    if (tempYearData && tempDisplay) {
      const avgTemp =
        ((tempYearData.punjab || 0) +
          (tempYearData.sindh || 0) +
          (tempYearData.kpk || 0) +
          (tempYearData.balochistan || 0)) /
        4;

      tempDisplay.textContent = `${avgTemp.toFixed(1)}°C`;
    }

    // Move to next year
    currentIndex = (currentIndex + 1) % totalYears;
  }

  // Initial update
  updateDisplay();

  // Clear any existing interval before setting a new one
  if (window.heroStatsInterval) {
    clearInterval(window.heroStatsInterval);
  }

  // Update every 3 seconds and store the interval ID
  window.heroStatsInterval = setInterval(updateDisplay, 2000);
}

// Function to handle effects tabs
document.addEventListener("DOMContentLoaded", function () {
  const effectBtns = document.querySelectorAll(".effect-tab-btn");

  effectBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active class from all buttons and contents
      effectBtns.forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".effect-content").forEach((content) => {
        content.classList.remove("active");
      });

      // Add active class to clicked button
      btn.classList.add("active");

      // Show corresponding content
      const effectType = btn.getAttribute("data-effect");
      document.getElementById(effectType + "-content").classList.add("active");
    });
  });
});

// Initialize tabs on page load
document.addEventListener("DOMContentLoaded", function () {
  const firstTab = document.querySelector(".topics-container .tab-button");
  if (firstTab) {
    const tabId = firstTab.getAttribute("data-tab");
    const container = document.getElementById("topicsContainer");
    const buttons = container.querySelectorAll(".tab-button");
    const contents = container.querySelectorAll(".tab-content");

    // Remove active class from all buttons and contents
    buttons.forEach((btn) => btn.classList.remove("active"));
    contents.forEach((content) => content.classList.remove("active"));

    // Add active class to selected button and content
    const selectedButton = container.querySelector(`[data-tab="${tabId}"]`);
    const selectedContent = document.getElementById(tabId);

    if (selectedButton && selectedContent) {
      selectedButton.classList.add("active");
      selectedContent.classList.add("active");
    }
  }
});

// Add to your existing JavaScript file
document.addEventListener("DOMContentLoaded", function () {
  const slider = document.querySelector(".slider");
  const slides = document.querySelectorAll(".slide");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");
  const dotsContainer = document.querySelector(".dots-container");

  let currentSlide = 0;

  // This check prevents errors if the slider elements are not on the current page
  if (slider && slides.length > 0 && prevBtn && nextBtn && dotsContainer) {
    // Create dots
    slides.forEach((_, index) => {
      const dot = document.createElement("div");
      dot.classList.add("dot");
      if (index === 0) dot.classList.add("active");
      dot.addEventListener("click", () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });

    // Initialize first slide
    slides[0].classList.add("active");

    function updateSlides() {
      slides.forEach((slide) => slide.classList.remove("active"));
      document
        .querySelectorAll(".dot")
        .forEach((dot) => dot.classList.remove("active"));

      slides[currentSlide].classList.add("active");
      document.querySelectorAll(".dot")[currentSlide].classList.add("active");
    }

    function goToSlide(index) {
      currentSlide = index;
      updateSlides();
    }

    function nextSlide() {
      currentSlide = (currentSlide + 1) % slides.length;
      updateSlides();
    }

    function prevSlide() {
      currentSlide = (currentSlide - 1 + slides.length) % slides.length;
      updateSlides();
    }

    // Event listeners
    prevBtn.addEventListener("click", prevSlide);
    nextBtn.addEventListener("click", nextSlide);

    // Auto advance slides every 5 seconds
    setInterval(nextSlide, 5000);
  }
});

// ===================================================================
// === START: CODE FOR EFFECTS.HTML PAGE ===
// ===================================================================

// Province and District Menu Functionality
function initializeProvinceMenu() {
  const categoryHeaders = document.querySelectorAll(".category-header");
  const districtInfo = document.getElementById("district-info");

  // === 20 DISTRICTS FROM DOCUMENTED CLIMATE IMPACTS ===
  window.districtData = {
    // KPK Districts
    buner: {
      name: "Buner",
      province: "Khyber Pakhtunkhwa",
      image: "./images/buner-district.webp",
      description:
        "Buner District has been severely affected by flash floods, particularly during the 2025 cloudburst/flash floods. Very high fatalities reported in August 2025 with local counts reporting 150–280 range in various dispatches, hundreds of homes destroyed and large displacement in affected valleys and tehsils (Pir Baba, Daggar areas specifically cited).",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "500+",
        "Lives Lost": "150-280",
        "People Displaced": "2,000+",
        "Cost Impact": "$2.5M+",
      },
      impacts: [
        "Mountain roads washed away",
        "Agricultural terraces destroyed",
        "Water supply systems damaged",
        "Tourism industry severely affected",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "Reuters, The Guardian, AP, NDMA",
          url: "https://www.reuters.com/business/environment/flash-floods-devastate-buner-pakistan-after-rare-cloudburst-kills-hundreds-2025-08-17/?utm_source=chatgpt.com",
        },
      ],
    },
    swat: {
      name: "Swat",
      province: "Khyber Pakhtunkhwa",
      image: "./images/swat-district.jpg",
      description:
        "Swat Valley has experienced devastating floods during 2010 and 2025. 2010 severe flooding/displacement; 2025 repeated flash floods with tourist drownings and localized destruction (dozens killed in some episodes).",
      eventYears: [2010, 2025],
      stats: {
        "Homes Destroyed": "800+",
        "Lives Lost": "25",
        "People Displaced": "3,500+",
        "Cost Impact": "$3.2M+",
      },
      impacts: [
        "Tourist infrastructure severely damaged",
        "Agricultural lands along riverbanks destroyed",
        "Historical sites affected",
      ],
      impactCategories: ["infrastructure", "economic", "agriculture"],
      severity: "high",
      references: [
        {
          name: "World Bank 2010, 2025 news reports",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    mansehra: {
      name: "Mansehra",
      province: "Khyber Pakhtunkhwa",
      image: "./images/mansehra-district.jpg",
      description:
        "Mansehra district has faced multiple flood events, with the 2010 floods being particularly devastating. 2010 heavy flooding and displacement; 2025 mountain/riverine flash flood threats and evacuations (tourists evacuated).",
      eventYears: [2010, 2025],
      stats: {
        "Homes Destroyed": "600+",
        "Lives Lost": "20",
        "People Displaced": "2,800+",
        "Cost Impact": "$2.8M+",
      },
      impacts: [
        "Urban flooding in Mansehra city",
        "Agricultural lands submerged",
        "Educational institutions damaged",
        "Healthcare facilities overwhelmed",
      ],
      impactCategories: ["infrastructure", "agriculture", "health"],
      severity: "high",
      references: [
        {
          name: "World Bank 2010, 2025 coverage",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    bajaur: {
      name: "Bajaur",
      province: "Khyber Pakhtunkhwa",
      image: "./images/bajaur-district.jpg",
      description:
        "Bajaur experienced significant localized destruction during 2025 flash floods with reports of Salarzai Tehsil badly affected; casualties and damaged houses reported.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "350+",
        "Lives Lost": "25",
        "People Displaced": "1,800+",
        "Cost Impact": "$1.5M+",
      },
      impacts: [
        "Significant localized destruction",
        "Salarzai Tehsil badly affected",
        "Casualties and damaged houses reported",
        "Infrastructure damage",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia 2025 province-level reporting",
          url: "https://en.wikipedia.org/wiki/2025_Pakistan_floods?utm_source=chatgpt.com",
        },
      ],
    },
    battagram: {
      name: "Battagram",
      province: "Khyber Pakhtunkhwa",
      image: "./images/battagram-district.jpg",
      description:
        "Battagram experienced reported fatalities and infrastructure damage during 2025 monsoon floods.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "280+",
        "Lives Lost": "18",
        "People Displaced": "1,500+",
        "Cost Impact": "$1.2M+",
      },
      impacts: [
        "Reported fatalities and infrastructure damage",
        "2025 monsoon floods impact",
        "Local communities affected",
        "Transportation disrupted",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia 2025 province summaries",
          url: "https://en.wikipedia.org/wiki/2025_Pakistan_floods?utm_source=chatgpt.com",
        },
      ],
    },
    shangla: {
      name: "Shangla",
      province: "Khyber Pakhtunkhwa",
      image: "./images/shangla-district.jpg",
      description:
        "Shangla district faces frequent flash floods with reported fatalities and property damage during 2025 monsoon. Provincial reports mention Shangla among worst hit districts.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "300+",
        "Lives Lost": "8",
        "People Displaced": "1,500+",
        "Cost Impact": "$1.2M+",
      },
      impacts: [
        "Tourist infrastructure severely damaged",
        "Agricultural lands along riverbanks destroyed",
        "Historical sites affected",
      ],
      impactCategories: ["infrastructure", "economic", "agriculture"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia 2025 Pakistan floods",
          url: "https://en.wikipedia.org/wiki/2025_Pakistan_floods?utm_source=chatgpt.com",
        },
      ],
    },
    "lower-dir": {
      name: "Lower Dir",
      province: "Khyber Pakhtunkhwa",
      image: "./images/lower-dir-district.jpg",
      description:
        "Lower Dir district has experienced significant flood damage during the 2025 monsoon floods with significant local fatalities and homes damaged.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "400+",
        "Lives Lost": "18",
        "People Displaced": "2,200+",
        "Cost Impact": "$1.8M+",
      },
      impacts: [
        "Agricultural lands washed away",
        "Road connectivity disrupted",
        "Educational facilities damaged",
        "Local markets flooded",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia 2025 Pakistan floods",
          url: "https://en.wikipedia.org/wiki/2025_Pakistan_floods?utm_source=chatgpt.com",
        },
      ],
    },
    abbottabad: {
      name: "Abbottabad",
      province: "Khyber Pakhtunkhwa",
      image: "./images/abbottabad-district.jpg",
      description:
        "Abbottabad has experienced heavy rain/flood effects in Hazara region during 2010 and 2025 flash flood impacts reported in surrounding districts.",
      eventYears: [2010, 2025],
      stats: {
        "Homes Destroyed": "350+",
        "Lives Lost": "12",
        "People Displaced": "2,100+",
        "Cost Impact": "$1.5M+",
      },
      impacts: [
        "Heavy rain/flood effects in Hazara region",
        "Flash flood impacts in surrounding areas",
        "Infrastructure damage",
        "Agricultural losses",
      ],
      impactCategories: ["infrastructure", "agriculture", "health"],
      severity: "medium",
      references: [
        {
          name: "World Bank 2010, 2025 summaries",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    charsadda: {
      name: "Charsadda",
      province: "Khyber Pakhtunkhwa",
      image: "./images/charsadda-district.webp",
      description:
        "Charsadda experienced heavy riverine and flash flooding around the Peshawar Basin during 2010 with many homes destroyed, fatalities and mass displacement.",
      eventYears: [2010],
      stats: {
        "Homes Destroyed": "480+",
        "Lives Lost": "14",
        "People Displaced": "2,500+",
        "Cost Impact": "$2.1M+",
      },
      impacts: [
        "Heavy riverine and flash flooding around Peshawar Basin",
        "Many homes destroyed",
        "Fatalities and mass displacement",
        "Damage to sugar cane and tobacco crops",
      ],
      impactCategories: ["agriculture", "economic", "health"],
      severity: "medium",
      references: [
        {
          name: "World Bank 2010 reports",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    nowshera: {
      name: "Nowshera",
      province: "Khyber Pakhtunkhwa",
      image: "./images/nowshera.jpg",
      description:
        "Nowshera experienced heavy riverine and flash flooding around the Peshawar Basin during 2010 with many homes destroyed, fatalities and mass displacement.",
      eventYears: [2010],
      stats: {
        "Homes Destroyed": "600+",
        "Lives Lost": "25",
        "People Displaced": "3,200+",
        "Cost Impact": "$2.8M+",
      },
      impacts: [
        "Heavy riverine and flash flooding around Peshawar Basin",
        "Many homes destroyed",
        "Fatalities and mass displacement",
        "Critical infrastructure damaged",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "high",
      references: [
        {
          name: "World Bank 2010 reports",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    khyber: {
      name: "Khyber",
      province: "Khyber Pakhtunkhwa",
      image: "./images/khyber.jpg",
      description:
        "Khyber experienced localized flash floods and casualties in 2025 episodes with reports from district commissioners.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "320+",
        "Lives Lost": "20",
        "People Displaced": "1,800+",
        "Cost Impact": "$1.4M+",
      },
      impacts: [
        "Localized flash floods and casualties in 2025 episodes",
        "Reports from district commissioners",
        "Infrastructure damage",
        "Community displacement",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Reuters / local reporting",
          url: "https://www.reuters.com/business/environment/flash-floods-devastate-buner-pakistan-after-rare-cloudburst-kills-hundreds-2025-08-17/?utm_source=chatgpt.com",
        },
      ],
    },
    swabi: {
      name: "Swabi",
      province: "Khyber Pakhtunkhwa",
      image: "./images/swabi.jpg",
      description:
        "Swabi experienced localized flash floods and casualties in 2025 episodes with reports from district commissioners.",
      eventYears: [2025],
      stats: {
        "Homes Destroyed": "380+",
        "Lives Lost": "22",
        "People Displaced": "2,100+",
        "Cost Impact": "$1.6M+",
      },
      impacts: [
        "Localized flash floods and casualties in 2025 episodes",
        "Reports from district commissioners",
        "Infrastructure damage",
        "Community displacement",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Reuters / local reporting",
          url: "https://www.reuters.com/business/environment/flash-floods-devastate-buner-pakistan-after-rare-cloudburst-kills-hundreds-2025-08-17/?utm_source=chatgpt.com",
        },
      ],
    },
    kohistan: {
      name: "Kohistan",
      province: "Khyber Pakhtunkhwa",
      image: "./images/kohistan.jpg",
      description:
        "Kohistan experienced flash floods and landslides causing multiple fatalities and destroyed homes in mountain valleys during 2011, 2012, 2015.",
      eventYears: [2011, 2012, 2015],
      stats: {
        "Homes Destroyed": "520+",
        "Lives Lost": "35",
        "People Displaced": "2,800+",
        "Cost Impact": "$2.1M+",
      },
      impacts: [
        "Flash floods and landslides causing multiple fatalities",
        "Destroyed homes in mountain valleys",
        "Infrastructure damage",
        "Community displacement",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia regional news and flood lists",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },

    // Punjab Districts
    muzaffargarh: {
      name: "Muzaffargarh",
      province: "Punjab",
      image: "./images/muzaffargarh.jpg",
      description:
        "Muzaffargarh experienced large riverine inundation during 2010 with many homes damaged, big agricultural losses; part of the national 2010 devastation.",
      eventYears: [2010],
      stats: {
        "Homes Destroyed": "1,200+",
        "Lives Lost": "45",
        "People Displaced": "6,500+",
        "Cost Impact": "$4.2M+",
      },
      impacts: [
        "Large riverine inundation",
        "Many homes damaged",
        "Big agricultural losses",
        "Part of national 2010 devastation",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "World Bank 2010 ADB/WB assessment",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    "dera-ghazi-khan": {
      name: "Dera Ghazi Khan",
      province: "Punjab",
      image: "./images/dera-ghazi-khan.jpg",
      description:
        "Dera Ghazi Khan experienced large riverine inundation during 2010 with many homes damaged, big agricultural losses; part of the national 2010 devastation.",
      eventYears: [2010],
      stats: {
        "Homes Destroyed": "1,100+",
        "Lives Lost": "40",
        "People Displaced": "5,800+",
        "Cost Impact": "$3.8M+",
      },
      impacts: [
        "Large riverine inundation",
        "Many homes damaged",
        "Big agricultural losses",
        "Part of national 2010 devastation",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "World Bank 2010 ADB/WB assessment",
          url: "https://www.worldbank.org/en/news/press-release/2010/10/14/adb-wb-assess-pakistan-flood-damage-at-97-billion?utm_source=chatgpt.com",
        },
      ],
    },
    jhelum: {
      name: "Jhelum",
      province: "Punjab",
      image: "./images/jhelum.jpg",
      description:
        "Jhelum experienced recurrent riverine flooding with notable events in 2014/2019 linked to monsoon extremes.",
      eventYears: [2014, 2019],
      stats: {
        "Homes Destroyed": "420+",
        "Lives Lost": "28",
        "People Displaced": "2,200+",
        "Cost Impact": "$1.8M+",
      },
      impacts: [
        "Recurrent riverine flooding",
        "Notable events in 2014/2019",
        "Linked to monsoon extremes",
        "Infrastructure damage",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia flood lists and news",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },

    // Sindh Districts
    karachi: {
      name: "Karachi",
      province: "Sindh",
      image: "./images/karachi-district.webp",
      description:
        "Karachi experienced recurrent urban flash/urban floods causing dozens–hundreds of deaths in severe episodes (e.g., 2020 record daily rainfall: heavy urban damage).",
      eventYears: [2003, 2020],
      stats: {
        "Homes Destroyed": "3,500+",
        "Lives Lost": "85",
        "People Displaced": "18,000+",
        "Cost Impact": "$8.5M+",
      },
      impacts: [
        "Recurrent urban flash/urban floods",
        "Dozens–hundreds of deaths in severe episodes",
        "2020 record daily rainfall: heavy urban damage",
        "Economic activities halted",
      ],
      impactCategories: ["infrastructure", "economic", "health"],
      severity: "high",
      references: [
        {
          name: "Wikipedia flood lists and news archives",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    thatta: {
      name: "Thatta",
      province: "Sindh",
      image: "./images/thatta.jpg",
      description:
        "Thatta was severely affected by massive Sindh floods in 2011 and 2022. 2011: ~5.3 million affected (province-level), many homes/fields inundated. 2022: Sindh among worst affected — huge crop loss, millions affected/displaced (PDNA).",
      eventYears: [2011, 2022],
      stats: {
        "Homes Destroyed": "8,500+",
        "Lives Lost": "120",
        "People Displaced": "85,000+",
        "Cost Impact": "$12.5M+",
      },
      impacts: [
        "Massive Sindh floods in 2011 and 2022",
        "~5.3 million affected in 2011",
        "Many homes/fields inundated",
        "Huge crop loss, millions affected/displaced",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia, 2022 PDNA/World Bank",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    badin: {
      name: "Badin",
      province: "Sindh",
      image: "./images/badin.jpg",
      description:
        "Badin was severely affected by massive Sindh floods in 2011 and 2022. 2011: ~5.3 million affected (province-level), many homes/fields inundated. 2022: Sindh among worst affected — huge crop loss, millions affected/displaced (PDNA).",
      eventYears: [2011, 2022],
      stats: {
        "Homes Destroyed": "6,200+",
        "Lives Lost": "95",
        "People Displaced": "65,000+",
        "Cost Impact": "$9.8M+",
      },
      impacts: [
        "Massive Sindh floods in 2011 and 2022",
        "~5.3 million affected in 2011",
        "Many homes/fields inundated",
        "Huge crop loss, millions affected/displaced",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia, 2022 PDNA/World Bank",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    jacobabad: {
      name: "Jacobabad",
      province: "Sindh",
      image: "./images/jacobabad.jpg",
      description:
        "Jacobabad was severely affected by massive Sindh floods in 2011 and 2022. 2011: ~5.3 million affected (province-level), many homes/fields inundated. 2022: Sindh among worst affected — huge crop loss, millions affected/displaced (PDNA).",
      eventYears: [2011, 2022],
      stats: {
        "Homes Destroyed": "5,800+",
        "Lives Lost": "88",
        "People Displaced": "58,000+",
        "Cost Impact": "$8.9M+",
      },
      impacts: [
        "Massive Sindh floods in 2011 and 2022",
        "~5.3 million affected in 2011",
        "Many homes/fields inundated",
        "Huge crop loss, millions affected/displaced",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia, 2022 PDNA/World Bank",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    kashmore: {
      name: "Kashmore",
      province: "Sindh",
      image: "./images/kashmore.jpg",
      description:
        "Kashmore was severely affected by massive Sindh floods in 2011 and 2022. 2011: ~5.3 million affected (province-level), many homes/fields inundated. 2022: Sindh among worst affected — huge crop loss, millions affected/displaced (PDNA).",
      eventYears: [2011, 2022],
      stats: {
        "Homes Destroyed": "4,200+",
        "Lives Lost": "65",
        "People Displaced": "35,000+",
        "Cost Impact": "$6.8M+",
      },
      impacts: [
        "Massive Sindh floods in 2011 and 2022",
        "~5.3 million affected in 2011",
        "Many homes/fields inundated",
        "Huge crop loss, millions affected/displaced",
      ],
      impactCategories: ["infrastructure", "agriculture", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia, 2022 PDNA/World Bank",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },

    // Balochistan Districts
    quetta: {
      name: "Quetta",
      province: "Balochistan",
      image: "./images/quetta-district.webp",
      description:
        "Quetta has experienced urban flash flood episodes with deaths and displacement in certain years during 2007/various periods.",
      eventYears: [2007],
      stats: {
        "Homes Destroyed": "400+",
        "Lives Lost": "15",
        "People Displaced": "2,000+",
        "Cost Impact": "$1.8M+",
      },
      impacts: [
        "Urban flash flood episodes with deaths and displacement",
        "Infrastructure damage",
        "Agricultural areas affected",
      ],
      impactCategories: ["infrastructure", "health"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia flood lists / local news archives",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    sibi: {
      name: "Sibi",
      province: "Balochistan",
      image: "./images/sibi.jpg",
      description:
        "Sibi experienced localized heavy damage to villages/homes during intense monsoon periods in various years with flash floods.",
      eventYears: [1984],
      stats: {
        "Homes Destroyed": "450+",
        "Lives Lost": "30+",
        "People Displaced": "2,500+",
        "Cost Impact": "$2.2M+",
      },
      impacts: [
        "Localized heavy damage to villages/homes",
        "Intense monsoon periods",
        "Flash floods causing destruction",
        "Main railway track connecting to Quetta was washed away",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia regional reporting / flood lists",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    kharan: {
      name: "Kharan",
      province: "Balochistan",
      image: "./images/kharan.jpg",
      description:
        "Kharan experienced severe monsoon/cyclone-linked destruction in coastal Balochistan with large numbers of homes damaged; high fatalities in some years during 1998, 2007, other years.",
      eventYears: [1998, 2007],
      stats: {
        "Homes Destroyed": "520+",
        "Lives Lost": "35",
        "People Displaced": "2,800+",
        "Cost Impact": "$2.2M+",
      },
      impacts: [
        "Severe monsoon/cyclone-linked destruction in coastal Balochistan",
        "Large numbers of homes damaged",
        "High fatalities in some years",
        "Infrastructure damage",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "high",
      references: [
        {
          name: "Wikipedia historical flood/cyclone summaries",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    naseerabad: {
      name: "Naseerabad",
      province: "Balochistan",
      image: "./images/naseerabad.jpg",
      description:
        "Naseerabad experienced localized heavy damage to villages/homes during intense monsoon periods in various years with flash floods.",
      eventYears: [2010, 2022],
      stats: {
        "Homes Destroyed": "480+",
        "Lives Lost": "32",
        "People Displaced": "2,600+",
        "Cost Impact": "$2.0M+",
      },
      impacts: [
        "Localized heavy damage to villages/homes",
        "Intense monsoon periods",
        "Flash floods causing destruction",
        "Infrastructure damage",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia regional reporting / flood lists",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },

    // Gilgit-Baltistan
    gilgit: {
      name: "Gilgit-Baltistan",
      province: "Gilgit-Baltistan",
      image: "./images/gilgit.jpg",
      description:
        "Gilgit-Baltistan experienced 2022/2025 events impacted mountain communities with deaths, homes destroyed (GB reported dozens of deaths and many houses damaged in 2025 according to NDMA).",
      eventYears: [2022, 2025],
      stats: {
        "Homes Destroyed": "680+",
        "Lives Lost": "45",
        "People Displaced": "3,500+",
        "Cost Impact": "$3.2M+",
      },
      impacts: [
        "2022/2025 events impacted mountain communities",
        "Deaths, homes destroyed",
        "GB reported dozens of deaths and many houses damaged in 2025",
        "Mountain infrastructure damaged",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "high",
      references: [
        {
          name: "2022 PDNA; 2025 NDMA summaries",
          url: "https://thedocs.worldbank.org/en/doc/4a0114eb7d1cecbbbf2f65c5ce0789db-0310012022/original/Pakistan-Floods-2022-PDNA-Main-Report.pdf?utm_source=chatgpt.com",
        },
      ],
    },

    // Azad Kashmir
    mirpur: {
      name: "Mirpur",
      province: "Azad Kashmir",
      image: "./images/mirpurkhas.jpg",
      description:
        "Mirpur experienced recurrent riverine flooding with notable events in 2014/2019 linked to monsoon extremes.",
      eventYears: [2014, 2019],
      stats: {
        "Homes Destroyed": "380+",
        "Lives Lost": "25",
        "People Displaced": "2,000+",
        "Cost Impact": "$1.6M+",
      },
      impacts: [
        "Recurrent riverine flooding",
        "Notable events in 2014/2019",
        "Linked to monsoon extremes",
        "Infrastructure damage",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "medium",
      references: [
        {
          name: "Wikipedia flood lists and news",
          url: "https://en.wikipedia.org/wiki/List_of_floods_in_Pakistan?utm_source=chatgpt.com",
        },
      ],
    },
    kashmir: {
      name: "Kashmir (AJK)",
      province: "Azad Kashmir",
      image: "./images/kashmir.jpg",
      description:
        "Kashmir (AJK) experienced 2025 and earlier monsoon episodes impacted Azad Kashmir with dozens–hundreds of deaths in some episodes; homes destroyed in hill communities. 2022 PDNA also cites deaths in AJK.",
      eventYears: [2014, 2022, 2025],
      stats: {
        "Homes Destroyed": "580+",
        "Lives Lost": "40",
        "People Displaced": "3,200+",
        "Cost Impact": "$2.8M+",
      },
      impacts: [
        "2025 and earlier monsoon episodes impacted Azad Kashmir",
        "Dozens–hundreds of deaths in some episodes",
        "Homes destroyed in hill communities",
        "2022 PDNA also cites deaths in AJK",
      ],
      impactCategories: ["infrastructure", "economic"],
      severity: "high",
      references: [
        {
          name: "NDMA/PDNA and news",
          url: "https://thedocs.worldbank.org/en/doc/4a0114eb7d1cecbbbf2f65c5ce0789db-0310012022/original/Pakistan-Floods-2022-PDNA-Main-Report.pdf?utm_source=chatgpt.com",
        },
      ],
    },
  };

  // Dynamically generate the menu items from the window.districtData object
  const provinces = {
    kpk: document.getElementById("kpk-submenu"),
    punjab: document.getElementById("punjab-submenu"),
    sindh: document.getElementById("sindh-submenu"),
    balochistan: document.getElementById("balochistan-submenu"),
  };

  // Clear any hardcoded menu items first
  for (const prov in provinces) {
    if (provinces[prov]) {
      provinces[prov].innerHTML = "";
    }
  }

  // Populate menus
  for (const districtKey in window.districtData) {
    const data = window.districtData[districtKey];
    let parentSubmenu;

    if (data.province === "Khyber Pakhtunkhwa") parentSubmenu = provinces.kpk;
    else if (data.province === "Punjab") parentSubmenu = provinces.punjab;
    else if (data.province === "Sindh") parentSubmenu = provinces.sindh;
    else if (data.province === "Balochistan")
      parentSubmenu = provinces.balochistan;

    if (parentSubmenu) {
      const item = document.createElement("div");
      item.className = "submenu-item";
      item.setAttribute("data-district", districtKey);
      item.innerHTML = `<i class="fas fa-chart-bar"></i><span>${data.name}</span>`;
      parentSubmenu.appendChild(item);
    }
  }

  // Add event listeners to the dynamically created items
  const allSubmenuItems = document.querySelectorAll(".submenu-item");

  // Handle category header clicks (expand/collapse)
  categoryHeaders.forEach((header) => {
    header.addEventListener("click", () => {
      const category = header.getAttribute("data-category");
      const submenu = document.getElementById(`${category}-submenu`);
      const chevron = header.querySelector("i:last-child");

      // Toggle active class
      header.classList.toggle("active");
      submenu.classList.toggle("active");

      // Rotate chevron
      if (header.classList.contains("active")) {
        chevron.style.transform = "rotate(90deg)";
      } else {
        chevron.style.transform = "rotate(0deg)";
      }
    });
  });

  // Handle submenu item clicks
  allSubmenuItems.forEach((item) => {
    item.addEventListener("click", () => {
      const district = item.getAttribute("data-district");

      // Remove active class from all items
      allSubmenuItems.forEach((subItem) => subItem.classList.remove("active"));

      // Add active class to clicked item
      item.classList.add("active");

      // Display district information
      displayDistrictInfo(district);
    });
  });

  // Function to display district information
  function displayDistrictInfo(districtKey) {
    const data = districtData[districtKey];
    if (!data) {
      // If data for a clicked district doesn't exist, show a message
      districtInfo.innerHTML = `<div class="info-header"><h3>Data for this district is not yet available.</h3></div>`;
      return;
    }

    const referencesHTML =
      data.references && data.references.length > 0
        ? `
        <h4>References:</h4>
        <ul class="reference-list">
          ${data.references
            .map(
              (ref) => `
            <li>
              <a href="${ref.url}" target="_blank" rel="noopener noreferrer">
                <i class="fas fa-external-link-alt"></i> ${ref.name}
              </a>
            </li>
          `
            )
            .join("")}
        </ul>
      `
        : "";

    const content = `
      <div class="district-detail active">
        <img src="${data.image}" alt="${data.name}" class="district-image">
        <h2 class="district-title">${data.name}</h2>
        <p class="district-province">${data.province}</p>
        <p class="district-description">${data.description}</p>
        
        <div class="district-stats">
          ${Object.entries(data.stats)
            .map(
              ([label, value]) => `
            <div class="stat-card">
              <span class="stat-number">${value}</span>
              <span class="stat-label">${label}</span>
            </div>
          `
            )
            .join("")}
        </div>
        
        <h4>Key Impacts:</h4>
        <ul class="impact-list">
          ${data.impacts.map((impact) => `<li>${impact}</li>`).join("")}
        </ul>
        
        ${referencesHTML}
      </div>
    `;

    districtInfo.innerHTML = content;
  }

  // Initialize with KPK expanded and a default district selected
  const kpkHeader = document.querySelector('[data-category="kpk"]');
  if (kpkHeader) {
    kpkHeader.classList.add("active");
    const kpkSubmenu = document.getElementById("kpk-submenu");
    kpkSubmenu.classList.add("active");
    kpkHeader.querySelector("i:last-child").style.transform = "rotate(90deg)";

    const firstItem = kpkSubmenu.querySelector(".submenu-item");
    if (firstItem) {
      firstItem.classList.add("active");
      displayDistrictInfo(firstItem.dataset.district);
    }
  }
}

// Initialize Effects Filters
function initializeEffectsFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");

  filterButtons.forEach((button) => {
    button.addEventListener("click", function () {
      // This part handles making the clicked button active in its section
      const parentSection = this.closest(".filter-section");
      if (parentSection) {
        const sectionButtons = parentSection.querySelectorAll(".filter-btn");
        sectionButtons.forEach((btn) => btn.classList.remove("active"));
        this.classList.add("active");
      }

      // Apply all active filters from every section
      applyEffectsFilters();
    });
  });
}

// Apply filters to district data
function applyEffectsFilters() {
  // Get the value of the currently active filter from each section
  const severityFilter =
    document.querySelector(".filter-btn[data-severity].active")?.dataset
      .severity || "all";
  const provinceFilter =
    document.querySelector(".filter-btn[data-province].active")?.dataset
      .province || "all";
  // Year filter removed — no year-based filtering

  let visibleCount = 0;
  let visibleDistricts = [];

  // Important: Iterate over the full data object, not the HTML menu items
  for (const districtKey in window.districtData) {
    const districtData = window.districtData[districtKey];
    const menuItem = document.querySelector(
      `.submenu-item[data-district="${districtKey}"]`
    );

    if (!menuItem) continue; // Skip if a district in data doesn't have a menu item

    // Check against all filters (impact filter removed)
    const showBySeverity =
      severityFilter === "all" || matchesSeverity(districtData, severityFilter);
    const showByProvince =
      provinceFilter === "all" || matchesProvince(districtData, provinceFilter);
    if (showBySeverity && showByProvince) {
      menuItem.style.display = "flex";
      visibleCount++;
      visibleDistricts.push(districtKey);
    } else {
      menuItem.style.display = "none";
    }
  }

  // Update summary statistics based on the final visible districts
  updateSummaryStats(visibleCount, visibleDistricts);
}

// Helper functions for filtering
// Impact-based filtering removed — no helper needed

// FIXED: Correctly handles "All Severity"
function matchesSeverity(districtData, severity) {
  if (!districtData || !districtData.severity) return false;
  if (severity === "all") {
    return true; // Always show if filter is "all"
  }
  return districtData.severity === severity;
}

function matchesProvince(districtData, province) {
  if (!districtData) return false;

  const provinceMap = {
    kpk: "Khyber Pakhtunkhwa",
    punjab: "Punjab",
    sindh: "Sindh",
    balochistan: "Balochistan",
  };

  return districtData.province === provinceMap[province];
}

// Year-based matching removed — now handled only via UI/metadata if needed

function getDistrictData(districtKey) {
  // Access the global districtData object
  if (window.districtData && window.districtData[districtKey]) {
    return window.districtData[districtKey];
  }
  return null;
}

function updateSummaryStats(visibleCount, visibleDistricts = []) {
  // Calculate totals for visible districts
  let totalHomes = 0;
  let totalLives = 0;
  let totalDisplaced = 0;
  let totalEconomicLoss = 0;

  visibleDistricts.forEach((districtKey) => {
    const districtData = getDistrictData(districtKey);
    if (districtData) {
      // Extract numeric values from stats
      totalHomes += parseInt(
        districtData.stats?.["Homes Destroyed"]?.replace(/[^\d]/g, "") || "0"
      );
      totalLives += parseInt(
        districtData.stats?.["Lives Lost"]?.replace(/[^\d]/g, "") || "0"
      );
      totalDisplaced += parseInt(
        districtData.stats?.["People Displaced"]?.replace(/[^\d]/g, "") || "0"
      );

      // Extract economic loss if available
      if (districtData.economicLoss) {
        const economicValue = parseFloat(
          districtData.economicLoss.replace(/[^\d.]/g, "") || "0"
        );
        if (districtData.economicLoss.includes("B")) {
          totalEconomicLoss += economicValue; // Keep in billions
        } else if (districtData.economicLoss.includes("M")) {
          totalEconomicLoss += economicValue / 1000; // Convert millions to billions
        }
      }
    }
  });

  // Update the summary numbers with animation
  const summaryNumbers = [
    {
      selector: ".summary-card:nth-child(1) .summary-number",
      value: `${totalHomes.toLocaleString()}+`,
    },
    {
      selector: ".summary-card:nth-child(2) .summary-number",
      value: `${totalLives.toLocaleString()}+`,
    },
    {
      selector: ".summary-card:nth-child(3) .summary-number",
      value: `${totalDisplaced.toLocaleString()}+`,
    },
    {
      selector: ".summary-card:nth-child(4) .summary-number",
      value:
        totalEconomicLoss > 0 ? `$${totalEconomicLoss.toFixed(1)}B+` : "$0B+",
    },
    {
      selector: ".summary-card:nth-child(5) .summary-number",
      value: `${visibleCount}+`,
    },
  ];

  summaryNumbers.forEach(({ selector, value }) => {
    const element = document.querySelector(selector);
    if (element) {
      element.style.transform = "scale(1.1)";
      element.textContent = value;
      setTimeout(() => {
        element.style.transform = "scale(1)";
      }, 200);
    }
  });
}

// Initialize province menu when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Check if we are on the effects.html page by looking for a unique element
  if (document.getElementById("reports")) {
    initializeProvinceMenu();
    initializeEffectsFilters();

    // Initialize with all filters showing all data by reading the default active buttons
    applyEffectsFilters();
  }
});
