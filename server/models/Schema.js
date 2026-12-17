import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    role: { type: String, enum: ["devotee", "organizer", "admin"], default: "devotee" }
  },
  { timestamps: true }
);

const templeSchema = new mongoose.Schema(
  {
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    templeName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    darshanStartTime: { type: String, default: "06:00 AM" },
    darshanEndTime: { type: String, default: "09:00 PM" }
  },
  { timestamps: true }
);

const darshanSlotSchema = new mongoose.Schema(
  {
    templeId: { type: mongoose.Schema.Types.ObjectId, ref: "Temple", required: true },
    darshanName: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    availableSeats: { type: Number, required: true, default: 100 },
    normalPrice: { type: Number, required: true, default: 0 },
    vipPrice: { type: Number, default: 0 },
    description: { type: String, default: "" }
  },
  { timestamps: true }
);

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    templeId: { type: mongoose.Schema.Types.ObjectId, ref: "Temple", required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: "DarshanSlot", required: true },
    darshanType: { type: String, enum: ["Normal", "VIP"], default: "Normal" },
    ticketsCount: { type: Number, required: true, default: 1 },
    totalAmount: { type: Number, required: true, default: 0 },
    donationAmount: { type: Number, default: 0 },
    bookingDate: { type: Date, default: Date.now },
    status: { type: String, enum: ["Confirmed", "Cancelled"], default: "Confirmed" }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Temple = mongoose.model("Temple", templeSchema);
export const DarshanSlot = mongoose.model("DarshanSlot", darshanSlotSchema);
export const Booking = mongoose.model("Booking", bookingSchema);
