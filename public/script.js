
const form = document.getElementById("deliverableForm");
const list = document.getElementById("deliverableList");

async function loadDeliverables() {
    const response = await fetch("/api/deliverables");
    const data = await response.json();

    list.innerHTML = "";

    let pending = 0;
    let review = 0;
    let approved = 0;

    data.forEach(item => {
        if (item.status === "Pending") pending++;
        if (item.status === "In Review") review++;
        if (item.status === "Approved") approved++;

        const row = document.createElement("tr");

        const values = [
            item.client,
            item.project,
            item.title,
            item.due_date || "-",
            item.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const feedbackCell = document.createElement("td");
        feedbackCell.textContent = item.feedback || "No feedback";
        row.appendChild(feedbackCell);

        const actionCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        ["Pending", "In Review", "Approved", "Rejected"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        statusSelect.value = item.status;

        const updateBtn = document.createElement("button");
        updateBtn.textContent = "Update";
        updateBtn.onclick = () => updateDeliverable(item.id, statusSelect.value, item.feedback);

        const feedbackBtn = document.createElement("button");
        feedbackBtn.textContent = "Feedback";
        feedbackBtn.className = "feedback-btn";
        feedbackBtn.onclick = () => {
            const feedback = prompt("Enter client feedback:", item.feedback || "");
            if (feedback !== null) {
                updateDeliverable(item.id, statusSelect.value, feedback);
            }
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteDeliverable(item.id);

        actionCell.append(statusSelect, updateBtn, feedbackBtn, deleteBtn);
        row.appendChild(actionCell);

        list.appendChild(row);
    });

    document.getElementById("total").textContent = data.length;
    document.getElementById("pending").textContent = pending;
    document.getElementById("review").textContent = review;
    document.getElementById("approved").textContent = approved;
}

// Add deliverable
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const deliverable = {
        client: document.getElementById("client").value.trim(),
        project: document.getElementById("project").value.trim(),
        title: document.getElementById("title").value.trim(),
        due_date: document.getElementById("due_date").value
    };

    const response = await fetch("/api/deliverables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deliverable)
    });

    if (response.ok) {
        alert("Deliverable added successfully!");
        form.reset();
        loadDeliverables();
    } else {
        alert("Unable to add deliverable.");
    }
});

// Update deliverable
async function updateDeliverable(id, status, feedback) {
    const response = await fetch(`/api/deliverables/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, feedback })
    });

    if (response.ok) {
        alert("Deliverable updated!");
        loadDeliverables();
    } else {
        alert("Update failed!");
    }
}

// Delete deliverable
async function deleteDeliverable(id) {
    if (!confirm("Are you sure you want to delete this deliverable?")) {
        return;
    }

    const response = await fetch(`/api/deliverables/${id}`, {
        method: "DELETE"
    });

    if (response.ok) {
        alert("Deliverable deleted!");
        loadDeliverables();
    } else {
        alert("Delete failed!");
    }
}

// Load data when page opens
loadDeliverables();
