// Configuration
const HF_API_TOKEN = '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'; // Replace with your actual token
const HF_API_URL = 'https://api-inference.huggingface.co/models/';

// State management
let currentMode = 'image';
let generationHistory = JSON.parse(localStorage.getItem('generationHistory')) || [];

// DOM Elements
const imageModeBtn = document.getElementById('imageMode');
const videoModeBtn = document.getElementById('videoMode');
const promptInput = document.getElementById('promptInput');
const generateBtn = document.getElementById('generateBtn');
const modelSelect = document.getElementById('modelSelect');
const loadingIndicator = document.getElementById('loadingIndicator');
const resultContainer = document.getElementById('resultContainer');
const historyList = document.getElementById('historyList');

// Event Listeners
imageModeBtn.addEventListener('click', () => switchMode('image'));
videoModeBtn.addEventListener('click', () => switchMode('video'));
generateBtn.addEventListener('click', generateContent);
document.addEventListener('DOMContentLoaded', renderHistory);

// Functions
function switchMode(mode) {
    currentMode = mode;
    
    // Update UI
    imageModeBtn.classList.toggle('active', mode === 'image');
    videoModeBtn.classList.toggle('active', mode === 'video');
    
    // Update model options based on mode
    updateModelOptions();
    
    // Clear previous result
    clearResult();
}

function updateModelOptions() {
    // In a real implementation, you would fetch available models from Hugging Face
    // For now, we'll just update the placeholder text
    if (currentMode === 'image') {
        promptInput.placeholder = "Describe the image you want to create...";
    } else {
        promptInput.placeholder = "Describe the video you want to create...";
    }
}

async function generateContent() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a prompt');
        return;
    }
    
    // Show loading indicator
    loadingIndicator.style.display = 'block';
    clearResult();
    
    try {
        let result;
        if (currentMode === 'image') {
            result = await generateImage(prompt);
        } else {
            result = await generateVideo(prompt);
        }
        
        // Display result
        displayResult(result, prompt);
        
        // Save to history
        saveToHistory(result, prompt);
        
    } catch (error) {
        console.error('Generation error:', error);
        displayError('Failed to generate content. Please try again.');
    } finally {
        // Hide loading indicator
        loadingIndicator.style.display = 'none';
    }
}

async function generateImage(prompt) {
    const model = modelSelect.value;
    
    // Note: In a real implementation, you would make an API call to Hugging Face
    // For demonstration, we'll simulate the API call and return a placeholder
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In a real implementation, you would use:
    /*
    const response = await fetch(`${HF_API_URL}${model}`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${HF_API_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ inputs: prompt })
    });
    
    if (!response.ok) {
        throw new Error('API request failed');
    }
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
    */
    
    // For demo purposes, return a placeholder image URL
    // In production, replace this with actual API call
    return `https://picsum.photos/512/512?random=${Math.random()}`;
}

async function generateVideo(prompt) {
    // Note: Video generation is more complex and might require different approaches
    // For demonstration, we'll simulate the process
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // In a real implementation, you would use a video generation model
    // For now, return a placeholder
    return `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`;
}

function displayResult(resultUrl, prompt) {
    resultContainer.innerHTML = '';
    
    if (currentMode === 'image') {
        const img = document.createElement('img');
        img.src = resultUrl;
        img.alt = prompt;
        img.className = 'result-image';
        resultContainer.appendChild(img);
    } else {
        const video = document.createElement('video');
        video.src = resultUrl;
        video.controls = true;
        video.className = 'result-video';
        resultContainer.appendChild(video);
    }
    
    // Add download button
    const downloadBtn = document.createElement('button');
    downloadBtn.textContent = 'Download';
    downloadBtn.className = 'generate-btn';
    downloadBtn.style.marginTop = '15px';
    downloadBtn.addEventListener('click', () => downloadResult(resultUrl));
    resultContainer.appendChild(downloadBtn);
}

function displayError(message) {
    resultContainer.innerHTML = `<div class="error-message">${message}</div>`;
}

function clearResult() {
    resultContainer.innerHTML = '<div class="placeholder"><p>Your generated content will appear here</p></div>';
}

function downloadResult(url) {
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-generated-${currentMode}-${Date.now()}.${currentMode === 'image' ? 'jpg' : 'mp4'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function saveToHistory(resultUrl, prompt) {
    const historyItem = {
        id: Date.now(),
        type: currentMode,
        url: resultUrl,
        prompt: prompt,
        timestamp: new Date().toISOString()
    };
    
    generationHistory.unshift(historyItem);
    
    // Keep only last 20 items
    if (generationHistory.length > 20) {
        generationHistory = generationHistory.slice(0, 20);
    }
    
    // Save to localStorage
    localStorage.setItem('generationHistory', JSON.stringify(generationHistory));
    
    // Update UI
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    
    if (generationHistory.length === 0) {
        historyList.innerHTML = '<p>No generation history yet.</p>';
        return;
    }
    
    generationHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.addEventListener('click', () => loadFromHistory(item));
        
        const thumbnail = document.createElement('img');
        thumbnail.src = item.url;
        thumbnail.alt = item.prompt;
        thumbnail.className = 'history-thumbnail';
        
        const promptText = document.createElement('div');
        promptText.className = 'history-prompt';
        promptText.textContent = item.prompt;
        
        historyItem.appendChild(thumbnail);
        historyItem.appendChild(promptText);
        historyList.appendChild(historyItem);
    });
}

function loadFromHistory(item) {
    // Switch to the correct mode
    switchMode(item.type);
    
    // Set the prompt
    promptInput.value = item.prompt;
    
    // Display the result
    displayResult(item.url, item.prompt);
}