jsonData = [];

function getDataJson(jsonData){
    jsonData = data;
    refresh();
    return jsonData;
}

function refresh(){
    location.reload();
}

// Fonction pour calculer la moyenne d'articles par catégorie
function moyenneArticlesParCategorie(){
    const nbreArticlesCategories = data.nbreArticlesCategories.values[0];
    let totalArticles = 0;
    let totalCategories = nbreArticlesCategories.length;
    console.log("Total Categories: " + totalCategories);
    console.log("Nombre d'articles par catégorie: ", nbreArticlesCategories);
    nbreArticlesCategories.forEach(category => {
        const key = Object.keys(category)[0];
        console.log("Catégorie: " + key + ", Articles: " + category[key]);
        totalArticles += category[key];
    });
    console.log("Total Articles: " + totalArticles);
    console.log("Moyenne Articles par Catégorie: " + (totalArticles / totalCategories).toFixed(2));
    return (totalArticles / totalCategories).toFixed(2);
}


function getNbrArticleParCategorie(){
    const articlesParCategories = data.nbreArticlesCategories.values[0];
    return articlesParCategories.map(categories => Object.values(categories)[0]);
}

// Fonction pour obtenir le top 5 des magasins avec le plus d'articles
function getTop5Magasin(){
    const tableauObjets = data.nbreArticlesMagasin.values[0];

    const tableau = tableauObjets.map((obj, index) => {
        return { magasin: index + 1, valeur: Object.values(obj)[0] };
    });

    const tries = [...tableau].sort((a, b) => b.valeur - a.valeur);

    const top5 = tries.slice(0, 5);

    const autres = tries.slice(5).reduce((acc, item) => acc + item.valeur, 0);

    top5.push({
        magasin: "Autres",
        valeur: autres
    });

    return top5;
}

// Fonction pour générer les datas du top 5 mensuel
function getTop5MensualData() {
    const top5 = getTop5Magasin();

    const top5ids = top5.filter(item => item.magasin != 'Autres').map(item => item.magasin);
    const tableauMensuel = data.listeMagasinsProduitsMensuel.values[0];

    const resultat = top5ids.map(id => {
        const index = id - 1;
        return [id, tableauMensuel[index]];
    });
    console.log(resultat);
    return resultat;
}


// Fonction pour récupérer les datas du sankey proprement
function getSankeyData() {
    const sankeyDataCharts = data.sankeeyChart.values[0];

    const allData = sankeyDataCharts.map(({ from, to, flow }) => {
        const [typeFrom, idFrom] = from.split('|');
        const [typeTo, idTo] = to.split('|');

        const labelFrom = typeFrom === "mag" ? `Magasin ${idFrom}` : typeFrom;
        const labelTo = typeTo === "cat" ? `Catégorie ${idTo}` : typeTo;

        return { from: labelFrom, to: labelTo, flow };
    });

    allData.sort((a, b) => {
        const numA = parseInt(a.from.replace('Magasin ', ''), 10);
        const numB = parseInt(b.from.replace('Magasin ', ''), 10);
        return numA - numB;
    });
    console.log(allData);
    return allData;
}


// Configuration par défaut
const defaultConfig = {
    group_name: "Dashboard - Groupe Yamaha",
    analysis_period: data.infos_generales.values[0].date_debut + " à " + data.infos_generales.values[0].date_fin,
    numberOfCategories: data.infos_generales.values[0].nb_categorie,
    numberOfStoresLabel: data.infos_generales.values[0].nb_magasin,
    numberOfCreators: data.infos_generales.values[0].nb_fabricant,
    speedometer_title: "Performance Globale du Groupe",
    pie_title: "Répartition du CA par Branche",
    bar_title: "Évolution CA par Branche",
    radar_title: "Performance Multi-Critères",
    sankey_title: "Flux de Revenus entre Branches",
    background_color: "#4B1E78",
    surface_color: "#F4F4F4",
    text_color: "#0A0A0A",
    primary_action_color: "#A64AC9",
    secondary_action_color: "#C0C0C0",
    font_family: "Segoe UI",
    font_size: 16
};

// Initialisation des premières valeurs
document.getElementById('analysisPeriod').textContent = defaultConfig.analysis_period;
document.getElementById('groupName').textContent = defaultConfig.group_name;
document.getElementById('numberOfCategories').textContent = defaultConfig.numberOfCategories;
document.getElementById('numberOfStores').textContent = data.magasinsTotaux.values[0];
document.getElementById('numberOfCreators').textContent = data.nbreFabricateurs.values[0];
document.getElementById('numberOfProducts').textContent = data.produitsTotaux.values[0];
document.getElementById('numberOfProductInSale').textContent = data.produitsEnVenteTotaux.values[0];
document.getElementById('averageOfProducts').textContent = ((data.produitsEnVenteTotaux.values[0]/data.produitsTotaux.values[0])*100).toFixed(2) + "% de produits en vente";
document.getElementById('averageProductsPerCategory').textContent = moyenneArticlesParCategorie();
// Données des branches
const branches = ['Industrie', 'Services', 'Tech & Digital', 'Énergie', 'Retail'];
const branchColors = ['#4B1E78', '#0A0A0A', '#C0C0C0', '#7C0A02', '#A64AC9'];

let charts = {};


// Fonction pour créer le speedomètre
function createSpeedometer() {
    const ctx = document.getElementById('speedometerChart').getContext('2d');
    const moyenneProduitsEnVente = ((data.produitsEnVenteTotaux.values[0]/data.produitsTotaux.values[0])*100).toFixed(2);
    if (charts.speedometer) {
        charts.speedometer.destroy();
    }

    charts.speedometer = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [moyenneProduitsEnVente,99.75],
                backgroundColor: ['#A64AC9', '#C0C0C0'],
                borderWidth: 0,
                circumference: 180,
                rotation: 270
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    enabled: false
                }
            },
            cutout: '90%'
        },
        plugins: [{
            id: 'speedometerText',
            afterDraw: (chart) => {
                const ctx = chart.ctx;
                const centerX = chart.width / 2;
                const centerY = chart.height / 1.5;

                ctx.save();
                ctx.font = 'bold 48px Segoe UI';
                ctx.fillStyle = '#2d3748';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(moyenneProduitsEnVente.toString() + "%", centerX, centerY - 20);
                ctx.restore();
            }
        }]
    });
}

// Fonction pour créer le camembert
function createPieChart() {
    const ctx = document.getElementById('pieChart').getContext('2d');
    let top5Magasins = getTop5Magasin();
    const labels = top5Magasins.map(x => x.magasin);
    const valeurs = top5Magasins.map(x => x.valeur);
    if (charts.pie) {
        charts.pie.destroy();
    }

    charts.pie = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: valeurs,
                backgroundColor: branchColors,
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label} (95 magasins) : ${value} Produits en vente (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Fonction pour créer le graphique à bâtons
function createBarChart() {
    const ctx = document.getElementById('barChart').getContext('2d');
    const tableauTop5Mensuel = getTop5MensualData();

    if (charts.bar) {
        charts.bar.destroy();
    }

    charts.bar = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [
                'Janvier','Février','Mars','Avril','Mai','Juin',
                'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
            ],

            datasets: tableauTop5Mensuel.map(([magasin, dataMensuelle], index) => ({
                label: `Magasin ${magasin}`,
                data: dataMensuelle,
                backgroundColor: branchColors[index % branchColors.length],
                borderRadius: 4
            }))
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,

            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: ${context.parsed.y} unités`;
                        }
                    }
                }
            },

            scales: {
                x: { grid: { display: false } },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value => value
                    }
                }
            }
        }
    });
}


// Fonction pour créer le radar
function createRadarChart() {
    const ctx = document.getElementById('radarChart').getContext('2d');
    const valeursCategories = getNbrArticleParCategorie();

    if (charts.radar) {
        charts.radar.destroy();
    }

    charts.radar = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: [
                'Catégorie 1', 'Catégorie 2', 'Catégorie 3', 'Catégorie 4', 'Catégorie 5',
                'Catégorie 6', 'Catégorie 7', 'Catégorie 8', 'Catégorie 9', 'Catégorie 10'
            ],

            datasets: [{
                label: "Articles par catégorie",
                data: valeursCategories,
                backgroundColor: branchColors[0] + '33',
                borderColor: branchColors[0],
                borderWidth: 2,
                pointBackgroundColor: branchColors[0],
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: branchColors[0]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 11 }
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true
                }
            }
        }
    });
}


// Données pour le Sankey par catégorie
const sankeyData = getSankeyData();

// Fonction pour créer le Sankey
function createSankeyChart() {
    const ctx = document.getElementById('sankeyChart').getContext('2d');

    if (charts.sankey) {
        charts.sankey.destroy();
    }

    const data = getSankeyData();

    charts.sankey = new Chart(ctx, {
        type: 'sankey',
        data: {
            datasets: [{
                data: data,
                colorFrom: (c) => {
                    const fromIndex = branches.indexOf(c.dataset.data[c.dataIndex].from);
                    return fromIndex !== -1 ? branchColors[fromIndex] : '#A64AC9';
                },
                colorTo: (c) => {
                    const fromIndex = branches.indexOf(c.dataset.data[c.dataIndex].from);
                    return fromIndex !== -1 ? branchColors[fromIndex] + '80' : '#A64AC9';
                },
                colorMode: 'gradient',
                size: 'max',
                labels: { from: 'from', between: 'between', to: 'to', flow: 'flow' }
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const data = context.raw;
                            return `${data.from} → ${data.to} : ${data.flow} unités`;
                        }
                    }
                }
            }
        }
    });
}

// Fonction pour mettre à jour la configuration
async function onConfigChange(config) {
    const groupNameEl = document.getElementById('groupName');
    const analysisPeriodEl = document.getElementById('analysisPeriod');
    const speedometerTitleEl = document.getElementById('speedometerTitle');
    const pieTitleEl = document.getElementById('pieTitle');
    const barTitleEl = document.getElementById('barTitle');
    const radarTitleEl = document.getElementById('radarTitle');
    const sankeyTitleEl = document.getElementById('sankeyTitle');

    groupNameEl.textContent = config.group_name || defaultConfig.group_name;
    analysisPeriodEl.textContent = config.analysis_period || defaultConfig.analysis_period;
    speedometerTitleEl.textContent = config.speedometer_title || defaultConfig.speedometer_title;
    pieTitleEl.textContent = config.pie_title || defaultConfig.pie_title;
    barTitleEl.textContent = config.bar_title || defaultConfig.bar_title;
    radarTitleEl.textContent = config.radar_title || defaultConfig.radar_title;
    sankeyTitleEl.textContent = config.sankey_title || defaultConfig.sankey_title;

    const fontFamily = config.font_family || defaultConfig.font_family;
    const fontSize = config.font_size || defaultConfig.font_size;
    document.body.style.fontFamily = `${fontFamily}, sans-serif`;

    const backgroundColor = config.background_color || defaultConfig.background_color;
    const surfaceColor = config.surface_color || defaultConfig.surface_color;
    const textColor = config.text_color || defaultConfig.text_color;
    const primaryActionColor = config.primary_action_color || defaultConfig.primary_action_color;

    document.body.style.background = `linear-gradient(135deg, ${backgroundColor} 0%, ${primaryActionColor} 100%)`;

    const dashboardContainer = document.querySelector('.dashboard-container');
    dashboardContainer.style.background = surfaceColor;

    const allText = document.querySelectorAll('.kpi-value, .chart-title, .legend-title');
    allText.forEach(el => {
        el.style.color = textColor;
    });

    const kpiLabels = document.querySelectorAll('.kpi-label');
    kpiLabels.forEach(el => {
        el.style.color = textColor;
    });

    const header = document.querySelector('.header');
    header.style.background = `linear-gradient(135deg, ${backgroundColor} 0%, ${primaryActionColor} 100%)`;
    header.style.color = surfaceColor;
}

// Initialisation des graphiques
function initCharts() {
    createSpeedometer();
    createPieChart();
    createBarChart();
    createRadarChart();
    createSankeyChart('revenue');
}

// Initialisation de l'SDK et des graphiques
if (window.elementSdk) {
    window.elementSdk.init({
        defaultConfig: defaultConfig,
        onConfigChange: onConfigChange,
        mapToCapabilities: (config) => ({
            recolorables: [
                {
                    get: () => config.background_color || defaultConfig.background_color,
                    set: (value) => {
                        config.background_color = value;
                        window.elementSdk.setConfig({ background_color: value });
                    }
                },
                {
                    get: () => config.surface_color || defaultConfig.surface_color,
                    set: (value) => {
                        config.surface_color = value;
                        window.elementSdk.setConfig({ surface_color: value });
                    }
                },
                {
                    get: () => config.text_color || defaultConfig.text_color,
                    set: (value) => {
                        config.text_color = value;
                        window.elementSdk.setConfig({ text_color: value });
                    }
                },
                {
                    get: () => config.primary_action_color || defaultConfig.primary_action_color,
                    set: (value) => {
                        config.primary_action_color = value;
                        window.elementSdk.setConfig({ primary_action_color: value });
                    }
                },
                {
                    get: () => config.secondary_action_color || defaultConfig.secondary_action_color,
                    set: (value) => {
                        config.secondary_action_color = value;
                        window.elementSdk.setConfig({ secondary_action_color: value });
                    }
                }
            ],
            borderables: [],
            fontEditable: {
                get: () => config.font_family || defaultConfig.font_family,
                set: (value) => {
                    config.font_family = value;
                    window.elementSdk.setConfig({ font_family: value });
                }
            },
            fontSizeable: {
                get: () => config.font_size || defaultConfig.font_size,
                set: (value) => {
                    config.font_size = value;
                    window.elementSdk.setConfig({ font_size: value });
                }
            }
        }),
        mapToEditPanelValues: (config) => new Map([
            ["group_name", config.group_name || defaultConfig.group_name],
            ["analysis_period", config.analysis_period || defaultConfig.analysis_period],
            ["speedometer_title", config.speedometer_title || defaultConfig.speedometer_title],
            ["pie_title", config.pie_title || defaultConfig.pie_title],
            ["bar_title", config.bar_title || defaultConfig.bar_title],
            ["radar_title", config.radar_title || defaultConfig.radar_title],
            ["sankey_title", config.sankey_title || defaultConfig.sankey_title]
        ])
    });
}

// Initialiser les graphiques au chargement
initCharts();

// Redimensionner les graphiques si la fenêtre change de taille
window.addEventListener('resize', () => {
    Object.values(charts).forEach(chart => {
        if (chart) chart.resize();
    });
});