function getDataJson(){
    const jsonData = data;
}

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
document.getElementById('numberOfStores').textContent = defaultConfig.numberOfStoresLabel;
document.getElementById('numberOfCreators').textContent = defaultConfig.numberOfCreators;
document.getElementById('numberOfProducts').textContent = data.produitsTotaux.values[0];
document.getElementById('numberOfProductInSale').textContent = data.produitsEnVenteTotaux.values[0];
document.getElementById('averageOfProducts').textContent = (data.produitsEnVenteTotaux.values[0]/data.produitsTotaux.values[0]*100).toFixed(2) + "% de produits en vente";

// Données des branches
const branches = ['Industrie', 'Services', 'Tech & Digital', 'Énergie', 'Retail'];
const branchColors = ['#4B1E78', '#0A0A0A', '#C0C0C0', '#F4F4F4', '#A64AC9'];

let charts = {};

// Fonction pour créer le speedomètre
function createSpeedometer() {
    const ctx = document.getElementById('speedometerChart').getContext('2d');

    if (charts.speedometer) {
        charts.speedometer.destroy();
    }

    charts.speedometer = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [78, 22],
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
                    display: false
                },
                tooltip: {
                    enabled: false
                }
            },
            cutout: '75%'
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
                ctx.fillText('78', centerX, centerY - 20);

                ctx.font = '18px Segoe UI';
                ctx.fillStyle = '#718096';
                ctx.fillText('/ 100', centerX, centerY + 20);

                ctx.restore();
            }
        }]
    });
}

// Fonction pour créer le camembert
function createPieChart() {
    const ctx = document.getElementById('pieChart').getContext('2d');

    if (charts.pie) {
        charts.pie.destroy();
    }

    charts.pie = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: branches,
            datasets: [{
                data: [254, 212, 169, 127, 85],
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
                            return `${label}: ${value} M€ (${percentage}%)`;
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

    if (charts.bar) {
        charts.bar.destroy();
    }

    charts.bar = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['T1 2024', 'T2 2024', 'T3 2024', 'T4 2024'],
            datasets: branches.map((branch, index) => ({
                label: branch,
                data: [
                    60 + Math.random() * 10,
                    65 + Math.random() * 10,
                    70 + Math.random() * 10,
                    75 + Math.random() * 10
                ],
                backgroundColor: branchColors[index],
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
                        font: {
                            size: 11
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)} M€`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return value + ' M€';
                        }
                    }
                }
            }
        }
    });
}

// Fonction pour créer le radar
function createRadarChart() {
    const ctx = document.getElementById('radarChart').getContext('2d');

    if (charts.radar) {
        charts.radar.destroy();
    }

    charts.radar = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['CA', 'Rentabilité', 'Innovation', 'Parts Marché', 'Effectifs', 'Croissance'],
            datasets: branches.map((branch, index) => ({
                label: branch,
                data: [
                    70 + Math.random() * 20,
                    65 + Math.random() * 25,
                    60 + Math.random() * 30,
                    55 + Math.random() * 35,
                    75 + Math.random() * 15,
                    68 + Math.random() * 22
                ],
                backgroundColor: branchColors[index] + '33',
                borderColor: branchColors[index],
                borderWidth: 2,
                pointBackgroundColor: branchColors[index],
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: branchColors[index]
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
                        font: {
                            size: 11
                        }
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20
                    }
                }
            }
        }
    });
}

// Données pour le Sankey par catégorie
const sankeyData = {
    revenue: [
        { from: 'Industrie', to: 'Centre A', flow: 120 },
        { from: 'Industrie', to: 'Centre B', flow: 80 },
        { from: 'Services', to: 'Centre A', flow: 100 },
        { from: 'Services', to: 'Centre C', flow: 65 },
        { from: 'Tech & Digital', to: 'Centre B', flow: 95 },
        { from: 'Tech & Digital', to: 'Centre C', flow: 45 },
        { from: 'Énergie', to: 'Centre A', flow: 70 },
        { from: 'Énergie', to: 'Centre B', flow: 35 },
        { from: 'Retail', to: 'Centre C', flow: 55 },
        { from: 'Retail', to: 'Centre A', flow: 30 }
    ],
    investment: [
        { from: 'Industrie', to: 'R&D', flow: 45 },
        { from: 'Industrie', to: 'Infrastructure', flow: 65 },
        { from: 'Services', to: 'Formation', flow: 40 },
        { from: 'Services', to: 'R&D', flow: 35 },
        { from: 'Tech & Digital', to: 'R&D', flow: 85 },
        { from: 'Tech & Digital', to: 'Innovation', flow: 55 },
        { from: 'Énergie', to: 'Infrastructure', flow: 70 },
        { from: 'Énergie', to: 'Transition', flow: 40 },
        { from: 'Retail', to: 'Digital', flow: 45 },
        { from: 'Retail', to: 'Formation', flow: 25 }
    ],
    resources: [
        { from: 'Industrie', to: 'Production', flow: 1850 },
        { from: 'Industrie', to: 'Support', flow: 450 },
        { from: 'Services', to: 'Commercial', flow: 1200 },
        { from: 'Services', to: 'Support', flow: 600 },
        { from: 'Tech & Digital', to: 'IT', flow: 950 },
        { from: 'Tech & Digital', to: 'Innovation', flow: 650 },
        { from: 'Énergie', to: 'Production', flow: 850 },
        { from: 'Énergie', to: 'Support', flow: 350 },
        { from: 'Retail', to: 'Commercial', flow: 1450 },
        { from: 'Retail', to: 'Logistique', flow: 400 }
    ],
    projects: [
        { from: 'Industrie', to: 'Projet Alpha', flow: 15 },
        { from: 'Tech & Digital', to: 'Projet Alpha', flow: 25 },
        { from: 'Services', to: 'Projet Beta', flow: 18 },
        { from: 'Énergie', to: 'Projet Beta', flow: 12 },
        { from: 'Tech & Digital', to: 'Projet Gamma', flow: 22 },
        { from: 'Retail', to: 'Projet Gamma', flow: 14 },
        { from: 'Industrie', to: 'Projet Delta', flow: 20 },
        { from: 'Services', to: 'Projet Delta', flow: 16 },
        { from: 'Énergie', to: 'Projet Epsilon', flow: 11 },
        { from: 'Retail', to: 'Projet Epsilon', flow: 9 }
    ]
};

// Fonction pour créer le Sankey
function createSankeyChart(category = 'revenue') {
    const ctx = document.getElementById('sankeyChart').getContext('2d');

    if (charts.sankey) {
        charts.sankey.destroy();
    }

    const data = sankeyData[category];

    charts.sankey = new Chart(ctx, {
        type: 'sankey',
        data: {
            datasets: [{
                data: data,
                colorFrom: (c) => {
                    const fromIndex = branches.indexOf(c.dataset.data[c.dataIndex].from);
                    return fromIndex !== -1 ? branchColors[fromIndex] : '#cbd5e0';
                },
                colorTo: (c) => {
                    const fromIndex = branches.indexOf(c.dataset.data[c.dataIndex].from);
                    return fromIndex !== -1 ? branchColors[fromIndex] + '80' : '#cbd5e0';
                },
                colorMode: 'gradient',
                size: 'max',
                labels: {
                    from: 'from',
                    to: 'to',
                    flow: 'flow'
                }
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const data = context.raw;
                            const unit = category === 'resources' ? ' employés' :
                                category === 'projects' ? ' projets' : ' M€';
                            return `${data.from} → ${data.to}: ${data.flow}${unit}`;
                        }
                    }
                }
            }
        }
    });
}

// Gestionnaire de changement de catégorie Sankey
document.getElementById('sankeyCategory').addEventListener('change', (e) => {
    createSankeyChart(e.target.value);
});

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