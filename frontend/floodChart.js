async function loadFloodData() {
  try {
    const response = await fetch("flood_data.json");
    const data = await response.json();

    // Get dropdown reference
    const citySelect = document.getElementById("cityFilter");

    // Collect unique cities
    const cities = Array.from(new Set(data.map(item => item.district_or_city))).sort();

    // Populate dropdown
    cities.forEach(city => {
      const option = document.createElement("option");
      option.value = city;
      option.textContent = city;
      citySelect.appendChild(option);
    });

    // Function to build chart
    const ctx = document.getElementById("floodChart").getContext("2d");
    let floodChart;

    function renderChart(selectedCity = "all") {
      // Filter data
      let filteredData = selectedCity === "all"
        ? data
        : data.filter(item => item.district_or_city === selectedCity);

      // Aggregate totals by year
      const yearlyTotals = {};
      filteredData.forEach(item => {
        if (item.year && item.houses_total) {
          yearlyTotals[item.year] = (yearlyTotals[item.year] || 0) + item.houses_total;
        }
      });

      // Prepare data arrays
      const years = Object.keys(yearlyTotals).sort((a, b) => a - b);
      const totals = years.map(year => yearlyTotals[year]);

      // Destroy existing chart if exists
      if (floodChart) floodChart.destroy();

      floodChart = new Chart(ctx, {
        type: "line",
        data: {
          labels: years,
          datasets: [
            {
              label:
                selectedCity === "all"
                  ? "Total Houses Affected (All Pakistan)"
                  : `Houses Affected in ${selectedCity}`,
              data: totals,
              borderColor: "#1f77b4",
              backgroundColor: "rgba(31, 119, 180, 0.3)",
              fill: true,
              tension: 0.3,
              borderWidth: 2,
              pointRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: true },
            title: {
              display: true,
              text:
                selectedCity === "all"
                  ? "Flood Impact in Pakistan (All Cities)"
                  : `Flood Impact in ${selectedCity}`,
              font: { size: 16 }
            }
          },
          scales: {
            x: {
              title: { display: true, text: "Year", font: { weight: "bold" } }
            },
            y: {
              title: {
                display: true,
                text: "Houses Affected",
                font: { weight: "bold" }
              },
              beginAtZero: true
            }
          }
        }
      });
    }

    // Initial render
    renderChart();

    // Update chart when city changes
    citySelect.addEventListener("change", () => {
      renderChart(citySelect.value);
    });
  } catch (error) {
    console.error("Error loading flood data:", error);
  }
}

loadFloodData();
