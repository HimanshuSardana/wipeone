const selectBtn = document.getElementById("selectBtn");
const deleteBtn = document.getElementById("deleteBtn");
const filePathEl = document.getElementById("filePath");
const statusEl = document.getElementById("status");

let selectedFile = null;

selectBtn.addEventListener("click", async () => {
	const filePath = await window.electronAPI.selectFile();
	if (filePath) {
		selectedFile = filePath;
		filePathEl.textContent = `Selected: ${filePath}`;
		deleteBtn.classList.remove("hidden");
		statusEl.textContent = "";
	}
});

deleteBtn.addEventListener("click", async () => {
	if (!selectedFile) return;
	statusEl.textContent = "Deleting...";
	const result = await window.electronAPI.deleteFile(selectedFile);
	if (result.success) {
		// statusEl.textContent = "File securely deleted!";
		statusEl.innerHTML =
			"<span class='text-green-500'>File securely deleted!</span>";
		deleteBtn.classList.add("hidden");
		filePathEl.textContent = "";
	} else {
		statusEl.textContent = "Error: " + result.error;
	}
});

window.electronAPI.onProgress(({ current, total }) => {
	statusEl.textContent = `Overwriting pass ${current} of ${total}...`;
});
