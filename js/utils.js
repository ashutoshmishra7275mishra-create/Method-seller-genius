// Utility functions for UI interactions and elements

export function showToast(message, type = "info") {
  let toast = document.getElementById("toast-container");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast-container";
    toast.className = "notification-toast";
    document.body.appendChild(toast);
  }

  let iconClass = "fa-info-circle info";
  if (type === "success") iconClass = "fa-check-circle success";
  if (type === "warning") iconClass = "fa-exclamation-triangle warning";
  if (type === "danger") iconClass = "fa-times-circle danger";

  toast.innerHTML = `
    <i class="fas ${iconClass}"></i>
    <span>${message}</span>
  `;

  toast.className = `notification-toast show`;
  
  setTimeout(() => {
    toast.className = "notification-toast";
  }, 4000);
}

export function formatPrice(num) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(num);
}

export function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = 5 - fullStars - halfStar;
  
  let html = "";
  for (let i = 0; i < fullStars; i++) {
    html += '<i class="fas fa-star"></i>';
  }
  if (halfStar) {
    html += '<i class="fas fa-star-half-alt"></i>';
  }
  for (let i = 0; i < emptyStars; i++) {
    html += '<i class="far fa-star"></i>';
  }
  return html;
}

export function renderSVGChart(containerId, dataPoints) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth || 500;
  const height = container.clientHeight || 200;
  const padding = 25;

  const maxVal = Math.max(...dataPoints) * 1.1 || 100;
  const minVal = Math.min(...dataPoints) * 0.9 || 0;
  const range = maxVal - minVal;

  // Map values to coordinates
  const points = dataPoints.map((val, index) => {
    const x = padding + (index / (dataPoints.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
    return { x, y, value: val };
  });

  // Create SVG path string
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    // Smooth curves using bezier points
    const cpX1 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
    const cpY1 = points[i-1].y;
    const cpX2 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
    const cpY2 = points[i].y;
    pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
  }

  // Create area path string (extends to bottom)
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  // Draw indicators and markers
  let circlesHTML = "";
  points.forEach((p, idx) => {
    circlesHTML += `
      <circle class="chart-dot" cx="${p.x}" cy="${p.y}" r="5" data-val="${p.value}">
        <title>Month ${idx + 1}: ${formatPrice(p.value)}</title>
      </circle>
    `;
  });

  const svgContent = `
    <svg class="chart-svg" width="100%" height="100%" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="chart-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#8a2be2" />
          <stop offset="100%" stop-color="#00f0ff" />
        </linearGradient>
        <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8a2be2" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/>
        </linearGradient>
      </defs>
      
      <!-- Grid Lines -->
      <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      <line x1="${padding}" y1="${padding}" x2="${width - padding}" y2="${padding}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      
      <!-- Area Fill -->
      <path class="chart-area" d="${areaD}"></path>
      
      <!-- Line -->
      <path class="chart-line" d="${pathD}"></path>
      
      <!-- Data Dots -->
      ${circlesHTML}
    </svg>
  `;

  container.innerHTML = svgContent;
}
