const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const saveFile = require("../utils/storeFile");
const { sendOtp, verifyOtp } = require("../utils/otp");

// REGISTER
exports.registerUser = async (req, res) => {
  // Files abhi sirf memory mein hain (validation pass hone ke baad hi upload hongi), isliye cleanup ki zaroorat nahi
  const removeUploadedFiles = () => {};

  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      ngoName,
      registrationNumber,
      address,
    } = req.body;

    // Sirf donor ya ngo public register kar sakte hain
    if (!["donor", "ngo"].includes(role)) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Invalid role" });
    }

    // Donor ke liye files ki zaroorat nahi
    if (role !== "ngo") {
      removeUploadedFiles();
    }

    if (!name || name.trim().length < 3) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Name must be at least 3 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (!password || password.length < 6) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phone || !phoneRegex.test(phone)) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Please enter a valid phone number (10-11 digits)" });
    }

    if (role === "ngo" && (!ngoName || ngoName.trim().length < 3)) {
      removeUploadedFiles();
      return res.status(400).json({ message: "NGO name is required" });
    }

    if (role === "ngo" && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ message: "Please upload at least one verification document" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      removeUploadedFiles();
      return res.status(400).json({ message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const documents =
      role === "ngo"
        ? await Promise.all(
            (req.files || []).map(async (file) => ({
              originalName: file.originalname,
              fileName: await saveFile(file), // Cloudinary link (ya local filename)
            }))
          )
        : [];

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role,
      ngoName: role === "ngo" ? ngoName : undefined,
      registrationNumber: role === "ngo" ? registrationNumber : undefined,
      address: role === "ngo" ? address : undefined,
      documents,
      isVerified: false,
    });

    await newUser.save();

    try {
      await sendOtp(newUser);
    } catch (e) {
      console.error("OTP EMAIL ERROR:", e.message);
    }

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        verificationStatus: newUser.verificationStatus,
      },
    });
  } catch (error) {
    removeUploadedFiles();
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// LOGIN
exports.loginUser = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim();
    const password = String(req.body?.password || "");

    // Check if user exists (case-insensitive email)
    const user = await User.findOne({ email }).collation({ locale: "en", strength: 2 });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.isVerified === false) {
      return res.status(403).json({
        message: "Please verify your email first",
        needsOtp: true,
        email: user.email,
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update logged-in user's profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, phone, address, ngoName, registrationNumber } = req.body;
        if (req.body.city !== undefined) user.city = req.body.city;
        const { photo } = req.body;
    if (photo !== undefined) {
      if (photo && (!/^data:image\/(jpeg|png);base64,/.test(photo) || photo.length > 90000)) {
        return res.status(400).json({ message: "Please choose a smaller JPG or PNG image" });
      }
      user.photo = photo;
      city: user.city,
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (ngoName) user.ngoName = ngoName;
    if (registrationNumber) user.registrationNumber = registrationNumber;

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        ngoName: user.ngoName,
        registrationNumber: user.registrationNumber,
        address: user.address,
        verificationStatus: user.verificationStatus,
        photo: user.photo,
        city: user.city,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get logged-in user's own profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -otpHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Verify OTP
exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    const ok = await verifyOtp(User, email, code);
    if (!ok) return res.status(400).json({ message: "Invalid or expired code" });
    res.json({ message: "Email verified" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Resend OTP
exports.resendOtp = async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email), isVerified: false });
    if (user) await sendOtp(user);
    res.json({ message: "Code Sent" });
  } catch (error) {
    res.status(500).json({ message: "Couldn't send email" });
  }
};
        
