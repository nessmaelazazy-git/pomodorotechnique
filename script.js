// ربط عناصر الـ HTML مع JavaScript
const startEl = document.getElementById("start");
const stopEl = document.getElementById("stop");
const resetEl = document.getElementById("break");
const restartEl = document.getElementById("restart");
const timerEl = document.getElementById("timer");
const workTimeEl = document.getElementById("work-time");
const breakTimeEl = document.getElementById("break-time");
const alarmSound = document.getElementById("alarm-sound");

const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task");
const taskList = document.getElementById("task-list");

let interval;
let timeLeft = 1500; // الوقت الافتراضي للجلسة الأولى (25 دقيقة)

// استعادة القيم المحفوظة في Local Storage 
if (localStorage.getItem("workTime")) {
    workTimeEl.value = localStorage.getItem("workTime");
}
if (localStorage.getItem("breakTime")) {
    breakTimeEl.value = localStorage.getItem("breakTime");
}
if (localStorage.getItem("timeLeft")) {
    timeLeft = parseInt(localStorage.getItem("timeLeft"));
    updateTimer();
}
if (localStorage.getItem("tasks")) {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));
    savedTasks.forEach(task => addTaskToList(task.text, task.completed));
}

// دالة لتحديث عرض المؤقت
function updateTimer() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;
    let formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;

    timerEl.innerHTML = formattedTime;
    localStorage.setItem("timeLeft", timeLeft); // حفظ الوقت المتبقي في Local Storage
}

// دالة بدء المؤقت
function startTimer() {
    let workTime = parseInt(workTimeEl.value) * 60; // تحويل الدقائق إلى ثواني
    let breakTime = parseInt(breakTimeEl.value) * 60;
    timeLeft = workTime;
    localStorage.setItem("workTime", workTimeEl.value); // حفظ وقت العمل في Local Storage
    localStorage.setItem("breakTime", breakTimeEl.value); // حفظ وقت الاستراحة في Local Storage

    interval = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft === 0) {
            clearInterval(interval);
            alert("Time's up! Take a break.");
            alarmSound.play(); // تشغيل الصوت عند انتهاء الوقت
            timeLeft = breakTime;
            updateTimer();

            // إضافة تأثير نبض بعد انتهاء الوقت
            timerEl.classList.add('pulse');
            setTimeout(() => timerEl.classList.remove('pulse'), 2000);
        }
    }, 1000);
}

// دالة لإيقاف المؤقت
function stopTimer() {
    clearInterval(interval);
}

// دالة الاستراحة
function breakTimer() {
    clearInterval(interval);
    timeLeft = parseInt(breakTimeEl.value) * 60; // وقت الاستراحة المدخل
    updateTimer();
}

// دالة إعادة التشغيل
function restartTimer() {
    clearInterval(interval); // أوقف أي مؤقت شغال
    timeLeft = 1500; // إعادة تعيين الوقت إلى 25 دقيقة (1500 ثانية)
    updateTimer(); // تحديث عرض المؤقت
    
}

// إضافة الأحداث للأزرار
startEl.addEventListener("click", startTimer);
stopEl.addEventListener("click", stopTimer);
resetEl.addEventListener("click", breakTimer);
restartEl.addEventListener("click", restartTimer);

// حفظ الوقت المتبقي قبل مغادرة الصفحة
window.addEventListener("beforeunload", () => {
    localStorage.setItem("timeLeft", timeLeft);
});

// دالة لإضافة المهام
function addTaskToList(taskText, completed = false) {
    const li = document.createElement("li");
    li.textContent = taskText;
    if (completed) {
        li.classList.add("completed");
    }

    // إضافة أزرار "Complete" و "Delete"
    const taskButtons = document.createElement("div");
    taskButtons.classList.add("task-buttons");

    const completeBtn = document.createElement("button");
    completeBtn.textContent = "Complete";
    completeBtn.addEventListener("click", () => {
        li.classList.toggle("completed");
        saveTasks(); // حفظ التعديلات
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
        li.remove();
        saveTasks(); // حفظ التعديلات بعد الحذف
    });

    taskButtons.appendChild(completeBtn);
    taskButtons.appendChild(deleteBtn);
    li.appendChild(taskButtons);
    taskList.appendChild(li);
}

// دالة لحفظ المهام في Local Storage
function saveTasks() {
    const tasks = [];
    taskList.querySelectorAll("li").forEach(task => {
        tasks.push({
            text: task.firstChild.textContent,
            completed: task.classList.contains("completed"),
        });
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// إضافة مهمة جديدة عند الضغط على زر "Add Task"
addTaskBtn.addEventListener("click", () => {
    const taskText = taskInput.value.trim();
    if (taskText !== "") {
        addTaskToList(taskText);
        saveTasks(); // حفظ المهام بعد إضافة المهمة الجديدة
        taskInput.value = ""; // تصفير حقل الإدخال
    }
});