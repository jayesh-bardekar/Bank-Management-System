import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FaLandmark,
  FaUsers,
  FaWallet,
  FaExchangeAlt,
  FaSearch,
  FaEye,
  FaEdit,
  FaTrash,
  FaSignOutAlt,
  FaSyncAlt,
  FaUserShield,
  FaArrowUp,
  FaArrowDown,
  FaTimes,
  FaSave,
} from "react-icons/fa";

import "./AdminDashboard.css";

// ADMIN API CONFIGURATION
const adminApi = axios.create({
  baseURL: "https://bank-management-system-qdae.onrender.com/api/bank/create",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Admin JWT token automatically
adminApi.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("bankAdminToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired or unauthorized Admin sessions
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      sessionStorage.removeItem("bankAdminToken");
      sessionStorage.removeItem("bankAdmin");

      window.location.href = "/admin/login";
    }

    return Promise.reject(error);
  },
);

const API = "/bank";

function AdminDashboard() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState("");

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [editingAccount, setEditingAccount] = useState(null);
  const [deleteAccount, setDeleteAccount] = useState(null);

  const [editForm, setEditForm] = useState({
    dob: "",
    contact: "",
    age: "",
    gender: "",
    accountType: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [editError, setEditError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [success, setSuccess] = useState("");

  // ADMIN DETAILS
  const admin = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("bankAdmin") || "{}");
    } catch {
      return {};
    }
  }, []);

  // LOGOUT
  const handleLogout = useCallback(() => {
    if (window.confirm("Are you sure you want to logout?")) {
      sessionStorage.removeItem("bankAdmin");
      sessionStorage.removeItem("bankAdminToken");

      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  // CHECK ADMIN SESSION
  useEffect(() => {
    const token = sessionStorage.getItem("bankAdminToken");
    const adminData = sessionStorage.getItem("bankAdmin");

    if (!token || !adminData) {
      navigate("/admin/login", { replace: true });
    }
  }, [navigate]);

  // FETCH ACCOUNTS
  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await adminApi.get(`${API}/all`);

      setAccounts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch Error:", err);

      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setError("Unable to load customer information.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      sessionStorage.getItem("bankAdminToken") &&
      sessionStorage.getItem("bankAdmin")
    ) {
      fetchAccounts();
    }
  }, [fetchAccounts]);

  // STATISTICS
  const totalBalance = useMemo(
    () =>
      accounts.reduce(
        (total, account) => total + Number(account.balance || 0),
        0,
      ),
    [accounts],
  );

  const totalTransactions = useMemo(
    () =>
      accounts.reduce(
        (total, account) => total + (account.tlist?.length || 0),
        0,
      ),
    [accounts],
  );

  // CUSTOMER SEARCH
  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return accounts;

    return accounts.filter((account) =>
      [
        account.accno,
        account.contact,
        account.accountType,
        account.gender,
        account.age,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      ),
    );
  }, [accounts, search]);

  // RECENT TRANSACTIONS
  const recentTransactions = useMemo(
    () =>
      accounts
        .flatMap((account) =>
          (account.tlist || []).map((transaction) => ({
            ...transaction,
            accno: account.accno,
          })),
        )
        .sort((a, b) => new Date(b.traDate || 0) - new Date(a.traDate || 0))
        .slice(0, 5),
    [accounts],
  );

  // FORMAT CURRENCY
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN");
  };

  // SUCCESS MESSAGE
  const showSuccess = (message) => {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 3000);
  };

  // OPEN EDIT MODAL
  const openEditModal = (account) => {
    setEditingAccount(account);

    setEditForm({
      dob: account.dob || "",
      contact: String(account.contact || ""),
      age: String(account.age || ""),
      gender: account.gender || "",
      accountType: account.accountType || "",
    });

    setEditError("");
    setSuccess("");
  };

  // EDIT INPUT
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // UPDATE CUSTOMER
  const handleUpdateCustomer = async (e) => {
    e.preventDefault();

    if (!editingAccount) return;

    if (!/^[6-9]\d{9}$/.test(editForm.contact)) {
      setEditError("Enter a valid Indian 10-digit mobile number.");
      return;
    }

    if (
      !Number.isInteger(Number(editForm.age)) ||
      Number(editForm.age) < 18 ||
      Number(editForm.age) > 120
    ) {
      setEditError("Age must be between 18 and 120.");
      return;
    }

    if (!editForm.dob || !editForm.gender || !editForm.accountType) {
      setEditError("Please complete all customer details.");
      return;
    }

    try {
      setSaving(true);
      setEditError("");

      const response = await adminApi.put(
        `${API}/update/${editingAccount.accno}`,
        {
          dob: editForm.dob,
          contact: Number(editForm.contact),
          age: Number(editForm.age),
          gender: editForm.gender,
          accountType: editForm.accountType,
        },
      );

      const updatedAccount = {
        ...editingAccount,
        ...response.data,
        tlist: editingAccount.tlist || [],
      };

      setAccounts((previous) =>
        previous.map((account) =>
          account.accno === editingAccount.accno ? updatedAccount : account,
        ),
      );

      if (selectedAccount?.accno === editingAccount.accno) {
        setSelectedAccount(updatedAccount);
      }

      setEditingAccount(null);

      showSuccess("Customer details updated successfully!");
    } catch (err) {
      console.error("Update Error:", err);

      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setEditError(
          err.response?.data?.message || "Unable to update customer details.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // OPEN DELETE MODAL
  const openDeleteModal = (account) => {
    setDeleteAccount(account);
    setDeleteError("");
    setSuccess("");
  };

  // CLOSE DELETE MODAL
  const closeDeleteModal = () => {
    if (deleting) return;

    setDeleteAccount(null);
    setDeleteError("");
  };

  // DELETE CUSTOMER
  const handleDeleteCustomer = async () => {
    if (!deleteAccount) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await adminApi.delete(`${API}/delete/${deleteAccount.accno}`);

      setAccounts((previous) =>
        previous.filter((account) => account.accno !== deleteAccount.accno),
      );

      if (selectedAccount?.accno === deleteAccount.accno) {
        setSelectedAccount(null);
      }

      setDeleteAccount(null);

      showSuccess("Customer account deleted successfully!");
    } catch (err) {
      console.error("Delete Error:", err);

      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setDeleteError(
          err.response?.data?.message || "Unable to delete customer account.",
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-dashboard">
      {/* NAVBAR */}
      <header className="admin-topbar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <FaLandmark />
          </div>

          <div>
            <h2>SecureBank</h2>
            <span>Administration Portal</span>
          </div>
        </div>

        <div className="admin-topbar-right">
          <div className="admin-profile">
            <div className="admin-avatar">
              <FaUserShield />
            </div>

            <div className="admin-profile-info">
              <strong>{admin.name || "Administrator"}</strong>
              <span>Super Admin</span>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
            type="button"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="admin-main">
        {/* WELCOME */}
        <section className="admin-welcome">
          <div>
            <span className="admin-eyebrow">BANK MANAGEMENT SYSTEM</span>

            <h1>Dashboard Overview</h1>

            <p>Monitor customers, accounts and banking activities.</p>
          </div>

          <button
            className="admin-refresh-btn"
            onClick={fetchAccounts}
            disabled={loading}
            type="button"
          >
            <FaSyncAlt className={loading ? "refresh-spin" : ""} />
            Refresh Data
          </button>
        </section>

        {/* MESSAGES */}
        {success && (
          <div className="admin-success-message" role="status">
            {success}
          </div>
        )}

        {error && (
          <div className="admin-error-message" role="alert">
            {error}
          </div>
        )}

        {/* STATISTICS */}
        <section className="admin-stats-grid">
          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon customers-icon">
                <FaUsers />
              </div>

              <span className="admin-stat-label">CUSTOMERS</span>
            </div>

            <h2>{accounts.length}</h2>
            <p>Total registered customers</p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon balance-icon">
                <FaWallet />
              </div>

              <span className="admin-stat-label">TOTAL BALANCE</span>
            </div>

            <h2>{formatCurrency(totalBalance)}</h2>
            <p>Combined customer balances</p>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-top">
              <div className="admin-stat-icon transaction-icon">
                <FaExchangeAlt />
              </div>

              <span className="admin-stat-label">TRANSACTIONS</span>
            </div>

            <h2>{totalTransactions}</h2>
            <p>Total recorded transactions</p>
          </div>
        </section>

        {/* CUSTOMER MANAGEMENT */}
        <section className="admin-customers-section">
          <div className="admin-section-heading">
            <div>
              <h2>Customer Management</h2>
              <p>View and manage all registered bank accounts.</p>
            </div>

            <div className="admin-search-box">
              <FaSearch />

              <input
                type="text"
                placeholder="Search account, contact or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* CUSTOMER TABLE */}
          <div className="admin-table-wrapper">
            <table className="admin-customer-table">
              <thead>
                <tr>
                  <th>ACCOUNT NUMBER</th>
                  <th>ACCOUNT TYPE</th>
                  <th>CONTACT</th>
                  <th>BALANCE</th>
                  <th>TRANSACTIONS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="admin-empty-state">
                      Loading customer information...
                    </td>
                  </tr>
                ) : filteredAccounts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="admin-empty-state">
                      No customer accounts found.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((account) => (
                    <tr key={account.id}>
                      <td>
                        <div className="admin-account-cell">
                          <div className="admin-customer-avatar">
                            <FaUsers />
                          </div>

                          <strong>{account.accno}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="admin-account-badge">
                          {account.accountType}
                        </span>
                      </td>

                      <td>{account.contact}</td>

                      <td className="admin-balance-cell">
                        {formatCurrency(account.balance)}
                      </td>

                      <td>{account.tlist?.length || 0}</td>

                      <td>
                        <div className="admin-action-buttons">
                          <button
                            className="view-action"
                            title="View Details"
                            onClick={() => setSelectedAccount(account)}
                            type="button"
                          >
                            <FaEye />
                          </button>

                          <button
                            className="edit-action"
                            title="Edit Customer"
                            onClick={() => openEditModal(account)}
                            type="button"
                          >
                            <FaEdit />
                          </button>

                          <button
                            className="delete-action"
                            title="Delete Customer"
                            onClick={() => openDeleteModal(account)}
                            type="button"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-table-footer">
            Showing {filteredAccounts.length} of {accounts.length} customers
          </div>
        </section>

        {/* RECENT TRANSACTIONS */}
        <section className="admin-recent-section">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Transactions</h2>
              <p>Latest customer banking activities.</p>
            </div>
          </div>

          <div className="admin-recent-list">
            {recentTransactions.length === 0 ? (
              <p className="admin-empty-transactions">
                No transactions available yet.
              </p>
            ) : (
              recentTransactions.map((transaction) => {
                const isDeposit =
                  transaction.traType?.toLowerCase() === "deposit";

                return (
                  <div
                    className="admin-transaction-item"
                    key={`${transaction.accno}-${transaction.tid}`}
                  >
                    <div
                      className={`admin-transaction-icon ${
                        isDeposit ? "deposit-icon" : "withdraw-icon"
                      }`}
                    >
                      {isDeposit ? <FaArrowDown /> : <FaArrowUp />}
                    </div>

                    <div className="admin-transaction-info">
                      <strong>{transaction.traType}</strong>

                      <span>Account: {transaction.accno}</span>
                    </div>

                    <div className="admin-transaction-amount">
                      <strong>
                        {isDeposit ? "+" : "-"}
                        {formatCurrency(transaction.traAmount)}
                      </strong>

                      <span>{formatDate(transaction.traDate)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="admin-footer">
          <p>© 2026 SecureBank. All rights reserved.</p>

          <span>Admin Management System</span>
        </footer>
      </main>

      {/* VIEW CUSTOMER MODAL */}
      {selectedAccount && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedAccount(null)}
        >
          <div
            className="admin-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <h2>Customer Details</h2>
                <p>Complete account information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAccount(null)}
                aria-label="Close customer details"
              >
                <FaTimes />
              </button>
            </div>

            <div className="admin-details-grid">
              <div>
                <span>Account Number</span>
                <strong>{selectedAccount.accno}</strong>
              </div>

              <div>
                <span>Account Type</span>
                <strong>{selectedAccount.accountType}</strong>
              </div>

              <div>
                <span>Date of Birth</span>
                <strong>{selectedAccount.dob || "N/A"}</strong>
              </div>

              <div>
                <span>Age</span>
                <strong>{selectedAccount.age} Years</strong>
              </div>

              <div>
                <span>Gender</span>
                <strong>{selectedAccount.gender}</strong>
              </div>

              <div>
                <span>Contact Number</span>
                <strong>{selectedAccount.contact}</strong>
              </div>

              <div className="admin-detail-full">
                <span>Available Balance</span>

                <strong className="admin-modal-balance">
                  {formatCurrency(selectedAccount.balance)}
                </strong>
              </div>

              <div className="admin-detail-full">
                <span>Total Transactions</span>
                <strong>{selectedAccount.tlist?.length || 0}</strong>
              </div>
            </div>

            <button
              className="admin-modal-close-btn"
              onClick={() => setSelectedAccount(null)}
              type="button"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* EDIT CUSTOMER MODAL */}
      {editingAccount && (
        <div
          className="admin-modal-overlay"
          onClick={() => {
            if (!saving) setEditingAccount(null);
          }}
        >
          <div
            className="admin-details-modal admin-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <h2>Edit Customer</h2>

                <p>Account Number: {editingAccount.accno}</p>
              </div>

              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                disabled={saving}
                aria-label="Close edit modal"
              >
                <FaTimes />
              </button>
            </div>

            <form className="admin-edit-form" onSubmit={handleUpdateCustomer}>
              <div className="admin-edit-field admin-edit-full">
                <label>Account Number</label>

                <input type="text" value={editingAccount.accno} disabled />
              </div>

              <div className="admin-edit-field">
                <label>Date of Birth</label>

                <input
                  type="date"
                  name="dob"
                  value={editForm.dob}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="admin-edit-field">
                <label>Contact Number</label>

                <input
                  type="tel"
                  name="contact"
                  value={editForm.contact}
                  onChange={(e) =>
                    setEditForm((previous) => ({
                      ...previous,
                      contact: e.target.value.replace(/\D/g, "").slice(0, 10),
                    }))
                  }
                  maxLength="10"
                  pattern="[6-9][0-9]{9}"
                  required
                />
              </div>

              <div className="admin-edit-field">
                <label>Age</label>

                <input
                  type="number"
                  name="age"
                  value={editForm.age}
                  onChange={handleEditChange}
                  min="18"
                  max="120"
                  required
                />
              </div>

              <div className="admin-edit-field">
                <label>Gender</label>

                <select
                  name="gender"
                  value={editForm.gender}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="admin-edit-field admin-edit-full">
                <label>Account Type</label>

                <select
                  name="accountType"
                  value={editForm.accountType}
                  onChange={handleEditChange}
                  required
                >
                  <option value="">Select Account Type</option>

                  <option value="Saving">Saving</option>
                  <option value="Current">Current</option>
                </select>
              </div>

              {editError && (
                <div className="admin-edit-error admin-edit-full" role="alert">
                  {editError}
                </div>
              )}

              <div className="admin-edit-actions admin-edit-full">
                <button
                  type="button"
                  className="admin-edit-cancel"
                  onClick={() => setEditingAccount(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-edit-save"
                  disabled={saving}
                >
                  <FaSave />

                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteAccount && (
        <div className="admin-modal-overlay" onClick={closeDeleteModal}>
          <div
            className="admin-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-delete-icon">
              <FaTrash />
            </div>

            <h2>Delete Customer?</h2>

            <p>
              Are you sure you want to permanently delete this customer account?
              This action cannot be undone.
            </p>

            <div className="admin-delete-account">
              <span>Account Number</span>
              <strong>{deleteAccount.accno}</strong>
            </div>

            {deleteError && (
              <div className="admin-edit-error" role="alert">
                {deleteError}
              </div>
            )}

            <div className="admin-delete-actions">
              <button
                type="button"
                className="admin-delete-cancel"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-delete-confirm"
                onClick={handleDeleteCustomer}
                disabled={deleting}
              >
                <FaTrash />

                {deleting ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
