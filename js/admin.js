document.addEventListener('DOMContentLoaded', () => {

    // ========== Theme Toggle Logic (Shared with Main) ==========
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

    // ========== File Upload Logic ==========
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('csvFileInput');
    const uploadProgress = document.getElementById('uploadProgress');
    const importBtn = document.getElementById('importBtn');
    const progressBar = document.getElementById('progressBar');
    const uploadStatus = document.getElementById('uploadStatus');
    const fileListContainer = document.getElementById('fileListContainer');

    let currentFiles = [];

    // Trigger file selection on click
    uploadArea.addEventListener('click', (e) => {
        // Prevent opening dialog if clicking on an inner button (like Browse Files)
        if (e.target.tagName !== 'BUTTON') {
            fileInput.click();
        }
    });

    // Drag and Drop Events
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');

        if (e.dataTransfer.files.length > 0) {
            handleFilesSelect(Array.from(e.dataTransfer.files));
        }
    });

    // Input Change Event
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFilesSelect(Array.from(e.target.files));
        }
    });

    // Handle File processing
    function handleFilesSelect(files) {
        let validFiles = [];
        
        // Validate it's a CSV
        files.forEach(file => {
            if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
                validFiles.push(file);
            } else {
                alert(`File skipped: ${file.name}. Only .csv files are allowed.`);
            }
        });

        if (validFiles.length === 0) return;

        // Add to our state array
        currentFiles = [...currentFiles, ...validFiles];

        // Switch UI state
        uploadArea.style.display = 'none';
        uploadProgress.style.display = 'block';

        renderFileList();

        // Reset progress UI
        progressBar.style.width = '0%';
        uploadStatus.textContent = 'Ready to import ' + currentFiles.length + ' file(s)';
        importBtn.style.display = 'block';
        importBtn.disabled = false;
        importBtn.innerHTML = 'Start Import <i data-lucide="arrow-right"></i>';
        lucide.createIcons();
    }

    // Render the injected HTML for each file
    function renderFileList() {
        fileListContainer.innerHTML = ''; // clear current

        currentFiles.forEach((file, index) => {
            let sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
            
            // Build elements
            const fileDiv = document.createElement('div');
            fileDiv.className = 'file-details';
            
            fileDiv.innerHTML = `
                <i data-lucide="file-spreadsheet"></i>
                <div class="file-info">
                    <span class="file-name">${file.name}</span>
                    <span class="file-size">${sizeInMB} MB</span>
                </div>
                <button class="btn-icon text-danger remove-file-btn" data-index="${index}"><i data-lucide="x"></i></button>
            `;
            
            fileListContainer.appendChild(fileDiv);
        });
        
        lucide.createIcons();

        // Attach event listeners to newly rendered remove buttons
        document.querySelectorAll('.remove-file-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idxToRemove = parseInt(e.currentTarget.getAttribute('data-index'));
                removeFile(idxToRemove);
            });
        });
    }

    // Remove a single file from the queue
    function removeFile(index) {
        currentFiles.splice(index, 1);
        
        if (currentFiles.length === 0) {
            // No files left, reset view completely
            resetUploadArea();
        } else {
            // Re-render the list representing the new state
            renderFileList();
            uploadStatus.textContent = 'Ready to import ' + currentFiles.length + ' file(s)';
        }
    }

    function resetUploadArea() {
        currentFiles = [];
        fileInput.value = '';
        uploadProgress.style.display = 'none';
        uploadArea.style.display = 'block';
    }

    // Simulate Import process
    importBtn.addEventListener('click', () => {
        if (currentFiles.length === 0) return;

        importBtn.disabled = true;
        
        // Hide remove buttons so users don't delete during processing
        document.querySelectorAll('.remove-file-btn').forEach(btn => btn.style.display = 'none');
        
        uploadStatus.textContent = 'Uploading and processing ' + currentFiles.length + ' file(s)...';
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 8) + 2; // Slower progress for potentially multiple files
            
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                
                progressBar.style.width = '100%';
                uploadStatus.textContent = 'Bulk import completed successfully!';
                importBtn.innerHTML = '<i data-lucide="check-circle-2"></i> Done';
                lucide.createIcons();

                // Reset after 3 seconds
                setTimeout(() => {
                    alert(`${currentFiles.length} file(s) were successfully imported into the system.`);
                    resetUploadArea(); 
                }, 3000);
            } else {
                progressBar.style.width = `${progress}%`;
            }
        }, 300);
    });
});
