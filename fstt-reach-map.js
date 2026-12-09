{
  const map = document.querySelector(".reach-map");
  const plot = map.querySelector(".reach-map-plot");
  const leaders = map.querySelector(".reach-map-leaders");
  const popup = map.querySelector("#reach-map-popup");
  const popupName = popup.querySelector("strong");
  const popupCity = popup.querySelector("span");
  const list = map.querySelector(".reach-map-locations ul");
  const pinTemplate = map.querySelector("#reach-map-pin");
  const mapWidth = 1440;
  const mapHeight = 823;

  // Coordinates are measured on the 1440 × 823 world basemap.
  const locations = [
    [135.45, 248.20, "University of Western States", "Portland, Oregon, United States"],
    [138.03, 295.38, "Life Chiropractic College West", "Hayward, California, United States"],
    [155.53, 316.47, "Southern California University of Health Sciences", "Whittier, California, United States"],
    [182.01, 319.65, "Southern California University of Health Sciences", "Tempe, Arizona, United States"],
    [247.32, 323.19, "Parker University", "Dallas, Texas, United States"],
    [251.28, 274.97, "Life Chiropractic College West", "Bellevue, Nebraska, United States", { dx: -6, dy: -3 }],
    [256.56, 287.72, "Cleveland University–Kansas City", "Overland Park, Kansas, United States", { dx: 4, dy: 8 }],
    [262.49, 252.45, "Northwestern Health Sciences University", "Bloomington, Minnesota, United States"],
    [274.26, 272.65, "Palmer College of Chiropractic", "Davenport, Iowa, United States"],
    [299.06, 294.83, "Campbellsville University", "Harrodsburg, Kentucky, United States"],
    [322.74, 258.84, "Canadian Memorial Chiropractic College (CMCC)", "Toronto, Ontario, Canada", { dx: -2, dy: -7, home: true }],
    [324.85, 264.43, "D’Youville University", "Buffalo, New York, United States", { dx: -11, dy: 7 }],
    [333.85, 264.28, "Northeast College of Health Sciences", "Seneca Falls, New York, United States", { dx: 5, dy: -4 }],
    [352.23, 243.06, "Université du Québec à Trois-Rivières", "Trois-Rivières, Québec, Canada"],
    [379.87, 400.38, "Universidad Central del Caribe", "Bayamón, Puerto Rico"],
    [651.49, 209.03, "University of South Wales", "Pontypridd, Wales, United Kingdom", { dx: -10, dy: 7 }],
    [660.40, 208.56, "McTimoney College of Chiropractic", "Abingdon, England, United Kingdom", { dy: 8 }],
    [657.82, 214.88, "Health Sciences University", "Bournemouth, England, United Kingdom", { dx: -7, dy: 21 }],
    [676.26, 227.32, "Institut Franco-Européen de Chiropraxie", "Ivry-sur-Seine, France", { dx: 6, dy: 13 }],
    [744.08, 154.72, "NIMM Nordiska Institutet för Manuell Medicin", "Stockholm, Sweden"],
    [1327.69, 634.99, "CQUniversity", "Brisbane, Queensland, Australia"],
    [1319.46, 669.90, "Macquarie University", "North Ryde (Sydney), New South Wales, Australia"],
  ];

  let activePin = null;
  let selectedPin = null;
  let closeTimer;

  function showPin(pin) {
    window.clearTimeout(closeTimer);
    activePin?.button.setAttribute("aria-expanded", "false");
    activePin = pin;
    popup.hidden = !pin;

    if (!pin) return;

    pin.button.setAttribute("aria-expanded", "true");
    popupName.textContent = pin.name;
    popupCity.textContent = pin.city;

    const { offsetLeft, offsetTop, offsetHeight } = pin.button;
    const margin = 8;
    const left = Math.max(margin, Math.min(
      offsetLeft - popup.offsetWidth / 2,
      plot.clientWidth - popup.offsetWidth - margin,
    ));
    const above = offsetTop - offsetHeight - popup.offsetHeight + 4;
    const top = above >= margin ? above : Math.max(margin, Math.min(
      offsetTop - 2,
      plot.clientHeight - popup.offsetHeight - margin,
    ));

    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;
  }

  function closePreview(pin) {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (activePin === pin && document.activeElement !== pin.button) showPin(selectedPin);
    }, 160);
  }

  for (const [x, y, name, city, { dx = 0, dy = 0, home = false } = {}] of locations) {
    const button = pinTemplate.content.firstElementChild.cloneNode(true);
    button.classList.toggle("reach-map-pin--home", home);
    button.setAttribute("aria-label", `${name}, ${city}`);
    button.style.left = `${(x + dx) / mapWidth * 100}%`;
    button.style.top = `${(y + dy) / mapHeight * 100}%`;
    plot.append(button);

    if (dx || dy) {
      const leader = document.createElementNS(leaders.namespaceURI, "path");
      leader.setAttribute("d", `M${x} ${y}l${dx} ${dy}`);
      leaders.append(leader);
    }

    const pin = { name, city, button };

    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") showPin(pin);
    });
    button.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") closePreview(pin);
    });
    button.addEventListener("focus", () => showPin(pin));
    button.addEventListener("blur", () => closePreview(pin));
    button.addEventListener("click", () => {
      selectedPin = selectedPin === pin ? null : pin;
      showPin(selectedPin);
    });

    const item = document.createElement("li");
    const title = document.createElement("strong");
    const location = document.createElement("span");
    title.textContent = name;
    location.textContent = city;
    item.append(title, location);
    list.append(item);
  }

  popup.addEventListener("pointerenter", () => window.clearTimeout(closeTimer));
  popup.addEventListener("pointerleave", () => {
    if (activePin) closePreview(activePin);
  });
  window.addEventListener("resize", () => {
    if (activePin) showPin(activePin);
  });
  document.addEventListener("click", event => {
    if (activePin && !event.target.closest(".reach-map-pin, .reach-map-popup")) {
      selectedPin = null;
      showPin(null);
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && activePin) {
      selectedPin = null;
      showPin(null);
    }
  });

  map.hidden = false;
}
