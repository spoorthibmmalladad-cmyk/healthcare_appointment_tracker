const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      navLinks.classList.remove("is-open");
    });
  });
}

const yearElement = document.querySelector("#current-year");
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = contactForm.querySelector(".form-feedback");
    feedback.textContent = "Thanks for reaching out. This demo form is ready to connect to your clinic inbox.";
    contactForm.reset();
  });
}

const patientAccountKey = "medicare.patient.accounts";
const patientSessionKey = "medicare.patient.session";
const patientAppointmentsKey = "medicare.patient.appointments";
const staffSessionKey = "medicare.staff.session";
const authorizedStaffAccounts = [
  {
    employeeId: "REC001",
    email: "receptionist@medicare.com",
    password: "Rec@123",
    name: "Jordan Lee",
    designation: "Patient Services Representative",
    role: "receptionist",
    hospital: "MediCare General Hospital"
  },
  {
    employeeId: "ADM001",
    email: "admin@medicare.com",
    password: "Admin@123",
    name: "Morgan Ellis",
    designation: "Hospital Administrator",
    role: "administrator",
    hospital: "MediCare General Hospital"
  }
];
const appointmentDoctors = {
  "olivia-bennett": { name: "Dr. Olivia Bennett", specialty: "Cardiology", qualification: "MD, FACC", fee: 120 },
  "ethan-carter": { name: "Dr. Ethan Carter", specialty: "General Medicine", qualification: "MD, Internal Medicine", fee: 95 },
  "sophia-chen": { name: "Dr. Sophia Chen", specialty: "Pediatrics", qualification: "MD, FAAP", fee: 100 },
  "noah-williams": { name: "Dr. Noah Williams", specialty: "Dental Care", qualification: "DDS", fee: 110 },
  "maya-patel": { name: "Dr. Maya Patel", specialty: "Dermatology", qualification: "MD, FAAD", fee: 115 },
  "james-wilson": { name: "Dr. James Wilson", specialty: "Family Medicine", qualification: "MD, Family Medicine", fee: 90 }
};
const appointmentTimeSlots = ["9:00 AM", "10:30 AM", "12:00 PM", "1:30 PM", "3:00 PM", "4:30 PM"];

function getPatientAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(patientAccountKey) || "[]");
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function setPatientAccounts(accounts) {
  localStorage.setItem(patientAccountKey, JSON.stringify(accounts));
}

function getPatientSession() {
  try {
    const storedSession = sessionStorage.getItem(patientSessionKey) || localStorage.getItem(patientSessionKey);
    const session = JSON.parse(storedSession || "null");
    return session && typeof session.email === "string" ? session : null;
  } catch {
    return null;
  }
}

function getPatientAppointments() {
  try {
    const appointments = JSON.parse(localStorage.getItem(patientAppointmentsKey) || "[]");
    return Array.isArray(appointments) ? appointments : [];
  } catch {
    return null;
  }
}

function setPatientAppointments(appointments) {
  localStorage.setItem(patientAppointmentsKey, JSON.stringify(appointments));
}

function formatAppointmentDate(dateValue) {
  const date = new Date(`${dateValue}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateValue;
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(date);
}

function getTodayDateValue() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function setPatientFeedback(element, message, isError) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("is-error", Boolean(isError));
}

function getStaffSession() {
  try {
    const storedSession = sessionStorage.getItem(staffSessionKey) || localStorage.getItem(staffSessionKey);
    const session = JSON.parse(storedSession || "null");
    if (!session || typeof session.employeeId !== "string" || typeof session.email !== "string") return null;
    const account = authorizedStaffAccounts.find((staff) =>
      staff.employeeId === session.employeeId &&
      staff.email === session.email &&
      staff.role === session.role
    );
    if (!account) return null;
    return {
      employeeId: account.employeeId,
      email: account.email,
      name: account.name,
      designation: account.designation,
      role: account.role,
      hospital: account.hospital
    };
  } catch {
    return null;
  }
}

function setStaffFeedback(element, message, isError) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("is-error", Boolean(isError));
}

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.passwordToggle);
    if (!input) return;
    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";
    button.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
    button.setAttribute("aria-pressed", String(showPassword));
  });
});

const patientLoginForm = document.querySelector("#patient-login-form");
if (patientLoginForm) {
  patientLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = patientLoginForm.elements.email;
    const passwordInput = patientLoginForm.elements.password;
    const feedback = document.querySelector("#patient-login-feedback");
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!emailInput.validity.valid) {
      setPatientFeedback(feedback, "Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    if (password.length < 8) {
      setPatientFeedback(feedback, "Password must be at least 8 characters.", true);
      passwordInput.focus();
      return;
    }

    const account = getPatientAccounts().find((patient) => patient.email === email && patient.password === password);
    if (!account) {
      setPatientFeedback(feedback, "No matching patient account was found. Check your details or create an account.", true);
      return;
    }

    try {
      const session = JSON.stringify({ email: account.email, name: account.name });
      if (patientLoginForm.elements.remember.checked) {
        localStorage.setItem(patientSessionKey, session);
        sessionStorage.removeItem(patientSessionKey);
      } else {
        sessionStorage.setItem(patientSessionKey, session);
        localStorage.removeItem(patientSessionKey);
      }
      window.location.href = "patient-dashboard.html";
    } catch {
      setPatientFeedback(feedback, "Your browser could not save this demo sign-in. Check its storage settings and try again.", true);
    }
  });
}

const forgotPasswordToggle = document.querySelector("#forgot-password-toggle");
const forgotPasswordPanel = document.querySelector("#forgot-password-panel");
if (forgotPasswordToggle && forgotPasswordPanel) {
  forgotPasswordToggle.addEventListener("click", () => {
    const isExpanded = forgotPasswordToggle.getAttribute("aria-expanded") === "true";
    forgotPasswordToggle.setAttribute("aria-expanded", String(!isExpanded));
    forgotPasswordPanel.hidden = isExpanded;
    if (!isExpanded) forgotPasswordPanel.elements.email.focus();
  });

  forgotPasswordPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = forgotPasswordPanel.elements.email;
    const passwordInput = forgotPasswordPanel.elements.password;
    const feedback = document.querySelector("#reset-feedback");
    const email = emailInput.value.trim().toLowerCase();
    if (!emailInput.validity.valid) {
      setPatientFeedback(feedback, "Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    if (passwordInput.value.length < 8) {
      setPatientFeedback(feedback, "Password must be at least 8 characters.", true);
      passwordInput.focus();
      return;
    }

    try {
      const accounts = getPatientAccounts();
      const account = accounts.find((patient) => patient.email === email);
      if (!account) {
        setPatientFeedback(feedback, "No patient account was found with that email address.", true);
        return;
      }
      account.password = passwordInput.value;
      setPatientAccounts(accounts);
      setPatientFeedback(feedback, "Demo password updated. You can now sign in.", false);
      forgotPasswordPanel.reset();
    } catch {
      setPatientFeedback(feedback, "Your browser could not update this demo account. Check its storage settings and try again.", true);
    }
  });
}

const patientRegisterForm = document.querySelector("#patient-register-form");
if (patientRegisterForm) {
  patientRegisterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = patientRegisterForm.elements.name;
    const emailInput = patientRegisterForm.elements.email;
    const passwordInput = patientRegisterForm.elements.password;
    const confirmInput = patientRegisterForm.elements.confirmPassword;
    const feedback = document.querySelector("#patient-register-feedback");
    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    if (name.length < 2) {
      setPatientFeedback(feedback, "Please enter your full name.", true);
      nameInput.focus();
      return;
    }
    if (!emailInput.validity.valid) {
      setPatientFeedback(feedback, "Please enter a valid email address.", true);
      emailInput.focus();
      return;
    }
    if (passwordInput.value.length < 8) {
      setPatientFeedback(feedback, "Password must be at least 8 characters.", true);
      passwordInput.focus();
      return;
    }
    if (passwordInput.value !== confirmInput.value) {
      setPatientFeedback(feedback, "Passwords do not match.", true);
      confirmInput.focus();
      return;
    }

    try {
      const accounts = getPatientAccounts();
      if (accounts.some((patient) => patient.email === email)) {
        setPatientFeedback(feedback, "An account with this email already exists. Please sign in instead.", true);
        return;
      }
      accounts.push({ name, email, password: passwordInput.value });
      setPatientAccounts(accounts);
      window.location.href = "patient-login.html?registered=1";
    } catch {
      setPatientFeedback(feedback, "Your browser could not save this demo account. Check its storage settings and try again.", true);
    }
  });
}

const patientDashboard = document.querySelector("#patient-dashboard");
if (patientDashboard) {
  const session = getPatientSession();
  if (!session) {
    window.location.replace("patient-login.html");
  } else {
    const nameElement = document.querySelector("#patient-name");
    if (nameElement) nameElement.textContent = session.name || session.email;
    patientDashboard.hidden = false;
    renderPatientAppointments(session);
  }

  document.querySelector("#patient-logout")?.addEventListener("click", () => {
    sessionStorage.removeItem(patientSessionKey);
    localStorage.removeItem(patientSessionKey);
    window.location.href = "index.html";
  });
}

function renderPatientAppointments(session) {
  const list = document.querySelector("#appointments-list");
  const count = document.querySelector("#upcoming-count");
  if (!list || !count) return;
  const appointments = getPatientAppointments();
  if (!appointments) {
    list.textContent = "Appointment data could not be read from this browser.";
    setPatientFeedback(document.querySelector("#booking-feedback"), "Appointment data could not be read from this browser.", true);
    return;
  }

  const patientAppointments = appointments
    .filter((appointment) => appointment.patientEmail === session.email && appointment.date >= getTodayDateValue())
    .sort((first, second) => `${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`));
  count.textContent = String(patientAppointments.filter((appointment) => appointment.status !== "Cancelled").length);
  list.replaceChildren();

  if (!patientAppointments.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "appointments-empty";
    const emptyTitle = document.createElement("h3");
    emptyTitle.textContent = "No upcoming appointments";
    const emptyText = document.createElement("p");
    emptyText.textContent = "When you're ready, find a doctor and choose a time that works for you.";
    const bookLink = document.createElement("a");
    bookLink.className = "button button-primary";
    bookLink.href = "book-appointment.html";
    bookLink.textContent = "Book Appointment";
    emptyState.append(emptyTitle, emptyText, bookLink);
    list.append(emptyState);
    return;
  }

  patientAppointments.forEach((appointment) => {
    const card = document.createElement("article");
    card.className = "appointment-card";
    const dateBlock = document.createElement("div");
    dateBlock.className = "appointment-date-block";
    const date = new Date(`${appointment.date}T12:00:00`);
    const month = document.createElement("span");
    month.textContent = Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat(undefined, { month: "short" }).format(date);
    const day = document.createElement("strong");
    day.textContent = Number.isNaN(date.getTime()) ? "--" : String(date.getDate());
    dateBlock.append(month, day);

    const details = document.createElement("div");
    details.className = "appointment-details";
    const doctor = document.createElement("h3");
    doctor.textContent = appointment.doctorName || "MediCare doctor";
    const specialty = document.createElement("p");
    specialty.textContent = appointment.specialty || "Consultation";
    const time = document.createElement("span");
    time.textContent = `${formatAppointmentDate(appointment.date)} · ${appointment.time}`;
    details.append(doctor, specialty, time);

    const actions = document.createElement("div");
    actions.className = "appointment-actions";
    const status = document.createElement("span");
    const statusName = ["Pending", "Confirmed", "Cancelled"].includes(appointment.status) ? appointment.status : "Pending";
    status.className = `status-badge status-${statusName.toLowerCase()}`;
    status.textContent = statusName;
    actions.append(status);
    if (statusName !== "Cancelled") {
      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "cancel-appointment";
      cancelButton.dataset.appointmentId = appointment.id;
      cancelButton.textContent = "Cancel";
      actions.append(cancelButton);
    }

    card.append(dateBlock, details, actions);
    list.append(card);
  });
}

const appointmentsList = document.querySelector("#appointments-list");
if (appointmentsList) {
  appointmentsList.addEventListener("click", (event) => {
    const cancelButton = event.target.closest(".cancel-appointment");
    if (!cancelButton) return;
    const session = getPatientSession();
    const appointments = getPatientAppointments();
    if (!session || !appointments) return;
    const appointment = appointments.find((item) => item.id === cancelButton.dataset.appointmentId && item.patientEmail === session.email);
    if (!appointment || appointment.status === "Cancelled") return;
    if (!window.confirm("Cancel this appointment?")) return;
    appointment.status = "Cancelled";
    try {
      setPatientAppointments(appointments);
      renderPatientAppointments(session);
    } catch {
      window.alert("The appointment could not be cancelled. Check your browser storage and try again.");
    }
  });
}

const bookingPage = document.querySelector("#booking-page");
if (bookingPage) {
  const session = getPatientSession();
  if (!session) {
    window.location.replace("patient-login.html");
  } else {
    bookingPage.hidden = false;
    const nameElement = document.querySelector("#booking-patient-name");
    if (nameElement) nameElement.textContent = session.name || session.email;

    const appointmentForm = document.querySelector("#appointment-form");
    const dateInput = document.querySelector("#appointment-date");
    const timeSlots = document.querySelector("#time-slots");
    const slotOptions = document.querySelector("#time-slot-options");
    const bookingFeedback = document.querySelector("#booking-feedback");
    const confirmation = document.querySelector("#booking-confirmation");
    let selectedDoctorId = "";
    dateInput.min = getTodayDateValue();
    const firstAvailableDate = new Date();
    firstAvailableDate.setDate(firstAvailableDate.getDate() + 1);
    dateInput.value = `${firstAvailableDate.getFullYear()}-${String(firstAvailableDate.getMonth() + 1).padStart(2, "0")}-${String(firstAvailableDate.getDate()).padStart(2, "0")}`;

    function renderAvailableSlots() {
      slotOptions.replaceChildren();
      const date = dateInput.value;
      if (!selectedDoctorId || !date) {
        timeSlots.disabled = true;
        const hint = document.createElement("p");
        hint.className = "slot-hint";
        hint.textContent = "Choose a doctor and date to view open times.";
        slotOptions.append(hint);
        return;
      }

      const appointments = getPatientAppointments();
      if (!appointments) {
        timeSlots.disabled = true;
        const hint = document.createElement("p");
        hint.className = "slot-hint";
        hint.textContent = "Appointment availability could not be loaded. Check your browser storage.";
        slotOptions.append(hint);
        return;
      }
      const bookedSlots = new Set(appointments
        .filter((appointment) => appointment.doctorId === selectedDoctorId && appointment.date === date && appointment.status !== "Cancelled")
        .map((appointment) => appointment.time));
      const currentTime = new Date();
      const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
      const availableSlots = appointmentTimeSlots.filter((slot) => {
        if (bookedSlots.has(slot)) return false;
        if (date !== getTodayDateValue()) return true;
        const [clock, period] = slot.split(" ");
        let [hours, minutes] = clock.split(":").map(Number);
        if (period === "PM" && hours !== 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0;
        return hours * 60 + minutes > currentMinutes;
      });
      timeSlots.disabled = availableSlots.length === 0;
      if (!availableSlots.length) {
        const hint = document.createElement("p");
        hint.className = "slot-hint";
        hint.textContent = "All appointments for this doctor are booked on this date. Please choose another date.";
        slotOptions.append(hint);
        return;
      }

      availableSlots.forEach((slot, index) => {
        const label = document.createElement("label");
        label.className = "time-slot";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "time";
        input.value = slot;
        input.required = true;
        if (index === 0) input.checked = false;
        const text = document.createElement("span");
        text.textContent = slot;
        label.append(input, text);
        slotOptions.append(label);
      });
    }

    document.querySelectorAll(".booking-doctor").forEach((doctorButton) => {
      doctorButton.addEventListener("click", () => {
        selectedDoctorId = doctorButton.dataset.doctorId;
        document.querySelectorAll(".booking-doctor").forEach((card) => {
          const isSelected = card === doctorButton;
          card.classList.toggle("is-selected", isSelected);
          card.setAttribute("aria-pressed", String(isSelected));
        });
        dateInput.disabled = false;
        setPatientFeedback(document.querySelector("#doctor-feedback"), "", false);
        renderAvailableSlots();
      });
    });

    dateInput.addEventListener("change", renderAvailableSlots);
    appointmentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const doctor = appointmentDoctors[selectedDoctorId];
      const selectedTime = appointmentForm.querySelector('input[name="time"]:checked');
      const reason = appointmentForm.elements.reason.value.trim();
      if (!doctor) {
        setPatientFeedback(bookingFeedback, "Please choose a doctor before continuing.", true);
        document.querySelector("#booking-doctors").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (!dateInput.value || dateInput.value < getTodayDateValue()) {
        setPatientFeedback(bookingFeedback, "Please choose a valid appointment date.", true);
        dateInput.focus();
        return;
      }
      if (!selectedTime) {
        setPatientFeedback(bookingFeedback, "Please select an available time slot.", true);
        timeSlots.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (reason.length < 3) {
        setPatientFeedback(bookingFeedback, "Please add a short reason for your consultation.", true);
        appointmentForm.elements.reason.focus();
        return;
      }

      const appointments = getPatientAppointments();
      if (!appointments) {
        setPatientFeedback(bookingFeedback, "Appointment data could not be read from this browser. Check your storage settings and try again.", true);
        return;
      }
      const slotTaken = appointments.some((appointment) =>
        appointment.doctorId === selectedDoctorId &&
        appointment.date === dateInput.value &&
        appointment.time === selectedTime.value &&
        appointment.status !== "Cancelled"
      );
      if (slotTaken) {
        setPatientFeedback(bookingFeedback, "That time was just booked. Please choose another available slot.", true);
        renderAvailableSlots();
        return;
      }

      const appointment = {
        id: `appt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        doctorId: selectedDoctorId,
        doctorName: doctor.name,
        specialty: doctor.specialty,
        qualification: doctor.qualification,
        consultationFee: doctor.fee,
        date: dateInput.value,
        time: selectedTime.value,
        reason,
        patient: { name: session.name || session.email, email: session.email },
        patientName: session.name || session.email,
        patientEmail: session.email,
        status: "Pending",
        createdAt: new Date().toISOString()
      };
      try {
        setPatientAppointments([...appointments, appointment]);
        const confirmationDetails = document.querySelector("#confirmation-details");
        confirmationDetails.textContent = `${doctor.name} · ${formatAppointmentDate(appointment.date)} at ${appointment.time}`;
        confirmation.hidden = false;
        setPatientFeedback(bookingFeedback, "", false);
        confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        setPatientFeedback(bookingFeedback, "Your appointment could not be saved. Check your browser storage and try again.", true);
      }
    });
  }
}

const registrationNotice = document.querySelector("#registration-notice");
if (registrationNotice && new URLSearchParams(window.location.search).has("registered")) {
  registrationNotice.textContent = "Account created. Sign in with your new patient details.";
  registrationNotice.hidden = false;
}

document.querySelectorAll(".auth-year").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const staffLoginForm = document.querySelector("#staff-login-form");
if (staffLoginForm) {
  staffLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const employeeIdInput = staffLoginForm.elements.employeeId;
    const emailInput = staffLoginForm.elements.email;
    const passwordInput = staffLoginForm.elements.password;
    const feedback = document.querySelector("#staff-login-feedback");
    const employeeId = employeeIdInput.value.trim().toUpperCase();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const account = authorizedStaffAccounts.find((staff) =>
      staff.employeeId === employeeId &&
      staff.email === email &&
      staff.password === password
    );

    if (!employeeIdInput.value.trim() || !emailInput.validity.valid || !password || !account) {
      setStaffFeedback(feedback, "Access Denied – Authorized Staff Only", true);
      return;
    }

    try {
      const session = JSON.stringify({
        employeeId: account.employeeId,
        email: account.email,
        name: account.name,
        designation: account.designation,
        role: account.role,
        hospital: account.hospital
      });
      if (staffLoginForm.elements.remember.checked) {
        localStorage.setItem(staffSessionKey, session);
        sessionStorage.removeItem(staffSessionKey);
      } else {
        sessionStorage.setItem(staffSessionKey, session);
        localStorage.removeItem(staffSessionKey);
      }
      window.location.href = "staff-dashboard.html";
    } catch {
      setStaffFeedback(feedback, "Staff sign-in could not be saved in this browser. Check storage settings and try again.", true);
    }
  });
}

const staffDashboard = document.querySelector("#staff-dashboard");
if (staffDashboard) {
  const staffSession = getStaffSession();
  if (!staffSession) {
    window.location.replace("staff-login.html");
  } else {
    staffDashboard.hidden = false;
    const profileValues = {
      "#staff-header-name": staffSession.name,
      "#staff-header-role": staffSession.designation,
      "#staff-avatar": staffSession.name.charAt(0).toUpperCase(),
      "#staff-name": staffSession.name,
      "#staff-profile-name": staffSession.name,
      "#staff-profile-id": staffSession.employeeId,
      "#staff-designation": staffSession.designation,
      "#staff-hospital": staffSession.hospital,
      "#staff-role-chip": staffSession.role.replace("-", " ").toUpperCase()
    };
    Object.entries(profileValues).forEach(([selector, value]) => {
      const element = document.querySelector(selector);
      if (element) element.textContent = value;
    });

    const isAdministrator = staffSession.role === "administrator";
    document.querySelector("#staff-feature-title").textContent = isAdministrator ? "Hospital operations" : "Front desk coordination";
    document.querySelector("#staff-feature-description").textContent = isAdministrator
      ? "Review clinic-wide appointment activity and authorized personnel."
      : "Review patient appointment requests and coordinate the next steps in care.";
    document.querySelector("#staff-welcome-role").textContent = isAdministrator
      ? "Your administration workspace is ready."
      : "Your front desk workspace is ready.";

    if (isAdministrator) {
      const adminSection = document.querySelector("#admin-staff-section");
      adminSection.hidden = false;
      const directory = document.querySelector("#staff-directory-list");
      authorizedStaffAccounts.forEach((staff) => {
        const row = document.createElement("article");
        row.className = "staff-directory-row";
        const identity = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = staff.name;
        const email = document.createElement("span");
        email.textContent = staff.email;
        identity.append(name, email);
        const role = document.createElement("span");
        role.className = "staff-directory-role";
        role.textContent = staff.designation;
        const employeeId = document.createElement("strong");
        employeeId.className = "staff-directory-id";
        employeeId.textContent = staff.employeeId;
        row.append(identity, role, employeeId);
        directory.append(row);
      });
    }

    renderStaffAppointments();
  }
}

function renderStaffAppointments() {
  const list = document.querySelector("#staff-appointments-list");
  if (!list) return;
  const appointments = getPatientAppointments();
  if (!appointments) {
    setStaffFeedback(document.querySelector("#staff-data-feedback"), "Appointment data could not be loaded from this browser.", true);
    return;
  }

  const upcoming = appointments
    .filter((appointment) => appointment.date >= getTodayDateValue())
    .sort((first, second) => `${first.date} ${first.time}`.localeCompare(`${second.date} ${second.time}`));
  const pendingCount = upcoming.filter((appointment) => appointment.status === "Pending").length;
  const confirmedCount = upcoming.filter((appointment) => appointment.status === "Confirmed").length;
  document.querySelector("#staff-upcoming-count").textContent = String(upcoming.filter((appointment) => appointment.status !== "Cancelled").length);
  document.querySelector("#staff-pending-count").textContent = String(pendingCount);
  document.querySelector("#staff-confirmed-count").textContent = String(confirmedCount);
  list.replaceChildren();

  if (!upcoming.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "staff-empty-state";
    emptyState.textContent = "There are no upcoming appointments to review.";
    list.append(emptyState);
    return;
  }

  upcoming.forEach((appointment) => {
    const row = document.createElement("article");
    row.className = "staff-appointment-row";
    const patient = document.createElement("div");
    patient.className = "staff-appointment-patient";
    const patientName = document.createElement("strong");
    patientName.textContent = appointment.patientName || "Patient";
    const patientEmail = document.createElement("span");
    patientEmail.textContent = appointment.patientEmail || "";
    patient.append(patientName, patientEmail);
    const appointmentInfo = document.createElement("div");
    appointmentInfo.className = "staff-appointment-info";
    const doctor = document.createElement("strong");
    doctor.textContent = appointment.doctorName || "MediCare doctor";
    const time = document.createElement("span");
    time.textContent = `${formatAppointmentDate(appointment.date)} · ${appointment.time}`;
    appointmentInfo.append(doctor, time);
    const statusName = ["Pending", "Confirmed", "Cancelled"].includes(appointment.status) ? appointment.status : "Pending";
    const status = document.createElement("span");
    status.className = `status-badge status-${statusName.toLowerCase()}`;
    status.textContent = statusName;
    const actions = document.createElement("div");
    actions.className = "staff-appointment-actions";
    if (statusName === "Pending") {
      const confirmButton = document.createElement("button");
      confirmButton.type = "button";
      confirmButton.className = "staff-action-button staff-confirm-button";
      confirmButton.dataset.staffAction = "confirm";
      confirmButton.dataset.appointmentId = appointment.id;
      confirmButton.textContent = "Confirm";
      actions.append(confirmButton);
    }
    if (statusName !== "Cancelled") {
      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "staff-action-button staff-cancel-button";
      cancelButton.dataset.staffAction = "cancel";
      cancelButton.dataset.appointmentId = appointment.id;
      cancelButton.textContent = "Cancel";
      actions.append(cancelButton);
    }
    row.append(patient, appointmentInfo, status, actions);
    list.append(row);
  });
}

const staffAppointmentsList = document.querySelector("#staff-appointments-list");
if (staffAppointmentsList) {
  staffAppointmentsList.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-staff-action]");
    if (!actionButton) return;
    const staffSession = getStaffSession();
    const appointments = getPatientAppointments();
    if (!staffSession || !appointments) return;
    const appointment = appointments.find((item) => item.id === actionButton.dataset.appointmentId);
    if (!appointment) return;
    const action = actionButton.dataset.staffAction;
    if (action === "confirm" && appointment.status !== "Pending") return;
    if (action === "cancel" && appointment.status === "Cancelled") return;
    if (action === "cancel" && !window.confirm("Cancel this patient appointment?")) return;
    appointment.status = action === "confirm" ? "Confirmed" : "Cancelled";
    try {
      setPatientAppointments(appointments);
      setStaffFeedback(document.querySelector("#staff-data-feedback"), "", false);
      renderStaffAppointments();
    } catch {
      setStaffFeedback(document.querySelector("#staff-data-feedback"), "The appointment could not be updated. Check browser storage and try again.", true);
    }
  });
}

const staffLogout = document.querySelector("#staff-logout");
if (staffLogout) {
  staffLogout.addEventListener("click", () => {
    sessionStorage.removeItem(staffSessionKey);
    localStorage.removeItem(staffSessionKey);
    window.location.href = "staff-login.html";
  });
}
