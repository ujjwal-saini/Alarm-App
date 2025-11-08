const mongoose=require("../connections/alarm")

const alarmSchema= new mongoose.Schema({
userId: { type: String, required: true },
    alarms: [
        {
            day: Number,
            hour: Number,
            minute: Number,
            ampm: String,
            SetTime: Number
        }
    ]
})

module.exports = mongoose.model("alarm", alarmSchema);