document.addEventListener('DOMContentLoaded', () => {

    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const tags = document.querySelectorAll('.tag');
    
    const loadingState = document.getElementById('loadingState');
    const resultViewer = document.getElementById('resultViewer');
    
    const resultTitle = document.getElementById('resultTitle');
    const resultSubject = document.getElementById('resultSubject');
    const resultContent = document.getElementById('resultContent');
    const globalFacts = document.getElementById('globalFacts');
    const keywordsList = document.getElementById('keywordsList');

    // ========== Theme Toggle Logic (Shared) ==========
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');

    htmlElement.setAttribute('data-theme', initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // ========== Search Simulation Logic ==========
    
    function triggerSearch(query) {
        if (!query.trim()) return;

        // Reset UI
        resultViewer.style.display = 'none';
        loadingState.style.display = 'flex';
        
        // Scroll to results seamlessly
        window.scrollTo({
            top: document.querySelector('.results-section').offsetTop - 100,
            behavior: 'smooth'
        });

        // Simulate API latency & AI Generation (3 seconds)
        setTimeout(() => {
            renderSimulatedOutput(query);
            loadingState.style.display = 'none';
            resultViewer.style.display = 'block';
            
            // Trigger Live Notification if showLiveNotification exists
            if (window.showLiveNotification) {
                window.showLiveNotification(
                    'AI Synthesized & Saved',
                    `New masterclass generated and injected into DB for: ${query}.`,
                    'database'
                );
            }

        }, 3000);
    }

    searchBtn.addEventListener('click', () => triggerSearch(searchInput.value));
    
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') triggerSearch(searchInput.value);
    });

    tags.forEach(tag => {
        tag.addEventListener('click', () => {
            searchInput.value = tag.innerText;
            triggerSearch(tag.innerText);
        });
    });

    // SIMULATED JSON OUTPUT (Exactly as requested in formatting instructions)
    function renderSimulatedOutput(query) {
        // Here we simulate the JSON the backend AI would generate
        const mockJSONOutput = {
            "Subject": "Advanced Physics",
            "Topic": query,
            "Sub_Topic": "Theoretical Constructs",
            "Content_Markdown": `
                <p><strong>${query}</strong> is a complex, fascinating phenomenon demonstrating the deeply intertwined nature of our universe.</p>
                <p>Instead of thinking of isolated objects, understand that once particles interact, they form a single quantum state. The measurement of one instantly determines the state of the other, regardless of the distance separating them.</p>
                <p>This isn't just theory—it forms the foundational architecture for next-generation quantum cryptography, offering completely unbreakable communication channels.</p>
            `,
            "Global_Facts": [
                "Einstein famously referred to this phenomenon as 'spooky action at a distance'.",
                "In 2022, the Nobel Prize in Physics was awarded to researchers who conclusively proved entanglement is real, completely discounting hidden variable theories."
            ],
            "Keywords": ["Quantum Mechanics", "Cryptography", "Physics", "Theoretical", "Spooky Action"]
        };

        // Inject Data
        resultTitle.innerText = mockJSONOutput.Topic;
        resultSubject.innerText = `${mockJSONOutput.Subject} > ${mockJSONOutput.Sub_Topic}`;
        resultContent.innerHTML = mockJSONOutput.Content_Markdown;

        // Inject Facts
        globalFacts.innerHTML = '';
        mockJSONOutput.Global_Facts.forEach(fact => {
            const li = document.createElement('li');
            li.innerText = fact;
            globalFacts.appendChild(li);
        });

        // Inject Keywords
        keywordsList.innerHTML = '';
        mockJSONOutput.Keywords.forEach(kw => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.innerText = kw;
            keywordsList.appendChild(span);
        });
    }

    // ========== URL Parameters Handler / Global Integration ==========
    // Checks if the user was directed here from the index.html homepage search bar
    const urlParams = new URLSearchParams(window.location.search);
    const globalQuery = urlParams.get('q');

    if (globalQuery) {
        // Automatically populate the box with what the user searched on the home page
        searchInput.value = globalQuery;
        
        // Wait a small moment to let the UI settle, then trigger the AI engine
        setTimeout(() => {
            triggerSearch(globalQuery);
        }, 500);
    }
});
