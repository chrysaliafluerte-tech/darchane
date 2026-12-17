import { Temple, DarshanSlot, Booking, User } from "../models/Schema.js";

export const getTemples = async (req, res) => {
  try {
    const temples = await Temple.find().sort({ createdAt: -1 });
    res.json(temples);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createTemple = async (req, res) => {
  try {
    const temple = await Temple.create({
      ...req.body,
      organizerId: req.user._id
    });
    res.status(201).json(temple);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateTemple = async (req, res) => {
  try {
    const updated = await Temple.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ message: "Temple not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getSlots = async (req, res) => {
  try {
    const filter = req.query.templeId ? { templeId: req.query.templeId } : {};
    const slots = await DarshanSlot.find(filter)
      .populate("templeId", "templeName location")
      .sort({ date: 1 });
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createSlot = async (req, res) => {
  try {
    const slot = await DarshanSlot.create(req.body);
    res.status(201).json(slot);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const createBooking = async (req, res) => {
  try {
    const {
      templeId,
      slotId,
      darshanType = "Normal",
      ticketsCount = 1,
      donationAmount = 0
    } = req.body;

    const qty = Number(ticketsCount);
    const donation = Number(donationAmount) || 0;

    const slot = await DarshanSlot.findById(slotId);
    if (!slot) {
      return res.status(404).json({ message: "Darshan slot not found" });
    }
    if (slot.availableSeats < qty) {
      return res.status(400).json({ message: "Not enough available seats in this slot" });
    }

    const unitPrice = darshanType === "VIP" ? Number(slot.vipPrice || 0) : Number(slot.normalPrice || 0);
    const totalAmount = unitPrice * qty + donation;

    slot.availableSeats -= qty;
    await slot.save();

    const booking = await Booking.create({
      userId: req.user._id,
      templeId: templeId || slot.templeId,
      slotId,
      darshanType,
      ticketsCount: qty,
      totalAmount,
      donationAmount: donation
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate("templeId", "templeName location")
      .populate("slotId", "darshanName date startTime endTime")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (booking.status !== "Cancelled") {
      booking.status = "Cancelled";
      await booking.save();
      const slot = await DarshanSlot.findById(booking.slotId);
      if (slot) {
        slot.availableSeats += Number(booking.ticketsCount || 1);
        await slot.save();
      }
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrganizerStats = async (req, res) => {
  try {
    const temples = await Temple.find({ organizerId: req.user._id });
    const templeIds = temples.map((t) => t._id);
    const [slots, bookings] = await Promise.all([
      DarshanSlot.find({ templeId: { $in: templeIds } }),
      Booking.find({ templeId: { $in: templeIds } })
        .populate("userId", "name email")
        .populate("slotId", "darshanName date startTime")
    ]);
    res.json({
      templesCount: temples.length,
      darshansCount: slots.length,
      bookingsCount: bookings.length,
      temples,
      slots,
      bookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAdminDashboard = async (req, res) => {
  try {
    const [usersCount, organizersCount, templesCount, darshansCount, bookingsCount] =
      await Promise.all([
        User.countDocuments({ role: "devotee" }),
        User.countDocuments({ role: "organizer" }),
        Temple.countDocuments(),
        DarshanSlot.countDocuments(),
        Booking.countDocuments()
      ]);
    res.json({
      usersCount,
      organizersCount,
      templesCount,
      darshansCount,
      bookingsCount
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
