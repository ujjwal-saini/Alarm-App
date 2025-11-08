const setAlarmbtn = document.querySelector(".setAlarmbtn");
const dayInput = document.querySelector(".dayInput");
const hourInput = document.querySelector(".hourInput");
const minuteInput = document.querySelector(".minuteInput");
const showallAlarm = document.querySelector(".showallAlarm");
const ampmInput = document.querySelector(".ampmInput");

const TimeRunning = {};


if (!localStorage.getItem("userId")) {
    localStorage.setItem("userId", "user_" + Date.now() + "_" + Math.floor(Math.random() * 100000));
}

const userId = localStorage.getItem("userId");
console.log("This tab's unique ID:", userId);




setAlarmbtn.addEventListener("click", async () => {
    let day = parseInt(dayInput.value);
    let hour = parseInt(hourInput.value);
    let minute = parseInt(minuteInput.value);
    let ampm = ampmInput.value;
    if (isNaN(hour) || isNaN(minute)) {
        alert("Please enter valid numbers.");
        return;
    }
    if (day < 0 || day > 7 ||hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    alert("Day: 0-7, Hour: 0-23, Minute: 0-59 required:");
    return; }

    if (ampm === "PM" && hour < 12){ hour += 12; }
   if (ampm === "AM" && hour === 12){ hour = 0; }

    const res = await fetch("/setAlarmbtn", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({ day, hour, minute, ampm ,userId })
    });

    const result = await res.json();

    if (res.ok) {
        alert("Alarm Set succesful ");
        autoFillInput();
        alarmUiSet(result.newAlarm);
        location.reload();
        setAlarmTimeout(result.newAlarm);
    } else {
        alert(result.message);
    }
});

function autoFillInput() {
    const now = new Date();

    dayInput.value = now.getDay();
    let currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    if (currentHour >= 12) {
        ampmInput.value = "PM";
    } else {
        ampmInput.value = "AM";
        if (currentHour === 0) currentHour = 12;
    }

    hourInput.value = currentHour;
    minuteInput.value = currentMinute;
}


// alarm ka time chal ra
function setAlarmTimeout(alarm) {
    let milliseconds = alarm.SetTime - Date.now();
    if (milliseconds <= 0) {
        // Agar alarm ka time past me hai to usko next week adjust karna ka
        milliseconds += 7 * 24 * 60 * 60 * 1000; // 7 din milliseconds me
    }

    const TimeRun = setTimeout(async () => {

        alert("Alarm is ringing!");

        await fetch(`/deleteAlarm/${userId}/${alarm._id}`, {
            method: "DELETE"
        });
console.log("timme runing inside:");
        document.getElementById(alarm._id)?.remove();
    }, milliseconds);

    console.log("Milliseconds left:", milliseconds);
console.log("Seconds left:", milliseconds / 1000);
    console.log("time run:",TimeRun);
    TimeRunning[alarm._id] = TimeRun;
}




// time ka fomrat ma convert kara
function ConvertTimeformat(value) {
    return value < 10 ? `0${value}` : value;
}


function alarmUiSet(alarm) {
    const div = document.createElement("div");
    div.id = alarm._id;
    div.classList.add("alarm-entry");

    const dayspan = document.createElement("span");
    let daysarray = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

    dayspan.innerText = `${daysarray[alarm.day]} `;

    const hrspan = document.createElement("span");
    hrspan.innerText = `${ConvertTimeformat(alarm.hour)}:`;

    const minutespan = document.createElement("span");
    minutespan.innerText = `${ConvertTimeformat(alarm.minute)}`;

    const ampmspan = document.createElement("span");
    ampmspan.innerText = `${alarm.ampm}`;

    const now = new Date().getTime();
    const alarmTime = alarm.SetTime; // Milliseconds from backend
    let diff = alarmTime - now;

    if (diff < 0) {
        // next week ka alarm ke liye + 7 din add kar rahe
        diff += 7 * 24 * 60 * 60 * 1000;
    }

    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= diffDays * (1000 * 60 * 60 * 24);

    const diffHours = Math.floor(diff / (1000 * 60 * 60));
    diff -= diffHours * (1000 * 60 * 60);

    const diffMinutes = Math.floor(diff / (1000 * 60));

    const ringAlarmInfo = document.createElement("span");
    ringAlarmInfo.classList = "ringAlarmInfo";

    ringAlarmInfo.innerText = ` ${diffDays} days ${diffHours} hrs ${diffMinutes} mins left ~ `;

    const deletespan = document.createElement("button");
    deletespan.innerText = "DELETE";

    deletespan.addEventListener("click", async () => {

        clearTimeout(TimeRunning[alarm._id]);

        const delRes = await fetch(`/deleteAlarm/${userId}/${alarm._id}`, {
            method: "DELETE"
        });
        if (delRes.ok) {
            alert("Alarm deleted.");
            div.remove();
        } else {
            alert("Fail to delete alarm.");
        }
    });

    div.append(dayspan, hrspan, minutespan, ampmspan, ringAlarmInfo, deletespan);
    showallAlarm.append(div);
}



// refresh pa ya dubra server on karka data base sa sara alarmset  data lavga
async function loadAlarms() {
    const res = await fetch(`/getAlarms?userId=${userId}`);
    const alarms = await res.json();

    showallAlarm.innerHTML = "";
    const now = new Date();

    dayInput.value = now.getDay();
    hours = now.getHours();
    minutes = now.getMinutes();

    ampm = "AM";
    if (hours >= 12) {
        ampm = "PM";
        if (hours > 12) hours -= 12;
    }
    if (hours === 0) hours = 12;

    hourInput.value = ConvertTimeformat(hours);
    minuteInput.value = ConvertTimeformat(minutes);
    ampmInput.value = ampm;

    alarms.forEach(alarm => {
        alarmUiSet(alarm);
        setAlarmTimeout(alarm);
    });

}

loadAlarms();