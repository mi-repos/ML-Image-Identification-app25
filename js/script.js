// Initialize variables
let model;
let uploadedImage = null;

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const previewImage = document.getElementById('previewImage');
const confidenceMeter = document.getElementById('confidenceMeter');
const confidenceValue = document.getElementById('confidenceValue');
const predictionsList = document.getElementById('predictionsList');
const loadingOverlay = document.getElementById('loadingOverlay');

// Event Listeners
document.addEventListener('DOMContentLoaded', init);

function init() {
    // Setup event listeners
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('drop', handleDrop);
    fileInput.addEventListener('change', handleFileSelect);
    analyzeBtn.addEventListener('click', analyzeImage);
    
    // Load the ML model
    loadModel();
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.add('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length) {
        processImage(files[0]);
    }
}

function handleFileSelect(e) {
    if (e.target.files.length) {
        processImage(e.target.files[0]);
    }
}

function processImage(file) {
    // Check if file is an image
    if (!file.type.match('image.*')) {
        alert('Please upload an image file');
        return;
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Please upload an image smaller than 5MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        uploadedImage = e.target.result;
        previewImage.src = uploadedImage;
        
        // Enable analyze button
        analyzeBtn.disabled = false;
        
        // Clear previous results
        clearResults();
    };
    reader.readAsDataURL(file);
}

async function loadModel() {
    try {
        showLoading();
        // Load MobileNet model from TensorFlow.js
        model = await mobilenet.load();
        console.log('Model loaded successfully');
        hideLoading();
    } catch (error) {
        console.error('Error loading model:', error);
        alert('Failed to load the machine learning model. Please try again later.');
        hideLoading();
    }
}

async function analyzeImage() {
    if (!uploadedImage || !model) return;
    
    try {
        showLoading();
        
        // Classify the image
        const predictions = await model.classify(previewImage);
        
        // Display results
        displayResults(predictions);
        hideLoading();
    } catch (error) {
        console.error('Error analyzing image:', error);
        alert('Failed to analyze the image. Please try again.');
        hideLoading();
    }
}

function displayResults(predictions) {
    // Clear previous predictions
    predictionsList.innerHTML = '';
    
    // Update confidence meter with the highest probability
    const topPrediction = predictions[0];
    const confidence = Math.round(topPrediction.probability * 100);
    
    confidenceMeter.style.width = `${confidence}%`;
    confidenceValue.textContent = `${confidence}%`;
    
    // Add all predictions to the list
    predictions.forEach(pred => {
        const probability = Math.round(pred.probability * 100);
        const li = document.createElement('li');
        
        li.innerHTML = `
            <span class="prediction-class">${pred.className}</span>
            <span class="prediction-confidence">${probability}%</span>
        `;
        
        predictionsList.appendChild(li);
    });
}

function clearResults() {
    confidenceMeter.style.width = '0%';
    confidenceValue.textContent = '0%';
    predictionsList.innerHTML = '<li class="placeholder">No predictions yet. Upload an image to analyze.</li>';
}

function showLoading() {
    loadingOverlay.classList.add('active');
}

function hideLoading() {
    loadingOverlay.classList.remove('active');
}