document.addEventListener("DOMContentLoaded", () => {
	// State
	let selectedFilePath = null;
	let certFileContent = null;
	let keyFileContent = null;

	// Tabs
	const deleteTabBtn = document.getElementById("deleteTabBtn");
	const verifyTabBtn = document.getElementById("verifyTabBtn");
	const deleteTabContent = document.getElementById("deleteTabContent");
	const verifyTabContent = document.getElementById("verifyTabContent");

	// Delete Tab Elements
	const selectBtn = document.getElementById("selectBtn");
	const deleteBtn = document.getElementById("deleteBtn");
	const clearSelection = document.getElementById("clearSelection");
	const filePathContainer = document.getElementById("filePathContainer");
	const filePathEl = document.getElementById("filePath");
	const statusEl = document.getElementById("status");

	// Verify Tab Elements
	const certFile = document.getElementById("certFile");
	const keyFile = document.getElementById("keyFile");
	const certLabel = document.getElementById("certLabel");
	const keyLabel = document.getElementById("keyLabel");
	const verifyBtn = document.getElementById("verifyBtn");
	const verifyStatusEl = document.getElementById("verifyStatus");

	// --- Tab Switching ---
	function switchTab(activeBtn, inactiveBtn, activeContent, inactiveContent) {
		activeBtn.className =
			"flex-1 flex items-center justify-center px-6 py-3 text-sm font-medium rounded-md transition-all duration-200 bg-blue-600 text-white shadow-lg";
		inactiveBtn.className =
			"flex-1 flex items-center justify-center px-6 py-3 text-sm font-medium rounded-md transition-all duration-200 text-gray-400 hover:text-white hover:bg-gray-800";
		inactiveContent.classList.add("hidden");
		activeContent.classList.remove("hidden");
		activeContent.classList.add("animate-fade-in");
	}

	deleteTabBtn.addEventListener("click", () => {
		switchTab(deleteTabBtn, verifyTabBtn, deleteTabContent, verifyTabContent);
	});

	verifyTabBtn.addEventListener("click", () => {
		// Note: Swapped verify and delete buttons to make verify the active one
		switchTab(verifyTabBtn, deleteTabBtn, verifyTabContent, deleteTabContent);
	});

	// --- File Deletion Logic ---
	selectBtn.addEventListener("click", async () => {
		const filePath = await window.electronAPI.selectFile();
		if (filePath) {
			selectedFilePath = filePath;
			filePathEl.textContent = filePath;
			filePathContainer.classList.remove("hidden");
			filePathContainer.classList.add("animate-slide-up");
			deleteBtn.classList.remove("hidden");
			deleteBtn.classList.add("animate-slide-up");
			selectBtn.classList.add("hidden");
			statusEl.textContent = "";
		}
	});

	clearSelection.addEventListener("click", () => {
		selectedFilePath = null;
		filePathEl.textContent = "";
		filePathContainer.classList.add("hidden");
		deleteBtn.classList.add("hidden");
		selectBtn.classList.remove("hidden");
		statusEl.textContent = "";
	});

	deleteBtn.addEventListener("click", async () => {
		if (!selectedFilePath) return;
		statusEl.innerHTML =
			'<p class="text-blue-400 animate-pulse-slow">Starting deletion...</p>';
		deleteBtn.disabled = true;
		deleteBtn.classList.add("opacity-50", "cursor-not-allowed");

		const result = await window.electronAPI.deleteFile(selectedFilePath);

		if (result.success) {
			statusEl.innerHTML = `
        <div class="p-4 bg-green-900/50 border border-green-700 rounded-lg animate-fade-in">
          <p class="text-green-400 font-bold">File securely deleted!</p>
          <p class="text-xs text-gray-400 mt-2">Certificate created at:</p>
          <p class="text-xs text-gray-300 break-all">${result.certPath}</p>
          <p class="text-xs text-gray-400 mt-1">Public key at:</p>
          <p class="text-xs text-gray-300 break-all">${result.publicKeyPath}</p>
        </div>
      `;
			// Reset UI
			selectedFilePath = null;
			filePathContainer.classList.add("hidden");
			deleteBtn.classList.add("hidden");
			selectBtn.classList.remove("hidden");
		} else {
			statusEl.innerHTML = `
        <div class="p-4 bg-red-900/50 border border-red-700 rounded-lg animate-fade-in">
          <p class="text-red-400 font-bold">Error deleting file:</p>
          <p class="text-xs text-gray-300 break-all">${result.error}</p>
        </div>
      `;
		}
		deleteBtn.disabled = false;
		deleteBtn.classList.remove("opacity-50", "cursor-not-allowed");
	});

	window.electronAPI.onProgress(async ({ current, total }) => {
		const percentage = Math.round((current / total) * 100);
		statusEl.innerHTML = `
      <p class="text-blue-400 animate-pulse-slow">Securely wiping: Pass ${current} of ${total}...</p>
      <div class="w-full bg-gray-700 rounded-full h-2.5 mt-2">
        <div class="bg-blue-600 h-2.5 rounded-full" style="width: ${percentage}%"></div>
      </div>
    `;
		await new Promise((resolve) => setTimeout(resolve, 300));
	});

	// --- Certificate Verification Logic ---
	function readFileAsText(file) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = (event) => resolve(event.target.result);
			reader.onerror = (error) => reject(error);
			reader.readAsText(file);
		});
	}

	certFile.addEventListener("change", async (e) => {
		if (e.target.files.length > 0) {
			const file = e.target.files[0];
			certLabel.textContent = file.name;
			certLabel.parentElement.classList.add(
				"border-green-500",
				"bg-green-900/20",
			);
			certFileContent = await readFileAsText(file);
		}
	});

	keyFile.addEventListener("change", async (e) => {
		if (e.target.files.length > 0) {
			const file = e.target.files[0];
			keyLabel.textContent = file.name;
			keyLabel.parentElement.classList.add(
				"border-green-500",
				"bg-green-900/20",
			);
			keyFileContent = await readFileAsText(file);
		}
	});

	verifyBtn.addEventListener("click", async () => {
		if (!certFileContent || !keyFileContent) {
			verifyStatusEl.innerHTML =
				'<p class="text-red-400">Please select both a certificate and a public key file.</p>';
			return;
		}
		verifyStatusEl.innerHTML =
			'<p class="text-blue-400 animate-pulse-slow">Verifying...</p>';

		const isValid = await window.electronAPI.verifySignature(
			certFileContent,
			keyFileContent,
		);

		if (isValid) {
			verifyStatusEl.innerHTML = `
        <div class="p-4 bg-green-900/50 border border-green-700 rounded-lg animate-fade-in text-center">
          <p class="text-green-400 font-bold">Certificate is Authentic and Valid</p>
        </div>
      `;
		} else {
			verifyStatusEl.innerHTML = `
        <div class="p-4 bg-red-900/50 border border-red-700 rounded-lg animate-fade-in text-center">
          <p class="text-red-400 font-bold">Certificate is Invalid or Tampered</p>
        </div>
      `;
		}
	});
});

