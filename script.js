// Gemini API configuration
const GEMINI_API_KEY = 'AIzaSyChvaKHd56HF1_MkO73QYkIxDd15H7zFsM';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Store user data
let userData = {};
let currentSection = 'hero';

// Service tags configuration
const serviceTags = {
    '#cosmic-blueprint': {
        title: 'Cosmic Blueprint',
        description: 'Personalized wellness insights based on your unique astrological profile and birth chart analysis.',
        color: '#6B5B95'
    },
    '#wellness-retreats': {
        title: 'Wellness Retreats',
        description: 'Transformative experiences in serene locations worldwide, designed for deep healing and renewal.',
        color: '#8FB39C'
    },
    '#conscious-spaces': {
        title: 'Conscious Spaces',
        description: 'Living environments designed for optimal well-being, following Vastu and biophilic principles.',
        color: '#FF9A76'
    },
    '#meditation': {
        title: 'Guided Meditation',
        description: 'Daily practices aligned with your energy patterns, including breathwork and visualization.',
        color: '#E8DFF5'
    },
    '#holistic-nutrition': {
        title: 'Holistic Nutrition',
        description: 'Nourishment plans tailored to your constitution, focusing on whole foods and mindful eating.',
        color: '#8FB39C'
    },
    '#community': {
        title: 'Community',
        description: 'Connect with like-minded wellness seekers in our conscious community.',
        color: '#FF9A76'
    }
};

// Call Gemini API
async function callGeminiAPI(prompt) {
    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.9,
                    maxOutputTokens: 2048,
                }
            })
        });
        
        const data = await response.json();
        
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text.trim();
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        throw error;
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing...');
    
    // Debug: Log all sections
    const sections = document.querySelectorAll('.section');
    console.log('Found sections:', Array.from(sections).map(s => s.id));
    
    // Debug centering
    window.addEventListener('resize', () => {
        console.log('Window size:', window.innerWidth, 'x', window.innerHeight);
    });
    console.log('Initial window size:', window.innerWidth, 'x', window.innerHeight);
    
    // Navigation CTA
    const navCta = document.querySelector('.nav-cta');
    if (navCta) {
        navCta.addEventListener('click', () => {
            console.log('Nav CTA clicked');
            showSection('onboarding');
        });
    }
    
    // Begin journey button - Fixed with better selector
    setTimeout(() => {
        const beginJourney = document.getElementById('beginJourney');
        if (beginJourney) {
            console.log('Begin Journey button found:', beginJourney);
            beginJourney.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Begin Journey clicked!');
                showSection('onboarding');
            };
            // Also add click listener as backup
            beginJourney.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Begin Journey clicked via addEventListener!');
                showSection('onboarding');
            });
        } else {
            console.error('Begin Journey button not found!');
        }
    }, 100);
    
    // Period toggle buttons
    const periodButtons = document.querySelectorAll('.period-button');
    periodButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            periodButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Initialize elegant date picker
    initializeDatePicker();
    
    // Initialize clock time picker
    initializeClockPicker();
    
    // Explore services button
    const exploreServices = document.getElementById('exploreServices');
    if (exploreServices) {
        exploreServices.addEventListener('click', () => {
            showSection('services');
        });
    }
    
    // Service cards hover effect
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Make functions globally available for onclick handlers
    window.nextStep = nextStep;
    window.completeOnboarding = completeOnboarding;
});

// Section transition with improved animation
function showSection(sectionId) {
    console.log('Showing section:', sectionId);
    const currentEl = document.querySelector('.section.active');
    const targetEl = document.getElementById(sectionId);
    
    if (!targetEl) {
        console.error('Target section not found:', sectionId);
        return;
    }
    
    if (currentEl === targetEl) return;
    
    // Force display for debugging
    console.log('Current section:', currentEl?.id);
    console.log('Target section:', targetEl.id);
    
    // Simple transition without fade classes
    if (currentEl) {
        currentEl.classList.remove('active');
        currentEl.style.display = 'none';
    }
    
    targetEl.classList.add('active');
    targetEl.style.display = 'block';
    
    currentSection = sectionId;
    
    // Update progress bar if in onboarding
    if (sectionId === 'onboarding') {
        updateProgressBar(1);
    }
}

// Step navigation
function nextStep(step) {
    console.log('nextStep called with step:', step);
    const currentStep = document.querySelector('.onboarding-step.active');
    const targetStep = document.querySelector(`.onboarding-step[data-step="${step}"]`);
    
    // Validate current step
    if (!validateStep(parseInt(currentStep.dataset.step))) {
        return;
    }
    
    // Animate transition
    currentStep.style.opacity = '0';
    
    setTimeout(() => {
        currentStep.classList.remove('active');
        targetStep.classList.add('active');
        targetStep.style.opacity = '1';
        
        // Update progress bar
        updateProgressBar(step);
    }, 400);
}

// Update progress bar
function updateProgressBar(step) {
    const progressFill = document.getElementById('progressFill');
    const percentage = (step / 4) * 100;
    progressFill.style.width = `${percentage}%`;
}

// Validate step inputs
function validateStep(step) {
    switch(step) {
        case 1:
            const name = document.getElementById('userName').value;
            if (!name.trim()) {
                shakeInput('userName');
                return false;
            }
            userData.name = name;
            break;
        case 2:
            const month = document.getElementById('birthMonth').value;
            const day = document.getElementById('birthDay').value;
            const year = document.getElementById('birthYear').value;
            if (!month || !day || !year) {
                if (!month) shakeInput('birthMonth');
                if (!day) shakeInput('birthDay');
                if (!year) shakeInput('birthYear');
                return false;
            }
            userData.birthday = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            userData.birthMonth = parseInt(month);
            userData.birthDay = parseInt(day);
            userData.birthYear = parseInt(year);
            break;
        case 3:
            const hour = document.getElementById('birthHour').value;
            const minute = document.getElementById('birthMinute').value;
            const period = document.querySelector('.period-button.active').dataset.period;
            if (!hour || !minute) {
                if (!hour) shakeInput('birthHour');
                if (!minute) shakeInput('birthMinute');
                return false;
            }
            userData.birthtime = `${hour.padStart(2, '0')}:${minute.padStart(2, '0')} ${period}`;
            userData.birthHour = parseInt(hour);
            userData.birthMinute = parseInt(minute);
            userData.period = period;
            break;
    }
    return true;
}

// Shake animation for invalid inputs
function shakeInput(inputId) {
    const input = document.getElementById(inputId);
    input.classList.add('shake');
    setTimeout(() => {
        input.classList.remove('shake');
    }, 500);
}

// Add shake animation CSS
const style = document.createElement('style');
style.textContent = `
    .shake {
        animation: shake 0.5s;
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    .service-tag {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        margin: 0 0.25rem;
        border-radius: 20px;
        font-weight: 600;
        font-size: 0.9rem;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;
    }
    .service-tag:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }
    .tag-tooltip {
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        background: white;
        padding: 1rem;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        width: 250px;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        margin-bottom: 0.5rem;
        z-index: 100;
    }
    .service-tag:hover .tag-tooltip {
        opacity: 1;
        visibility: visible;
    }
    .tag-tooltip h4 {
        font-size: 1rem;
        margin-bottom: 0.5rem;
        color: #2D2D2D;
    }
    .tag-tooltip p {
        font-size: 0.85rem;
        color: #6B6B6B;
        line-height: 1.4;
    }
`;
document.head.appendChild(style);

// Complete onboarding
function completeOnboarding() {
    const location = document.getElementById('birthLocation').value;
    if (!location.trim()) {
        shakeInput('birthLocation');
        return;
    }
    
    userData.birthplace = location;
    
    // Show welcome section
    showSection('welcome');
    
    // After animation, go to astrology report
    setTimeout(() => {
        showSection('astrology-report');
        // Initialize Three.js FIRST, before anything else
        initializeThreeJS();
        // Then initialize the rest after a brief delay
        setTimeout(() => {
            initializeAstrologyReport();
        }, 100);
    }, 3000);
}

// Initialize chat
function initializeChat() {
    const chatFlow = document.getElementById('chatFlow');
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    
    // Clear any existing content
    chatFlow.innerHTML = '';
    
    // Initial message with typewriter effect
    setTimeout(() => {
        const initialMessage = `Namaste ${userData.name}! 🙏 

I am Guruji, your spiritual guide on this journey to higher consciousness. 

Your cosmic blueprint has revealed profound insights about your soul's path. I see great potential within you - a seeker ready to awaken to your true nature.

How may I assist you in your journey today? Perhaps you'd like to explore your #meditation practice, understand your #cosmic-blueprint more deeply, or learn about our #wellness-retreats?`;
        
        displayMessageWithTypewriter(initialMessage, 'bot');
        
        // Enable input after typewriter effect
        setTimeout(() => {
            chatInput.disabled = false;
            sendButton.disabled = false;
            chatInput.focus();
        }, 3000);
    }, 500);
    
    // Chat functionality
    sendButton.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

// Display message with tags parsing
function displayMessage(text, type) {
    const chatFlow = document.getElementById('chatFlow');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type === 'user' ? 'user-message' : 'bot-message'}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    
    if (type === 'bot') {
        // Parse and replace tags
        const parsedText = parseServiceTags(text);
        bubble.innerHTML = parsedText;
        messageDiv.appendChild(bubble);
        chatFlow.appendChild(messageDiv);
        
        // Add hover functionality to tags
        const tags = bubble.querySelectorAll('.service-tag');
        tags.forEach(tag => {
            tag.addEventListener('click', () => {
                const service = tag.dataset.service;
                showSection('services');
                // Scroll to specific service
                setTimeout(() => {
                    const serviceCard = document.querySelector(`[data-service="${service}"]`);
                    if (serviceCard) {
                        serviceCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        serviceCard.style.transform = 'scale(1.05)';
                        setTimeout(() => {
                            serviceCard.style.transform = '';
                        }, 500);
                    }
                }, 500);
            });
        });
    } else {
        bubble.textContent = text;
        messageDiv.appendChild(bubble);
        chatFlow.appendChild(messageDiv);
    }
    
    chatFlow.scrollTop = chatFlow.scrollHeight;
}

// Parse service tags in text
function parseServiceTags(text) {
    let parsedText = text;
    
    Object.keys(serviceTags).forEach(tag => {
        const tagInfo = serviceTags[tag];
        const tagRegex = new RegExp(tag, 'g');
        
        parsedText = parsedText.replace(tagRegex, (match) => {
            const serviceName = tag.replace('#', '').replace('-', ' ');
            return `<span class="service-tag" data-service="${tag.replace('#', '')}" style="background: ${tagInfo.color}20; color: ${tagInfo.color};">
                ${tagInfo.title}
                <div class="tag-tooltip">
                    <h4>${tagInfo.title}</h4>
                    <p>${tagInfo.description}</p>
                </div>
            </span>`;
        });
    });
    
    return parsedText;
}

// Display message with typewriter effect
function displayMessageWithTypewriter(text, type) {
    const chatFlow = document.getElementById('chatFlow');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type === 'user' ? 'user-message' : 'bot-message'}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    messageDiv.appendChild(bubble);
    chatFlow.appendChild(messageDiv);
    
    if (type === 'bot') {
        // Add animating class
        messageDiv.classList.add('animating');
        
        // Show cursor is typing
        const cursor = document.getElementById('gurujiCursor');
        if (cursor) cursor.classList.add('typing');
        
        let index = 0;
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                // Add character by character
                const currentText = text.substring(0, index + 1);
                const parsedText = parseServiceTags(currentText);
                bubble.innerHTML = parsedText;
                index++;
                
                // Scroll to bottom
                chatFlow.scrollTop = chatFlow.scrollHeight;
            } else {
                clearInterval(typeInterval);
                
                // Remove animating class
                messageDiv.classList.remove('animating');
                if (cursor) cursor.classList.remove('typing');
                
                // Add hover functionality to tags after typing is complete
                const tags = bubble.querySelectorAll('.service-tag');
                tags.forEach(tag => {
                    tag.addEventListener('click', () => {
                        const service = tag.dataset.service;
                        showSection('services');
                        
                        setTimeout(() => {
                            const targetCard = document.querySelector(`[data-service="${service}"]`);
                            if (targetCard) {
                                targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                setTimeout(() => {
                                    targetCard.style.transform = 'scale(1.05)';
                                    setTimeout(() => {
                                        targetCard.style.transform = 'scale(1)';
                                    }, 500);
                                }, 500);
                            }
                        }, 500);
                    });
                });
            }
        }, 30); // Typing speed
    } else {
        bubble.textContent = text;
        chatFlow.scrollTop = chatFlow.scrollHeight;
    }
}

// Send message
async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    displayMessage(message, 'user');
    chatInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Get response from Gemini API
    try {
        const response = await getGeminiResponse(message);
        removeTypingIndicator();
        displayMessage(response, 'bot');
    } catch (error) {
        console.error('Error getting response:', error);
        removeTypingIndicator();
        displayMessage('I sense you need guidance. Consider exploring our #wellness-retreats for deep transformation, or begin with #guided-meditation to align your energy. Our #cosmic-blueprint can reveal your unique wellness path.', 'bot');
    }
}

// Show typing indicator
function showTypingIndicator() {
    const chatFlow = document.getElementById('chatFlow');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot-message typing-message';
    typingDiv.innerHTML = `
        <div class="message-bubble">
            <div class="typing-indicator">
                <span>.</span><span>.</span><span>.</span>
            </div>
        </div>
    `;
    chatFlow.appendChild(typingDiv);
    chatFlow.scrollTop = chatFlow.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingMessage = document.querySelector('.typing-message');
    if (typingMessage) {
        typingMessage.remove();
    }
}

// Get response from Gemini API with tags
async function getGeminiResponse(message) {
    const context = `You are Guruji, a revered spiritual guide and consciousness teacher at Conscious Spaces. You embody ancient wisdom with modern understanding. The seeker before you is ${userData.name}, born on ${userData.birthMonth}/${userData.birthDay}/${userData.birthYear} at ${userData.birthHour}:${userData.birthMinute} ${userData.period} in ${userData.birthplace}.
    
    You have already analyzed their cosmic blueprint and understand their soul's journey deeply. Speak with profound wisdom, using spiritual language that resonates with seekers. Your responses should be poetic yet practical.
    
    ALWAYS include relevant service tags naturally in your response. Use these exact tags:
    - #cosmic-blueprint for deeper astrological insights or birth chart wisdom
    - #wellness-retreats for transformative spiritual journeys
    - #conscious-spaces for sacred living environments
    - #meditation for meditation practices and consciousness expansion
    - #holistic-nutrition for Ayurvedic and conscious eating
    - #community for soul connections and spiritual sangha
    
    Guide them with compassion toward 2-3 relevant services. Your responses should:
    - Be 3-4 sentences of profound spiritual guidance
    - Include metaphors from nature, cosmos, or ancient traditions
    - Address their spiritual evolution
    - Naturally incorporate the service tags
    - End with an invitation to deeper exploration
    
    Remember: You see their highest potential and guide them toward awakening.`;
    
    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `${context}\n\nSeeker: ${message}\nGuruji:`
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 150,
                }
            })
        });
        
        const data = await response.json();
        
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
            return data.candidates[0].content.parts[0].text.trim();
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        // Fallback responses with tags
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('meditation') || lowerMessage.includes('stress')) {
            return `I recommend starting with our #guided-meditation practices tailored to your energy. For deeper transformation, explore our #wellness-retreats where you can fully immerse in healing.`;
        } else if (lowerMessage.includes('food') || lowerMessage.includes('diet') || lowerMessage.includes('nutrition')) {
            return `Our #holistic-nutrition plans are designed for your unique constitution. Combine this with #guided-meditation before meals for mindful eating practices.`;
        } else if (lowerMessage.includes('home') || lowerMessage.includes('space') || lowerMessage.includes('living')) {
            return `Transform your environment with #conscious-spaces design principles. Your #cosmic-blueprint reveals the ideal directions and elements for your home.`;
        } else {
            return `Based on your profile, I suggest exploring your #cosmic-blueprint for personalized insights. Join our #soul-tribe community to connect with others on similar journeys.`;
        }
    }
}

// Auto-format time inputs
document.getElementById('birthHour')?.addEventListener('input', function(e) {
    let value = e.target.value;
    if (value > 12) e.target.value = 12;
    if (value < 1 && value !== '') e.target.value = 1;
});

document.getElementById('birthMinute')?.addEventListener('input', function(e) {
    let value = e.target.value;
    if (value > 59) e.target.value = 59;
    if (value < 0) e.target.value = 0;
});

// Initialize artsy date picker
function initializeDatePicker() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    const monthSelect = document.getElementById('birthMonth');
    const daySelect = document.getElementById('birthDay');
    const yearInput = document.getElementById('birthYear');
    const datePreview = document.querySelector('.preview-date');
    
    // Populate days based on month
    function populateDays() {
        const month = parseInt(monthSelect.value);
        const year = parseInt(yearInput.value);
        
        // Calculate days in month
        const daysInMonth = new Date(year, month, 0).getDate();
        
        // Save current selection
        const currentDay = daySelect.value;
        
        // Clear and repopulate days
        daySelect.innerHTML = '';
        for (let day = 1; day <= daysInMonth; day++) {
            const option = document.createElement('option');
            option.value = day;
            option.textContent = day;
            daySelect.appendChild(option);
        }
        
        // Restore selection if valid
        if (currentDay && currentDay <= daysInMonth) {
            daySelect.value = currentDay;
        }
    }
    
    // Update preview
    function updateDatePreview() {
        const month = parseInt(monthSelect.value);
        const day = parseInt(daySelect.value);
        const year = parseInt(yearInput.value);
        
        if (month && day && year) {
            const monthName = monthNames[month - 1];
            datePreview.textContent = `${monthName} ${day}, ${year}`;
        }
    }
    
    // Initialize days
    populateDays();
    
    // Event listeners
    monthSelect.addEventListener('change', () => {
        populateDays();
        updateDatePreview();
    });
    
    daySelect.addEventListener('change', updateDatePreview);
    
    yearInput.addEventListener('input', () => {
        populateDays();
        updateDatePreview();
    });
    
    // Set initial values
    monthSelect.value = '1';
    daySelect.value = '1';
    yearInput.value = '1990';
    updateDatePreview();
}

// Old date picker functions removed - using elegant form inputs instead

// Initialize clock time picker
function initializeClockPicker() {
    const clockFace = document.querySelector('.clock-face');
    const hourHand = document.getElementById('hourHand');
    const minuteHand = document.getElementById('minuteHand');
    const timeDisplay = document.getElementById('timeDisplay');
    const hourInput = document.getElementById('birthHour');
    const minuteInput = document.getElementById('birthMinute');
    
    let isDragging = false;
    let dragType = null; // 'hour' or 'minute'
    let currentHour = 12;
    let currentMinute = 0;
    
    function updateClock() {
        const hourDegrees = (currentHour % 12) * 30;
        const minuteDegrees = currentMinute * 6;
        
        if (hourHand) hourHand.style.transform = `rotate(${hourDegrees}deg)`;
        if (minuteHand) minuteHand.style.transform = `rotate(${minuteDegrees}deg)`;
        
        if (timeDisplay) {
            const displayHour = currentHour === 0 ? 12 : currentHour;
            const displayMinute = currentMinute.toString().padStart(2, '0');
            timeDisplay.textContent = `${displayHour}:${displayMinute}`;
        }
        
        if (hourInput) hourInput.value = currentHour;
        if (minuteInput) minuteInput.value = currentMinute;
    }
    
    function getAngleFromEvent(e) {
        if (!clockFace) return 0;
        
        const rect = clockFace.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const x = e.clientX - centerX;
        const y = e.clientY - centerY;
        
        let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
        if (angle < 0) angle += 360;
        
        return angle;
    }
    
    // Click on hour markers
    const hourMarkers = document.querySelectorAll('.hour-marker');
    hourMarkers.forEach(marker => {
        marker.addEventListener('click', function() {
            currentHour = parseInt(this.dataset.hour);
            updateClock();
        });
    });
    
    // Drag functionality
    if (clockFace) {
        clockFace.addEventListener('mousedown', function(e) {
            const angle = getAngleFromEvent(e);
            const hourAngle = (currentHour % 12) * 30;
            const minuteAngle = currentMinute * 6;
            
            // Determine if clicking near hour or minute hand
            const hourDiff = Math.abs(angle - hourAngle);
            const minuteDiff = Math.abs(angle - minuteAngle);
            
            if (hourDiff < minuteDiff || hourDiff < 30) {
                isDragging = true;
                dragType = 'hour';
            } else {
                isDragging = true;
                dragType = 'minute';
            }
        });
    }
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        const angle = getAngleFromEvent(e);
        
        if (dragType === 'hour') {
            currentHour = Math.round(angle / 30) % 12;
            if (currentHour === 0) currentHour = 12;
        } else {
            currentMinute = Math.round(angle / 6) % 60;
        }
        
        updateClock();
    });
    
    document.addEventListener('mouseup', function() {
        isDragging = false;
        dragType = null;
    });
    
    // Initialize
    updateClock();
}

// Initialize Three.js scene
let threeScene, threeCamera, threeRenderer, particles;

function initializeThreeJS() {
    console.log('Initializing Three.js...');
    const container = document.getElementById('threeContainer');
    if (!container) {
        console.error('Three.js container not found!');
        return;
    }
    console.log('Three.js container found:', container);
    
    // Force container to be visible and on top during loading
    container.style.display = 'block';
    container.style.visibility = 'visible';
    container.style.opacity = '1';
    container.style.zIndex = '10';
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    
    // Scene
    threeScene = new THREE.Scene();
    
    // Camera - adjusted for fullscreen wave effect
    threeCamera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    threeCamera.position.z = 30;
    
    // Renderer - use window dimensions for fullscreen
    threeRenderer = new THREE.WebGLRenderer({ alpha: false, antialias: true });
    threeRenderer.setSize(window.innerWidth, window.innerHeight);
    threeRenderer.setClearColor(0xfaf8f3, 1); // Use cream background color
    container.appendChild(threeRenderer.domElement);
    
    // Ensure the canvas is visible
    threeRenderer.domElement.style.position = 'absolute';
    threeRenderer.domElement.style.top = '0';
    threeRenderer.domElement.style.left = '0';
    threeRenderer.domElement.style.width = '100%';
    threeRenderer.domElement.style.height = '100%';
    threeRenderer.domElement.style.display = 'block';
    
    // Create flowing waves
    const waves = [];
    const waveCount = 8;
    const waveWidth = window.innerWidth * 1.5;
    const waveHeight = window.innerHeight * 0.3;
    
    for (let i = 0; i < waveCount; i++) {
        const points = [];
        const segments = 100;
        
        for (let j = 0; j <= segments; j++) {
            const x = (j / segments - 0.5) * waveWidth;
            const y = Math.sin((j / segments) * Math.PI * 4) * waveHeight * 0.3;
            const z = i * 5 - 20;
            points.push(new THREE.Vector3(x, y, z));
        }
        
        const curve = new THREE.CatmullRomCurve3(points, false);
        const geometry = new THREE.TubeGeometry(curve, segments, 0.5 + i * 0.2, 8, false);
        
        const material = new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xD8BFD8 : 0xFFB39C,
            transparent: true,
            opacity: 0.4 - (i * 0.04),
            blending: THREE.AdditiveBlending
        });
        
        const wave = new THREE.Mesh(geometry, material);
        wave.userData = { index: i, offset: Math.random() * Math.PI * 2 };
        waves.push(wave);
        threeScene.add(wave);
    }
    
    // Animation
    let time = 0;
    let frameCount = 0;
    function animate() {
        requestAnimationFrame(animate);
        time += 0.01;
        
        // Log every 60 frames
        if (frameCount++ % 60 === 0) {
            console.log('Three.js animating...', { time, visible: container.style.display });
        }
        
        // Animate waves
        waves.forEach((wave, index) => {
            const offset = wave.userData.offset;
            const speed = 0.5 + index * 0.1;
            
            // Move wave horizontally
            wave.position.x = Math.sin(time * speed + offset) * 50;
            wave.position.y = Math.sin(time * speed * 0.5 + offset) * 30 - index * 10;
            
            // Update wave shape
            const geometry = wave.geometry;
            const positions = geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                const baseY = Math.sin((i / positions.length) * Math.PI * 4) * waveHeight * 0.3;
                const wiggle = Math.sin(time * 3 + i * 0.1 + offset) * 5;
                positions[i + 1] = baseY + wiggle;
            }
            
            geometry.attributes.position.needsUpdate = true;
            
            // Fade effect
            wave.material.opacity = 0.4 - (index * 0.04) + Math.sin(time + offset) * 0.1;
            
            // Rotation for depth
            wave.rotation.z = Math.sin(time * speed * 0.3 + offset) * 0.1;
        });
        
        threeRenderer.render(threeScene, threeCamera);
    }
    
    animate();
    
    // Handle resize
    window.addEventListener('resize', () => {
        if (threeCamera && threeRenderer) {
            threeCamera.aspect = window.innerWidth / window.innerHeight;
            threeCamera.updateProjectionMatrix();
            threeRenderer.setSize(window.innerWidth, window.innerHeight);
        }
    });
}

// Initialize astrology report
async function initializeAstrologyReport() {
    console.log('Initializing astrology report...');
    // Three.js is already initialized in completeOnboarding
    
    // Hide the main content during loading
    const titleElement = document.getElementById('astrologyTitle');
    const subtitleElement = document.getElementById('astrologySubtitle');
    const reportElement = document.getElementById('astrologyReport');
    const continueButton = document.getElementById('continueToChat');
    const astrologyContent = document.querySelector('.astrology-content');
    
    // Add loading class to show Three.js animation
    if (astrologyContent) {
        astrologyContent.classList.add('loading');
    }
    
    // Set title text
    titleElement.textContent = 'Your Cosmic Blueprint';
    
    // Set subtitle after title animation
    setTimeout(() => {
        subtitleElement.textContent = 'Based on your unique birth chart and energy patterns';
    }, 3000);
    
    // Scrolling loading messages
    const loadingTexts = [
        "Analyzing your cosmic blueprint...",
        "Reading the positions of celestial bodies...",
        "Calculating your unique energy patterns...",
        "Aligning with universal consciousness...",
        "Decoding your soul's journey...",
        "Revealing your spiritual gifts...",
        "Preparing your personalized guidance..."
    ];
    
    let textIndex = 0;
    const loadingTextElement = document.getElementById('loadingText');
    
    // Update loading text every 3 seconds
    const loadingInterval = setInterval(() => {
        textIndex = (textIndex + 1) % loadingTexts.length;
        if (loadingTextElement) {
            loadingTextElement.style.animation = 'none';
            setTimeout(() => {
                loadingTextElement.textContent = loadingTexts[textIndex];
                loadingTextElement.style.animation = 'fadeInOut 3s ease-in-out';
            }, 50);
        }
    }, 3000);
    
    // Generate astrology report
    setTimeout(async () => {
        clearInterval(loadingInterval);
        const report = await generateAstrologyReport();
        
        // Remove loading class and show content
        const astrologyContent = document.querySelector('.astrology-content');
        if (astrologyContent) {
            astrologyContent.classList.remove('loading');
            astrologyContent.style.transition = 'opacity 0.8s ease-in-out';
        }
        
        displayAstrologyReport(report);
        
        // Show continue button
        continueButton.style.display = 'block';
    }, 12000); // Give more time for loading animation
    
    // Continue to chat button
    continueButton.addEventListener('click', () => {
        // Contract animation to side
        contractAnimationToSide();
        setTimeout(() => {
            showSection('chat');
            initializeChat();
        }, 1000);
    });
}

// Contract animation to side as cursor
function contractAnimationToSide() {
    const container = document.getElementById('threeContainer');
    if (container && threeRenderer) {
        container.style.transition = 'all 1s cubic-bezier(0.4, 0, 0.2, 1)';
        container.style.position = 'fixed';
        container.style.width = '60px';
        container.style.height = '60px';
        container.style.right = '40px';
        container.style.top = '50%';
        container.style.left = 'auto';
        container.style.transform = 'translate(0, -50%)';
        container.style.zIndex = '99';
        
        // Update camera
        if (threeCamera) {
            threeCamera.aspect = 1;
            threeCamera.updateProjectionMatrix();
            threeRenderer.setSize(60, 60);
        }
        
        // Move to chat section
        setTimeout(() => {
            const cursor = document.getElementById('gurujiCursor');
            if (cursor) {
                cursor.appendChild(container);
                // Ensure container fills the cursor
                container.style.width = '100%';
                container.style.height = '100%';
                container.style.position = 'absolute';
                container.style.right = '0';
                container.style.top = '0';
                container.style.transform = 'none';
            }
        }, 900);
    }
}

// Generate astrology report using Gemini
async function generateAstrologyReport() {
    // Check if userData is properly populated
    if (!userData.birthMonth || !userData.birthDay || !userData.birthYear) {
        console.error('Missing birth date data:', userData);
        // Use default values if missing
        userData.birthMonth = userData.birthMonth || 1;
        userData.birthDay = userData.birthDay || 1;
        userData.birthYear = userData.birthYear || 1990;
    }
    
    const birthDate = `${userData.birthMonth}/${userData.birthDay}/${userData.birthYear}`;
    const birthTime = `${userData.birthHour || 12}:${(userData.birthMinute || 0).toString().padStart(2, '0')} ${userData.period || 'AM'}`;
    
    const prompt = `You are an expert Vedic astrologer and consciousness guide. Create a personalized wellness and consciousness report for ${userData.name} based on their birth details:

Birth Date: ${birthDate}
Birth Time: ${birthTime}
Birth Place: ${userData.birthplace}

Generate a comprehensive JSON report with the following structure. Be extremely detailed, insightful, and specific to their birth chart. Use poetic, profound language that resonates with spiritual seekers:

{
    "cosmicSignature": {
        "title": "Your Cosmic Signature",
        "description": "A profound 3-4 sentence description of their unique cosmic imprint and soul purpose",
        "elements": ["3-4 key spiritual elements that define their essence"]
    },
    "consciousnessPath": {
        "title": "Path to Higher Consciousness",
        "description": "A detailed 4-5 sentence guide on their spiritual evolution journey",
        "practices": [
            {
                "name": "Practice name",
                "description": "Detailed description of the practice",
                "timing": "Best time to practice",
                "serviceTag": "#meditation or #cosmic-blueprint or #wellness-retreats"
            }
        ]
    },
    "energyPatterns": {
        "title": "Your Energy Rhythms",
        "description": "A comprehensive 3-4 sentence analysis of their energy patterns",
        "recommendations": [
            {
                "aspect": "Aspect name",
                "insight": "Detailed insight about this aspect",
                "guidance": "Specific guidance for optimization",
                "serviceTag": "#holistic-nutrition or #conscious-spaces"
            }
        ]
    },
    "soulMission": {
        "title": "Your Soul's Mission",
        "description": "A profound 4-5 sentence revelation about their life purpose and dharma",
        "action": "Specific call to action with service tag #community or #wellness-retreats"
    }
}

Make the report deeply personal, transformative, and actionable. Include specific references to:
- Their astrological placements (sun, moon, rising)
- Ayurvedic constitution insights
- Chakra alignments
- Favorable times and practices
- Connection to cosmic consciousness
- Specific wellness recommendations

Always include the service tags mentioned above to guide them to our offerings.`;

    try {
        const response = await callGeminiAPI(prompt);
        return JSON.parse(response);
    } catch (error) {
        console.error('Error generating astrology report:', error);
        // Return a default report if API fails
        return {
            cosmicSignature: {
                title: "Your Cosmic Signature",
                description: "You are a unique expression of cosmic consciousness, born at the perfect moment when the universe aligned to create your soul's journey. Your essence carries the wisdom of ancient stars and the promise of infinite potential.",
                elements: ["Intuitive Wisdom", "Creative Fire", "Grounding Earth Energy", "Expansive Vision"]
            },
            consciousnessPath: {
                title: "Path to Higher Consciousness",
                description: "Your journey to awakening follows the path of the mystic healer. You are called to bridge the material and spiritual worlds, bringing ancient wisdom into modern practice. Through dedicated practice and surrender, you will unlock profound states of awareness.",
                practices: [
                    {
                        name: "Dawn Meditation",
                        description: "Begin each day with 20 minutes of breath-focused meditation to align with cosmic rhythms",
                        timing: "5:30 AM - 6:00 AM",
                        serviceTag: "#meditation"
                    }
                ]
            },
            energyPatterns: {
                title: "Your Energy Rhythms",
                description: "Your energy flows in powerful cycles, with peak creativity in the early morning and deep intuitive insights during twilight hours. Honor these natural rhythms for optimal wellbeing.",
                recommendations: [
                    {
                        aspect: "Nutritional Harmony",
                        insight: "Your constitution thrives on warm, grounding foods with cooling herbs",
                        guidance: "Emphasize cooked vegetables, whole grains, and calming teas",
                        serviceTag: "#holistic-nutrition"
                    }
                ]
            },
            soulMission: {
                title: "Your Soul's Mission",
                description: "You are here to awaken consciousness in yourself and others. Your mission involves creating sacred spaces where souls can remember their divine nature. Through your unique gifts, you will guide many toward their own awakening.",
                action: "Begin your journey by joining our conscious community #community"
            }
        };
    }
}

// Display astrology report
function displayAstrologyReport(report) {
    const reportElement = document.getElementById('astrologyReport');
    
    let html = '';
    
    // Cosmic Signature
    html += `
        <div class="report-section" style="animation-delay: 0.2s">
            <h3>${report.cosmicSignature.title}</h3>
            <p>${report.cosmicSignature.description}</p>
            <div class="cosmic-elements">
                ${report.cosmicSignature.elements.map(element => 
                    `<span class="element-tag">${element}</span>`
                ).join('')}
            </div>
        </div>
    `;
    
    // Consciousness Path
    html += `
        <div class="report-section" style="animation-delay: 0.4s">
            <h3>${report.consciousnessPath.title}</h3>
            <p>${report.consciousnessPath.description}</p>
            ${report.consciousnessPath.practices.map(practice => `
                <div class="practice-card">
                    <h4>${practice.name}</h4>
                    <p>${practice.description}</p>
                    <p class="practice-timing">Best Time: ${practice.timing}</p>
                    <p class="service-link-wrapper">${parseServiceTags(`Explore ${practice.serviceTag} →`)}</p>
                </div>
            `).join('')}
        </div>
    `;
    
    // Energy Patterns
    html += `
        <div class="report-section" style="animation-delay: 0.6s">
            <h3>${report.energyPatterns.title}</h3>
            <p>${report.energyPatterns.description}</p>
            ${report.energyPatterns.recommendations.map(rec => `
                <div class="recommendation-card">
                    <h4>${rec.aspect}</h4>
                    <p><strong>Insight:</strong> ${rec.insight}</p>
                    <p><strong>Guidance:</strong> ${rec.guidance}</p>
                    <p class="service-link-wrapper">${parseServiceTags(`Learn more ${rec.serviceTag} →`)}</p>
                </div>
            `).join('')}
        </div>
    `;
    
    // Soul Mission
    html += `
        <div class="report-section" style="animation-delay: 0.8s">
            <h3>${report.soulMission.title}</h3>
            <p>${report.soulMission.description}</p>
            <p class="soul-action">${parseServiceTags(report.soulMission.action)}</p>
        </div>
    `;
    
    reportElement.innerHTML = html;
    
    // Add click handlers for service tags
    setTimeout(() => {
        document.querySelectorAll('.service-tag').forEach(tag => {
            tag.addEventListener('click', () => {
                const service = tag.dataset.service;
                showSection('services');
                
                setTimeout(() => {
                    const targetCard = document.querySelector(`[data-service="${service}"]`);
                    if (targetCard) {
                        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        setTimeout(() => {
                            targetCard.style.transform = 'scale(1.05)';
                            setTimeout(() => {
                                targetCard.style.transform = 'scale(1)';
                            }, 500);
                        }, 500);
                    }
                }, 500);
            });
        });
    }, 100);
}