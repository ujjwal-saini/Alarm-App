const express = require("express");
const app = express();
const path = require("path");

app.use(express.json());
app.use("/static", express.static("public"));
require("./connections/alarm");

const alarmCollection = require("./model/alarm");


app.get(["/alarm", "/"], (req, res) => {
    res.sendFile(path.join(__dirname, "/public/alarm.html"));
})
app.get("/getAlarms", async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) {
            return res.status(400).json({ error: "UserId required" });
        }

        const currentTime = Date.now();
        const data = await alarmCollection.findOne({ userId });

        if (!data) return res.json([]);

        const upcoming = data.alarms.filter(item => item.SetTime >= currentTime)
        .sort((a, b) => a.SetTime - b.SetTime);
       

        const old = data.alarms.filter(item => item.SetTime < currentTime)
            .sort((a, b) => a.SetTime - b.SetTime);

        res.json([...upcoming, ...old]);
    } catch (error) {
        console.log("Fetch error:", error);
        res.status(500).json({ error: "Something went wrong" });
    }
});


app.post("/setAlarmbtn", async (req, res) => {
    try {
        let { day, hour, minute, ampm, userId } = req.body;

        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }
        // SetTime calculate karna
        const now = new Date();

        const alarmDate = new Date();

        const currentDay = now.getDay();

        const AlarmdayTime = (day - currentDay + 7) % 7;


        alarmDate.setDate(now.getDate() + AlarmdayTime);
        alarmDate.setHours(hour);
        alarmDate.setMinutes(minute);
        alarmDate.setSeconds(0);
        alarmDate.setMilliseconds(0);

        console.log("curent time",now.getTime());
console.log("set time in alarmdate:",alarmDate.getTime());

        const newAlarm = { day, hour, minute, ampm, SetTime: alarmDate.getTime() };

        // Check agar user already exist karta hai
        let userAlarms = await alarmCollection.findOne({ userId });

        if (!userAlarms) {
            // Naya user create karo
            userAlarms = new alarmCollection({
                userId,
                alarms: [newAlarm]
            });
        } else {
            // Check duplicate
     const exists = userAlarms.alarms.some(a => a.day === day && a.hour === hour &&a.minute === minute && a.ampm === ampm);
            if (exists) {
                return res.status(400).json({ message: "This alarm already exists" });
            }
            // Push new alarm
            userAlarms.alarms.push(newAlarm);
        }

        await userAlarms.save();
        res.json({ message: "Alarm set successfully", newAlarm});

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error setting alarm" });
    }
});



app.delete("/deleteAlarm/:userId/:alarmId", async (req, res) => {
    const { userId, alarmId } = req.params;

    try {
        const result = await alarmCollection.updateOne({ userId: userId },
             { $pull: { alarms: { _id: alarmId } } }
        );

        if (result.modifiedCount > 0) {
            res.status(200).json({ message: "Alarm delete successfulll" });
        } else {
            res.status(404).json({ message: "Alarm not found" });
        }
    } catch (err) {
        res.status(500).json({ message: "Delete error", error: err });
    }
});

app.listen(2100, () => {
    console.log("server start 2100 port");
})