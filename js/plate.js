// ─── generatePlate ──────────────────────────────────────────────────────────

export function generatePlate(country, regionMode) {
  var parts = country.mainFormat.map(function (type) {
    if (type === 'letter') {
      return {
        type: 'letter',
        value: country.letters[Math.floor(Math.random() * country.letters.length)],
      };
    }
    return {
      type: 'digit',
      value: String(Math.floor(Math.random() * 10)),
    };
  });

  var region;
  if (regionMode === 'real') {
    region = country.regions[Math.floor(Math.random() * country.regions.length)];
  } else {
    region = String(Math.floor(Math.random() * 90) + 10);
  }

  return {
    country: country,
    parts: parts,
    region: region,
  };
}

// ─── calcSum ────────────────────────────────────────────────────────────────

export function calcSum(plate) {
  var sum = 0;
  for (var i = 0; i < plate.parts.length; i++) {
    var part = plate.parts[i];
    if (part.type === 'digit') {
      sum += Number(part.value);
    } else {
      sum += plate.country.letterValues[part.value];
    }
  }
  return sum;
}

// ─── renderPlate ────────────────────────────────────────────────────────────

export function renderPlate(plate, containerEl, style, showValues) {
  containerEl.innerHTML = '';

  var wrapper = document.createElement('div');
  wrapper.className = 'plate plate--' + style;

  var badge = document.createElement('div');
  badge.className = 'plate__badge';

  var flag = document.createElement('span');
  flag.className = 'plate__flag';
  flag.textContent = plate.country.flag;
  badge.appendChild(flag);

  var code = document.createElement('span');
  code.className = 'plate__code';
  code.textContent = plate.country.plateCode;
  badge.appendChild(code);

  wrapper.appendChild(badge);

  var body = document.createElement('div');
  body.className = 'plate__body';

  for (var i = 0; i < plate.parts.length; i++) {
    var part = plate.parts[i];
    var cell = document.createElement('div');
    cell.className = 'plate__cell';

    var charSpan = document.createElement('span');
    charSpan.className = 'plate__char plate__char--' + part.type;
    charSpan.textContent = part.value;
    cell.appendChild(charSpan);

    if (part.type === 'letter') {
      var valueSpan = document.createElement('span');
      valueSpan.className = 'plate__value';
      if (!showValues) {
        valueSpan.classList.add('plate__value--hidden');
      }
      valueSpan.textContent = plate.country.letterValues[part.value];
      cell.appendChild(valueSpan);
    }

    body.appendChild(cell);
  }

  var separator = document.createElement('div');
  separator.className = 'plate__separator';
  body.appendChild(separator);

  var regionSpan = document.createElement('div');
  regionSpan.className = 'plate__region';
  regionSpan.textContent = plate.region;
  body.appendChild(regionSpan);

  wrapper.appendChild(body);
  containerEl.appendChild(wrapper);
}

// ─── formatPlateString ──────────────────────────────────────────────────────

export function formatPlateString(plate) {
  var str = '';
  for (var i = 0; i < plate.parts.length; i++) {
    str += plate.parts[i].value;
  }
  return str + ' ' + plate.region;
}
