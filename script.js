const API_URL = "/events";

let currentDate = new Date();
let allEvents = [];

// ================== FETCH EVENTS ==================
function fetchEvents() {
    fetch(API_URL)
        .then(res => res.json())
        .then(data => {
            allEvents = data;
            renderCalendar();
        });
}

// ================== SAVE EVENT ==================
function saveEvent() {
    const id = document.getElementById("eventId").value;
    const title = document.getElementById("title").value.trim();
    const date = document.getElementById("date").value;
    const description = document.getElementById("description").value.trim();

    if (!title || !date) {
        alert("Title and Date are required!");
        return;
    }

    const eventData = { title, date, description };

    if (id) {
        // UPDATE
        fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(eventData)
        })
        .then(() => {
            clearForm();
            fetchEvents();
        });
    } else {
        // CREATE
        fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(eventData)
        })
        .then(() => {
            clearForm();
            fetchEvents();
        });
    }
}

// ================== EDIT EVENT ==================
function editEvent(eventId) {
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;

    document.getElementById("eventId").value = event.id;
    document.getElementById("title").value = event.title;
    document.getElementById("date").value =
        new Date(event.date).toISOString().split("T")[0];
    document.getElementById("description").value =
        event.description || "";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// ================== DELETE EVENT ==================
function deleteEvent(eventId) {
    if (!confirm("Are you sure you want to delete this event?"))
        return;

    fetch(`${API_URL}/${eventId}`, {
        method: "DELETE"
    })
    .then(() => {
        fetchEvents();
    });
}

// ================== RENDER CALENDAR ==================
function renderCalendar() {
    const calendar = document.getElementById("calendarDays");
    const monthYear = document.getElementById("monthYear");

    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    monthYear.innerText = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    for (let i = 0; i < firstDay; i++) {
        calendar.innerHTML += `<div></div>`;
    }

    for (let day = 1; day <= lastDate; day++) {
        const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        let dayEvents = allEvents.filter(event => {
            const eventDate = new Date(event.date)
                .toISOString()
                .split("T")[0];
            return eventDate === fullDate;
        });

        let eventHTML = "";
        dayEvents.forEach(e => {
            eventHTML += `
                <div class="day-event">
                    <span class="event-title"
                          onclick="showDescription('${e.id}')">
                        ${e.title}
                    </span>
                    <div class="event-actions">
                        <button onclick="editEvent('${e.id}')">✏</button>
                        <button onclick="deleteEvent('${e.id}')">🗑</button>
                    </div>
                </div>
            `;
        });

        calendar.innerHTML += `
            <div class="day">
                <div class="day-number">${day}</div>
                ${eventHTML}
            </div>
        `;
    }

    // Update today's events section
    displayTodaysEvents();
}

// ================== TODAY'S EVENTS ==================
function displayTodaysEvents() {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const todaysEvents = allEvents.filter(event => {
        const eventDate = new Date(event.date)
            .toISOString()
            .split("T")[0];
        return eventDate === todayStr;
    });
    
    const eventsList = document.getElementById('todaysEventsList');
    if (!eventsList) return;
    
    if (todaysEvents.length === 0) {
        eventsList.innerHTML = '<div class="events-empty">No events for today</div>';
    } else {
        eventsList.innerHTML = '';
        todaysEvents.forEach(e => {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'event-item';
            eventDiv.innerHTML = `${e.title}`;
            eventDiv.style.cursor = 'pointer';
            eventDiv.onclick = () => showDescription(e.id);
            eventsList.appendChild(eventDiv);
        });
    }
    // refresh dashboard numbers whenever today's list is updated
    updateDashboardStats();
}

// ================== MONTH NAVIGATION ==================
function prevMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}

// ================== CLEAR FORM ==================
function clearForm() {
    document.getElementById("eventId").value = "";
    document.getElementById("title").value = "";
    document.getElementById("date").value = "";
    document.getElementById("description").value = "";
}

// ================== SCROLL TO TODAY'S EVENTS ==================
function scrollToTodaysEvents() {
    const todaysEventsSection = document.querySelector('.todays-events');
    if (todaysEventsSection) {
        todaysEventsSection.classList.toggle('show');
    }
}

// ================== INITIAL LOAD ==================
// greet user if available
const loggedUser = localStorage.getItem('loggedInUser');
if (loggedUser) {
    const greet = document.getElementById('userGreeting');
    if (greet) greet.innerText = `Hello, ${loggedUser}!`;
}
fetchEvents();

// initialize sidebar navigation
function switchSection(target) {
    // hide all sections
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    // deactivate all menu items
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));

    // show requested section
    const section = document.getElementById(target + 'Section');
    if (section) section.classList.add('active');
    // mark menu item active
    const menuItem = document.querySelector(`.sidebar li[data-section="${target}"]`);
    if (menuItem) menuItem.classList.add('active');

    // if dashboard is shown, refresh stats
    if (target === 'dashboard') {
        updateDashboardStats();
    }
}

// attach click handlers once DOM is ready
document.querySelectorAll('.sidebar li').forEach(li => {
    li.addEventListener('click', () => {
        const section = li.getAttribute('data-section');
        switchSection(section);
    });
});

// update values shown in dashboard cards
function updateDashboardStats() {
    // total events
    const totalEl = document.getElementById('totalEvents');
    if (totalEl) totalEl.innerText = allEvents.length;

    // today's events already calculated in displayTodaysEvents
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const todaysCount = allEvents.filter(e => {
        const eventDate = new Date(e.date).toISOString().split('T')[0];
        return eventDate === todayStr;
    }).length;
    const dashTod = document.getElementById('dashboardTodays');
    if (dashTod) dashTod.innerText = todaysCount;

    // current month
    const monthEl = document.getElementById('currentMonth');
    if (monthEl) {
        monthEl.innerText = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
}

// ensure dashboard stats refreshed after events are loaded
function showDescription(eventId) {
    const event = allEvents.find(e => e.id === eventId);
    if (!event) return;
    const modal = document.getElementById("descModal");
    const text = document.getElementById("modalText");
    text.textContent = event.description || "(no description)";
    modal.style.display = "flex";
}

function closeModal() {
    document.getElementById("descModal").style.display = "none";
}

// call after calendar rendered

// ================== DARK/LIGHT TOGGLE ==================
const toggleBtn = document.getElementById("themeToggle");

// Load saved theme
if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light");
    toggleBtn.innerText = "☀ Light Mode";
}

toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {
        localStorage.setItem("theme", "light");
        toggleBtn.innerText = "☀ Light Mode";
    } else {
        localStorage.setItem("theme", "dark");
        toggleBtn.innerText = "🌙 Dark Mode"; // black moon icon
    }
});