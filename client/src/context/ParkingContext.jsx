import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";
import { useAuth } from "./AuthContext.jsx";

const ParkingContext = createContext(null);

const EMPTY_STATS = {
  totalUsers: 0,
  totalSlots: 0,
  availableSlots: 0,
  reservedSlots: 0,
  occupiedSlots: 0,
  activeBookings: 0,
  todayBookings: 0,
  todayRevenue: 0,
  pendingComplaints: 0,
  newFeedback: 0,
  expiredBookings: 0,
  noShowBookings: 0
};

export function ParkingProvider({ children }) {
  const { currentUser } = useAuth();
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [operators, setOperators] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [operatorStats, setOperatorStats] = useState({});
  const [adminStats, setAdminStats] = useState(EMPTY_STATS);
  const [settings, setSettings] = useState(null);
  const [report, setReport] = useState({ revenueByMethod: [], bookingsByStatus: [], revenueByDay: [] });
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshPublic = useCallback(async () => {
    const [slotData, supportData] = await Promise.all([
      api.get("/slots"),
      api.get("/support/public").catch(() => ({ testimonials: [] }))
    ]);
    setSlots(slotData.slots || []);
    setTestimonials(supportData.testimonials || []);
    return slotData.slots || [];
  }, []);

  const refreshAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        if (!currentUser) {
          await refreshPublic();
          setBookings([]);
          return;
        }

        if (currentUser.role === "admin") {
          const [slotData, bookingData, userData, statsData, complaintData, feedbackData, contactData, operatorData, settingsData, paymentData, reportData] = await Promise.all([
            api.get("/slots"),
            api.get("/bookings"),
            api.get("/admin/users"),
            api.get("/admin/stats"),
            api.get("/admin/complaints"),
            api.get("/admin/feedback"),
            api.get("/admin/contacts"),
            api.get("/admin/operators"),
            api.get("/admin/settings"),
            api.get("/admin/payments"),
            api.get("/admin/reports/summary")
          ]);
          setSlots(slotData.slots || []);
          setBookings(bookingData.bookings || []);
          setUsers(userData.users || []);
          setAdminStats(statsData.stats || EMPTY_STATS);
          setComplaints(complaintData.complaints || []);
          setFeedback(feedbackData.feedback || []);
          setContacts(contactData.contacts || []);
          setOperators(operatorData.operators || []);
          setSettings(settingsData.settings || null);
          setPayments(paymentData.payments || []);
          setReport(reportData.report || { revenueByMethod: [], bookingsByStatus: [], revenueByDay: [] });
          return;
        }

        if (currentUser.role === "operator") {
          const [slotData, bookingData, dashboardData, transactionData] = await Promise.all([
            api.get("/slots"),
            api.get("/bookings"),
            api.get("/operator/dashboard"),
            api.get("/operator/transactions")
          ]);
          setSlots(slotData.slots || []);
          setBookings(bookingData.bookings || []);
          setOperatorStats(dashboardData.stats || dashboardData.dashboard || dashboardData || {});
          setTransactions(transactionData.payments || []);
          return;
        }

        const [slotData, bookingData, complaintData] = await Promise.all([
          api.get("/slots"),
          api.get("/bookings/my"),
          api.get("/support/complaints/my")
        ]);
        setSlots(slotData.slots || []);
        setBookings(bookingData.bookings || []);
        setComplaints(complaintData.complaints || []);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [currentUser, refreshPublic]
  );

  useEffect(() => {
    refreshAll().catch(() => setLoading(false));
  }, [refreshAll]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      refreshAll({ silent: true }).catch(() => {});
    }, 20000);
    return () => window.clearInterval(timer);
  }, [refreshAll]);

  async function bookSlot(payload) {
    const data = await api.post("/bookings", payload);
    setBookings((previous) => [data.booking, ...previous]);
    await refreshAll({ silent: true });
    return data;
  }

  async function cancelBooking(bookingId) {
    const data = await api.patch(`/bookings/${bookingId}/cancel`, {});
    setBookings((previous) => previous.map((item) => (item.id === bookingId ? data.booking : item)));
    await refreshAll({ silent: true });
    return data;
  }

  async function addSlot(payload) {
    const data = await api.post("/slots", payload);
    await refreshAll({ silent: true });
    return data.slot;
  }
  async function updateSlot(id, payload) {
    const data = await api.put(`/slots/${id}`, payload);
    await refreshAll({ silent: true });
    return data.slot;
  }
  async function removeSlot(id) {
    await api.delete(`/slots/${id}`);
    await refreshAll({ silent: true });
  }
  async function updateUserStatus(id, status) {
    const data = await api.patch(`/admin/users/${id}/status`, { status });
    setUsers((previous) => previous.map((item) => (item.id === id ? data.user : item)));
    return data.user;
  }
  async function deleteUser(id) {
    await api.delete(`/admin/users/${id}`);
    await refreshAll({ silent: true });
  }
  async function createOperator(payload) {
    const data = await api.post("/admin/operators", payload);
    setOperators((previous) => [data.operator, ...previous]);
    return data;
  }
  async function updateSettings(payload) {
    const data = await api.patch("/admin/settings", payload);
    setSettings(data.settings);
    return data;
  }
  async function updateComplaint(id, payload) {
    const data = await api.patch(`/admin/complaints/${id}`, payload);
    setComplaints((previous) => previous.map((item) => (item.id === id ? { ...item, ...data.complaint } : item)));
    return data;
  }
  async function updateFeedback(id, payload) {
    const data = await api.patch(`/admin/feedback/${id}`, payload);
    setFeedback((previous) => previous.map((item) => (item.id === id ? { ...item, ...data.feedback } : item)));
    return data;
  }
  async function updateContact(id, payload) {
    const data = await api.patch(`/admin/contacts/${id}`, payload);
    setContacts((previous) => previous.map((item) => (item.id === id ? { ...item, ...data.contact } : item)));
    return data;
  }
  async function submitComplaint(payload) {
    const data = await api.post("/support/complaints", payload);
    setComplaints((previous) => [data.complaint, ...previous]);
    return data;
  }
  async function submitOperatorComplaint(payload) {
    return api.post("/support/operator-complaints", payload);
  }
  async function submitFeedback(payload) {
    return api.post("/support/feedback", payload);
  }
  async function submitContact(payload) {
    return api.post("/support/contact", payload);
  }
  async function searchBookings(query) {
    const data = await api.get(`/operator/search?q=${encodeURIComponent(query)}`);
    return data.bookings || [];
  }
  async function checkInBooking(id, notes = "") {
    const data = await api.patch(`/operator/bookings/${id}/check-in`, { notes });
    await refreshAll({ silent: true });
    return data;
  }
  async function getBill(id) {
    return api.get(`/operator/bookings/${id}/bill`);
  }
  async function checkOutBooking(id, paymentMethod, notes = "") {
    const data = await api.post(`/operator/bookings/${id}/check-out`, { paymentMethod, notes });
    await refreshAll({ silent: true });
    return data;
  }
  async function resetDemo() {
    const data = await api.post("/admin/reset-demo", {});
    await refreshAll({ silent: true });
    return data;
  }

  const value = useMemo(
    () => ({
      slots,
      bookings,
      users,
      operators,
      complaints,
      feedback,
      contacts,
      payments,
      transactions,
      operatorStats,
      adminStats,
      settings,
      report,
      testimonials,
      loading,
      refreshAll,
      bookSlot,
      cancelBooking,
      addSlot,
      updateSlot,
      removeSlot,
      updateUserStatus,
      deleteUser,
      createOperator,
      updateSettings,
      updateComplaint,
      updateFeedback,
      updateContact,
      submitComplaint,
      submitOperatorComplaint,
      submitFeedback,
      submitContact,
      searchBookings,
      checkInBooking,
      getBill,
      checkOutBooking,
      resetDemo
    }),
    [slots, bookings, users, operators, complaints, feedback, contacts, payments, transactions, operatorStats, adminStats, settings, report, testimonials, loading, refreshAll]
  );

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}

export function useParking() {
  const value = useContext(ParkingContext);
  if (!value) throw new Error("useParking must be used inside ParkingProvider.");
  return value;
}
