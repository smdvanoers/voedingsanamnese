let nevoData = [];

const loader = document.getElementById('loader');
const app = document.getElementById('app');

// NEVO data inladen
fetch('nevo-data.json')
  .then(res => res.json())
  .then(data => {
    nevoData = data;
    loader.classList.add('hidden');
    app.classList.remove('hidden');
    console.log('NEVO-data geladen:', nevoData.length, 'producten');
  })
  .catch(err => {
    loader.innerHTML = "<p style='color:red'>Fout bij het laden van NEVO-data.</p>";
    console.error('Fout bij NEVO-data:', err);
  });

// Spraakinvoer
const voiceBtn = document.getElementById('voice-btn');
const analyseBtn = document.getElementById('analyse-btn');
const mealInput = document.getElementById('meal-input');
const resultsBody = document.querySelector('#results-table tbody');

voiceBtn.addEventListener('click', () => {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = 'nl-NL';
  recognition.start();
  recognition.onresult = (event) => {
    mealInput.value += ' ' + event.results[0][0].transcript;
  };
});

// Tekstanalyse: eenvoudige matching met NEVO-tabel
analyseBtn.addEventListener('click', () => {
  const input = mealInput.value.toLowerCase();
  if (!input.trim()) return;

  const woorden = input.split(/\s|,|\./).filter(Boolean);
  const resultaten = [];

  nevoData.forEach(item => {
    const naam = item.productnaam.toLowerCase();
    if (woorden.some(w => naam.includes(w))) {
      const hoeveelheid = 100; // aanname demo
      resultaten.push({
        naam: item.productnaam,
        hoeveelheid,
        kcal: (item.energie_kcal * hoeveelheid) / 100,
        eiwit: (item.eiwit_g * hoeveelheid) / 100,
        vezel: (item.voedingsvezel_g * hoeveelheid) / 100
      });
    }
  });

  renderResultaten(resultaten);
});

function renderResultaten(resultaten) {
  resultsBody.innerHTML = '';
  let totaalKcal = 0, totaalEiwit = 0, totaalVezel = 0;

  resultaten.forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${r.naam}</td>
      <td>${r.hoeveelheid}</td>
      <td>${r.kcal.toFixed(1)}</td>
      <td>${r.eiwit.toFixed(1)}</td>
      <td>${r.vezel.toFixed(1)}</td>
    `;
    resultsBody.appendChild(row);
    totaalKcal += r.kcal;
    totaalEiwit += r.eiwit;
    totaalVezel += r.vezel;
  });

  document.getElementById('total-kcal').textContent = totaalKcal.toFixed(1);
  document.getElementById('total-protein').textContent = totaalEiwit.toFixed(1);
  document.getElementById('total-fiber').textContent = totaalVezel.toFixed(1);
}

// Exportfunctie
document.getElementById('export-btn').addEventListener('click', () => {
  const tabel = document.getElementById('results-section').innerText;
  const blob = new Blob([tabel], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'voedingsanamnese.txt';
  a.click();
});
