import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Register.css";
import { FaLandmark, FaUserPlus } from "react-icons/fa";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    dob: "",
    contact: "",
    age: "",
    gender: "",
    accountType: "",
    balance: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Automatic Age Calculation
  const calculateAge = (dob) => {
    if (!dob) return "";

    const birthDate = new Date(`${dob}T00:00:00`);
    const today = new Date();

    if (birthDate > today) return "";

    let age = today.getFullYear() - birthDate.getFullYear();

    if (
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() &&
        today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "dob") {
      setFormData((prev) => ({
        ...prev,
        dob: value,
        age: calculateAge(value),
      }));
      return;
    }

    if (name === "contact") {
      setFormData((prev) => ({
        ...prev,
        contact: value.replace(/\D/g, "").slice(0, 10),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(formData.contact)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!formData.age || formData.age < 18) {
      setError("You must be at least 18 years old.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (Number(formData.balance) < 0) {
      setError("Opening balance cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      const accountNumber = 1000000000 + Math.floor(Math.random() * 9000000000);

      const accountData = {
        accno: accountNumber,
        password: formData.password,
        dob: formData.dob,
        contact: Number(formData.contact),
        age: Number(formData.age),
        gender: formData.gender,
        accountType: formData.accountType,
        balance: Number(formData.balance),
        tlist: [],
      };

      const response = await axios.post(
        "https://bank-management-system-qdae.onrender.com/api/bank/create",
        accountData,
      );

      alert(
        `Account created successfully!\nAccount Number: ${response.data.accno}\nPlease remember your password.`,
      );

      navigate("/login");
    } catch (err) {
      console.error("Registration Error:", err);

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
              "Unable to create account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <FaLandmark className="register-logo" />
          <h2>Create Your Bank Account</h2>
          <p>Fill in your details to open a new account.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="register-grid">
            <div className="register-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                max={new Date().toLocaleDateString("en-CA")}
                required
              />
            </div>

            <div className="register-group">
              <label>Indian Mobile Number</label>
              <input
                type="tel"
                name="contact"
                placeholder="Enter 10-digit mobile number"
                value={formData.contact}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                inputMode="numeric"
                required
              />
            </div>

            <div className="register-group">
              <label>Age (Auto Calculated)</label>
              <input
                type="number"
                value={formData.age}
                placeholder="Automatically calculated"
                readOnly
                required
              />
            </div>

            <div className="register-group">
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="register-group">
              <label>Account Type</label>
              <select
                name="accountType"
                value={formData.accountType}
                onChange={handleChange}
                required
              >
                <option value="">Select account type</option>
                <option value="Saving">Saving</option>
                <option value="Current">Current</option>
              </select>
            </div>

            <div className="register-group">
              <label>Opening Balance (₹)</label>
              <input
                type="number"
                name="balance"
                min="0"
                step="0.01"
                placeholder="Enter opening balance"
                value={formData.balance}
                onChange={handleChange}
                required
              />
            </div>

            <div className="register-group">
              <label>Create Password</label>
              <input
                type="password"
                name="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="register-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {error && <p className="register-error">{error}</p>}

          <button type="submit" className="register-button" disabled={loading}>
            <FaUserPlus />
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <p className="register-login">
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
