
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

const getDateKey = (date) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getMedicineDate = (date) => {
    const datePart = String(date).slice(0, 10).split("-");
    return new Date(
        Number(datePart[0]),
        Number(datePart[1]) - 1,
        Number(datePart[2])
    );
};

function Dashboard() {
    const { user, token, logout } = useAuth();

    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentTime, setCurrentTime] = useState(new Date());

    const [activeView, setActiveView] = useState("dashboard");
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));
    const [reminderMedicine, setReminderMedicine] = useState(null);

    const loadMedicines = useCallback(async () => {
        try {
            setError("");
            const result = await apiRequest("/medicines", "GET", null, token);
            setMedicines(Array.isArray(result) ? result : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        loadMedicines();

        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 10000);

        return () => clearInterval(timer);
    }, [loadMedicines]);

    const getReminderStatus = (medicine) => {
        if (medicine.status === "Taken") return "Taken";

        const medicineDate = getMedicineDate(medicine.date);
        const [hours, minutes] = medicine.time.split(":").map(Number);

        medicineDate.setHours(hours, minutes, 0, 0);

        const today = new Date(
            currentTime.getFullYear(),
            currentTime.getMonth(),
            currentTime.getDate()
        );

        const selectedDay = new Date(
            medicineDate.getFullYear(),
            medicineDate.getMonth(),
            medicineDate.getDate()
        );

        if (selectedDay.getTime() < today.getTime()) return "Missed";
        if (selectedDay.getTime() > today.getTime()) return "Upcoming";

        const difference = medicineDate.getTime() - currentTime.getTime();

        if (difference <= 0) return "Missed";
        if (difference <= 30 * 60 * 1000) return "Due Now";

        return "Upcoming";
    };

    // IN-APP REMINDER POPUP
    useEffect(() => {
        const currentKey = getDateKey(currentTime);
        const currentHour = String(currentTime.getHours()).padStart(2, "0");
        const currentMinute = String(currentTime.getMinutes()).padStart(2, "0");
        const currentSchedule = `${currentHour}:${currentMinute}`;

        const dueMedicine = medicines.find((medicine) => {
            if (medicine.status === "Taken") return false;
            if (getDateKey(getMedicineDate(medicine.date)) !== currentKey) return false;
            if (medicine.time !== currentSchedule) return false;

            const reminderKey = `medicine-reminder-${medicine._id}-${currentKey}-${currentSchedule}`;

            return !localStorage.getItem(reminderKey);
        });

        if (dueMedicine && !reminderMedicine) {
            const reminderKey = `medicine-reminder-${dueMedicine._id}-${currentKey}-${currentSchedule}`;

            localStorage.setItem(reminderKey, "shown");
            setReminderMedicine(dueMedicine);
        }
    }, [currentTime, medicines, reminderMedicine]);

    const markTaken = async (id) => {
        try {
            await apiRequest(`/medicines/${id}/taken`, "PATCH", null, token);
            setReminderMedicine(null);
            await loadMedicines();
        } catch (err) {
            setError(err.message);
        }
    };

    const deleteMedicine = async (id) => {
        if (!window.confirm("Are you sure you want to delete this medicine?")) {
            return;
        }

        try {
            await apiRequest(`/medicines/${id}`, "DELETE", null, token);
            await loadMedicines();
        } catch (err) {
            setError(err.message);
        }
    };

    const sortedMedicines = useMemo(() => {
        return [...medicines].sort((a, b) => {
            return getMedicineDate(a.date) - getMedicineDate(b.date) ||
                a.time.localeCompare(b.time);
        });
    }, [medicines]);

    const todayKey = getDateKey(currentTime);

    const todayMedicines = sortedMedicines.filter((medicine) =>
        getDateKey(getMedicineDate(medicine.date)) === todayKey &&
        medicine.status !== "Taken"
    );

    const upcomingMedicines = sortedMedicines.filter((medicine) =>
        getReminderStatus(medicine) === "Upcoming"
    );

    const missedMedicines = sortedMedicines.filter((medicine) =>
        getReminderStatus(medicine) === "Missed"
    );

    const takenMedicines = sortedMedicines
        .filter((medicine) => medicine.status === "Taken")
        .sort((a, b) => new Date(b.takenAt || b.updatedAt) - new Date(a.takenAt || a.updatedAt));

    const renderMedicine = (medicine) => {
        const status = getReminderStatus(medicine);

        return (
            <div className="medicine-card" key={medicine._id}>
                <div className="medicine-info">
                    <h3>{medicine.medicineName}</h3>
                    <p>{medicine.dosage}</p>
                    <p>Date: {getMedicineDate(medicine.date).toLocaleDateString()}</p>
                    <p>Scheduled Time: {medicine.time}</p>

                    {medicine.takenAt && (
                        <p>
                            Taken At: {new Date(medicine.takenAt).toLocaleString()}
                        </p>
                    )}

                    {medicine.notes && <p>{medicine.notes}</p>}
                </div>

                <div className="medicine-actions">
                    <span className={`status ${status.toLowerCase().replace(" ", "-")}`}>
                        {status}
                    </span>

                    {medicine.status !== "Taken" && (
                        <button onClick={() => markTaken(medicine._id)}>
                            Mark as Taken
                        </button>
                    )}

                    <Link to={`/edit-medicine/${medicine._id}`}>
                        Edit
                    </Link>

                    <button onClick={() => deleteMedicine(medicine._id)}>
                        Delete
                    </button>
                </div>
            </div>
        );
    };

    // CALENDAR DATA
    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        return [
            ...Array(firstDay).fill(null),
            ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
        ];
    }, [currentMonth]);

    const selectedDateMedicines = sortedMedicines.filter((medicine) =>
        getDateKey(getMedicineDate(medicine.date)) === selectedDate
    );

    const changeMonth = (amount) => {
        setCurrentMonth((previous) =>
            new Date(previous.getFullYear(), previous.getMonth() + amount, 1)
        );
    };

    const showSection = (title, items) => (
        <section className="medicine-section" key={title}>
            <div className="dashboard-title">
                <h2>{title}</h2>
                <span>{items.length} Medicines</span>
            </div>

            {items.length === 0 ? (
                <div className="empty-state">
                    <p>No medicines in this section.</p>
                </div>
            ) : (
                <div className="medicine-list">
                    {items.map(renderMedicine)}
                </div>
            )}
        </section>
    );

    return (
        <div className="dashboard-page">

            {/* SIDEBAR */}
            <aside className="dashboard-sidebar">
                <div className="sidebar-brand">
                    <div className="brand-icon">✚</div>
                    <div>
                        <h2>MediCare</h2>
                        <p>Medicine Manager</p>
                    </div>
                </div>

                <p className="sidebar-label">MENU</p>

                <button
                    className={activeView === "dashboard" ? "sidebar-link active" : "sidebar-link"}
                    onClick={() => setActiveView("dashboard")}
                >
                    <span>▦</span> Dashboard
                </button>

                <button
                    className={activeView === "calendar" ? "sidebar-link active" : "sidebar-link"}
                    onClick={() => setActiveView("calendar")}
                >
                    <span>▣</span> Calendar
                </button>

                <button
                    className={activeView === "history" ? "sidebar-link active" : "sidebar-link"}
                    onClick={() => setActiveView("history")}
                >
                    <span>◷</span> Medicine History
                </button>

                <div className="sidebar-bottom">
                    <p>Logged in as</p>
                    <strong>{user?.name || "User"}</strong>
                    <button className="sidebar-logout" onClick={logout}>
                        Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">
                <header className="main-topbar">
                    <div>
                        <p className="topbar-greeting">Welcome back,</p>
                        <h2>{user?.name || "User"} 👋</h2>
                    </div>

                    <Link to="/add-medicine" className="add-button">
                        + Add Medicine
                    </Link>
                </header>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="empty-state">
                        <p>Loading medicines...</p>
                    </div>
                ) : (
                    <>
                        {/* DASHBOARD VIEW */}
                        {activeView === "dashboard" && (
                            <>
                                <div className="welcome-banner">
                                    <div>
                                        <p>YOUR HEALTH, YOUR PRIORITY</p>
                                        <h1>Stay on track with your medicines.</h1>
                                        <span>Manage your daily medicine schedule with ease.</span>
                                    </div>
                                    <div className="welcome-symbol">✚</div>
                                </div>

                                <div className="dashboard-title overview-title">
                                    <div>
                                        <h2>Overview</h2>
                                        <p>{currentTime.toLocaleDateString(undefined, {
                                            weekday: "long",
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric"
                                        })}</p>
                                    </div>
                                </div>

                                <div className="stats-grid">
                                    <div className="stat-card">
                                        <div className="stat-icon">▦</div>
                                        <p>Total Medicines</p>
                                        <h2>{medicines.length}</h2>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon">◷</div>
                                        <p>Today's Schedule</p>
                                        <h2>{todayMedicines.length}</h2>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon">✓</div>
                                        <p>Taken Medicines</p>
                                        <h2>{takenMedicines.length}</h2>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon">!</div>
                                        <p>Missed Medicines</p>
                                        <h2>{missedMedicines.length}</h2>
                                    </div>
                                </div>

                                {medicines.length === 0 ? (
                                    <div className="empty-state">
                                        <h3>No medicines added yet</h3>
                                        <p>Add a medicine to start your reminders.</p>
                                    </div>
                                ) : (
                                    <>
                                        {showSection("Today's Medicines", todayMedicines)}
                                        {showSection("Upcoming Medicines", upcomingMedicines)}
                                        {showSection("Missed Medicines", missedMedicines)}
                                    </>
                                )}
                            </>
                        )}

                        {/* CALENDAR VIEW */}
                        {activeView === "calendar" && (
                            <section className="calendar-section">
                                <div className="dashboard-title">
                                    <div>
                                        <h2>Medicine Calendar</h2>
                                        <p>View your medicine schedule by date.</p>
                                    </div>
                                    <Link to="/add-medicine" className="add-button">
                                        + Add Medicine
                                    </Link>
                                </div>

                                <div className="calendar-container">
                                    <div className="calendar-heading">
                                        <button onClick={() => changeMonth(-1)}>‹</button>
                                        <h2>
                                            {currentMonth.toLocaleDateString(undefined, {
                                                month: "long",
                                                year: "numeric"
                                            })}
                                        </h2>
                                        <button onClick={() => changeMonth(1)}>›</button>
                                    </div>

                                    <div className="calendar-grid">
                                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                                            <div className="calendar-weekday" key={day}>
                                                {day}
                                            </div>
                                        ))}

                                        {calendarDays.map((day, index) => {
                                            if (!day) {
                                                return <div key={`empty-${index}`} className="calendar-empty" />;
                                            }

                                            const dateKey = getDateKey(
                                                new Date(
                                                    currentMonth.getFullYear(),
                                                    currentMonth.getMonth(),
                                                    day
                                                )
                                            );

                                            const dayMedicines = medicines.filter((medicine) =>
                                                getDateKey(getMedicineDate(medicine.date)) === dateKey
                                            );

                                            return (
                                                <button
                                                    key={dateKey}
                                                    className={`calendar-day ${selectedDate === dateKey ? "selected" : ""} ${todayKey === dateKey ? "today" : ""}`}
                                                    onClick={() => setSelectedDate(dateKey)}
                                                >
                                                    <span>{day}</span>
                                                    {dayMedicines.length > 0 && (
                                                        <small>{dayMedicines.length} medicines</small>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="selected-date-section">
                                    <div className="dashboard-title">
                                        <h2>
                                            Schedule for {getMedicineDate(selectedDate).toLocaleDateString()}
                                        </h2>
                                        <span>{selectedDateMedicines.length} Medicines</span>
                                    </div>

                                    {selectedDateMedicines.length === 0 ? (
                                        <div className="empty-state">
                                            <p>No medicines scheduled for this date.</p>
                                        </div>
                                    ) : (
                                        <div className="medicine-list">
                                            {selectedDateMedicines.map(renderMedicine)}
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* MEDICINE HISTORY */}
                        {activeView === "history" && (
                            <section className="history-section">
                                <div className="dashboard-title">
                                    <div>
                                        <h2>Medicine History</h2>
                                        <p>Track the medicines you have marked as taken.</p>
                                    </div>
                                    <span>{takenMedicines.length} Completed</span>
                                </div>

                                {takenMedicines.length === 0 ? (
                                    <div className="empty-state">
                                        <h3>No medicine history yet</h3>
                                        <p>Medicines you mark as Taken will appear here.</p>
                                    </div>
                                ) : (
                                    <div className="medicine-list">
                                        {takenMedicines.map(renderMedicine)}
                                    </div>
                                )}
                            </section>
                        )}
                    </>
                )}
            </main>

            {/* REMINDER POPUP */}
            {reminderMedicine && (
                <div className="reminder-overlay">
                    <div className="reminder-popup">
                        <div className="reminder-icon">⏰</div>
                        <p className="reminder-label">MEDICINE REMINDER</p>
                        <h2>It's time for your medicine!</h2>
                        <h3>{reminderMedicine.medicineName}</h3>
                        <p>{reminderMedicine.dosage}</p>
                        <p>Scheduled time: {reminderMedicine.time}</p>

                        {reminderMedicine.notes && (
                            <p>{reminderMedicine.notes}</p>
                        )}

                        <button onClick={() => markTaken(reminderMedicine._id)}>
                            Mark as Taken
                        </button>

                        <button
                            className="reminder-dismiss"
                            onClick={() => setReminderMedicine(null)}
                        >
                            Remind me later
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
