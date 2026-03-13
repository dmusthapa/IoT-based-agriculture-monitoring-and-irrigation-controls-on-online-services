// Mock Database for Crops
const cropDatabase = [
    {
        name: "Wheat",
        type: "Cereal",
        season: "Winter",
        soil: "Loamy",
        growthDays: 120,
        fertilizer: "Nitrogen, Phosphorus",
        profitability: "Standard",
        waterNeeds: "Moderate"
    },
    {
        name: "Rice",
        type: "Cereal",
        season: "Monsoon",
        soil: "Clay",
        growthDays: 150,
        fertilizer: "Urea, DAP",
        profitability: "High",
        waterNeeds: "High"
    },
    {
        name: "Tomato",
        type: "Vegetable",
        season: "All Year",
        soil: "Loamy",
        growthDays: 70,
        fertilizer: "NPK 10-26-26",
        profitability: "Very High",
        waterNeeds: "Moderate"
    },
    {
        name: "Cotton",
        type: "Cash Crop",
        season: "Summer",
        soil: "Black Soil",
        growthDays: 160,
        fertilizer: "Potash",
        profitability: "High",
        waterNeeds: "Low"
    },
    {
        name: "Strawberry",
        type: "Fruit",
        season: "Winter",
        soil: "Sandy Loam",
        growthDays: 90,
        fertilizer: "Organic Compost",
        profitability: "Premium",
        waterNeeds: "Moderate"
    },
    {
        name: "Carrot",
        type: "Vegetable",
        season: "Winter",
        soil: "Sandy Loam",
        growthDays: 75,
        fertilizer: "Compost, Phosphorus",
        profitability: "High",
        waterNeeds: "Moderate"
    },
    {
        name: "Spinach",
        type: "Vegetable",
        season: "Winter",
        soil: "Loamy",
        growthDays: 45,
        fertilizer: "Nitrogen enriched compost",
        profitability: "High",
        waterNeeds: "Moderate"
    },
    {
        name: "Cabbage",
        type: "Vegetable",
        season: "Winter",
        soil: "Clay",
        growthDays: 100,
        fertilizer: "NPK 12-32-16",
        profitability: "Standard",
        waterNeeds: "High"
    },
    {
        name: "Cucumber",
        type: "Vegetable",
        season: "Summer",
        soil: "Loamy",
        growthDays: 60,
        fertilizer: "Organic manure, NPK 19-19-19",
        profitability: "Very High",
        waterNeeds: "High"
    },
    {
        name: "Watermelon",
        type: "Fruit",
        season: "Summer",
        soil: "Sandy Loam",
        growthDays: 90,
        fertilizer: "NPK 10-26-26, Boron",
        profitability: "Premium",
        waterNeeds: "Moderate"
    },
    {
        name: "Mango",
        type: "Fruit",
        season: "All Year",
        soil: "Loamy",
        growthDays: 1000,
        fertilizer: "Farmyard Manure, Zinc Sulfate",
        profitability: "Very High",
        waterNeeds: "Low"
    },
    {
        name: "Onion",
        type: "Vegetable",
        season: "Winter",
        soil: "Black Soil",
        growthDays: 120,
        fertilizer: "Sulphur, NPK",
        profitability: "High",
        waterNeeds: "Low"
    },
    {
        name: "Garlic",
        type: "Vegetable",
        season: "Winter",
        soil: "Black Soil",
        growthDays: 150,
        fertilizer: "DAP, MOP",
        profitability: "High",
        waterNeeds: "Low"
    },
    {
        name: "Papaya",
        type: "Fruit",
        season: "All Year",
        soil: "Loamy",
        growthDays: 300,
        fertilizer: "NPK + Micronutrients",
        profitability: "Very High",
        waterNeeds: "Moderate"
    },
    {
        name: "Banana",
        type: "Fruit",
        season: "All Year",
        soil: "Clay",
        growthDays: 365,
        fertilizer: "Potassium rich fertilizer",
        profitability: "High",
        waterNeeds: "High"
    },
    {
        name: "Pumpkin",
        type: "Vegetable",
        season: "Monsoon",
        soil: "Loamy",
        growthDays: 110,
        fertilizer: "Organic Compost",
        profitability: "Standard",
        waterNeeds: "High"
    },
    {
        name: "Chili",
        type: "Vegetable",
        season: "Summer",
        soil: "Black Soil",
        growthDays: 150,
        fertilizer: "NPK 10-26-26",
        profitability: "Very High",
        waterNeeds: "Low"
    },
    {
        name: "Apple",
        type: "Fruit",
        season: "Winter",
        soil: "Loamy",
        growthDays: 1500,
        fertilizer: "Nitrogen, Calcium",
        profitability: "Premium",
        waterNeeds: "Moderate"
    },
    {
        name: "Potato",
        type: "Vegetable",
        season: "Winter",
        soil: "Sandy Loam",
        growthDays: 110,
        fertilizer: "NPK 12-32-16",
        profitability: "High",
        waterNeeds: "Low"
    },
    {
        name: "Soybean",
        type: "Cash Crop",
        season: "Monsoon",
        soil: "Black Soil",
        growthDays: 120,
        fertilizer: "Phosphorus, Potassium",
        profitability: "High",
        waterNeeds: "Moderate"
    },
    {
        name: "Groundnut",
        type: "Cash Crop",
        season: "Monsoon",
        soil: "Sandy Loam",
        growthDays: 110,
        fertilizer: "Gypsum, NPK",
        profitability: "Very High",
        waterNeeds: "Moderate"
    },
    {
        name: "Green Gram",
        type: "Legume",
        season: "Monsoon",
        soil: "Black Soil",
        growthDays: 70,
        fertilizer: "DAP",
        profitability: "Standard",
        waterNeeds: "Low"
    },
    {
        name: "Sweet Potato",
        type: "Vegetable",
        season: "Monsoon",
        soil: "Sandy Loam",
        growthDays: 120,
        fertilizer: "Potassium rich fertilizer",
        profitability: "High",
        waterNeeds: "Moderate"
    },
    {
        name: "Citrus (Lemon/Orange)",
        type: "Fruit",
        season: "All Year",
        soil: "Sandy Loam",
        growthDays: 1095,
        fertilizer: "Nitrogen, Zinc, Iron",
        profitability: "High",
        waterNeeds: "Moderate"
    },
    {
        name: "Guava",
        type: "Fruit",
        season: "All Year",
        soil: "Sandy Loam",
        growthDays: 730,
        fertilizer: "NPK 10-26-26",
        profitability: "Very High",
        waterNeeds: "Low"
    },
    {
        name: "Eggplant (Brinjal)",
        type: "Vegetable",
        season: "All Year",
        soil: "Black Soil",
        growthDays: 150,
        fertilizer: "Urea, SSP, MOP",
        profitability: "Standard",
        waterNeeds: "Moderate"
    },
    {
        name: "Pomegranate",
        type: "Fruit",
        season: "All Year",
        soil: "Black Soil",
        growthDays: 1095,
        fertilizer: "Organic Manure, NPK",
        profitability: "Premium",
        waterNeeds: "Low"
    }
];

// Simulated Sensor Data Generator
const sensorSimulation = {
    getSoilMoisture: () => Math.floor(Math.random() * (80 - 30) + 30), // 30-80%
    getTemperature: () => (Math.random() * (35 - 20) + 20).toFixed(1), // 20-35 C
    getHumidity: () => Math.floor(Math.random() * (90 - 40) + 40), // 40-90%
    getLeafWetness: () => Math.floor(Math.random() * 100)
};

// --- EXPANDED ADMIN DATA STRUCTURES ---

// Auto-migrate stale caching from previous versions
if (!localStorage.getItem('agriDB_v7')) {
    localStorage.removeItem('agriFarmTasks');
    localStorage.removeItem('agriReportedIssues');
    localStorage.removeItem('agriAlerts');
    localStorage.removeItem('agriUsers');
    localStorage.setItem('agriDB_v7', 'true');
}

// Mock Database for Tasks (Comprehensive Lifecycle)
let farmTasks = JSON.parse(localStorage.getItem('agriFarmTasks'));
if (!farmTasks || farmTasks.length === 0) {
    farmTasks = [
        {
            id: 'tsk_1',
            taskType: 'Fertilization',
            crop: 'Wheat',
            description: 'Apply Nitrogen fertilizer to Field A. The crop is at a key growth stage. Give it a good feed now for a stronger yield.',
            field: 'Field A',
            dueDate: new Date(Date.now() - 86400000).toISOString(), // Yesterday
            status: 'Overdue',
            priority: 'High'
        },
        {
            id: 'tsk_2',
            taskType: 'Low Water Warning',
            crop: 'Strawberry',
            description: 'Soil is bone dry in Sector 3! Turn on the drip lines for 45 minutes before the midday heat scorches the roots.',
            field: 'Sector 3',
            dueDate: new Date(Date.now()).toISOString(), // Today
            status: 'Pending',
            priority: 'High'
        },
        {
            id: 'tsk_3',
            taskType: 'Weed Control',
            crop: 'Rice',
            description: 'Clear the tall grass and creeping weeds from the paddy margins before flowering starts so they don\'t steal nutrients from the crop.',
            field: 'Paddy Block B',
            dueDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            status: 'Pending',
            priority: 'Medium'
        },
        {
            id: 'tsk_4',
            taskType: 'Pest Inspection',
            crop: 'Tomato',
            description: 'Flowering has begun in the greenhouse. Walk the rows and check the underside of lower leaves for aphids or whiteflies.',
            field: 'Greenhouse 1',
            dueDate: new Date(Date.now() + 172800000).toISOString(), // 2 Days
            status: 'Pending',
            priority: 'Medium'
        },
        {
            id: 'tsk_5',
            taskType: 'Harvest Next Steps',
            crop: 'Cotton',
            description: 'The bolls are fully open and ready. Once harvested, we need to clear the old stalks and prep the soil with compost for the next cycle.',
            field: 'Field C',
            dueDate: new Date(Date.now() + 345600000).toISOString(), // 4 Days
            status: 'Pending',
            priority: 'Low'
        }
    ];
    localStorage.setItem('agriFarmTasks', JSON.stringify(farmTasks));
}

// Mock Database for Reported Issues (Highly Varied)
let reportedIssues = JSON.parse(localStorage.getItem('agriReportedIssues'));
if (!reportedIssues) {
    reportedIssues = [];
    localStorage.setItem('agriReportedIssues', JSON.stringify(reportedIssues));
}

// Mock Database for Admin Alerts
let adminAlerts = JSON.parse(localStorage.getItem('agriAlerts'));
if (!adminAlerts || adminAlerts.length === 0) {
    adminAlerts = [
        {
            id: 'ALT-1',
            title: 'Grass Harvester Maintenance',
            severity: 'Warning',
            message: 'Blade replacement overdue for Harvester unit 4. Please schedule maintenance before upcoming harvest.',
            date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
            read: false
        },
        {
            id: 'ALT-2',
            title: 'Irrigation Failure',
            severity: 'Critical',
            message: 'Pump station 2 pressure drop detected. Field C is currently not receiving scheduled water.',
            date: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
            read: false
        }
    ];
    localStorage.setItem('agriAlerts', JSON.stringify(adminAlerts));
}

// Mock Database for Registered Users
let registeredUsers = JSON.parse(localStorage.getItem('agriUsers'));
if (!registeredUsers) {
    registeredUsers = [
        { id: 'usr_1', name: 'Demo Farmer', email: 'demo@agri.com', phone: '555-0199', password: 'password123', role: 'farmer', signupDate: new Date().toLocaleDateString() },
        { id: 'usr_2', name: 'Farm Administrator', email: 'admin@agri.com', phone: '555-0000', password: 'admin123', role: 'admin', signupDate: new Date().toLocaleDateString() }
    ];
    localStorage.setItem('agriUsers', JSON.stringify(registeredUsers));
}

// System Analytics (Mock Data)
const systemAnalytics = {
    totalYieldEst: "14,520 kg",
    waterUsage: "450,000 L",
    powerConsumption: "1,240 kWh",
    activeSensors: 42,
    offlineSensors: 2,
    offlineSectors: ["Sector 3", "Field B"]
};
