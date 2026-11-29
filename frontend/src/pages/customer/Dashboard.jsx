import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Dashboard.css";

import {
  FaLandmark,
  FaWallet,
  FaArrowDown,
  FaArrowUp,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
  FaHome,
  FaExchangeAlt,
  FaCreditCard,
  FaBars,
  FaTimes,
  FaCalendarAlt,
  FaPhone,
  FaCheckCircle,
  FaEdit,
  FaBirthdayCake,
  FaVenusMars,
} from "react-icons/fa";

function Dashboard() {
  const navigate = useNavigate();

  const [account, setAccount] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Transaction states
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState("");
  const [transactionAmount, setTransactionAmount] = useState("");
  const [transactionLoading, setTransactionLoading] = useState(false);

  // Profile states
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    dob: "",
    contact: "",
    age: "",
    gender: "",
    accountType: "",
  });

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Load account
  useEffect(() => {
    const token = sessionStorage.getItem("bankToken");
    const savedAccount = sessionStorage.getItem("bankAccount");

    if (!token || !savedAccount) {
      handleLogout();
      return;
    }

    try {
      const parsedAccount = JSON.parse(savedAccount);

      if (!parsedAccount?.accno) {
        handleLogout();
        return;
      }

      setAccount(parsedAccount);
    } catch {
      handleLogout();
    }
  }, []);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("bankToken");
    sessionStorage.removeItem("bankAccount");
    navigate("/login", { replace: true });
  };

  // Close sidebar on mobile
  const closeMobileSidebar = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  // Currency formatting
  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // Update account and session
  const updateAccount = (updatedAccount) => {
    setAccount(updatedAccount);

    sessionStorage.setItem("bankAccount", JSON.stringify(updatedAccount));
  };

  // Open transaction modal
  const openTransactionModal = (type) => {
    setTransactionType(type);
    setTransactionAmount("");
    setError("");
    setSuccess("");
    setShowTransactionModal(true);
  };

  // Close transaction modal
  const closeTransactionModal = () => {
    if (transactionLoading) return;

    setShowTransactionModal(false);
    setTransactionAmount("");
    setError("");
  };

  // Deposit and Withdraw
  const handleTransaction = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const amount = Number(transactionAmount);

    if (
      transactionAmount.trim() === "" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(transactionAmount.trim())) {
      setError("Please enter an amount with up to 2 decimal places.");
      return;
    }

    if (amount > 10000000) {
      setError("Maximum transaction amount is ₹1,00,00,000.");
      return;
    }

    if (transactionType === "Withdraw" && amount > Number(account.balance)) {
      setError("Insufficient balance!");
      return;
    }

    try {
      setTransactionLoading(true);

      const endpoint = transactionType === "Deposit" ? "deposit" : "withdraw";

      const response = await api.put(
        `/bank/${endpoint}/${account.accno}/${amount}`,
      );

      updateAccount(response.data);

      setShowTransactionModal(false);
      setTransactionAmount("");

      setSuccess(
        `${transactionType} of ₹${formatCurrency(
          amount,
        )} completed successfully!`,
      );
    } catch (err) {
      console.error("Transaction Error:", err);

      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Transaction failed. Please try again.";

      setError(message);
    } finally {
      setTransactionLoading(false);
    }
  };

  // Open profile modal
  const openProfileModal = () => {
    setProfileData({
      dob: account.dob || "",
      contact: String(account.contact || ""),
      age: String(account.age || ""),
      gender: account.gender || "",
      accountType: account.accountType || "",
    });

    setProfileError("");
    setShowProfileModal(true);
  };

  // Close profile modal
  const closeProfileModal = () => {
    if (profileLoading) return;

    setShowProfileModal(false);
    setProfileError("");
  };

  // Handle profile input and automatic age calculation
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileData((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      };

      if (name === "dob") {
        if (!value) {
          updated.age = "";
        } else {
          const birthDate = new Date(`${value}T00:00:00`);
          const today = new Date();

          let age = today.getFullYear() - birthDate.getFullYear();

          const monthDifference = today.getMonth() - birthDate.getMonth();

          if (
            monthDifference < 0 ||
            (monthDifference === 0 && today.getDate() < birthDate.getDate())
          ) {
            age--;
          }

          updated.age = String(age);
        }
      }

      if (name === "contact") {
        updated.contact = value.replace(/\D/g, "").slice(0, 10);
      }

      return updated;
    });

    setProfileError("");
  };

  // Update customer profile
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setProfileError("");
    setSuccess("");

    if (!profileData.dob) {
      setProfileError("Please select your date of birth.");
      return;
    }

    const birthDate = new Date(`${profileData.dob}T00:00:00`);
    const today = new Date();

    if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
      setProfileError("Please select a valid date of birth.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(profileData.contact)) {
      setProfileError("Enter a valid Indian mobile number.");
      return;
    }

    const age = Number(profileData.age);

    if (!Number.isInteger(age) || age < 18 || age > 100) {
      setProfileError("Age must be between 18 and 100.");
      return;
    }

    if (!profileData.gender || !profileData.accountType) {
      setProfileError("Please select gender and account type.");
      return;
    }

    const updatedProfile = {
      dob: profileData.dob,
      contact: Number(profileData.contact),
      age,
      gender: profileData.gender,
      accountType: profileData.accountType,
    };

    try {
      setProfileLoading(true);

      const response = await api.put(
        `/bank/update/${account.accno}`,
        updatedProfile,
      );

      updateAccount(response.data);

      setShowProfileModal(false);

      setSuccess("Your account profile was updated successfully!");
    } catch (err) {
      console.error("Profile Update Error:", err);

      const message =
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message ||
            "Unable to update profile. Please try again.";

      setProfileError(message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Loading screen
  if (!account) {
    return (
      <div className="text-center mt-5">
        <h5>Loading dashboard...</h5>
      </div>
    );
  }

  const transactions = account.tlist || [];

  return (
    <div
      className={`dashboard-layout ${
        sidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <FaLandmark />
          <span>SecureBank</span>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <a
          href="#overview"
          className="sidebar-link active"
          onClick={closeMobileSidebar}
        >
          <FaHome />
          <span>Dashboard</span>
        </a>

        <a
          href="#services"
          className="sidebar-link"
          onClick={closeMobileSidebar}
        >
          <FaExchangeAlt />
          <span>Banking Services</span>
        </a>

        <a
          href="#transactions"
          className="sidebar-link"
          onClick={closeMobileSidebar}
        >
          <FaHistory />
          <span>Transactions</span>
        </a>

        <p className="sidebar-label sidebar-account-label">ACCOUNT</p>

        <a
          href="#account"
          className="sidebar-link"
          onClick={closeMobileSidebar}
        >
          <FaCreditCard />
          <span>Account Details</span>
        </a>

        <div className="sidebar-bottom">
          <button className="dashboard-logout" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Topbar */}
        <header className="dashboard-topbar" id="overview">
          <div className="topbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            >
              {sidebarOpen ? <FaTimes /> : <FaBars />}
            </button>

            <div className="dashboard-heading">
              <h2>Dashboard Overview</h2>
              <p>Welcome back! Here's your banking summary.</p>
            </div>
          </div>

          <div className="dashboard-user">
            <FaUserCircle />

            <div>
              <strong>Customer</strong>
              <div className="small text-muted">Secure Account</div>
            </div>
          </div>
        </header>

        {/* Success Message */}
        {success && (
          <div className="alert alert-success alert-dismissible">
            <FaCheckCircle className="me-2" />
            {success}

            <button
              type="button"
              className="btn-close"
              onClick={() => setSuccess("")}
              aria-label="Close"
            />
          </div>
        )}

        {/* General Error */}
        {error && !showTransactionModal && (
          <div className="alert alert-danger alert-dismissible">
            {error}

            <button
              type="button"
              className="btn-close"
              onClick={() => setError("")}
              aria-label="Close"
            />
          </div>
        )}

        {/* Balance Card */}
        <section className="balance-card">
          <div>
            <p className="balance-label">Total Available Balance</p>

            <h1 className="balance-amount">
              ₹{formatCurrency(account.balance)}
            </h1>

            <p className="balance-account">Account Number: {account.accno}</p>
          </div>

          <div className="balance-icon">
            <FaWallet />
          </div>
        </section>

        {/* Account Statistics */}
        <section className="account-stats">
          <div className="dashboard-stat">
            <div className="stat-icon blue">
              <FaCreditCard />
            </div>

            <p className="stat-title">Account Type</p>

            <h5 className="stat-value">{account.accountType}</h5>
          </div>

          <div className="dashboard-stat">
            <div className="stat-icon green">
              <FaPhone />
            </div>

            <p className="stat-title">Contact Number</p>

            <h5 className="stat-value">{account.contact}</h5>
          </div>

          <div className="dashboard-stat">
            <div className="stat-icon purple">
              <FaHistory />
            </div>

            <p className="stat-title">Total Transactions</p>

            <h5 className="stat-value">{transactions.length}</h5>
          </div>
        </section>

        {/* Banking Services */}
        <section id="services">
          <h4 className="dashboard-section-title">Banking Services</h4>

          <div className="service-grid">
            <div className="service-card">
              <FaArrowDown className="service-icon deposit-icon" />

              <h5>Deposit Money</h5>

              <p>Add money to your bank account securely.</p>

              <button
                className="btn btn-success btn-sm"
                onClick={() => openTransactionModal("Deposit")}
              >
                Deposit Now
              </button>
            </div>

            <div className="service-card">
              <FaArrowUp className="service-icon withdraw-icon" />

              <h5>Withdraw Money</h5>

              <p>Withdraw money from your available balance.</p>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => openTransactionModal("Withdraw")}
              >
                Withdraw Now
              </button>
            </div>
          </div>
        </section>

        {/* Account Profile */}
        <section id="account" className="transaction-card">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <h4 className="dashboard-section-title mb-1">
                <FaUserCircle className="me-2" />
                My Account Details
              </h4>

              <p className="text-muted mb-0">
                View and manage your personal information.
              </p>
            </div>

            <button className="btn btn-primary" onClick={openProfileModal}>
              <FaEdit className="me-2" />
              Edit Profile
            </button>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Account Number</small>

                <h6 className="mt-2 mb-0">
                  <FaCreditCard className="me-2 text-primary" />
                  {account.accno}
                </h6>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Date of Birth</small>

                <h6 className="mt-2 mb-0">
                  <FaCalendarAlt className="me-2 text-primary" />
                  {account.dob || "-"}
                </h6>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Age</small>

                <h6 className="mt-2 mb-0">
                  <FaBirthdayCake className="me-2 text-primary" />
                  {account.age} Years
                </h6>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Contact Number</small>

                <h6 className="mt-2 mb-0">
                  <FaPhone className="me-2 text-primary" />
                  {account.contact}
                </h6>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Gender</small>

                <h6 className="mt-2 mb-0">
                  <FaVenusMars className="me-2 text-primary" />
                  {account.gender || "-"}
                </h6>
              </div>
            </div>

            <div className="col-md-6 col-lg-4">
              <div className="border rounded-3 p-3 h-100">
                <small className="text-muted">Account Type</small>

                <h6 className="mt-2 mb-0">
                  <FaWallet className="me-2 text-primary" />
                  {account.accountType}
                </h6>
              </div>
            </div>
          </div>
        </section>

        {/* Transaction History */}
        <section id="transactions" className="transaction-card">
          <h4 className="dashboard-section-title transaction-heading">
            <FaHistory />
            Recent Transactions
          </h4>

          {transactions.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {[...transactions]
                    .sort((a, b) => new Date(b.traDate) - new Date(a.traDate))
                    .map((transaction) => (
                      <tr key={transaction.tid}>
                        <td>#{transaction.tid}</td>

                        <td>
                          <span
                            className={`badge ${
                              transaction.traType === "Deposit"
                                ? "bg-success"
                                : "bg-danger"
                            }`}
                          >
                            {transaction.traType}
                          </span>
                        </td>

                        <td>₹{formatCurrency(transaction.traAmount)}</td>

                        <td>
                          <FaCalendarAlt className="me-2 text-muted" />
                          {formatDate(transaction.traDate)}
                        </td>

                        <td>
                          <span className="text-success">
                            <FaCheckCircle className="me-1" />
                            Successful
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">No transactions available yet.</p>
          )}
        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          © 2026 SecureBank. All rights reserved.
        </footer>
      </main>

      {/* Deposit / Withdraw Modal */}
      {showTransactionModal && (
        <>
          <div className="modal-backdrop show" />

          <div
            className="modal show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <div
                  className={`modal-header text-white ${
                    transactionType === "Deposit" ? "bg-success" : "bg-danger"
                  }`}
                >
                  <h5 className="modal-title">
                    {transactionType === "Deposit"
                      ? "Deposit Money"
                      : "Withdraw Money"}
                  </h5>

                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={closeTransactionModal}
                    disabled={transactionLoading}
                  />
                </div>

                <form onSubmit={handleTransaction}>
                  <div className="modal-body p-4">
                    <div className="text-center mb-4">
                      <h5>
                        {transactionType === "Deposit"
                          ? "Add Money to Your Account"
                          : "Withdraw from Your Account"}
                      </h5>

                      <p className="text-muted small">
                        Enter your transaction amount.
                      </p>
                    </div>

                    <div className="alert alert-light border text-center">
                      <small className="text-muted">
                        Current Available Balance
                      </small>

                      <h4 className="mb-0 mt-1">
                        ₹{formatCurrency(account.balance)}
                      </h4>
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="transactionAmount"
                        className="form-label fw-semibold"
                      >
                        Enter Amount (₹)
                      </label>

                      <input
                        id="transactionAmount"
                        type="number"
                        className="form-control form-control-lg"
                        placeholder="Enter amount"
                        min="0.01"
                        max="10000000"
                        step="0.01"
                        value={transactionAmount}
                        onChange={(e) => {
                          setTransactionAmount(e.target.value);
                          setError("");
                        }}
                        required
                        autoFocus
                      />
                    </div>

                    {error && (
                      <div className="alert alert-danger mb-0">{error}</div>
                    )}
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={closeTransactionModal}
                      disabled={transactionLoading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className={`btn ${
                        transactionType === "Deposit"
                          ? "btn-success"
                          : "btn-danger"
                      }`}
                      disabled={transactionLoading}
                    >
                      {transactionLoading
                        ? "Processing..."
                        : `Confirm ${transactionType}`}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <>
          <div className="modal-backdrop show" />

          <div
            className="modal show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow-lg">
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">
                    <FaEdit className="me-2" />
                    Edit Account Profile
                  </h5>

                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={closeProfileModal}
                    disabled={profileLoading}
                  />
                </div>

                <form onSubmit={handleProfileUpdate}>
                  <div className="modal-body p-4">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Account Number</label>

                        <input
                          type="text"
                          className="form-control"
                          value={account.accno}
                          disabled
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Date of Birth</label>

                        <input
                          type="date"
                          name="dob"
                          className="form-control"
                          value={profileData.dob}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={handleProfileChange}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Contact Number</label>

                        <input
                          type="tel"
                          name="contact"
                          className="form-control"
                          placeholder="Enter 10-digit contact number"
                          value={profileData.contact}
                          onChange={handleProfileChange}
                          maxLength="10"
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Age</label>

                        <input
                          type="number"
                          name="age"
                          className="form-control"
                          value={profileData.age}
                          readOnly
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Gender</label>

                        <select
                          name="gender"
                          className="form-select"
                          value={profileData.gender}
                          onChange={handleProfileChange}
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Account Type</label>

                        <select
                          name="accountType"
                          className="form-select"
                          value={profileData.accountType}
                          onChange={handleProfileChange}
                          required
                        >
                          <option value="">Select Account Type</option>
                          <option value="Saving">Saving</option>
                          <option value="Current">Current</option>
                        </select>
                      </div>
                    </div>

                    {profileError && (
                      <div className="alert alert-danger mt-3 mb-0">
                        {profileError}
                      </div>
                    )}
                  </div>

                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={closeProfileModal}
                      disabled={profileLoading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={profileLoading}
                    >
                      {profileLoading ? "Updating..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
